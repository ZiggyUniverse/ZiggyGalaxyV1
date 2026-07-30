"""Live research and intelligence integrations."""
from __future__ import annotations

from typing import Dict, Any
import re
import requests

from backend.logger import logger
from backend.agent.economy import economy_agent


class Research:
    def __init__(self):
        self.name = 'Research'

    def status(self) -> Dict[str, Any]:
        return {
            'news_monitor': True,
            'github_watch': True,
            'papers_summary': True,
            'live_sources': ['github', 'hn_algolia', 'url_fetch'],
        }

    @staticmethod
    def _safe_get(url: str, timeout: int = 8) -> requests.Response | None:
        try:
            response = economy_agent.request('GET', url, service='research', timeout=timeout, headers={'User-Agent': 'ZiggyMax/4.0'})
            if response.status_code >= 400:
                return None
            return response
        except Exception as exc:
            logger.warning(f'Research source unavailable: {exc}')
            return None

    def summarize_url(self, url: str) -> Dict[str, Any]:
        response = self._safe_get(url)
        if not response:
            return {'url': url, 'summary': '', 'status': 'unavailable'}

        text = re.sub(r'\s+', ' ', response.text)
        summary = text[:900]
        logger.info(f'Summarized {url} from live content')
        return {
            'url': url,
            'summary': summary,
            'status': 'ok',
            'chars': len(summary),
            'contentType': response.headers.get('Content-Type', ''),
        }

    def github_trends(self, topic: str = 'automation', limit: int = 5) -> list[dict]:
        endpoint = (
            'https://api.github.com/search/repositories'
            f'?q=topic:{topic}+language:python&sort=stars&order=desc&per_page={max(1, min(limit, 10))}'
        )
        response = self._safe_get(endpoint)
        if not response:
            return []
        payload = response.json()
        rows = []
        for item in payload.get('items', []):
            rows.append({
                'id': item.get('id'),
                'name': item.get('full_name'),
                'stars': item.get('stargazers_count', 0),
                'url': item.get('html_url'),
                'updatedAt': item.get('updated_at'),
            })
        return rows

    def ai_news(self, query: str = 'ai automation', limit: int = 5) -> list[dict]:
        endpoint = f'https://hn.algolia.com/api/v1/search?query={query}&tags=story&hitsPerPage={max(1, min(limit, 10))}'
        response = self._safe_get(endpoint)
        if not response:
            return []
        payload = response.json()
        return [
            {
                'id': row.get('objectID'),
                'title': row.get('title') or row.get('story_title') or 'Untitled',
                'url': row.get('url') or row.get('story_url') or '',
                'points': row.get('points', 0),
                'createdAt': row.get('created_at'),
            }
            for row in payload.get('hits', [])
        ]

    def discover_opportunities(self) -> list[dict]:
        repos = self.github_trends(limit=4)
        news = self.ai_news(limit=4)
        opportunities: list[dict] = []

        if repos:
            top = repos[0]
            opportunities.append({
                'id': f"res-github-{top.get('id')}",
                'owner': 'research',
                'title': 'Analyze high-star automation repo for productizable pattern',
                'details': f"Investigate {top.get('name')} and extract monetizable implementation ideas.",
                'valueGBP': 45.0,
                'confidence': 0.62,
                'risk': 'low',
                'source': 'github_api',
                'status': 'signal_only',
            })

        if news:
            top_story = max(news, key=lambda n: int(n.get('points') or 0))
            opportunities.append({
                'id': f"res-news-{top_story.get('id')}",
                'owner': 'growth',
                'title': 'Build rapid response content for trending AI demand',
                'details': f"Trend: {top_story.get('title')}. Create service/content offer mapped to this demand signal.",
                'valueGBP': 30.0,
                'confidence': 0.57,
                'risk': 'low',
                'source': 'hn_algolia',
                'status': 'signal_only',
            })

        return opportunities


research = Research()

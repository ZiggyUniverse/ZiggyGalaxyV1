import React, { useMemo } from 'react';

interface OpportunityScannerProps {
  state: any;
  onAcceptOpportunity?: (item: any) => void;
  onDeclineOpportunity?: (item: any) => void;
}

function OpportunityCard({
  title,
  description,
  score,
  category,
  action,
  onAccept,
  onDecline,
  item,
}: any) {
  return (
    <div className="opportunity-card fade-in">
      <div className="opportunity-top">
        <div>
          <span className="opportunity-category">{category}</span>
          <h3>{title}</h3>
        </div>
        <div className="opportunity-score">{score}%</div>
      </div>

      <p>{description}</p>

      <div className="opportunity-action">
        <span>NEXT ACTION</span>
        <strong>{action}</strong>
        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          <button onClick={() => onAccept && onAccept(item)}>Accept</button>
          <button onClick={() => onDecline && onDecline(item)}>Decline</button>
        </div>
      </div>
    </div>
  );
}

export default function OpportunityScanner({
  state,
  onAcceptOpportunity,
  onDeclineOpportunity,
}: OpportunityScannerProps) {
  const liveFeed = useMemo(() => {
    const missionItems = Array.isArray(state?.mission?.opportunities) ? state.mission.opportunities : [];
    const telemetry = state?.alchemyTelemetry || {};
    const crypto = state?.crypto || {};
    const markets = Array.isArray(crypto?.markets) ? crypto.markets : [];

    const items = missionItems.map((item: any, index: number) => ({
      title: item?.title || `Live opportunity ${index + 1}`,
      category: item?.category || 'LIVE SCAN',
      score: Number(item?.score ?? item?.confidence ?? 0),
      description: item?.description || item?.details || 'Live opportunity detected.',
      action: item?.action || 'Review live signal',
      raw: item,
    }));

    markets.slice(0, 3).forEach((market: any) => {
      items.push({
        title: `${market.symbol} market watch`,
        category: 'LIVE MARKET',
        score: Math.min(99, Math.max(10, Math.round(60 + Number(market.change24h || 0) * 10))),
        description: `Live market snapshot: ${market.symbol} price ${market.priceUSD}.`,
        action: 'Review market movement',
        raw: market,
      });
    });

    if (telemetry?.blockNumber) {
      items.push({
        title: `Chain block ${telemetry.blockNumber}`,
        category: 'CHAIN SIGNAL',
        score: 72,
        description: `Latest chain telemetry: block ${telemetry.blockNumber}, gas ${telemetry.gasPriceGwei} Gwei.`,
        action: 'Review chain delta',
        raw: telemetry,
      });
    }

    return items;
  }, [state]);

  return (
    <section className="panel opportunity-panel">
      <div className="panel-title">
        <div>
          <h2>Opportunity Scanner</h2>
          <span>Autonomous Market Intelligence</span>
        </div>
        <div className="badge">🔎 SCANNING</div>
      </div>

      <div className="scanner-grid">
        {liveFeed.length ? (
          liveFeed.map((item: any, index: number) => (
            <OpportunityCard
              key={item?.raw?.id || item?.title || index}
              title={item.title}
              description={item.description}
              score={item.score || 50}
              category={item.category || 'DISCOVERY'}
              action={item.action || 'Analyse'}
              onAccept={onAcceptOpportunity}
              onDecline={onDeclineOpportunity}
              item={item}
            />
          ))
        ) : (
          <div className="opportunity-empty">No live opportunities available right now. Ziggy is still scanning real chain and market sources.</div>
        )}
      </div>
    </section>
  );
}

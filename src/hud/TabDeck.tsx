import React from 'react';

export interface TabConfig {
  id: string;
  icon: string;
  label: string;
  side: 'left' | 'right';
}

interface TabDeckProps {
  tabs: TabConfig[];
  activeTab: string | null;
  onTabClick: (id: string) => void;
  side: 'left' | 'right';
}

export default function TabDeck({ tabs, activeTab, onTabClick, side }: TabDeckProps) {
  const deckClass = side === 'left' ? 'hud-left-deck' : 'hud-right-deck';
  const sideTabs = tabs.filter(t => t.side === side);

  return (
    <aside className={deckClass} aria-label={`${side} tab deck`}>
      {sideTabs.map(tab => (
        <button
          key={tab.id}
          className={`deck-tab${activeTab === tab.id ? ' active' : ''}`}
          onClick={() => onTabClick(tab.id)}
          title={tab.label}
          type="button"
          aria-pressed={activeTab === tab.id}
        >
          <span className="deck-tab-icon">{tab.icon}</span>
          <span className="deck-tab-label">{tab.label}</span>
        </button>
      ))}
    </aside>
  );
}

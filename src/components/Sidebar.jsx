import React from 'react';
import {
  LayoutDashboard,
  Zap,
  Wind,
  Droplets,
  Boxes,
  Lightbulb,
  Network,
  TrendingUp,
  ClipboardCheck,
} from 'lucide-react';
import { SIDEBAR_GROUPS } from '../data/bmsData';

const ICON_MAP = {
  overview: LayoutDashboard,
  energy: Zap,
  hvac: Wind,
  water: Droplets,
  twin: Boxes,
  lighting: Lightbulb,
  architecture: Network,
  roi: TrendingUp,
  assessment: ClipboardCheck,
};

export default function Sidebar({ activeTab, onSelectTab, activeAlarmCount }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-wordmark">
          digis<span className="accent-a">A</span>ilor
        </div>
        <div className="brand-sub">Smart BMS • Building Intelligence</div>
      </div>

      <nav className="sidebar-nav" aria-label="Primary BMS Navigation">
        {SIDEBAR_GROUPS.map((group) => (
          <div key={group.group}>
            <div className="nav-group-label">{group.group}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
              {group.items.map((item) => {
                const Icon = ICON_MAP[item.id] || LayoutDashboard;
                const isActive = activeTab === item.id;
                const showAlarmBadge = item.id === 'overview' && activeAlarmCount > 0;

                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`nav-item ${isActive ? 'active' : ''}`}
                    onClick={() => onSelectTab(item.id)}
                  >
                    <span className="nav-item-left">
                      <Icon size={16} />
                      <span className="nav-item-label">{item.label}</span>
                    </span>
                    {showAlarmBadge ? (
                      <span className="nav-badge alert">{activeAlarmCount}</span>
                    ) : (
                      <span className={`nav-badge ${item.badgeType}`}>{item.badge}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="demo-pill">
          <span className="pulse-dot" />
          Demo Mode • Simulated Data
        </div>
        <div>Product Overview / 2027</div>
        <div style={{ marginTop: 2, color: '#cfe0d7' }}>www.digisailor.com</div>
      </div>
    </aside>
  );
}

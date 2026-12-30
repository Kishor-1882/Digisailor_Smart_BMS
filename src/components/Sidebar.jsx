import React, { useState } from 'react';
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
  Building2,
  Bot,
  SlidersHorizontal,
  ChevronDown,
  ChevronRight,
  LayoutGrid,
} from 'lucide-react';
import { SIDEBAR_GROUPS } from '../data/bmsData';

const ICON_MAP = {
  dashboard: LayoutGrid,
  overview: LayoutDashboard,
  energy: Zap,
  hvac: Wind,
  water: Droplets,
  twin: Boxes,
  lighting: Lightbulb,
  assistant: Bot,
  fleet: Building2,
  admin: SlidersHorizontal,
  architecture: Network,
  roi: TrendingUp,
  assessment: ClipboardCheck,
};

export default function Sidebar({
  activeTab,
  activeSubPage,
  onSelectTab,
  activeAlarmCount,
}) {
  const [expanded, setExpanded] = useState({
    energy: true,
    hvac: true,
  });

  const toggleExpand = (id) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <img
          src="/digisailor-logo.png"
          alt="Digisailor Smart BMS"
          style={{
            height: 36,
            width: 'auto',
            maxWidth: '100%',
            objectFit: 'contain',
            objectPosition: 'left center',
            display: 'block',
            marginBottom: 6,
          }}
        />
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
                const hasChildren = Array.isArray(item.children) && item.children.length > 0;
                const isOpen = !!expanded[item.id];
                const showAlarmBadge = item.id === 'overview' && activeAlarmCount > 0;

                return (
                  <div key={item.id}>
                    <button
                      type="button"
                      className={`nav-item ${isActive ? 'active' : ''}`}
                      onClick={() => {
                        if (hasChildren) {
                          if (!isActive) {
                            onSelectTab(item.id, item.defaultSub);
                            setExpanded((prev) => ({ ...prev, [item.id]: true }));
                          } else {
                            toggleExpand(item.id);
                          }
                        } else {
                          onSelectTab(item.id);
                        }
                      }}
                    >
                      <span className="nav-item-left">
                        <Icon size={16} />
                        <span className="nav-item-label">{item.label}</span>
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        {showAlarmBadge ? (
                          <span className="nav-badge alert">{activeAlarmCount}</span>
                        ) : (
                          <span className={`nav-badge ${item.badgeType}`}>{item.badge}</span>
                        )}
                        {hasChildren &&
                          (isOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />)}
                      </span>
                    </button>

                    {hasChildren && isOpen && (
                      <div className="nav-children">
                        {item.children.map((sub) => {
                          const isSubActive = isActive && activeSubPage === sub.id;
                          return (
                            <button
                              key={sub.id}
                              type="button"
                              className={`nav-subitem ${isSubActive ? 'active' : ''}`}
                              onClick={() => onSelectTab(item.id, sub.id)}
                            >
                              <span
                                style={{
                                  width: 5,
                                  height: 5,
                                  borderRadius: '50%',
                                  background: isSubActive ? '#22c55e' : '#6c7f75',
                                  flexShrink: 0,
                                }}
                              />
                              <span>{sub.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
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

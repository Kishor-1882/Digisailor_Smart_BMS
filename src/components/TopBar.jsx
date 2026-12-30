import React, { useMemo, useState } from 'react';
import { Building2, AlertTriangle, Radio, ClipboardCheck, Search, BellRing } from 'lucide-react';
import {
  TARGET_VERTICALS,
  SIDEBAR_GROUPS,
  ENERGY_METERS_DETAILED,
  HVAC_CHILLERS,
  HVAC_AHUS,
  UTILITY_EQUIPMENT,
  LIGHTING_ZONES,
} from '../data/bmsData';

export default function TopBar({
  organizations = [],
  selectedOrgId = 'ALL',
  onChangeOrg,
  orgSites = TARGET_VERTICALS,
  selectedVertical,
  onChangeVertical,
  onInjectAnomaly,
  onRequestAssessment,
  onNavigate,
  clockText,
  activeAlarmCount = 0,
  onOpenAlarms,
}) {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);

  const searchIndex = useMemo(() => {
    const items = [];
    SIDEBAR_GROUPS.forEach((g) => {
      g.items.forEach((it) => {
        items.push({ label: it.label, kind: 'Section', tab: it.id, sub: it.defaultSub });
        if (it.children) {
          it.children.forEach((ch) => {
            items.push({ label: `${it.label} › ${ch.label}`, kind: 'Page', tab: it.id, sub: ch.id });
          });
        }
      });
    });
    ENERGY_METERS_DETAILED.forEach((m) =>
      items.push({ label: `${m.id} — ${m.name}`, kind: 'Meter', tab: 'energy', sub: 'metering' })
    );
    HVAC_CHILLERS.forEach((c) =>
      items.push({ label: `${c.id} — ${c.name}`, kind: 'HVAC Plant', tab: 'hvac', sub: 'plant' })
    );
    HVAC_AHUS.forEach((a) =>
      items.push({ label: `${a.id} — ${a.zone}`, kind: 'AHU', tab: 'hvac', sub: 'ahu' })
    );
    UTILITY_EQUIPMENT.forEach((u) =>
      items.push({ label: `${u.id} — ${u.name}`, kind: 'Utility Asset', tab: 'water', sub: 'equipment' })
    );
    LIGHTING_ZONES.forEach((l) =>
      items.push({ label: `${l.id} — ${l.zone}`, kind: 'Lighting', tab: 'lighting', sub: 'zones' })
    );
    return items;
  }, []);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return searchIndex.filter(
      (i) => i.label.toLowerCase().includes(q) || i.kind.toLowerCase().includes(q)
    ).slice(0, 8);
  }, [query, searchIndex]);

  return (
    <header className="topbar">
      <div className="topbar-left">
        <div className="search-input-wrap">
          <Search size={14} className="search-icon" />
          <input
            type="text"
            className="search-input"
            value={query}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 180)}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pages, meters, chillers, AHUs..."
            aria-label="Global Search"
          />
          {focused && matches.length > 0 && (
            <div className="search-dropdown">
              {matches.map((m, idx) => (
                <button
                  key={`${m.label}-${idx}`}
                  type="button"
                  className="search-result-btn"
                  onMouseDown={() => {
                    onNavigate(m.tab, m.sub);
                    setQuery('');
                  }}
                >
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{m.label}</span>
                  <span className="status-badge online" style={{ fontSize: 10 }}>{m.kind}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="facility-select-wrap">
          <Building2 size={15} color="#16a34a" />
          <label htmlFor="org-switcher">Org:</label>
          <select
            id="org-switcher"
            className="facility-select"
            value={selectedOrgId}
            onChange={(e) => onChangeOrg && onChangeOrg(e.target.value)}
          >
            <option value="ALL">All Organizations ({TARGET_VERTICALS.length} sites)</option>
            {organizations.map((org) => (
              <option key={org.id} value={org.id}>
                {org.name} ({org.sites} sites)
              </option>
            ))}
          </select>
        </div>

        <div className="facility-select-wrap">
          <label htmlFor="vertical-switcher">Site:</label>
          <select
            id="vertical-switcher"
            className="facility-select"
            value={selectedVertical.id}
            onChange={(e) => onChangeVertical(e.target.value)}
          >
            {orgSites.map((v) => (
              <option key={v.id} value={v.id}>
                {v.label} — {v.siteName}
              </option>
            ))}
          </select>
        </div>

        <span className="site-meta-chip">
          <Radio size={13} color="#16a34a" />
          <span className="mono">{selectedVertical.connectedPoints}</span>
          <span>•</span>
          <span className="mono">{clockText}</span>
        </span>
      </div>

      <div className="topbar-actions">
        <button
          type="button"
          className="btn btn-outline"
          onClick={onOpenAlarms}
          title="Open System Alarms"
          style={{ position: 'relative', padding: '7px 11px' }}
        >
          <BellRing size={15} color={activeAlarmCount > 0 ? '#dc2626' : '#15803d'} />
          {activeAlarmCount > 0 && (
            <span
              className="mono"
              style={{
                background: '#dc2626',
                color: '#ffffff',
                fontSize: 10,
                fontWeight: 800,
                borderRadius: 999,
                padding: '1px 6px',
                marginLeft: 2,
              }}
            >
              {activeAlarmCount}
            </span>
          )}
        </button>
        <button type="button" className="btn btn-danger-soft" onClick={onInjectAnomaly}>
          <AlertTriangle size={14} />
          Simulate Anomaly
        </button>
        <button type="button" className="btn btn-primary" onClick={onRequestAssessment}>
          <ClipboardCheck size={14} />
          Request Assessment
        </button>
      </div>
    </header>
  );
}

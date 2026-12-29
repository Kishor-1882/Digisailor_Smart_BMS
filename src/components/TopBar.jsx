import React from 'react';
import { Building2, AlertTriangle, Radio, ClipboardCheck } from 'lucide-react';
import { TARGET_VERTICALS } from '../data/bmsData';

export default function TopBar({
  selectedVertical,
  onChangeVertical,
  onInjectAnomaly,
  onRequestAssessment,
  clockText,
}) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <div className="facility-select-wrap">
          <Building2 size={15} color="#16a34a" />
          <label htmlFor="vertical-switcher">Facility Profile:</label>
          <select
            id="vertical-switcher"
            className="facility-select"
            value={selectedVertical.id}
            onChange={(e) => onChangeVertical(e.target.value)}
          >
            {TARGET_VERTICALS.map((v) => (
              <option key={v.id} value={v.id}>
                {v.label} — {v.siteName}
              </option>
            ))}
          </select>
        </div>

        <span className="site-meta-chip">
          <Radio size={13} color="#16a34a" />
          <span>{selectedVertical.location}</span>
          <span>•</span>
          <span className="mono">{selectedVertical.connectedPoints}</span>
          <span>•</span>
          <span className="mono">{clockText}</span>
        </span>
      </div>

      <div className="topbar-actions">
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

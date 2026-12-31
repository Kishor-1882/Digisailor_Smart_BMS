import React, { useState } from 'react';

export function DonutChart({ title, subtitle, segments, centerLabel, centerValue }) {
  const total = segments.reduce((sum, s) => sum + s.value, 0) || 1;
  const radius = 54;
  const strokeWidth = 18;
  const circumference = 2 * Math.PI * radius;
  let cumulative = 0;

  return (
    <div className="section-card" style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div>
        <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--text-primary)' }}>{title}</div>
        {subtitle && (
          <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>{subtitle}</div>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap', flex: 1 }}>
        <div style={{ position: 'relative', width: 140, height: 140, flexShrink: 0 }}>
          <svg viewBox="0 0 140 140" width="140" height="140" style={{ transform: 'rotate(-90deg)' }}>
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke="#edf4ef"
              strokeWidth={strokeWidth}
            />
            {segments.map((seg) => {
              const frac = seg.value / total;
              const dash = frac * circumference;
              const offset = -cumulative * circumference;
              cumulative += frac;
              return (
                <circle
                  key={seg.label}
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${dash} ${circumference}`}
                  strokeDashoffset={offset}
                  strokeLinecap="butt"
                />
              );
            })}
          </svg>
          {(centerValue !== undefined || centerLabel) && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                pointerEvents: 'none',
              }}
            >
              <span className="mono" style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-primary)' }}>
                {centerValue}
              </span>
              {centerLabel && (
                <span style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>
                  {centerLabel}
                </span>
              )}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 7, flex: 1, minWidth: 160 }}>
          {segments.map((seg) => (
            <div
              key={seg.label}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, fontSize: 12 }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)' }}>
                <span className="dot-swatch" style={{ background: seg.color }} />
                {seg.label}
              </span>
              <span className="mono" style={{ fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>
                {seg.displayValue ?? seg.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function HorizontalBarList({ title, subtitle, items, maxValue = 100, unit = '' }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  return (
    <div className="section-card" style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div>
        <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--text-primary)' }}>{title}</div>
        {subtitle && (
          <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>{subtitle}</div>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {items.map((item, idx) => {
          const pct = Math.min(100, Math.round((item.value / maxValue) * 100));
          const display = item.displayValue || `${item.value}${unit}`;
          return (
            <div
              key={item.label}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 5, cursor: 'default' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{item.label}</span>
                <span className="mono" style={{ fontWeight: 700, color: item.color || 'var(--text-primary)' }}>
                  {display}
                </span>
              </div>
              <div className="progress-track" style={{ height: 9 }}>
                <div
                  className="progress-fill"
                  style={{
                    width: `${pct}%`,
                    background: item.color || 'var(--accent-strong)',
                  }}
                />
              </div>
              {hoveredIdx === idx && (
                <div
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: -30,
                    background: '#0f172a',
                    color: '#f8fafc',
                    fontSize: 11,
                    fontWeight: 600,
                    padding: '4px 9px',
                    borderRadius: 6,
                    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.2)',
                    pointerEvents: 'none',
                    zIndex: 10,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {item.label}: <span className="mono">{display}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

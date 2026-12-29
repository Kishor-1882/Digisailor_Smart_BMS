import React, { useState } from 'react';
import {
  Zap,
  Gauge,
  IndianRupee,
  Sun,
  BatteryCharging,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Activity,
  BarChart3,
  Cpu,
  ShieldAlert,
  Search,
} from 'lucide-react';
import { DonutChart, HorizontalBarList } from '../components/AnalyticsCharts';
import Pagination from '../components/Pagination';
import {
  ENERGY_24H_PROFILE,
  ENERGY_7D_PROFILE,
  ENERGY_30D_PROFILE,
  ENERGY_METERS_DETAILED,
  COST_CENTRES,
  TOD_TARIFF_BREAKDOWN,
  SOLAR_STRINGS,
  AI_ENERGY_INSIGHTS,
} from '../data/bmsData';

export default function EnergyIntelligenceView({
  vertical,
  liveTickOffset,
  activeSubPage = 'load',
  onChangeSubPage,
}) {
  const subTab = activeSubPage;
  const setSubTab = (next) => {
    if (onChangeSubPage) onChangeSubPage(next);
  };
  const [baselineWindow, setBaselineWindow] = useState('30d');
  const [detectWindow, setDetectWindow] = useState('2h');
  const [unitPrice, setUnitPrice] = useState(8);
  const [timeframe, setTimeframe] = useState('24h');
  const [showBaseline, setShowBaseline] = useState(true);
  const [showSolar, setShowSolar] = useState(true);
  const [selectedIdx, setSelectedIdx] = useState(6);
  const [selectedMeterId, setSelectedMeterId] = useState('MDB-01');
  const [meterFilter, setMeterFilter] = useState('all');
  const [meterSearch, setMeterSearch] = useState('');
  const [meterPage, setMeterPage] = useState(1);
  const [insightFilter, setInsightFilter] = useState('All');
  const [actionStates, setActionStates] = useState({});
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const anomalyMeters = ENERGY_METERS_DETAILED.filter((m) => m.status === 'Anomaly');

  const scaleFactor = vertical.kpis.powerKw / 642;
  const solarScale = vertical.kpis.solarKw / 154;
  const priceScale = unitPrice / 8;

  // Pick timeframe dataset
  const rawSeries =
    timeframe === '24h'
      ? ENERGY_24H_PROFILE.map((p) => ({
          label: p.hour,
          load: p.load,
          baseline: p.baseline,
          solar: p.solar,
          extra: `${p.period} (₹${p.tariff.toFixed(2)}/kWh)`,
          isPeak: p.period === 'Peak',
        }))
      : timeframe === '7d'
      ? ENERGY_7D_PROFILE.map((p) => ({
          label: p.label,
          load: p.load,
          baseline: p.baseline,
          solar: p.solar,
          extra: `Peak Demand: ${Math.round(p.peakKva * scaleFactor)} kVA`,
          isPeak: false,
        }))
      : ENERGY_30D_PROFILE.map((p) => ({
          label: p.label,
          load: p.load,
          baseline: p.baseline,
          solar: p.solar,
          extra: `Max Demand: ${Math.round(p.peakKva * scaleFactor)} kVA`,
          isPeak: false,
        }));

  const scaledProfile = rawSeries.map((pt) => ({
    ...pt,
    load: Math.round(pt.load * scaleFactor),
    baseline: Math.round(pt.baseline * scaleFactor),
    solar: Math.round(pt.solar * solarScale),
  }));

  const safeIdx = Math.min(selectedIdx, scaledProfile.length - 1);
  const activePoint = scaledProfile[safeIdx] || scaledProfile[0];
  const maxVal = Math.max(...scaledProfile.map((p) => Math.max(p.load, p.baseline))) * 1.12;

  const selectedMeter =
    ENERGY_METERS_DETAILED.find((m) => m.id === selectedMeterId) || ENERGY_METERS_DETAILED[0];

  const filteredMeters = ENERGY_METERS_DETAILED.filter((m) => {
    const matchesTab =
      meterFilter === 'all'
        ? true
        : meterFilter === 'anomaly'
        ? m.status === 'Anomaly'
        : ['SOL-01', 'BESS-01', 'DG-01'].includes(m.id);
    const q = meterSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      m.id.toLowerCase().includes(q) ||
      m.name.toLowerCase().includes(q) ||
      m.zone.toLowerCase().includes(q) ||
      m.protocol.toLowerCase().includes(q);
    return matchesTab && matchesSearch;
  });

  const handleAssignAction = (id) => {
    setActionStates((prev) => {
      const current = prev[id] || 'open';
      const next = current === 'open' ? 'assigned' : current === 'assigned' ? 'verified' : 'open';
      return { ...prev, [id]: next };
    });
  };

  // SVG dimensions (1:1 scale with wide container so text & dots stay crisp and compact)
  const width = 1120;
  const height = 190;
  const padL = 42;
  const padR = 18;
  const padT = 14;
  const padB = 24;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const stepX = scaledProfile.length > 1 ? plotW / (scaledProfile.length - 1) : plotW;

  const getCoords = (key) =>
    scaledProfile.map((pt, idx) => ({
      x: padL + idx * stepX,
      y: padT + plotH - (pt[key] / maxVal) * plotH,
    }));

  const buildSmoothPath = (pts) => {
    if (pts.length === 0) return '';
    if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i += 1) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const cx = (p0.x + p1.x) / 2;
      d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return d;
  };

  const loadCoords = getCoords('load');
  const baseCoords = getCoords('baseline');
  const solarCoords = getCoords('solar');

  const loadLinePath = buildSmoothPath(loadCoords);
  const loadAreaPath = `${loadLinePath} L ${loadCoords[loadCoords.length - 1].x} ${padT + plotH} L ${loadCoords[0].x} ${padT + plotH} Z`;
  const baseLinePath = buildSmoothPath(baseCoords);
  const solarLinePath = buildSmoothPath(solarCoords);
  const solarAreaPath = `${solarLinePath} L ${solarCoords[solarCoords.length - 1].x} ${padT + plotH} L ${solarCoords[0].x} ${padT + plotH} Z`;

  const liveDemandKw = Math.round(vertical.kpis.powerKw + liveTickOffset);
  const demandPct = Math.min(100, Math.round((liveDemandKw / vertical.kpis.peakKw) * 100));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      {/* Header & Brochure Banner */}
      <section className="section-card">
        <div className="section-header" style={{ marginBottom: 16 }}>
          <div>
            <div className="section-eyebrow">02 / ENERGY INTELLIGENCE</div>
            <h1 className="section-title" style={{ fontSize: 26 }}>
              See where every unit of energy goes.
            </h1>
            <p className="section-subtitle">
              Capture consumption at building, department and equipment level. Turn metering data
              into operational and financial decisions.
            </p>
          </div>
          <span className="status-badge online">● {vertical.siteName}</span>
        </div>

        <div className="callout-banner">
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#ffffff' }}>
              Make energy visible and actionable.
            </div>
            <div style={{ fontSize: 13, color: '#b7cec2', marginTop: 2 }}>
              Set baselines, monitor trends, assign actions and verify the impact of improvements.
            </div>
          </div>
          <div style={{ display: 'flex', gap: 20, fontSize: 12.5 }}>
            <div>
              <div style={{ color: '#9eb5a9' }}>Today&apos;s Total</div>
              <div className="mono" style={{ fontWeight: 700, fontSize: 15 }}>
                {vertical.kpis.todayKwh.toLocaleString()} kWh
              </div>
            </div>
            <div>
              <div style={{ color: '#9eb5a9' }}>vs. Baseline</div>
              <div className="mono" style={{ fontWeight: 700, fontSize: 15, color: '#86efac' }}>
                {vertical.kpis.baselineDiff}
              </div>
            </div>
            <div>
              <div style={{ color: '#9eb5a9' }}>Active Meters</div>
              <div className="mono" style={{ fontWeight: 700, fontSize: 15 }}>
                {ENERGY_METERS_DETAILED.length} Points
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Anomaly Alert Banner */}
      {!bannerDismissed && anomalyMeters.length > 0 && (
        <section
          style={{
            background: '#fff7ed',
            border: '1px solid #fdba74',
            borderLeft: '5px solid #ea580c',
            borderRadius: '12px',
            padding: '14px 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '14px',
            flexWrap: 'wrap',
          }}
          role="alert"
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 9,
                background: 'rgba(234, 88, 12, 0.14)',
                color: '#c2410c',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <ShieldAlert size={20} />
            </div>
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 700, color: '#9a3412' }}>
                {anomalyMeters.length} Active Energy Anomaly Detected —{' '}
                {anomalyMeters.map((m) => `${m.id} (${m.name})`).join(', ')}
              </div>
              <div style={{ fontSize: 12.5, color: '#7c2d12', marginTop: 2 }}>
                Off-hours baseload averaged 34.2 kW vs. 20.0 kW configured baseline (+14.2 kW).
                Verify floor DB schedule interlock.
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="btn btn-primary"
              style={{ background: '#c2410c' }}
              onClick={() => {
                setSubTab('metering');
                setMeterFilter('anomaly');
                setSelectedMeterId(anomalyMeters[0].id);
              }}
            >
              Inspect Anomaly <ArrowRight size={14} />
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setBannerDismissed(true)}
            >
              Dismiss
            </button>
          </div>
        </section>
      )}

      {/* Persistent 4 Energy KPI Cards */}
      <section className="kpi-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Real-Time Demand</span>
            <span className="kpi-icon"><Zap size={16} /></span>
          </div>
          <div className="kpi-value mono">{liveDemandKw.toLocaleString()} kW</div>
          <div className="kpi-sub">
            {demandPct}% of {vertical.kpis.peakKw} kW Contract Peak
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Power Quality &amp; PF</span>
            <span className="kpi-icon"><Gauge size={16} /></span>
          </div>
          <div className="kpi-value mono">0.98 PF</div>
          <div className="kpi-sub good">415 V L-L • 50.02 Hz • THD 2.1%</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Price per 1 kWh</span>
            <span className="kpi-icon"><IndianRupee size={16} /></span>
          </div>
          <div className="kpi-value mono">₹{Number(unitPrice).toFixed(2)} / kWh</div>
          <div className="kpi-sub">
            Peak ₹{(10.4 * priceScale).toFixed(2)} • Off-Peak ₹{(6.2 * priceScale).toFixed(2)}
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Renewable &amp; BESS</span>
            <span className="kpi-icon"><Sun size={16} /></span>
          </div>
          <div className="kpi-value mono">{vertical.kpis.solarPct}% Offset</div>
          <div className="kpi-sub good">{vertical.kpis.solarKw} kW Solar • BESS 76% SoC</div>
        </div>
      </section>

      {/* SUB-TAB: POWER METER ANOMALY DETECTION (NexRev-style Analytics) */}
      {subTab === 'anomaly' && (
        <>
          <section className="threshold-bar">
            <div>
              <div className="section-eyebrow" style={{ marginBottom: 2 }}>POWER METER ANOMALY DETECTION</div>
              <div style={{ fontSize: 13.5, fontWeight: 700 }}>
                Baseline &amp; Detection Window Configuration
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>
                Baseline:{' '}
                <select
                  className="threshold-input"
                  style={{ width: 'auto' }}
                  value={baselineWindow}
                  onChange={(e) => setBaselineWindow(e.target.value)}
                >
                  <option value="30d">30 Days</option>
                  <option value="14d">14 Days</option>
                  <option value="7d">7 Days</option>
                </select>
              </label>
              <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>
                Window:{' '}
                <select
                  className="threshold-input"
                  style={{ width: 'auto' }}
                  value={detectWindow}
                  onChange={(e) => setDetectWindow(e.target.value)}
                >
                  <option value="2h">2 Hours</option>
                  <option value="4h">4 Hours</option>
                  <option value="24h">24 Hours</option>
                </select>
              </label>
            </div>
          </section>

          <section className="kpi-grid">
            <div className="kpi-card">
              <div className="kpi-label">Total Anomalies</div>
              <div className="kpi-value mono">13</div>
              <div className="kpi-sub">1 meter flagged (MDB-03)</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Critical / High</div>
              <div className="kpi-value mono" style={{ color: '#dc2626' }}>9</div>
              <div className="kpi-sub">3 critical + 6 high</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Avg Anomaly Score</div>
              <div className="kpi-value mono" style={{ color: 'var(--accent-strong)' }}>2.58</div>
              <div className="kpi-sub">Max: 4.79 / 5.0</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Avg Power Deviation</div>
              <div className="kpi-value mono" style={{ color: '#dc2626' }}>64.4%</div>
              <div className="kpi-sub">From {baselineWindow} baseline</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Avg Voltage Deviation</div>
              <div className="kpi-value mono" style={{ color: 'var(--accent-strong)' }}>0.23%</div>
              <div className="kpi-sub">Within nominal band</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Top Source</div>
              <div className="kpi-value" style={{ fontSize: 17 }}>Power Factor</div>
              <div className="kpi-sub">7 occurrences</div>
            </div>
          </section>

          <section className="analytics-3col">
            <DonutChart
              title="Severity Distribution"
              subtitle={`Window: ${detectWindow} • Baseline: ${baselineWindow}`}
              centerValue="13"
              centerLabel="Events"
              segments={[
                { label: 'Critical', value: 3, color: '#ef4444' },
                { label: 'High', value: 6, color: '#f97316' },
                { label: 'Medium', value: 4, color: '#eab308' },
              ]}
            />
            <DonutChart
              title="Anomaly Source Distribution"
              subtitle="Root electrical parameter breakdown"
              centerValue="4"
              centerLabel="Sources"
              segments={[
                { label: 'Power Factor', value: 7, color: '#3b82f6' },
                { label: 'Power Demand', value: 3, color: '#f97316' },
                { label: 'Current', value: 2, color: '#22c55e' },
                { label: 'Voltage', value: 1, color: '#a855f7' },
              ]}
            />
            <HorizontalBarList
              title="Top Devices by Anomaly Score"
              subtitle="Max Anomaly Score (0 – 5.0 scale)"
              maxValue={5}
              items={[
                { label: 'MDB-03 • Lighting & Floor DBs', value: 4.79, displayValue: '4.79', color: '#f97316' },
                { label: 'MDB-02 • HVAC Chiller Plant', value: 1.85, displayValue: '1.85', color: '#22c55e' },
                { label: 'PMP-01 • Domestic & Chilled Pumps', value: 1.22, displayValue: '1.22', color: '#22c55e' },
                { label: 'LFT-01 • Passenger Lifts', value: 0.94, displayValue: '0.94', color: '#22c55e' },
              ]}
            />
          </section>
        </>
      )}

      {/* SUB-TAB 1: LOAD & AI INSIGHTS */}
      {subTab === 'load' && (
        <>
          <section className="section-card" style={{ padding: '18px 20px' }}>
            <div className="section-header" style={{ marginBottom: 12 }}>
              <div>
                <div className="section-eyebrow" style={{ fontSize: 10 }}>DEMAND &amp; BASELINE TRACKING</div>
                <h2 className="section-title" style={{ fontSize: 17 }}>
                  Load Curve vs. Configured Baseline &amp; Solar
                </h2>
                <p className="section-subtitle" style={{ fontSize: 12 }}>
                  Switch between 24-hour, 7-day and 30-day horizons; hover or click any point to inspect.
                </p>
              </div>
              <div className="chart-controls">
                <div className="filter-tabs">
                  {[
                    { id: '24h', label: '24 Hours' },
                    { id: '7d', label: '7 Days' },
                    { id: '30d', label: '30 Days' },
                  ].map((tf) => (
                    <button
                      key={tf.id}
                      type="button"
                      className={`filter-tab ${timeframe === tf.id ? 'active' : ''}`}
                      onClick={() => {
                        setTimeframe(tf.id);
                        setSelectedIdx(0);
                      }}
                    >
                      {tf.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className={`toggle-chip ${showBaseline ? 'active' : ''}`}
                  onClick={() => setShowBaseline((v) => !v)}
                >
                  <span className="dot-swatch" style={{ background: '#64748b' }} />
                  Baseline
                </button>
                <button
                  type="button"
                  className={`toggle-chip ${showSolar ? 'active' : ''}`}
                  onClick={() => setShowSolar((v) => !v)}
                >
                  <span className="dot-swatch" style={{ background: '#f59e0b' }} />
                  Solar
                </button>
              </div>
            </div>

            <div className="chart-wrap">
              <svg
                viewBox={`0 0 ${width} ${height}`}
                style={{ width: '100%', minWidth: 600, height: 'auto', display: 'block' }}
              >
                <defs>
                  <linearGradient id="loadAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#16a34a" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#16a34a" stopOpacity="0.02" />
                  </linearGradient>
                  <linearGradient id="solarAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.02" />
                  </linearGradient>
                </defs>

                {/* Peak tariff vertical bands */}
                {scaledProfile.map((pt, idx) => {
                  if (!pt.isPeak) return null;
                  const xCenter = padL + idx * stepX;
                  const bandW = stepX * 0.72;
                  return (
                    <rect
                      key={`peak-${pt.label}`}
                      x={Math.max(padL, xCenter - bandW / 2)}
                      y={padT}
                      width={Math.min(bandW, width - padR - Math.max(padL, xCenter - bandW / 2))}
                      height={plotH}
                      fill="rgba(245, 158, 11, 0.07)"
                      rx="4"
                    />
                  );
                })}

                {/* Horizontal grid lines */}
                {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                  const y = padT + plotH * (1 - frac);
                  const val = Math.round(maxVal * frac);
                  return (
                    <g key={frac}>
                      <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="#e5eee8" strokeWidth="1" />
                      <text x={padL - 8} y={y + 3} textAnchor="end" fontSize="9" fill="#6c7f75">
                        {val.toLocaleString()}
                      </text>
                    </g>
                  );
                })}

                {/* Solar area & line */}
                {showSolar && (
                  <>
                    <path d={solarAreaPath} fill="url(#solarAreaGrad)" />
                    <path d={solarLinePath} fill="none" stroke="#f59e0b" strokeWidth="1.75" />
                  </>
                )}

                {/* Configured Baseline dashed line */}
                {showBaseline && (
                  <path
                    d={baseLinePath}
                    fill="none"
                    stroke="#64748b"
                    strokeWidth="1.5"
                    strokeDasharray="5 4"
                  />
                )}

                {/* Actual Load gradient area & smooth line */}
                <path d={loadAreaPath} fill="url(#loadAreaGrad)" />
                <path d={loadLinePath} fill="none" stroke="#16a34a" strokeWidth="2.25" />

                {/* Interactive vertical crosshair & data points */}
                {scaledProfile.map((pt, idx) => {
                  const x = loadCoords[idx].x;
                  const yLoad = loadCoords[idx].y;
                  const yBase = baseCoords[idx].y;
                  const ySolar = solarCoords[idx].y;
                  const isSelected = idx === safeIdx;

                  return (
                    <g
                      key={pt.label}
                      style={{ cursor: 'pointer' }}
                      onClick={() => setSelectedIdx(idx)}
                      onMouseEnter={() => setSelectedIdx(idx)}
                    >
                      {/* Invisible wide hit target */}
                      <rect
                        x={x - stepX / 2}
                        y={padT}
                        width={stepX}
                        height={plotH + padB}
                        fill="transparent"
                      />

                      {isSelected && (
                        <line
                          x1={x}
                          y1={padT}
                          x2={x}
                          y2={padT + plotH}
                          stroke="#16a34a"
                          strokeWidth="1.5"
                          strokeDasharray="3 3"
                        />
                      )}

                      {showBaseline && isSelected && (
                        <circle cx={x} cy={yBase} r="3.2" fill="#64748b" stroke="#ffffff" strokeWidth="1.2" />
                      )}

                      {showSolar && pt.solar > 0 && isSelected && (
                        <circle cx={x} cy={ySolar} r="3.2" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.2" />
                      )}

                      <circle
                        cx={x}
                        cy={yLoad}
                        r={isSelected ? 4 : 2.2}
                        fill={isSelected ? '#15803d' : '#22c55e'}
                        stroke="#ffffff"
                        strokeWidth={isSelected ? 1.8 : 1}
                      />

                      <text
                        x={x}
                        y={height - 6}
                        textAnchor="middle"
                        fontSize="9"
                        fontWeight={isSelected ? '700' : '500'}
                        fill={isSelected ? '#0f1f18' : '#6c7f75'}
                      >
                        {pt.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="chart-tooltip-bar" style={{ fontSize: 12, padding: '8px 12px', marginTop: 8 }}>
              <div>
                <strong>{activePoint.label}:</strong>{' '}
                <span className="mono">{activePoint.load.toLocaleString()}</span>{' '}
                {timeframe === '24h' ? 'kW' : 'kWh'} actual vs.{' '}
                <span className="mono">{activePoint.baseline.toLocaleString()}</span> baseline
              </div>
              <div>
                <strong>Solar:</strong>{' '}
                <span className="mono">{activePoint.solar.toLocaleString()}</span>{' '}
                {timeframe === '24h' ? 'kW' : 'kWh'}
              </div>
              <div>
                <strong>Context:</strong> {activePoint.extra}
              </div>
            </div>
          </section>

          <section className="section-card">
            <div className="section-header">
              <div>
                <div className="section-eyebrow">AI CONSUMPTION INSIGHTS</div>
                <h2 className="section-title">Abnormal Baseload, Demand Spikes &amp; Action Tracking</h2>
                <p className="section-subtitle">
                  Detect abnormal baseload, demand spikes and recurring consumption patterns.
                </p>
              </div>
              <div className="filter-tabs">
                {['All', 'High', 'Medium', 'Low'].map((sev) => (
                  <button
                    key={sev}
                    type="button"
                    className={`filter-tab ${insightFilter === sev ? 'active' : ''}`}
                    onClick={() => setInsightFilter(sev)}
                  >
                    {sev}
                  </button>
                ))}
              </div>
            </div>

            <div className="insights-grid">
              {AI_ENERGY_INSIGHTS.filter(
                (item) => insightFilter === 'All' || item.severity === insightFilter
              ).map((item) => {
                const state = actionStates[item.id] || 'open';
                return (
                  <div key={item.id} className={`insight-card ${item.severity}`}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className={`status-badge ${item.severity === 'High' ? 'warn' : 'online'}`}>
                        <AlertCircle size={11} /> {item.severity} Priority
                      </span>
                      <span className="mono" style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent-strong)' }}>
                        Est. {item.savingKwh} ({item.savingInr})
                      </span>
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>{item.title}</div>
                    <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>{item.detail}</div>
                    <div style={{ fontSize: 12, background: 'var(--bg-sage)', padding: '8px 10px', borderRadius: 6 }}>
                      <strong>Action:</strong> {item.recommendation}
                    </div>
                    <button
                      type="button"
                      className={`btn ${state === 'open' ? 'btn-primary' : 'btn-outline'}`}
                      style={{ justifyContent: 'center', marginTop: 'auto' }}
                      onClick={() => handleAssignAction(item.id)}
                    >
                      {state === 'open' && (
                        <>
                          Assign Action <ArrowRight size={14} />
                        </>
                      )}
                      {state === 'assigned' && 'Assigned to Facility Team (Click to Verify)'}
                      {state === 'verified' && (
                        <>
                          <CheckCircle2 size={14} color="#16a34a" /> Improvement Verified
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}

      {/* SUB-TAB 2: 3-PHASE SUB-METERING & POWER QUALITY */}
      {subTab === 'metering' && (
        <section className="ops-grid">
          <div className="section-card">
            <div className="section-header">
              <div>
                <div className="section-eyebrow">REAL-TIME ENERGY MONITORING</div>
                <h2 className="section-title">Equipment &amp; Feeder Meters</h2>
                <p className="section-subtitle">
                  Click any meter row to inspect live 3-phase voltage, current, THD and power factor.
                </p>
              </div>
            </div>
            <div className="table-toolbar">
              <div className="search-input-wrap">
                <Search size={14} className="search-icon" />
                <input
                  type="text"
                  className="search-input"
                  value={meterSearch}
                  onChange={(e) => {
                    setMeterSearch(e.target.value);
                    setMeterPage(1);
                  }}
                  placeholder="Search meter ID, feeder, zone, protocol..."
                />
              </div>
              <div className="filter-tabs">
                {[
                  { id: 'all', label: 'All (11)' },
                  { id: 'anomaly', label: 'Anomalies' },
                  { id: 'renewables', label: 'Solar / BESS / DG' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    className={`filter-tab ${meterFilter === f.id ? 'active' : ''}`}
                    onClick={() => {
                      setMeterFilter(f.id);
                      setMeterPage(1);
                    }}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Meter</th>
                    <th>Feeder / Panel</th>
                    <th>kWh</th>
                    <th>kW</th>
                    <th>PF</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMeters
                    .slice((meterPage - 1) * 6, meterPage * 6)
                    .map((m) => (
                    <tr
                      key={m.id}
                      className={`meter-row-clickable ${selectedMeter.id === m.id ? 'selected' : ''}`}
                      onClick={() => setSelectedMeterId(m.id)}
                    >
                      <td className="mono" style={{ fontWeight: 700 }}>{m.id}</td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{m.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                          {m.zone} • {m.protocol}
                        </div>
                      </td>
                      <td className="mono">{Math.round(m.kwh * scaleFactor).toLocaleString()}</td>
                      <td className="mono">{Math.round(m.kw * scaleFactor)}</td>
                      <td className="mono">{m.pf.toFixed(2)}</td>
                      <td>
                        <span className={`status-badge ${m.status === 'Anomaly' ? 'warn' : 'online'}`}>
                          ● {m.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              totalItems={filteredMeters.length}
              pageSize={6}
              currentPage={meterPage}
              onPageChange={setMeterPage}
            />
          </div>

          {/* 3-Phase Live Drill-Down Inspector */}
          <div className="section-card">
            <div className="section-header">
              <div>
                <div className="section-eyebrow">3-PHASE LIVE INSPECTOR</div>
                <h2 className="section-title">
                  {selectedMeter.id} — {selectedMeter.name}
                </h2>
                <p className="section-subtitle">
                  {selectedMeter.zone} • Protocol: <span className="mono">{selectedMeter.protocol}</span>
                </p>
              </div>
              <span className={`status-badge ${selectedMeter.status === 'Anomaly' ? 'warn' : 'online'}`}>
                ● {selectedMeter.status}
              </span>
            </div>

            <div className="phase-grid" style={{ marginBottom: 16 }}>
              <div className="phase-card">
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)' }}>PHASE L1 (R)</div>
                <div className="mono" style={{ fontSize: 18, fontWeight: 800, marginTop: 4 }}>
                  {selectedMeter.phases.l1V} V
                </div>
                <div className="mono" style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                  {Math.round(selectedMeter.phases.l1A * scaleFactor)} A
                </div>
              </div>
              <div className="phase-card">
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)' }}>PHASE L2 (Y)</div>
                <div className="mono" style={{ fontSize: 18, fontWeight: 800, marginTop: 4 }}>
                  {selectedMeter.phases.l2V} V
                </div>
                <div className="mono" style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                  {Math.round(selectedMeter.phases.l2A * scaleFactor)} A
                </div>
              </div>
              <div className="phase-card">
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)' }}>PHASE L3 (B)</div>
                <div className="mono" style={{ fontSize: 18, fontWeight: 800, marginTop: 4 }}>
                  {selectedMeter.phases.l3V} V
                </div>
                <div className="mono" style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                  {Math.round(selectedMeter.phases.l3A * scaleFactor)} A
                </div>
              </div>
            </div>

            <div className="hero-site-specs">
              <div className="phase-card">
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Apparent / Reactive</div>
                <div className="mono" style={{ fontSize: 15, fontWeight: 700, marginTop: 2 }}>
                  {Math.round(selectedMeter.kva * scaleFactor)} kVA / {Math.round(selectedMeter.kvar * scaleFactor)} kVAR
                </div>
              </div>
              <div className="phase-card">
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Frequency &amp; Harmonics</div>
                <div className="mono" style={{ fontSize: 15, fontWeight: 700, marginTop: 2 }}>
                  {selectedMeter.hz.toFixed(2)} Hz • THD {selectedMeter.thd}%
                </div>
              </div>
            </div>

            {selectedMeter.status === 'Anomaly' && (
              <div
                style={{
                  marginTop: 14,
                  padding: '10px 12px',
                  borderRadius: 8,
                  background: 'var(--warning-soft)',
                  fontSize: 12,
                  color: '#92400e',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <ShieldAlert size={16} />
                <span>
                  <strong>AI Flag:</strong> Off-hours baseload elevated (+14.2 kW). Review floor DB schedule.
                </span>
              </div>
            )}
          </div>
        </section>
      )}

      {/* SUB-TAB 3: TARIFF & COST CENTRES */}
      {subTab === 'tariff' && (
        <>
          <section className="threshold-bar">
            <div>
              <div className="section-eyebrow" style={{ marginBottom: 2 }}>UTILITY TARIFF SETTING</div>
              <div style={{ fontSize: 13.5, fontWeight: 700 }}>
                Set Price for 1 kWh (Updates department &amp; ToD cost calculations live)
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>
                1 kWh Price (₹):{' '}
                <input
                  type="number"
                  step="0.5"
                  min="1"
                  max="50"
                  className="threshold-input"
                  value={unitPrice}
                  onChange={(e) => setUnitPrice(Math.max(1, Number(e.target.value) || 1))}
                />
              </label>
              <div className="filter-tabs">
                {[6, 8, 10, 12].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className={`filter-tab ${unitPrice === preset ? 'active' : ''}`}
                    onClick={() => setUnitPrice(preset)}
                  >
                    ₹{preset}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="ops-grid">
          <div className="section-card">
            <div className="section-header">
              <div>
                <div className="section-eyebrow">COST &amp; TARIFF ANALYTICS</div>
                <h2 className="section-title">Department / Cost-Centre Allocation</h2>
                <p className="section-subtitle">
                  Compare tariff periods, peak demand and cost by site or cost centre.
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {COST_CENTRES.map((cc) => {
                const scaledKwh = Math.round(cc.kwh * scaleFactor);
                const peakInr = Math.round(cc.peakCost * scaleFactor * priceScale);
                const offPeakInr = Math.round(cc.offPeakCost * scaleFactor * priceScale);
                const totalInr = peakInr + offPeakInr;
                return (
                  <div key={cc.name} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                      <span style={{ fontWeight: 600 }}>{cc.name}</span>
                      <span className="mono" style={{ fontWeight: 700 }}>
                        {scaledKwh.toLocaleString()} kWh • ₹{totalInr.toLocaleString()}
                      </span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${cc.share}%` }} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: 'var(--text-muted)' }}>
                      <span>{cc.share}% of total facility consumption</span>
                      <span>
                        Peak: ₹{peakInr.toLocaleString()} • Off-Peak: ₹{offPeakInr.toLocaleString()}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="section-card">
            <div className="section-header">
              <div>
                <div className="section-eyebrow">TIME-OF-DAY (ToD) TARIFF</div>
                <h2 className="section-title">Tariff Period Split &amp; Demand Guard</h2>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 18 }}>
              {TOD_TARIFF_BREAKDOWN.map((t) => {
                const kwhScaled = Math.round(t.kwh * scaleFactor);
                const adjustedRate = t.rate * priceScale;
                const costScaled = Math.round(kwhScaled * adjustedRate);
                return (
                  <div key={t.period} className="phase-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600 }}>
                      <span>{t.period}</span>
                      <span className="mono">₹{adjustedRate.toFixed(2)}/kWh</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                      <span className="mono">{kwhScaled.toLocaleString()} kWh ({t.share}%)</span>
                      <span className="mono" style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                        ₹{costScaled.toLocaleString()}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="phase-card" style={{ background: '#0d1e17', color: '#ffffff' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 11.5, color: '#9eb5a9' }}>Contract Demand Headroom</div>
                  <div className="mono" style={{ fontSize: 18, fontWeight: 800, marginTop: 2 }}>
                    {liveDemandKw} / {vertical.kpis.peakKw} kW ({demandPct}%)
                  </div>
                </div>
                <Activity size={24} color="#22c55e" />
              </div>
            </div>
          </div>
          </section>
        </>
      )}

      {/* SUB-TAB 4: SOLAR, BESS & DG INTEGRATION */}
      {subTab === 'renewables' && (
        <section className="ops-grid">
          <div className="section-card">
            <div className="section-header">
              <div>
                <div className="section-eyebrow">RENEWABLE INTEGRATION</div>
                <h2 className="section-title">Solar Inverter Strings &amp; Yield</h2>
                <p className="section-subtitle">
                  Compare solar generation, grid consumption and battery performance where available.
                </p>
              </div>
            </div>

            <table className="data-table">
              <thead>
                <tr>
                  <th>Inverter / Array</th>
                  <th>Capacity</th>
                  <th>Live kW</th>
                  <th>Today kWh</th>
                  <th>Eff.</th>
                </tr>
              </thead>
              <tbody>
                {SOLAR_STRINGS.map((s) => (
                  <tr key={s.stringId}>
                    <td style={{ fontWeight: 600 }}>{s.stringId}</td>
                    <td className="mono">{Math.round(s.capacityKw * solarScale)} kWp</td>
                    <td className="mono" style={{ color: 'var(--accent-strong)', fontWeight: 700 }}>
                      {Math.round(s.liveKw * solarScale)} kW
                    </td>
                    <td className="mono">{Math.round(s.yieldToday * solarScale)} kWh</td>
                    <td className="mono">{s.efficiency}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="section-card">
            <div className="section-header">
              <div>
                <div className="section-eyebrow">STORAGE &amp; BACKUP</div>
                <h2 className="section-title">BESS &amp; Backup Generator Status</h2>
              </div>
            </div>

            <div className="hero-site-specs" style={{ gap: 12 }}>
              <div className="phase-card">
                <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 5 }}>
                  <BatteryCharging size={14} color="#16a34a" /> BESS-01 State of Charge
                </div>
                <div className="mono" style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>76%</div>
                <div style={{ fontSize: 11.5, color: 'var(--accent-strong)' }}>
                  Discharging 42 kW (Peak Shaving)
                </div>
              </div>

              <div className="phase-card">
                <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', fontWeight: 600 }}>Grid Net Import Today</div>
                <div className="mono" style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>
                  {(vertical.kpis.todayKwh - Math.round(1180 * solarScale)).toLocaleString()} kWh
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Export: 48 kWh</div>
              </div>

              <div className="phase-card">
                <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', fontWeight: 600 }}>Backup DG-01 (1010 kVA)</div>
                <div className="mono" style={{ fontSize: 18, fontWeight: 800, marginTop: 4 }}>Standby Ready</div>
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Fuel: 88% • Battery: 26.4V</div>
              </div>

              <div className="phase-card">
                <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', fontWeight: 600 }}>Peak Demand Saved Today</div>
                <div className="mono" style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>₹4,368</div>
                <div style={{ fontSize: 11.5, color: 'var(--accent-strong)' }}>Solar + BESS combined</div>
              </div>
            </div>
          </div>
        </section>
      )}

      <div className="disclaimer-bar">
        <span>
          <strong>Metering &amp; AI Notice:</strong> Meter parameters (kWh, kW, demand, voltage,
          current, power factor) and renewable/battery telemetry are shown where supported by
          installed meters. AI insights require historical data, configured baselines and site validation.
        </span>
        <span className="mono" style={{ fontWeight: 600 }}>02 / ENERGY INTELLIGENCE</span>
      </div>
    </div>
  );
}

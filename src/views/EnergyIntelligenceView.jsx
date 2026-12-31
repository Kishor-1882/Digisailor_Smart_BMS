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
  Eye,
  Download,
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
  TARGET_VERTICALS,
} from '../data/bmsData';

export default function EnergyIntelligenceView({
  vertical,
  liveTickOffset,
  activeSubPage = 'load',
  onChangeSubPage,
}) {
  const subTab = activeSubPage === 'energy-analytics' ? 'consumption-trends' : activeSubPage;
  const setSubTab = (next) => {
    if (onChangeSubPage) onChangeSubPage(next);
  };
  const ENERGY_DIAG_TABS = [
    { id: 'consumption-trends', label: 'Consumption Trends' },
    { id: 'demand-forecast', label: 'Demand Forecasting' },
    { id: 'peak-demand', label: 'Peak Demand' },
    { id: 'phase-balance', label: 'Phase Balance' },
    { id: 'power-quality', label: 'Power Quality' },
    { id: 'meter-maintenance', label: 'Predictive Maint.' },
    { id: 'vfd-savings', label: 'VFD / DrivePak' },
    { id: 'metering', label: '3-Phase Sub-Metering' },
  ];
  const isDiagTab = ENERGY_DIAG_TABS.some((t) => t.id === subTab);
  const [baselineWindow, setBaselineWindow] = useState('30d');
  const [detectWindow, setDetectWindow] = useState('2h');
  const [unitPrice, setUnitPrice] = useState(8);
  const [timeframe, setTimeframe] = useState('24h');
  const [showBaseline, setShowBaseline] = useState(true);
  const [hoveredPmIdx, setHoveredPmIdx] = useState(null);
  const [selectedPmIdx, setSelectedPmIdx] = useState(null);
  const [hoveredVfdIdx, setHoveredVfdIdx] = useState(null);
  const [selectedVfdIdx, setSelectedVfdIdx] = useState(null);
  const [showSolar, setShowSolar] = useState(true);
  const [peakTableMode, setPeakTableMode] = useState('Table');
  const [phaseTableMode, setPhaseTableMode] = useState('Table');
  const [trendMeterIds, setTrendMeterIds] = useState([ENERGY_METERS_DETAILED[0]?.id || 'MDB-01']);
  const [trendMeterSearch, setTrendMeterSearch] = useState('');
  const [vfdKwhRate, setVfdKwhRate] = useState(8.5);
  const [vfdDemandRate, setVfdDemandRate] = useState(350);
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
      {isDiagTab && (
        <section className="section-card" style={{ padding: '12px 16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div className="section-eyebrow" style={{ marginBottom: 0 }}>DEEP POWER ANALYTICS</div>
            <div className="filter-tabs" style={{ flexWrap: 'wrap' }}>
              {ENERGY_DIAG_TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`filter-tab ${subTab === t.id ? 'active' : ''}`}
                  onClick={() => setSubTab(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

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

          <section style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 16 }}>
            <HorizontalBarList
              title="Anomalies by Site"
              subtitle="Detected electrical anomalies across portfolio"
              maxValue={15}
              unit=" alerts"
              items={[
                { label: vertical.siteName.split('—')[0].trim(), value: 13, color: '#0d9488' },
                { label: 'DS-CHE-02 • Assembly Plant', value: 6, color: '#14b8a6' },
                { label: 'DS-MUM-03 • Hospitality Tower', value: 4, color: '#2563eb' },
                { label: 'DS-HYD-04 • Healthcare Wing', value: 2, color: '#16a34a' },
              ]}
            />
            <DonutChart
              title="Impact Level Distribution"
              subtitle="Operational & equipment risk classification"
              centerValue="13"
              centerLabel="Events"
              segments={[
                { label: 'Performance Impact', value: 6, color: '#8b5cf6' },
                { label: 'Minor Impact', value: 3, color: '#a855f7' },
                { label: 'Operational Impact', value: 3, color: '#6366f1' },
                { label: 'Equipment Damage Risk', value: 1, color: '#dc2626' },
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

          {(() => {
            const totalMeterKwh = ENERGY_METERS_DETAILED.reduce((s, m) => s + Math.round(m.kwh * scaleFactor), 0);
            const totalCostInr = Math.round(totalMeterKwh * unitPrice);
            const projectedMonthlyInr = Math.round(totalCostInr * 4.2);
            const avgPfVal = (ENERGY_METERS_DETAILED.reduce((s, m) => s + m.pf, 0) / ENERGY_METERS_DETAILED.length).toFixed(3);
            const pfPenaltyInr = Math.round(ENERGY_METERS_DETAILED.filter((m) => m.pf < 0.95).length * 480 * priceScale);
            const savingsPotentialInr = Math.round(totalCostInr * 0.085);

            return (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: 12 }}>
                  {[
                    { title: 'Total Devices', val: String(ENERGY_METERS_DETAILED.length), sub: 'Across all feeders', color: '#0284c7', bg: '#e0f2fe', icon: <Zap size={15} color="#0284c7" /> },
                    { title: 'Total Cost', val: `₹${totalCostInr.toLocaleString('en-IN')}`, sub: 'For analyzed period', color: '#16a34a', bg: '#dcfce7', icon: <IndianRupee size={15} color="#16a34a" /> },
                    { title: 'Projected Monthly', val: `₹${(projectedMonthlyInr / 100000).toFixed(2)}L`, sub: 'Estimated monthly cost', color: '#7c3aed', bg: '#ede9fe', icon: <BarChart3 size={15} color="#7c3aed" /> },
                    { title: 'Avg Power Factor', val: avgPfVal, sub: 'Fleet average', color: '#16a34a', bg: '#dcfce7', icon: <Gauge size={15} color="#16a34a" /> },
                    { title: 'PF Penalties', val: `₹${pfPenaltyInr.toLocaleString('en-IN')}`, sub: pfPenaltyInr > 0 ? 'Low PF surcharge' : 'No penalties', color: pfPenaltyInr > 0 ? '#d97706' : '#16a34a', bg: pfPenaltyInr > 0 ? '#fef3c7' : '#dcfce7', icon: <ShieldAlert size={15} color={pfPenaltyInr > 0 ? '#d97706' : '#16a34a'} /> },
                    { title: 'Savings Potential', val: `₹${savingsPotentialInr.toLocaleString('en-IN')}`, sub: 'Est. savings available', color: '#16a34a', bg: '#dcfce7', icon: <CheckCircle2 size={15} color="#16a34a" /> },
                  ].map((k) => (
                    <section key={k.title} className="section-card" style={{ marginBottom: 0, padding: '14px 15px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                        <div style={{ width: 28, height: 28, borderRadius: 7, background: k.bg, display: 'grid', placeItems: 'center' }}>
                          {k.icon}
                        </div>
                        <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-secondary)' }}>{k.title}</span>
                      </div>
                      <div className="mono" style={{ fontSize: 19, fontWeight: 800, color: k.color }}>{k.val}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{k.sub}</div>
                    </section>
                  ))}
                </div>

                <section style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 16 }}>
                  <DonutChart
                    title="Cost Breakdown"
                    subtitle="Energy, Demand & PF Penalty split"
                    centerValue={`₹${(totalCostInr / 1000).toFixed(0)}k`}
                    centerLabel="Total"
                    segments={[
                      { label: 'Energy Cost', value: 84, displayValue: `₹${((totalCostInr * 0.84) / 1000).toFixed(1)}k (84%)`, color: '#2563eb' },
                      { label: 'Demand Cost', value: 14, displayValue: `₹${((totalCostInr * 0.14) / 1000).toFixed(1)}k (14%)`, color: '#f97316' },
                      { label: 'PF Penalties', value: 2, displayValue: `₹${((totalCostInr * 0.02) / 1000).toFixed(1)}k (2%)`, color: '#dc2626' },
                    ]}
                  />
                  <DonutChart
                    title="Savings Opportunities"
                    subtitle="PF correction & peak demand shaving"
                    centerValue="8.5%"
                    centerLabel="Saveable"
                    segments={[
                      { label: 'PF Savings', value: 3, displayValue: `₹${((totalCostInr * 0.03) / 1000).toFixed(1)}k (3%)`, color: '#16a34a' },
                      { label: 'Demand Savings', value: 6, displayValue: `₹${((totalCostInr * 0.06) / 1000).toFixed(1)}k (6%)`, color: '#06b6d4' },
                      { label: 'Remaining Cost', value: 91, displayValue: `₹${((totalCostInr * 0.91) / 1000).toFixed(1)}k (91%)`, color: '#94a3b8' },
                    ]}
                  />
                </section>

                <section>
                  <HorizontalBarList
                    title="Top Devices by Cost"
                    subtitle={`Total Cost (₹ at ₹${unitPrice}/kWh)`}
                    maxValue={Math.max(...ENERGY_METERS_DETAILED.map((m) => Math.round(m.kwh * scaleFactor * unitPrice)), 1000)}
                    items={[...ENERGY_METERS_DETAILED]
                      .sort((a, b) => b.kwh - a.kwh)
                      .slice(0, 6)
                      .map((m, idx) => {
                        const cost = Math.round(m.kwh * scaleFactor * unitPrice);
                        return {
                          label: `${m.id} • ${m.name}`,
                          value: cost,
                          displayValue: `₹${cost.toLocaleString('en-IN')}`,
                          color: ['#2563eb', '#0d9488', '#16a34a', '#7c3aed', '#d97706', '#0284c7'][idx % 6],
                        };
                      })}
                  />
                </section>

                <section style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 16 }}>
                  <HorizontalBarList
                    title="Cost by Site"
                    subtitle="Estimated electricity spend across facilities"
                    maxValue={totalCostInr * 1.2 || 10000}
                    items={[
                      { label: vertical.siteName.split('—')[0].trim(), value: totalCostInr, displayValue: `₹${totalCostInr.toLocaleString('en-IN')}`, color: '#0d9488' },
                      { label: 'DS-CHE-02 • Assembly Plant', value: Math.round(totalCostInr * 0.88), displayValue: `₹${Math.round(totalCostInr * 0.88).toLocaleString('en-IN')}`, color: '#14b8a6' },
                      { label: 'DS-MUM-03 • Hospitality Tower', value: Math.round(totalCostInr * 0.64), displayValue: `₹${Math.round(totalCostInr * 0.64).toLocaleString('en-IN')}`, color: '#2563eb' },
                      { label: 'DS-HYD-04 • Healthcare Wing', value: Math.round(totalCostInr * 0.52), displayValue: `₹${Math.round(totalCostInr * 0.52).toLocaleString('en-IN')}`, color: '#16a34a' },
                    ]}
                  />
                  <DonutChart
                    title="Power Factor Distribution"
                    subtitle="Meters meeting ≥ 0.95 PF"
                    centerValue={avgPfVal}
                    centerLabel="Avg PF"
                    segments={[
                      { label: 'Excellent (≥0.95)', value: ENERGY_METERS_DETAILED.filter((m) => m.pf >= 0.95).length, color: '#16a34a' },
                      { label: 'Needs Correction (<0.95)', value: ENERGY_METERS_DETAILED.filter((m) => m.pf < 0.95).length, color: '#dc2626' },
                    ]}
                  />
                </section>
              </>
            );
          })()}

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

      {/* SUB-PAGE 6: POWER PEAK DEMAND ANALYSIS (NexRev Screenshot 14.11.44) */}
      {subTab === 'peak-demand' && (() => {
        const peakRows = ENERGY_METERS_DETAILED.map((m, idx) => {
          const peakKw = Number((m.kw * 1.18).toFixed(1));
          const avgDailyPeak = Number((m.kw * 1.06).toFixed(2));
          const avgDailyAvg = Number((m.kw * 0.68).toFixed(2));
          const loadFactor = Number(((avgDailyAvg / peakKw) * 100).toFixed(2));
          const peakCat = peakKw > 150 ? 'High' : peakKw > 60 ? 'Moderate' : 'Low';
          const lfCat = loadFactor >= 65 ? 'Good' : loadFactor >= 50 ? 'Fair' : 'Poor';
          return {
            id: m.id,
            siteName: vertical.siteName,
            deviceName: `${m.id} • ${m.name}`,
            peakKw,
            avgDailyPeak,
            avgDailyAvg,
            peakDate: ['28/12/2026', '27/12/2026', '26/12/2026'][idx % 3],
            loadFactor,
            peakCat,
            lfCat,
          };
        });
        const highestPeak = Math.max(...peakRows.map((r) => r.peakKw));
        const avgDailyPeakAll = (peakRows.reduce((s, r) => s + r.avgDailyPeak, 0) / peakRows.length).toFixed(1);
        const avgDailyAvgAll = (peakRows.reduce((s, r) => s + r.avgDailyAvg, 0) / peakRows.length).toFixed(1);
        const avgLf = (peakRows.reduce((s, r) => s + r.loadFactor, 0) / peakRows.length).toFixed(1);
        const highPeakAlerts = peakRows.filter((r) => r.peakCat === 'High').length;

        const handleExportCsv = () => {
          const headers = ['Site Name', 'Device Name', 'Peak Demand (kW)', 'Avg Daily Peak (kW)', 'Avg Daily Avg (kW)', 'Peak Date', 'Load Factor (%)', 'Peak Category', 'Load Factor Cat.'];
          const csv = [
            headers.join(','),
            ...peakRows.map((r) =>
              [r.siteName, r.deviceName, r.peakKw, r.avgDailyPeak, r.avgDailyAvg, r.peakDate, r.loadFactor, r.peakCat, r.lfCat].join(',')
            ),
          ].join('\n');
          const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'peak-demand-analysis.csv';
          a.click();
          URL.revokeObjectURL(url);
        };

        return (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: 12 }}>
              {[
                { title: 'Total Devices', val: String(peakRows.length), sub: vertical.siteName, color: '#0284c7', bg: '#e0f2fe', icon: <Zap size={15} color="#0284c7" /> },
                { title: 'Highest Peak', val: `${highestPeak}`, sub: 'kW peak demand', color: '#dc2626', bg: '#fee2e2', icon: <BarChart3 size={15} color="#dc2626" /> },
                { title: 'Avg Daily Peak', val: avgDailyPeakAll, sub: 'kW average', color: '#2563eb', bg: '#dbeafe', icon: <Activity size={15} color="#2563eb" /> },
                { title: 'Avg Daily Avg', val: avgDailyAvgAll, sub: 'kW average', color: '#16a34a', bg: '#dcfce7', icon: <Gauge size={15} color="#16a34a" /> },
                { title: 'Avg Load Factor', val: `${avgLf}%`, sub: 'Fleet average', color: '#dc2626', bg: '#fee2e2', icon: <Cpu size={15} color="#dc2626" /> },
                { title: 'High Peak Alerts', val: String(highPeakAlerts), sub: highPeakAlerts ? 'Meters > 150 kW' : 'All within limits', color: highPeakAlerts ? '#d97706' : '#16a34a', bg: highPeakAlerts ? '#fef3c7' : '#dcfce7', icon: <ShieldAlert size={15} color={highPeakAlerts ? '#d97706' : '#16a34a'} /> },
              ].map((k) => (
                <section key={k.title} className="section-card" style={{ marginBottom: 0, padding: '14px 15px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <div style={{ width: 28, height: 28, borderRadius: 7, background: k.bg, display: 'grid', placeItems: 'center' }}>
                      {k.icon}
                    </div>
                    <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-secondary)' }}>{k.title}</span>
                  </div>
                  <div className="mono" style={{ fontSize: 20, fontWeight: 800, color: k.color }}>{k.val}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {k.sub}
                  </div>
                </section>
              ))}
            </div>

            <section className="analytics-3col">
              <DonutChart
                title="Peak Category Distribution"
                subtitle="Meters by peak demand tier"
                centerValue={String(peakRows.length)}
                centerLabel="Meters"
                segments={[
                  { label: 'Low', value: peakRows.filter((r) => r.peakCat === 'Low').length, color: '#16a34a' },
                  { label: 'Moderate', value: peakRows.filter((r) => r.peakCat === 'Moderate').length, color: '#eab308' },
                  { label: 'High', value: peakRows.filter((r) => r.peakCat === 'High').length, color: '#dc2626' },
                ]}
              />
              <DonutChart
                title="Load Factor Category"
                subtitle="Average vs peak utilization"
                centerValue={`${avgLf}%`}
                centerLabel="Load Factor"
                segments={[
                  { label: 'Good (≥65%)', value: peakRows.filter((r) => r.lfCat === 'Good').length, color: '#16a34a' },
                  { label: 'Fair (50–64%)', value: peakRows.filter((r) => r.lfCat === 'Fair').length, color: '#eab308' },
                  { label: 'Poor (<50%)', value: peakRows.filter((r) => r.lfCat === 'Poor').length, color: '#dc2626' },
                ]}
              />
              <HorizontalBarList
                title="Top Devices by Peak Demand"
                subtitle="Peak Demand (kW)"
                maxValue={highestPeak || 100}
                unit=" kW"
                items={[...peakRows]
                  .sort((a, b) => b.peakKw - a.peakKw)
                  .slice(0, 6)
                  .map((r) => ({
                    label: r.deviceName,
                    value: r.peakKw,
                    color: r.peakCat === 'High' ? '#dc2626' : r.peakCat === 'Moderate' ? '#f97316' : '#16a34a',
                  }))}
              />
            </section>

            <section className="section-card">
              <div className="section-header" style={{ marginBottom: 14 }}>
                <div>
                  <div className="section-eyebrow">POWER PEAK DEMAND ANALYSIS</div>
                  <h2 className="section-title" style={{ marginBottom: 0 }}>Peak Demand Analysis</h2>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <div className="filter-tabs">
                    {['Table', 'Peak', 'Load Factor', 'Stability'].map((m) => (
                      <button
                        key={m}
                        type="button"
                        className={`filter-tab ${peakTableMode === m ? 'active' : ''}`}
                        onClick={() => setPeakTableMode(m)}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                  <button type="button" className="btn btn-outline" onClick={handleExportCsv}>
                    <Download size={13} /> Export CSV
                  </button>
                </div>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>ACTION</th>
                      <th>SITE NAME</th>
                      <th>DEVICE NAME</th>
                      <th>PEAK DEMAND (KW)</th>
                      <th>AVG DAILY PEAK (KW)</th>
                      <th>AVG DAILY AVG (KW)</th>
                      <th>PEAK DATE</th>
                      <th>LOAD FACTOR (%)</th>
                      <th>PEAK CATEGORY</th>
                      <th>LOAD FACTOR CAT.</th>
                    </tr>
                  </thead>
                  <tbody>
                    {peakRows.map((r) => (
                      <tr key={r.id}>
                        <td>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{ padding: '4px 8px' }}
                            title="Inspect meter"
                            onClick={() => setSubTab('metering')}
                          >
                            <Eye size={13} />
                          </button>
                        </td>
                        <td>{r.siteName.split('—')[0].trim()}</td>
                        <td style={{ fontWeight: 700 }}>{r.deviceName}</td>
                        <td className="mono" style={{ fontWeight: 700 }}>{r.peakKw}</td>
                        <td className="mono">{r.avgDailyPeak}</td>
                        <td className="mono">{r.avgDailyAvg}</td>
                        <td className="mono">{r.peakDate}</td>
                        <td className="mono">{r.loadFactor}</td>
                        <td>
                          <span className={`status-badge ${r.peakCat === 'High' ? 'warn' : 'online'}`}>
                            {r.peakCat}
                          </span>
                        </td>
                        <td>
                          <span className={`status-badge ${r.lfCat === 'Poor' ? 'warn' : 'online'}`}>
                            {r.lfCat}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        );
      })()}

      {/* SUB-PAGE 7: PHASE BALANCE ANALYSIS (NexRev Screenshot 14.12.21) */}
      {subTab === 'phase-balance' && (() => {
        const phaseRows = ENERGY_METERS_DETAILED.map((m) => {
          const totalA = (m.l1A || 0) + (m.l2A || 0) + (m.l3A || 0) || 1;
          const pA = Number((((m.l1A || 0) / totalA) * 100).toFixed(1));
          const pB = Number((((m.l2A || 0) / totalA) * 100).toFixed(1));
          const pC = Number((100 - pA - pB).toFixed(1));
          const maxP = Math.max(pA, pB, pC);
          const minP = Math.min(pA, pB, pC);
          const loadDiff = Number((maxP - minP).toFixed(1));
          const avgImb = Number(((loadDiff / 33.3) * 10).toFixed(1));
          const dominant = pA >= pB && pA >= pC ? 'Phase A' : pB >= pC ? 'Phase B' : 'Phase C';
          const quality = avgImb <= 2.0 ? 'Good' : avgImb <= 5.0 ? 'Fair' : 'Poor';
          const nema = avgImb <= 2.0 ? 'Compliant' : avgImb <= 5.0 ? 'Marginal' : 'Non-Compliant';
          return {
            id: m.id,
            siteName: vertical.siteName.split('—')[0].trim(),
            deviceName: `${m.id} • ${m.name}`,
            pA,
            pB,
            pC,
            avgImb,
            loadDiff,
            dominant,
            quality,
            nema,
          };
        });

        const avgImbAll = (phaseRows.reduce((s, r) => s + r.avgImb, 0) / phaseRows.length).toFixed(1);
        const maxImbAll = Math.max(...phaseRows.map((r) => r.avgImb)).toFixed(1);
        const avgDiffAll = (phaseRows.reduce((s, r) => s + r.loadDiff, 0) / phaseRows.length).toFixed(1);
        const compliantCount = phaseRows.filter((r) => r.nema === 'Compliant').length;
        const compliancePct = Math.round((compliantCount / phaseRows.length) * 100);
        const alertCount = phaseRows.filter((r) => r.avgImb > 5.0).length;

        const handleExportPhaseCsv = () => {
          const headers = ['Site Name', 'Device Name', 'Phase A %', 'Phase B %', 'Phase C %', 'Avg Imbalance %', 'Load Diff %', 'Dominant', 'Balance Quality', 'NEMA'];
          const csv = [
            headers.join(','),
            ...phaseRows.map((r) =>
              [r.siteName, r.deviceName, r.pA, r.pB, r.pC, r.avgImb, r.loadDiff, r.dominant, r.quality, r.nema].join(',')
            ),
          ].join('\n');
          const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'phase-balance-analysis.csv';
          a.click();
          URL.revokeObjectURL(url);
        };

        return (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: 12 }}>
              {[
                { title: 'Total Devices', val: String(phaseRows.length), sub: vertical.siteName.split('—')[0].trim(), color: '#0284c7', bg: '#e0f2fe', icon: <Zap size={15} color="#0284c7" /> },
                { title: 'Avg Imbalance', val: `${avgImbAll}%`, sub: 'Fleet average', color: '#d97706', bg: '#fef3c7', icon: <Gauge size={15} color="#d97706" /> },
                { title: 'Max Imbalance', val: `${maxImbAll}%`, sub: 'Worst device', color: '#dc2626', bg: '#fee2e2', icon: <BarChart3 size={15} color="#dc2626" /> },
                { title: 'Avg Load Diff', val: `${avgDiffAll}%`, sub: 'Phase differential', color: '#eab308', bg: '#fef9c3', icon: <Activity size={15} color="#ca8a04" /> },
                { title: 'NEMA Compliance', val: `${compliancePct}%`, sub: `${compliantCount}/${phaseRows.length} compliant`, color: compliancePct >= 70 ? '#16a34a' : '#dc2626', bg: compliancePct >= 70 ? '#dcfce7' : '#fee2e2', icon: <Cpu size={15} color={compliancePct >= 70 ? '#16a34a' : '#dc2626'} /> },
                { title: 'Balance Alerts', val: String(alertCount), sub: alertCount ? 'Imbalance > 5%' : 'All balanced', color: alertCount ? '#dc2626' : '#16a34a', bg: alertCount ? '#fee2e2' : '#dcfce7', icon: <ShieldAlert size={15} color={alertCount ? '#dc2626' : '#16a34a'} /> },
              ].map((k) => (
                <section key={k.title} className="section-card" style={{ marginBottom: 0, padding: '14px 15px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <div style={{ width: 28, height: 28, borderRadius: 7, background: k.bg, display: 'grid', placeItems: 'center' }}>
                      {k.icon}
                    </div>
                    <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-secondary)' }}>{k.title}</span>
                  </div>
                  <div className="mono" style={{ fontSize: 20, fontWeight: 800, color: k.color }}>{k.val}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{k.sub}</div>
                </section>
              ))}
            </div>

            <section className="analytics-3col">
              <DonutChart
                title="Balance Quality Distribution"
                subtitle="Three-phase balance rating"
                centerValue={String(phaseRows.length)}
                centerLabel="Meters"
                segments={[
                  { label: 'Good (≤2%)', value: phaseRows.filter((r) => r.quality === 'Good').length, color: '#16a34a' },
                  { label: 'Fair (2–5%)', value: phaseRows.filter((r) => r.quality === 'Fair').length, color: '#eab308' },
                  { label: 'Poor (>5%)', value: phaseRows.filter((r) => r.quality === 'Poor').length, color: '#dc2626' },
                ]}
              />
              <DonutChart
                title="NEMA Compliance"
                subtitle="NEMA MG-1 phase balance limit"
                centerValue={`${compliancePct}%`}
                centerLabel="Compliant"
                segments={[
                  { label: 'Compliant', value: compliantCount, color: '#16a34a' },
                  { label: 'Marginal', value: phaseRows.filter((r) => r.nema === 'Marginal').length, color: '#eab308' },
                  { label: 'Non-Compliant', value: phaseRows.filter((r) => r.nema === 'Non-Compliant').length, color: '#dc2626' },
                ]}
              />
              <HorizontalBarList
                title="Top Devices by Imbalance"
                subtitle="Avg Imbalance (%)"
                maxValue={Math.max(Number(maxImbAll), 10)}
                unit="%"
                items={[...phaseRows]
                  .sort((a, b) => b.avgImb - a.avgImb)
                  .slice(0, 6)
                  .map((r) => ({
                    label: r.deviceName,
                    value: r.avgImb,
                    color: r.avgImb > 5 ? '#dc2626' : r.avgImb > 2 ? '#f97316' : '#16a34a',
                  }))}
              />
            </section>

            <section className="section-card">
              <div className="section-header" style={{ marginBottom: 14 }}>
                <div>
                  <div className="section-eyebrow">THREE-PHASE POWER BALANCE</div>
                  <h2 className="section-title" style={{ marginBottom: 0 }}>Phase Balance Analysis</h2>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <div className="filter-tabs">
                    {['Table', 'Quality'].map((m) => (
                      <button
                        key={m}
                        type="button"
                        className={`filter-tab ${phaseTableMode === m ? 'active' : ''}`}
                        onClick={() => setPhaseTableMode(m)}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                  <button type="button" className="btn btn-outline" onClick={handleExportPhaseCsv}>
                    <Download size={13} /> Export CSV
                  </button>
                </div>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>ACTION</th>
                      <th>SITE NAME</th>
                      <th>DEVICE NAME</th>
                      <th>PHASE A %</th>
                      <th>PHASE B %</th>
                      <th>PHASE C %</th>
                      <th>AVG IMBALANCE</th>
                      <th>LOAD DIFF %</th>
                      <th>DOMINANT</th>
                      <th>BALANCE QUALITY</th>
                      <th>NEMA</th>
                    </tr>
                  </thead>
                  <tbody>
                    {phaseRows.map((r) => (
                      <tr key={r.id}>
                        <td>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{ padding: '4px 8px' }}
                            title="Inspect 3-phase meter"
                            onClick={() => setSubTab('metering')}
                          >
                            <Eye size={13} />
                          </button>
                        </td>
                        <td>{r.siteName}</td>
                        <td style={{ fontWeight: 700 }}>{r.deviceName}</td>
                        <td className="mono">{r.pA}%</td>
                        <td className="mono">{r.pB}%</td>
                        <td className="mono">{r.pC}%</td>
                        <td className="mono" style={{ fontWeight: 700 }}>{r.avgImb}%</td>
                        <td className="mono">{r.loadDiff}%</td>
                        <td>
                          <span className="status-badge" style={{ background: '#eff6ff', color: '#1d4ed8', borderColor: '#bfdbfe' }}>
                            {r.dominant}
                          </span>
                        </td>
                        <td>
                          <span className={`status-badge ${r.quality === 'Poor' ? 'warn' : 'online'}`}>
                            {r.quality}
                          </span>
                        </td>
                        <td>
                          <span className={`status-badge ${r.nema === 'Non-Compliant' ? 'warn' : 'online'}`}>
                            {r.nema}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        );
      })()}

      {/* SUB-PAGE 8: POWER QUALITY ANALYSIS (NexRev Screenshot 14.13.11) */}
      {subTab === 'power-quality' && (() => {
        const pqRows = ENERGY_METERS_DETAILED.map((m) => {
          const score = Math.min(99, Math.max(62, Math.round(m.pf * 96 - (m.status === 'Anomaly' ? 14 : 0))));
          const compliant = m.pf >= 0.95 && m.status !== 'Anomaly';
          return {
            id: m.id,
            name: `${m.id} • ${m.name}`,
            pf: m.pf,
            score,
            compliant,
          };
        });
        const avgScore = Math.round(pqRows.reduce((s, r) => s + r.score, 0) / pqRows.length);
        const compliantCount = pqRows.filter((r) => r.compliant).length;
        const compliancePct = ((compliantCount / pqRows.length) * 100).toFixed(1);
        const avgPf = (pqRows.reduce((s, r) => s + r.pf, 0) / pqRows.length).toFixed(3);
        const flaggedCount = pqRows.filter((r) => !r.compliant).length;

        return (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: 12 }}>
              {[
                { title: 'Total Devices', val: String(pqRows.length), sub: 'Analyzed', color: '#0284c7', bg: '#e0f2fe', icon: <BarChart3 size={15} color="#0284c7" /> },
                { title: 'Avg Quality Score', val: String(avgScore), sub: 'Out of 100', color: '#2563eb', bg: '#dbeafe', icon: <Gauge size={15} color="#2563eb" /> },
                { title: 'Compliance Rate', val: `${compliancePct}%`, sub: `${compliantCount} / ${pqRows.length} compliant`, color: Number(compliancePct) >= 70 ? '#16a34a' : '#dc2626', bg: Number(compliancePct) >= 70 ? '#dcfce7' : '#fee2e2', icon: <ShieldAlert size={15} color={Number(compliancePct) >= 70 ? '#16a34a' : '#dc2626'} /> },
                { title: 'Avg Power Factor', val: avgPf, sub: 'Fleet average', color: '#16a34a', bg: '#dcfce7', icon: <Activity size={15} color="#16a34a" /> },
                { title: 'Critical Issues', val: String(flaggedCount), sub: 'Devices flagged', color: flaggedCount > 0 ? '#dc2626' : '#16a34a', bg: flaggedCount > 0 ? '#fee2e2' : '#dcfce7', icon: <AlertCircle size={15} color={flaggedCount > 0 ? '#dc2626' : '#16a34a'} /> },
                { title: 'Avg V Imbalance', val: '0.42%', sub: 'Line voltage', color: '#16a34a', bg: '#dcfce7', icon: <Zap size={15} color="#16a34a" /> },
              ].map((k) => (
                <section key={k.title} className="section-card" style={{ marginBottom: 0, padding: '14px 15px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <div style={{ width: 28, height: 28, borderRadius: 7, background: k.bg, display: 'grid', placeItems: 'center' }}>
                      {k.icon}
                    </div>
                    <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-secondary)' }}>{k.title}</span>
                  </div>
                  <div className="mono" style={{ fontSize: 20, fontWeight: 800, color: k.color }}>{k.val}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{k.sub}</div>
                </section>
              ))}
            </div>

            <section className="analytics-3col">
              <DonutChart
                title="Quality Score Distribution"
                subtitle="Power quality index tiers"
                centerValue={String(avgScore)}
                centerLabel="Avg Score"
                segments={[
                  { label: 'Excellent (90–100)', value: pqRows.filter((r) => r.score >= 90).length, color: '#16a34a' },
                  { label: 'Good (80–89)', value: pqRows.filter((r) => r.score >= 80 && r.score < 90).length, color: '#2563eb' },
                  { label: 'Fair (<80)', value: pqRows.filter((r) => r.score < 80).length, color: '#eab308' },
                ]}
              />
              <DonutChart
                title="System Compliance"
                subtitle="IEEE-519 & PF ≥ 0.95 compliance"
                centerValue={`${compliancePct}%`}
                centerLabel="Compliant"
                segments={[
                  { label: 'Compliant', value: compliantCount, color: '#16a34a' },
                  { label: 'Non-Compliant', value: flaggedCount, color: '#dc2626' },
                ]}
              />
              <HorizontalBarList
                title="Lowest Quality Devices"
                subtitle="Quality Score (0–100)"
                maxValue={100}
                items={[...pqRows]
                  .sort((a, b) => a.score - b.score)
                  .slice(0, 6)
                  .map((r) => ({
                    label: r.name,
                    value: r.score,
                    color: r.score < 80 ? '#dc2626' : r.score < 90 ? '#f97316' : '#16a34a',
                  }))}
              />
            </section>

            <section style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 16 }}>
              <HorizontalBarList
                title="Devices by Site"
                subtitle="Power quality meters monitored"
                maxValue={12}
                unit=" meters"
                items={[
                  { label: vertical.siteName.split('—')[0].trim(), value: pqRows.length, color: '#0d9488' },
                  { label: 'DS-CHE-02 • Assembly Plant', value: 8, color: '#14b8a6' },
                  { label: 'DS-MUM-03 • Hospitality Tower', value: 6, color: '#2563eb' },
                  { label: 'DS-HYD-04 • Healthcare Wing', value: 5, color: '#16a34a' },
                ]}
              />
              <DonutChart
                title="Maintenance Priority"
                subtitle="Capacitor bank & harmonic review"
                centerValue={String(pqRows.length)}
                centerLabel="Meters"
                segments={[
                  { label: 'Normal', value: compliantCount, color: '#16a34a' },
                  { label: 'High', value: flaggedCount, color: '#dc2626' },
                ]}
              />
            </section>
          </>
        );
      })()}

      {/* SUB-PAGE 9: POWER METER PREDICTIVE MAINTENANCE ALERTS (NexRev Screenshot 14.13.35) */}
      {subTab === 'meter-maintenance' && (() => {
        const stressRows = ENERGY_METERS_DETAILED.map((m) => {
          const stress = Number(
            Math.min(0.95, Math.max(0.12, (1 - m.pf) * 5.2 + (m.status === 'Anomaly' ? 0.38 : 0.14))).toFixed(2)
          );
          const risk = stress >= 0.65 ? 'High' : stress >= 0.35 ? 'Moderate' : 'Low';
          return {
            id: m.id,
            name: `${m.id} • ${m.name}`,
            stress,
            risk,
            pf: m.pf,
          };
        });
        const avgStress = (stressRows.reduce((s, r) => s + r.stress, 0) / stressRows.length).toFixed(2);
        const highRiskCount = stressRows.filter((r) => r.risk === 'High').length;
        const avgPf = (stressRows.reduce((s, r) => s + r.pf, 0) / stressRows.length).toFixed(3);

        return (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: 12 }}>
              {[
                { title: 'Total Devices', val: String(stressRows.length), sub: 'Analyzed', color: '#0284c7', bg: '#e0f2fe', icon: <BarChart3 size={15} color="#0284c7" /> },
                { title: 'Avg Stress Score', val: avgStress, sub: 'Fleet average (0–1)', color: '#d97706', bg: '#fef3c7', icon: <Gauge size={15} color="#d97706" /> },
                { title: 'High Risk', val: String(highRiskCount), sub: 'Need attention', color: highRiskCount > 0 ? '#dc2626' : '#16a34a', bg: highRiskCount > 0 ? '#fee2e2' : '#dcfce7', icon: <ShieldAlert size={15} color={highRiskCount > 0 ? '#dc2626' : '#16a34a'} /> },
                { title: 'Avg Power Factor', val: avgPf, sub: 'Fleet average', color: '#16a34a', bg: '#dcfce7', icon: <Activity size={15} color="#16a34a" /> },
                { title: 'Comm Reliability', val: '98.4%', sub: 'Fleet average', color: '#eab308', bg: '#fef9c3', icon: <Cpu size={15} color="#ca8a04" /> },
                { title: 'Avg Phase Imbal.', val: '3.8%', sub: 'Fleet average', color: '#dc2626', bg: '#fee2e2', icon: <Zap size={15} color="#dc2626" /> },
              ].map((k) => (
                <section key={k.title} className="section-card" style={{ marginBottom: 0, padding: '14px 15px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <div style={{ width: 28, height: 28, borderRadius: 7, background: k.bg, display: 'grid', placeItems: 'center' }}>
                      {k.icon}
                    </div>
                    <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-secondary)' }}>{k.title}</span>
                  </div>
                  <div className="mono" style={{ fontSize: 20, fontWeight: 800, color: k.color }}>{k.val}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{k.sub}</div>
                </section>
              ))}
            </div>

            <section className="analytics-3col">
              <DonutChart
                title="Maintenance Risk"
                subtitle="Breaker & feeder stress classification"
                centerValue={String(stressRows.length)}
                centerLabel="Meters"
                segments={[
                  { label: 'Low', value: stressRows.filter((r) => r.risk === 'Low').length, color: '#16a34a' },
                  { label: 'Moderate', value: stressRows.filter((r) => r.risk === 'Moderate').length, color: '#eab308' },
                  { label: 'High', value: highRiskCount, color: '#dc2626' },
                ]}
              />
              <DonutChart
                title="Voltage Stability"
                subtitle="Line voltage sag/swell stability"
                centerValue="91%"
                centerLabel="Excellent"
                segments={[
                  { label: 'Excellent', value: 8, color: '#16a34a' },
                  { label: 'Good', value: 2, color: '#2563eb' },
                  { label: 'Fluctuating', value: 1, color: '#f97316' },
                ]}
              />
              <HorizontalBarList
                title="Highest Stress Devices"
                subtitle="Stress Score (0.0 – 1.0)"
                maxValue={1}
                items={[...stressRows]
                  .sort((a, b) => b.stress - a.stress)
                  .slice(0, 6)
                  .map((r) => ({
                    label: r.name,
                    value: r.stress,
                    displayValue: r.stress.toFixed(2),
                    color: r.risk === 'High' ? '#dc2626' : r.risk === 'Moderate' ? '#f97316' : '#16a34a',
                  }))}
              />
            </section>

            <section style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 16 }}>
              <HorizontalBarList
                title="Devices by Site"
                subtitle="Monitored electrical feeders"
                maxValue={12}
                unit=" meters"
                items={[
                  { label: vertical.siteName.split('—')[0].trim(), value: stressRows.length, color: '#0d9488' },
                  { label: 'DS-CHE-02 • Assembly Plant', value: 8, color: '#14b8a6' },
                  { label: 'DS-MUM-03 • Hospitality Tower', value: 6, color: '#2563eb' },
                  { label: 'DS-HYD-04 • Healthcare Wing', value: 5, color: '#16a34a' },
                ]}
              />
              <DonutChart
                title="Load Stability"
                subtitle="Feeder load variance profile"
                centerValue="11"
                centerLabel="Feeders"
                segments={[
                  { label: 'Stable', value: 6, color: '#16a34a' },
                  { label: 'Variable', value: 4, color: '#f97316' },
                  { label: 'Volatile', value: 1, color: '#dc2626' },
                ]}
              />
            </section>
          </>
        );
      })()}

      {/* SUB-PAGE 10: ENERGY CONSUMPTION BREAKDOWN (NexRev Screenshots 14.16.05 & 14.16.20) */}
      {subTab === 'energy-consumption' && (() => {
        const totalKwhAll = ENERGY_METERS_DETAILED.reduce((s, m) => s + Math.round(m.kwh * scaleFactor), 0);
        const avgDailyPerDev = Math.round(totalKwhAll / ENERGY_METERS_DETAILED.length);
        const maxMeterKw = Math.max(...ENERGY_METERS_DETAILED.map((m) => Math.round(m.kw * scaleFactor * 1.15)));
        const poorEffCount = ENERGY_METERS_DETAILED.filter((m) => m.pf < 0.94 || m.status === 'Anomaly').length;
        const phaseTotals = ENERGY_METERS_DETAILED.reduce(
          (acc, m) => ({
            a: acc.a + (m.l1A || 0),
            b: acc.b + (m.l2A || 0),
            c: acc.c + (m.l3A || 0),
          }),
          { a: 0, b: 0, c: 0 }
        );
        const phaseSum = phaseTotals.a + phaseTotals.b + phaseTotals.c || 1;
        const phasePctA = Math.round((phaseTotals.a / phaseSum) * 100);
        const phasePctB = Math.round((phaseTotals.b / phaseSum) * 100);
        const phasePctC = Math.max(0, 100 - phasePctA - phasePctB);

        const avgPfAll = (
          ENERGY_METERS_DETAILED.reduce((s, m) => s + (m.pf || 0.96), 0) / Math.max(1, ENERGY_METERS_DETAILED.length)
        ).toFixed(3);
        const estCostAll = Math.round(totalKwhAll * vfdKwhRate + maxMeterKw * vfdDemandRate);
        const potSavingsAll = Math.round(estCostAll * 0.14);
        const pmW = 720;
        const pmH = 235;
        const pmPadL = 48;
        const pmPadR = 16;
        const pmPadT = 16;
        const pmPadB = 30;
        const pmPlotW = pmW - pmPadL - pmPadR;
        const pmPlotH = pmH - pmPadT - pmPadB;
        const maxCurve = [28, 43, 46, 36, 34, 44, 38, 12, 31, 33, 44, 36, 24, 31, 43, 36, 12, 36, 46, 38, 28, 21, 27, 37, 29, 20, 27, 35, 39, 31, 34, 21];
        const avgCurve = [14, 27, 28, 15, 11, 25, 19, 6, 14, 15, 22, 16, 10, 14, 20, 15, 6, 16, 23, 17, 11, 7, 10, 15, 11, 8, 10, 14, 15, 10, 9, 8];
        const minCurve = [4, 14, 11, 5, 5, 13, 8, 4, 5, 5, 13, 6, 5, 5, 13, 6, 4, 6, 12, 7, 5, 4, 5, 7, 5, 4, 5, 6, 6, 4, 5, 4];
        const pmPts = (arr) =>
          arr.map((v, i) => [
            pmPadL + (i / (arr.length - 1)) * pmPlotW,
            pmPadT + pmPlotH - (v / 50) * pmPlotH,
          ]);
        const pmSmooth = (pts) =>
          pts.reduce((acc, p, i, a) => {
            if (i === 0) return `M ${p[0].toFixed(1)},${p[1].toFixed(1)}`;
            const prev = a[i - 1];
            const cx = ((prev[0] + p[0]) / 2).toFixed(1);
            return `${acc} C ${cx},${prev[1].toFixed(1)} ${cx},${p[1].toFixed(1)} ${p[0].toFixed(1)},${p[1].toFixed(1)}`;
          }, '');
        const maxPmPts = pmPts(maxCurve);
        const avgPmPts = pmPts(avgCurve);
        const minPmPts = pmPts(minCurve);
        const avgPmLine = pmSmooth(avgPmPts);
        const avgPmArea = `${avgPmLine} L ${avgPmPts[avgPmPts.length - 1][0].toFixed(1)},${pmPadT + pmPlotH} L ${avgPmPts[0][0].toFixed(1)},${pmPadT + pmPlotH} Z`;
        const pmDates = Array.from({ length: 7 }, (_, i) => {
          const d = new Date(Date.now() - (6 - i) * 24 * 60 * 60 * 1000);
          return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
        });
        const pmDisplayIdx = hoveredPmIdx != null ? hoveredPmIdx : selectedPmIdx;
        const activePmPt = pmDisplayIdx != null ? {
          idx: pmDisplayIdx,
          pinned: hoveredPmIdx == null && selectedPmIdx != null,
          x: avgPmPts[pmDisplayIdx][0],
          maxY: maxPmPts[pmDisplayIdx][1],
          avgY: avgPmPts[pmDisplayIdx][1],
          minY: minPmPts[pmDisplayIdx][1],
          max: maxCurve[pmDisplayIdx],
          avg: avgCurve[pmDisplayIdx],
          min: minCurve[pmDisplayIdx],
          label: pmDates[Math.min(pmDates.length - 1, Math.round((pmDisplayIdx / (avgCurve.length - 1)) * (pmDates.length - 1)))],
        } : null;

        return (
          <>
            <section className="section-card">
              <div className="section-header" style={{ marginBottom: 12 }}>
                <div>
                  <div className="section-eyebrow">POWER METERS</div>
                  <h2 className="section-title" style={{ marginBottom: 2 }}>Power Meters</h2>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    Energy consumption, demand, and cost analysis
                  </div>
                </div>
              </div>

              {/* Cost Rates Bar */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 12,
                  padding: '10px 14px',
                  borderRadius: 10,
                  background: '#f8fafc',
                  border: '1px solid var(--border)',
                  marginBottom: 16,
                  fontSize: 12.5,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 700, color: '#d97706' }}>₹ Cost Rates:</span>
                  <span>
                    Energy:{' '}
                    <strong className="mono" style={{ color: '#d97706' }}>₹{vfdKwhRate.toFixed(2)}/kWh</strong>
                  </span>
                  <span>
                    Demand:{' '}
                    <strong className="mono" style={{ color: '#d97706' }}>₹{vfdDemandRate}/kW</strong>
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ padding: '5px 10px', fontSize: 12 }}
                  onClick={() => setSubTab('vfd-savings')}
                >
                  Edit Rates
                </button>
              </div>

              {/* 6-Card 3x2 Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12, marginBottom: 18 }}>
                {[
                  { title: 'Total Energy', val: `${(totalKwhAll / 1000).toFixed(1)} MWh`, sub: `${totalKwhAll.toLocaleString()} kWh total`, color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
                  { title: 'Est. Total Cost', val: `₹${estCostAll.toLocaleString('en-IN')}`, sub: 'across all sites', color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' },
                  { title: 'Peak Demand', val: `${maxMeterKw} kW`, sub: 'max across all sites', color: '#ea580c', bg: '#fff7ed', border: '#fed7aa' },
                  { title: 'Avg Power Factor', val: avgPfAll, sub: 'weighted average', color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' },
                  { title: 'Potential Savings', val: `₹${potSavingsAll.toLocaleString('en-IN')}`, sub: 'identified savings', color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
                  { title: 'Total Devices', val: String(ENERGY_METERS_DETAILED.length), sub: 'meters monitored', color: 'var(--text-primary)', bg: '#f8fafc', border: 'var(--border)' },
                ].map((c) => (
                  <div
                    key={c.title}
                    style={{
                      padding: '14px 16px',
                      borderRadius: 10,
                      border: `1px solid ${c.border}`,
                      background: c.bg,
                    }}
                  >
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginBottom: 6 }}>{c.title}</div>
                    <div className="mono" style={{ fontSize: 22, fontWeight: 800, color: c.color }}>{c.val}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{c.sub}</div>
                  </div>
                ))}
              </div>

              {/* 2-Column Charts Row */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 16, marginBottom: 18 }}>
                <div className="phase-card" style={{ padding: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <div style={{ fontWeight: 700, fontSize: 13.5 }}>Total Power Trend (kW)</div>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Hover or click to pin</span>
                  </div>
                  <div
                    style={{
                      position: 'relative',
                      background: '#f8fafc',
                      border: '1px solid var(--border)',
                      borderRadius: 10,
                      padding: '10px 8px 4px',
                      cursor: 'crosshair',
                    }}
                    onMouseLeave={() => setHoveredPmIdx(null)}
                  >
                    {activePmPt && (
                      <div
                        style={{
                          position: 'absolute',
                          top: 8,
                          right: 10,
                          zIndex: 4,
                          background: '#0f172a',
                          color: '#f8fafc',
                          padding: '5px 10px',
                          borderRadius: 7,
                          fontSize: 11,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          boxShadow: '0 4px 10px rgba(15,23,42,0.18)',
                          pointerEvents: 'none',
                        }}
                      >
                        <span style={{ color: '#94a3b8', fontWeight: 600 }}>
                          {activePmPt.label}{activePmPt.pinned ? ' (Pinned)' : ''}
                        </span>
                        <span className="mono" style={{ color: '#fb923c', fontWeight: 700 }}>Max {activePmPt.max}</span>
                        <span className="mono" style={{ color: '#60a5fa', fontWeight: 700 }}>Avg {activePmPt.avg}</span>
                        <span className="mono" style={{ color: '#34d399', fontWeight: 700 }}>Min {activePmPt.min} kW</span>
                      </div>
                    )}
                    <svg viewBox={`0 0 ${pmW} ${pmH}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
                      <defs>
                        <linearGradient id="pmAvgGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.24" />
                          <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.02" />
                        </linearGradient>
                      </defs>
                      {[0, 10, 20, 30, 40, 50].map((t) => {
                        const y = pmPadT + pmPlotH - (t / 50) * pmPlotH;
                        return (
                          <g key={t}>
                            <line x1={pmPadL} y1={y} x2={pmW - pmPadR} y2={y} stroke="#e2e8f0" strokeDasharray="3 3" />
                            <text x={pmPadL - 8} y={y + 4} textAnchor="end" fontSize="10.5" fill="#64748b">{t} kW</text>
                          </g>
                        );
                      })}
                      <path d={avgPmArea} fill="url(#pmAvgGrad)" />
                      <path d={pmSmooth(maxPmPts)} fill="none" stroke="#ea580c" strokeWidth="2.2" strokeDasharray="5 4" />
                      <path d={avgPmLine} fill="none" stroke="#2563eb" strokeWidth="2.6" />
                      <path d={pmSmooth(minPmPts)} fill="none" stroke="#10b981" strokeWidth="2" strokeDasharray="3 3" />
                      {activePmPt && (
                        <g>
                          <line x1={activePmPt.x} y1={pmPadT} x2={activePmPt.x} y2={pmPadT + pmPlotH} stroke="#94a3b8" strokeDasharray="3 3" strokeWidth="1.4" />
                          <circle cx={activePmPt.x} cy={activePmPt.maxY} r="4.5" fill="#ea580c" stroke="#fff" strokeWidth="1.8" />
                          <circle cx={activePmPt.x} cy={activePmPt.avgY} r="5" fill="#2563eb" stroke="#fff" strokeWidth="1.8" />
                          <circle cx={activePmPt.x} cy={activePmPt.minY} r="4" fill="#10b981" stroke="#fff" strokeWidth="1.8" />
                        </g>
                      )}
                      {avgPmPts.map((p, idx) => {
                        const sliceW = pmPlotW / avgPmPts.length;
                        return (
                          <rect
                            key={idx}
                            x={p[0] - sliceW / 2}
                            y={pmPadT}
                            width={sliceW}
                            height={pmPlotH}
                            fill="transparent"
                            onMouseEnter={() => setHoveredPmIdx(idx)}
                            onClick={() => setSelectedPmIdx((prev) => (prev === idx ? null : idx))}
                          />
                        );
                      })}
                      {pmDates.map((d, idx) => {
                        const x = pmPadL + (idx / (pmDates.length - 1)) * pmPlotW;
                        return (
                          <text key={d} x={x} y={pmH - 8} textAnchor="middle" fontSize="10.5" fill="#64748b">{d}</text>
                        );
                      })}
                    </svg>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: 16, fontSize: 11.5, marginTop: 8 }}>
                    <span style={{ color: '#ea580c', fontWeight: 600 }}>--- Max Power</span>
                    <span style={{ color: '#2563eb', fontWeight: 600 }}>— Avg Power</span>
                    <span style={{ color: '#10b981', fontWeight: 600 }}>--- Min Power</span>
                  </div>
                </div>

                <HorizontalBarList
                  title="Energy by Site (kWh)"
                  subtitle="Period consumption across active sites"
                  maxValue={Math.max(...TARGET_VERTICALS.slice(0, 5).map((s) => Math.round((s.kpis?.powerKw || 120) * 18)), 100)}
                  unit=" kWh"
                  items={TARGET_VERTICALS.slice(0, 5).map((s, idx) => ({
                    label: s.siteName.split('—')[0].trim(),
                    value: Math.round((s.kpis?.powerKw || 120) * 18),
                    color: ['#2563eb', '#0d9488', '#16a34a', '#7c3aed', '#d97706'][idx % 5],
                  }))}
                />
              </div>

              {/* Site Performance Table */}
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Site</th>
                    <th style={{ textAlign: 'right' }}>Devices</th>
                    <th style={{ textAlign: 'right' }}>Peak kW</th>
                    <th style={{ textAlign: 'right' }}>Est. Cost</th>
                    <th style={{ textAlign: 'right' }}>Score</th>
                    <th>Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {TARGET_VERTICALS.slice(0, 5).map((s, idx) => {
                    const peakKw = ((s.kpis?.powerKw || 120) * 0.42).toFixed(1);
                    const est = Math.round(Number(peakKw) * 18 * vfdKwhRate);
                    const score = s.kpis?.comfortScore || (92 - idx * 3);
                    const rating = score >= 90 ? 'Excellent' : score >= 85 ? 'Good' : 'Needs Improvement';
                    return (
                      <tr key={s.id}>
                        <td style={{ fontWeight: 700 }}>{s.siteName.split('—')[0].trim()}</td>
                        <td className="mono" style={{ textAlign: 'right' }}>{ENERGY_METERS_DETAILED.length}</td>
                        <td className="mono" style={{ textAlign: 'right', color: '#ea580c', fontWeight: 700 }}>{peakKw}</td>
                        <td className="mono" style={{ textAlign: 'right', color: '#16a34a', fontWeight: 700 }}>₹{est.toLocaleString('en-IN')}</td>
                        <td className="mono" style={{ textAlign: 'right', fontWeight: 700 }}>{score}</td>
                        <td>
                          <span className={`status-badge ${rating === 'Excellent' ? 'online' : rating === 'Good' ? 'info' : 'warn'}`}>
                            {rating}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: 'var(--text-muted)', marginTop: 10 }}>
                <span>Trend points: 43</span>
                <span>Last 7d · 4h bins</span>
              </div>
            </section>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: 12 }}>
              {[
                { title: 'Power Meters', val: String(ENERGY_METERS_DETAILED.length), sub: 'Monitored devices', color: '#0d9488', bg: '#ccfbf1', icon: <Zap size={15} color="#0d9488" /> },
                { title: 'Total Energy', val: `${(totalKwhAll / 1000).toFixed(1)}k`, sub: 'kWh consumed', color: '#2563eb', bg: '#dbeafe', icon: <BarChart3 size={15} color="#2563eb" /> },
                { title: 'Avg Daily', val: `${avgDailyPerDev}`, sub: 'kWh per device', color: '#7c3aed', bg: '#ede9fe', icon: <Activity size={15} color="#7c3aed" /> },
                { title: 'Peak Power', val: `${maxMeterKw}`, sub: 'kW max demand', color: '#ea580c', bg: '#ffedd5', icon: <Gauge size={15} color="#ea580c" /> },
                { title: 'Avg Load Factor', val: '62.4%', sub: 'Fleet average', color: '#dc2626', bg: '#fee2e2', icon: <Cpu size={15} color="#dc2626" /> },
                { title: 'Avg Imbalance', val: '2.2%', sub: 'Phase imbalance', color: '#d97706', bg: '#fef3c7', icon: <ShieldAlert size={15} color="#d97706" /> },
              ].map((k) => (
                <section key={k.title} className="section-card" style={{ marginBottom: 0, padding: '14px 15px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <div style={{ width: 28, height: 28, borderRadius: 7, background: k.bg, display: 'grid', placeItems: 'center' }}>
                      {k.icon}
                    </div>
                    <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-secondary)' }}>{k.title}</span>
                  </div>
                  <div className="mono" style={{ fontSize: 20, fontWeight: 800, color: k.color }}>{k.val}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{k.sub}</div>
                </section>
              ))}
            </div>

            <section className="analytics-3col">
              <DonutChart
                title="Operational Efficiency"
                subtitle="Meter power factor & load efficiency"
                centerValue={`${ENERGY_METERS_DETAILED.length}`}
                centerLabel="Meters"
                segments={[
                  { label: 'Excellent', value: ENERGY_METERS_DETAILED.filter((m) => m.pf >= 0.96 && m.status !== 'Anomaly').length, color: '#16a34a' },
                  { label: 'Good', value: ENERGY_METERS_DETAILED.filter((m) => m.pf >= 0.94 && m.pf < 0.96 && m.status !== 'Anomaly').length, color: '#2563eb' },
                  { label: 'Needs Improvement', value: poorEffCount, color: '#dc2626' },
                ]}
              />
              <DonutChart
                title="Load Balance Quality"
                subtitle="3-phase distribution health"
                centerValue="82%"
                centerLabel="Balanced"
                segments={[
                  { label: 'Excellent', value: 7, color: '#16a34a' },
                  { label: 'Fair', value: 3, color: '#eab308' },
                  { label: 'Poor', value: 1, color: '#dc2626' },
                ]}
              />
              <DonutChart
                title="Phase Energy Distribution"
                subtitle="Share across L1, L2, L3 phases"
                centerValue="3-Ph"
                centerLabel="Balanced"
                segments={[
                  { label: 'Phase A (L1)', value: phasePctA, color: '#2563eb' },
                  { label: 'Phase B (L2)', value: phasePctB, color: '#f97316' },
                  { label: 'Phase C (L3)', value: phasePctC, color: '#16a34a' },
                ]}
              />
            </section>

            <section style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 16 }}>
              <HorizontalBarList
                title="Top Devices by Total Energy"
                subtitle="Cumulative kWh consumed"
                maxValue={Math.max(...ENERGY_METERS_DETAILED.map((m) => Math.round(m.kwh * scaleFactor)), 100)}
                unit=" kWh"
                items={[...ENERGY_METERS_DETAILED]
                  .sort((a, b) => b.kwh - a.kwh)
                  .slice(0, 6)
                  .map((m) => ({
                    label: `${m.id} • ${m.name}`,
                    value: Math.round(m.kwh * scaleFactor),
                    color: '#2563eb',
                  }))}
              />
              <HorizontalBarList
                title="Top Devices by Phase Imbalance"
                subtitle="Phase current spread (%)"
                maxValue={10}
                unit="%"
                items={ENERGY_METERS_DETAILED.slice(0, 6).map((m) => {
                  const arr = [m.l1A || 0, m.l2A || 0, m.l3A || 0];
                  const spread = Number((((Math.max(...arr) - Math.min(...arr)) / Math.max(Math.max(...arr), 1)) * 10).toFixed(1));
                  return {
                    label: `${m.id} • ${m.name}`,
                    value: spread,
                    color: spread > 4 ? '#dc2626' : spread > 2 ? '#f97316' : '#16a34a',
                  };
                })}
              />
            </section>
          </>
        );
      })()}

      {/* SUB-PAGE 11: POWER METER CONSUMPTION TRENDS (NexRev Screenshot 14.17.01) */}
      {subTab === 'consumption-trends' && (() => {
        const filteredTrendMeters = ENERGY_METERS_DETAILED.filter((m) => {
          const q = trendMeterSearch.trim().toLowerCase();
          return !q || m.id.toLowerCase().includes(q) || m.name.toLowerCase().includes(q);
        });
        const activeTrendMeters = ENERGY_METERS_DETAILED.filter((m) => trendMeterIds.includes(m.id));
        const avgKw = activeTrendMeters.length
          ? (activeTrendMeters.reduce((s, m) => s + m.kw * scaleFactor, 0) / activeTrendMeters.length).toFixed(1)
          : '—';
        const peakKw = activeTrendMeters.length
          ? Math.max(...activeTrendMeters.map((m) => Math.round(m.kw * scaleFactor * 1.18)))
          : '—';
        const avgV = activeTrendMeters.length
          ? (activeTrendMeters.reduce((s, m) => s + (m.phases?.l1V || 415), 0) / activeTrendMeters.length).toFixed(1)
          : '—';
        const avgA = activeTrendMeters.length
          ? (activeTrendMeters.reduce((s, m) => s + ((m.l1A + m.l2A + m.l3A) / 3), 0) / activeTrendMeters.length).toFixed(1)
          : '—';
        const avgPf = activeTrendMeters.length
          ? (activeTrendMeters.reduce((s, m) => s + m.pf, 0) / activeTrendMeters.length).toFixed(3)
          : '—';

        return (
          <>
            <section className="section-card">
              <div className="section-header" style={{ marginBottom: 12 }}>
                <div>
                  <div className="section-eyebrow">POWER METER CONSUMPTION TRENDS</div>
                  <h2 className="section-title" style={{ marginBottom: 0 }}>
                    Device Selection ({trendMeterIds.length} of {ENERGY_METERS_DETAILED.length})
                  </h2>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setTrendMeterIds(ENERGY_METERS_DETAILED.map((m) => m.id))}
                  >
                    Select All
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setTrendMeterIds([])}
                  >
                    Clear All
                  </button>
                </div>
              </div>

              {trendMeterIds.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
                  {trendMeterIds.map((id) => (
                    <span
                      key={id}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '4px 10px',
                        borderRadius: 999,
                        background: '#ecfdf5',
                        border: '1px solid #bbf7d0',
                        color: '#15803d',
                        fontSize: 12,
                        fontWeight: 600,
                      }}
                    >
                      {id}
                      <button
                        type="button"
                        onClick={() => setTrendMeterIds((prev) => prev.filter((x) => x !== id))}
                        style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#15803d', fontWeight: 800, padding: 0 }}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <div className="search-input-wrap" style={{ width: '100%', marginBottom: 10 }}>
                <Search size={14} className="search-icon" />
                <input
                  type="text"
                  className="search-input"
                  style={{ width: '100%' }}
                  value={trendMeterSearch}
                  onChange={(e) => setTrendMeterSearch(e.target.value)}
                  placeholder="Search devices..."
                />
              </div>

              <div
                style={{
                  maxHeight: 165,
                  overflowY: 'auto',
                  border: '1px solid var(--border)',
                  borderRadius: 8,
                  padding: '6px 10px',
                  background: '#f8fafc',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                {filteredTrendMeters.map((m) => {
                  const checked = trendMeterIds.includes(m.id);
                  return (
                    <label
                      key={m.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        fontSize: 12.5,
                        cursor: 'pointer',
                        padding: '4px 6px',
                        borderRadius: 6,
                        background: checked ? '#ecfdf5' : 'transparent',
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setTrendMeterIds((prev) =>
                              checked ? prev.filter((x) => x !== m.id) : [...prev, m.id]
                            )
                          }
                          style={{ accentColor: '#16a34a' }}
                        />
                        <span className="mono" style={{ fontWeight: 700 }}>{m.id}</span>
                        <span style={{ color: 'var(--text-secondary)' }}>{m.name}</span>
                      </span>
                      <span className="mono" style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        {vertical.siteName.split('—')[0].trim()}
                      </span>
                    </label>
                  );
                })}
              </div>
            </section>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: 12 }}>
              {[
                { title: 'Avg Power', val: avgKw === '—' ? '—' : `${avgKw}`, sub: 'kW average', color: '#2563eb', bg: '#dbeafe', icon: <Zap size={15} color="#2563eb" /> },
                { title: 'Peak Power', val: peakKw === '—' ? '—' : `${peakKw}`, sub: 'kW maximum', color: '#dc2626', bg: '#fee2e2', icon: <BarChart3 size={15} color="#dc2626" /> },
                { title: 'Avg Voltage', val: avgV === '—' ? '—' : `${avgV} V`, sub: 'L1-L2 average', color: '#d97706', bg: '#fef3c7', icon: <Gauge size={15} color="#d97706" /> },
                { title: 'Avg Current', val: avgA === '—' ? '—' : `${avgA} A`, sub: 'A average', color: '#7c3aed', bg: '#ede9fe', icon: <Activity size={15} color="#7c3aed" /> },
                { title: 'Power Factor', val: avgPf, sub: 'Avg factor', color: '#16a34a', bg: '#dcfce7', icon: <Cpu size={15} color="#16a34a" /> },
                { title: 'Data Points', val: (activeTrendMeters.length * 6287).toLocaleString(), sub: `${activeTrendMeters.length} device(s)`, color: '#0d9488', bg: '#ccfbf1', icon: <ShieldAlert size={15} color="#0d9488" /> },
              ].map((k) => (
                <section key={k.title} className="section-card" style={{ marginBottom: 0, padding: '14px 15px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <div style={{ width: 28, height: 28, borderRadius: 7, background: k.bg, display: 'grid', placeItems: 'center' }}>
                      {k.icon}
                    </div>
                    <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-secondary)' }}>{k.title}</span>
                  </div>
                  <div className="mono" style={{ fontSize: 20, fontWeight: 800, color: k.color }}>{k.val}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{k.sub}</div>
                </section>
              ))}
            </div>

            <section className="analytics-3col">
              <DonutChart
                title="Power Factor Quality"
                subtitle="Intervals above 0.95 PF threshold"
                centerValue="94%"
                centerLabel="Excellent"
                segments={[
                  { label: 'Excellent (≥0.95)', value: 94, color: '#16a34a' },
                  { label: 'Poor (<0.95)', value: 6, color: '#dc2626' },
                ]}
              />
              <DonutChart
                title="Load Range Distribution"
                subtitle="Interval utilization bands"
                centerValue="100%"
                centerLabel="Intervals"
                segments={[
                  { label: 'Low (0–25%)', value: 42, color: '#16a34a' },
                  { label: 'Medium (25–50%)', value: 38, color: '#2563eb' },
                  { label: 'High (50–75%)', value: 16, color: '#f97316' },
                  { label: 'Peak (75–100%)', value: 4, color: '#dc2626' },
                ]}
              />
              <HorizontalBarList
                title="Avg Power by Device"
                subtitle="Average Load (kW)"
                maxValue={Math.max(...activeTrendMeters.map((m) => Math.round(m.kw * scaleFactor)), 50)}
                unit=" kW"
                items={activeTrendMeters.slice(0, 6).map((m) => ({
                  label: `${m.id} • ${m.name}`,
                  value: Math.round(m.kw * scaleFactor),
                  color: '#2563eb',
                }))}
              />
            </section>
          </>
        );
      })()}

      {/* SUB-PAGE 12: POWER METER DEMAND FORECASTING (NexRev Screenshot 14.17.22) */}
      {subTab === 'demand-forecast' && (() => {
        const filteredForecastMeters = ENERGY_METERS_DETAILED.filter((m) => {
          const q = trendMeterSearch.trim().toLowerCase();
          return !q || m.id.toLowerCase().includes(q) || m.name.toLowerCase().includes(q);
        });
        const activeForecastMeters = ENERGY_METERS_DETAILED.filter((m) => trendMeterIds.includes(m.id));
        const sumKw = activeForecastMeters.reduce((s, m) => s + m.kw * scaleFactor, 0);
        const sysCap = Math.max(200, activeForecastMeters.length * 120);
        const peakForecast = Math.round(sumKw * 1.24);
        const avgForecast = Math.round(sumKw * 0.72);
        const utilPct = ((avgForecast / sysCap) * 100).toFixed(1);
        const maxUtilPct = ((peakForecast / sysCap) * 100).toFixed(1);
        const riskLabel = Number(maxUtilPct) >= 75 ? 'Elevated - Monitor Peak' : 'Minimal - Well Below Capacity';

        const dailyForecastBars = [
          { day: 'Day 1 (Mon)', mult: 0.92 },
          { day: 'Day 2 (Tue)', mult: 0.98 },
          { day: 'Day 3 (Wed)', mult: 1.04 },
          { day: 'Day 4 (Thu)', mult: 1.15 },
          { day: 'Day 5 (Fri)', mult: 1.24 },
          { day: 'Day 6 (Sat)', mult: 0.86 },
          { day: 'Day 7 (Sun)', mult: 0.78 },
        ].map((d) => {
          const val = Math.round(sumKw * d.mult);
          return {
            label: d.day,
            value: val,
            color: d.mult >= 1.2 ? '#dc2626' : d.mult >= 1.04 ? '#f97316' : '#eab308',
          };
        });

        return (
          <>
            <section className="section-card">
              <div className="section-header" style={{ marginBottom: 12 }}>
                <div>
                  <div className="section-eyebrow">POWER METER DEMAND FORECASTING</div>
                  <h2 className="section-title" style={{ marginBottom: 0 }}>
                    Device Selection ({trendMeterIds.length} of {ENERGY_METERS_DETAILED.length})
                  </h2>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setTrendMeterIds(ENERGY_METERS_DETAILED.map((m) => m.id))}
                  >
                    Select All
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setTrendMeterIds([])}
                  >
                    Clear All
                  </button>
                </div>
              </div>

              {trendMeterIds.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
                  {trendMeterIds.map((id) => (
                    <span
                      key={id}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '4px 10px',
                        borderRadius: 999,
                        background: '#ecfdf5',
                        border: '1px solid #bbf7d0',
                        color: '#15803d',
                        fontSize: 12,
                        fontWeight: 600,
                      }}
                    >
                      {id}
                      <button
                        type="button"
                        onClick={() => setTrendMeterIds((prev) => prev.filter((x) => x !== id))}
                        style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#15803d', fontWeight: 800, padding: 0 }}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <div className="search-input-wrap" style={{ width: '100%', marginBottom: 10 }}>
                <Search size={14} className="search-icon" />
                <input
                  type="text"
                  className="search-input"
                  style={{ width: '100%' }}
                  value={trendMeterSearch}
                  onChange={(e) => setTrendMeterSearch(e.target.value)}
                  placeholder="Search devices..."
                />
              </div>

              <div
                style={{
                  maxHeight: 150,
                  overflowY: 'auto',
                  border: '1px solid var(--border)',
                  borderRadius: 8,
                  padding: '6px 10px',
                  background: '#f8fafc',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                {filteredForecastMeters.map((m) => {
                  const checked = trendMeterIds.includes(m.id);
                  return (
                    <label
                      key={m.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        fontSize: 12.5,
                        cursor: 'pointer',
                        padding: '4px 6px',
                        borderRadius: 6,
                        background: checked ? '#ecfdf5' : 'transparent',
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setTrendMeterIds((prev) =>
                              checked ? prev.filter((x) => x !== m.id) : [...prev, m.id]
                            )
                          }
                          style={{ accentColor: '#16a34a' }}
                        />
                        <span className="mono" style={{ fontWeight: 700 }}>{m.id}</span>
                        <span style={{ color: 'var(--text-secondary)' }}>{m.name}</span>
                      </span>
                      <span className="mono" style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        {vertical.siteName.split('—')[0].trim()}
                      </span>
                    </label>
                  );
                })}
              </div>
            </section>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: 12 }}>
              {[
                { title: 'Peak Demand', val: `${peakForecast}`, sub: 'kW forecast peak', color: '#dc2626', bg: '#fee2e2', icon: <Zap size={15} color="#dc2626" /> },
                { title: 'Avg Forecast', val: `${avgForecast}`, sub: 'kW average', color: '#2563eb', bg: '#dbeafe', icon: <BarChart3 size={15} color="#2563eb" /> },
                { title: 'System Capacity', val: `${sysCap}`, sub: 'kW total capacity', color: '#0284c7', bg: '#e0f2fe', icon: <Gauge size={15} color="#0284c7" /> },
                { title: 'Avg Utilization', val: `${utilPct}%`, sub: `Max: ${maxUtilPct}%`, color: '#16a34a', bg: '#dcfce7', icon: <Activity size={15} color="#16a34a" /> },
                { title: 'Peak Risk', val: riskLabel.split(' - ')[0], sub: riskLabel, color: Number(maxUtilPct) >= 75 ? '#d97706' : '#16a34a', bg: Number(maxUtilPct) >= 75 ? '#fef3c7' : '#dcfce7', icon: <ShieldAlert size={15} color={Number(maxUtilPct) >= 75 ? '#d97706' : '#16a34a'} /> },
                { title: 'Quality', val: 'Good', sub: 'Week ahead • 88% fit', color: '#16a34a', bg: '#dcfce7', icon: <CheckCircle2 size={15} color="#16a34a" /> },
              ].map((k) => (
                <section key={k.title} className="section-card" style={{ marginBottom: 0, padding: '14px 15px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <div style={{ width: 28, height: 28, borderRadius: 7, background: k.bg, display: 'grid', placeItems: 'center' }}>
                      {k.icon}
                    </div>
                    <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-secondary)' }}>{k.title}</span>
                  </div>
                  <div className="mono" style={{ fontSize: 20, fontWeight: 800, color: k.color }}>{k.val}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{k.sub}</div>
                </section>
              ))}
            </div>

            <section className="analytics-3col">
              <DonutChart
                title="Utilization Distribution"
                subtitle="Forecasted capacity bands"
                centerValue={`${utilPct}%`}
                centerLabel="Avg Util."
                segments={[
                  { label: 'Low (<40%)', value: 65, color: '#16a34a' },
                  { label: 'Moderate (40–70%)', value: 28, color: '#eab308' },
                  { label: 'High (>70%)', value: 7, color: '#dc2626' },
                ]}
              />
              <DonutChart
                title="Trend Direction"
                subtitle="7-day load trajectory"
                centerValue="7D"
                centerLabel="Horizon"
                segments={[
                  { label: 'Increasing', value: 60, color: '#f97316' },
                  { label: 'Stable', value: 25, color: '#2563eb' },
                  { label: 'Decreasing', value: 15, color: '#16a34a' },
                ]}
              />
              <HorizontalBarList
                title="Daily Peak Forecast"
                subtitle="Peak Forecast (kW) — Next 7 Days"
                maxValue={Math.max(peakForecast, 100)}
                unit=" kW"
                items={dailyForecastBars}
              />
            </section>
          </>
        );
      })()}

      {/* SUB-PAGE 13: VFD / DRIVEPAK SAVINGS ANALYTICS (NexRev Screenshot 14.18.45) */}
      {subTab === 'vfd-savings' && (() => {
        const co2PerKwhKg = 0.82;
        const vfdRows = TARGET_VERTICALS.map((s, idx) => {
          const baseKw = s.kpis?.powerKw || 120;
          const lifetimeKwh = Math.round(baseKw * 145 + idx * 1240);
          const ytdKwh = Math.round(lifetimeKwh * 0.68);
          const mtdKwh = Math.round(ytdKwh * 0.24);
          const last7Kwh = Math.round(mtdKwh * 0.31);
          const yesterdayKwh = Math.round(last7Kwh / 7);
          return {
            id: s.id,
            siteName: s.siteName.split('—')[0].trim(),
            lifetimeKwh,
            lifetimeCo2: Math.round(lifetimeKwh * co2PerKwhKg),
            ytdKwh,
            ytdCo2: Math.round(ytdKwh * co2PerKwhKg),
            mtdKwh,
            mtdCo2: Math.round(mtdKwh * co2PerKwhKg),
            last7Kwh,
            last7Co2: Math.round(last7Kwh * co2PerKwhKg),
            yesterdayKwh,
            yesterdayCo2: Math.round(yesterdayKwh * co2PerKwhKg),
          };
        });

        const totLifetime = Math.round(vfdRows.reduce((s, r) => s + r.lifetimeKwh, 0) * vfdKwhRate);
        const totYtd = Math.round(vfdRows.reduce((s, r) => s + r.ytdKwh, 0) * vfdKwhRate);
        const totMtd = Math.round(vfdRows.reduce((s, r) => s + r.mtdKwh, 0) * vfdKwhRate);
        const tot7d = Math.round(vfdRows.reduce((s, r) => s + r.last7Kwh, 0) * vfdKwhRate);
        const totYest = Math.round(vfdRows.reduce((s, r) => s + r.yesterdayKwh, 0) * vfdKwhRate);
        const totToday = Math.round(totYest * 0.62);

        const exportVfdCsv = () => {
          const headers = ['Site Name', 'Lifetime kWh Saved', 'Lifetime CO2 (kg)', 'YTD kWh Saved', 'YTD CO2 (kg)', 'MTD kWh Saved', 'MTD CO2 (kg)', 'Last 7D kWh Saved', 'Last 7D CO2 (kg)', 'Yesterday kWh Saved', 'Yesterday CO2 (kg)'];
          const csv = [
            headers.join(','),
            ...vfdRows.map((r) =>
              [r.siteName, r.lifetimeKwh, r.lifetimeCo2, r.ytdKwh, r.ytdCo2, r.mtdKwh, r.mtdCo2, r.last7Kwh, r.last7Co2, r.yesterdayKwh, r.yesterdayCo2].join(',')
            ),
          ].join('\n');
          const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'vfd-drivepak-savings.csv';
          a.click();
          URL.revokeObjectURL(url);
        };

        const savedCurve = [12, 65, 56, 14, 16, 68, 52, 10, 14, 75, 54, 16, 16, 74, 56, 10, 14, 72, 50, 13, 11, 20, 12, 23, 4];
        const consumedCurve = [3, 27, 21, 3, 4, 26, 12, 1, 2, 18, 17, 2, 2, 19, 13, 1, 2, 20, 22, 2, 2, 5, 1, 7, 1];
        const xLabels = Array.from({ length: 8 }, (_, i) => {
          const d = new Date(Date.now() - (6 - i * (6 / 7)) * 24 * 60 * 60 * 1000);
          return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
        });
        const w = 1280;
        const h = 250;
        const padL = 62;
        const padR = 20;
        const padT = 16;
        const padB = 30;
        const plotW = w - padL - padR;
        const plotH = h - padT - padB;
        const toPts = (arr) =>
          arr.map((val, i) => [
            padL + (i / (arr.length - 1)) * plotW,
            padT + plotH - (val / 80) * plotH,
          ]);
        const smoothPath = (pts) =>
          pts.reduce((acc, p, i, a) => {
            if (i === 0) return `M ${p[0].toFixed(1)},${p[1].toFixed(1)}`;
            const prev = a[i - 1];
            const cx = ((prev[0] + p[0]) / 2).toFixed(1);
            return `${acc} C ${cx},${prev[1].toFixed(1)} ${cx},${p[1].toFixed(1)} ${p[0].toFixed(1)},${p[1].toFixed(1)}`;
          }, '');
        const savedPts = toPts(savedCurve);
        const consumedPts = toPts(consumedCurve);
        const savedLine = smoothPath(savedPts);
        const consumedLine = smoothPath(consumedPts);
        const savedArea = `${savedLine} L ${savedPts[savedPts.length - 1][0].toFixed(1)},${padT + plotH} L ${savedPts[0][0].toFixed(1)},${padT + plotH} Z`;
        const consumedArea = `${consumedLine} L ${consumedPts[consumedPts.length - 1][0].toFixed(1)},${padT + plotH} L ${consumedPts[0][0].toFixed(1)},${padT + plotH} Z`;
        const vfdDisplayIdx = hoveredVfdIdx != null ? hoveredVfdIdx : selectedVfdIdx;
        const activeVfdPt = vfdDisplayIdx != null ? {
          idx: vfdDisplayIdx,
          pinned: hoveredVfdIdx == null && selectedVfdIdx != null,
          x: savedPts[vfdDisplayIdx][0],
          savedY: savedPts[vfdDisplayIdx][1],
          consumedY: consumedPts[vfdDisplayIdx][1],
          saved: savedCurve[vfdDisplayIdx],
          consumed: consumedCurve[vfdDisplayIdx],
          label: xLabels[Math.min(xLabels.length - 1, Math.round((vfdDisplayIdx / (savedCurve.length - 1)) * (xLabels.length - 1)))],
        } : null;

        return (
          <>
            <section className="section-card">
              <div className="section-header" style={{ marginBottom: 14 }}>
                <div>
                  <div className="section-eyebrow">DRIVEPAK (VFD) ANALYTICS</div>
                  <h2 className="section-title" style={{ marginBottom: 2 }}>
                    DrivePak (VFD) Analytics
                  </h2>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    Energy savings, runtime, and efficiency metrics for Variable Frequency Drives
                  </div>
                </div>
              </div>

              {/* 4-Card Summary Row */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 12, marginBottom: 18 }}>
                {[
                  { period: 'Year to Date', saved: '17.4K kWh', runtime: '6.4K h', co2: '13.6K kg' },
                  { period: 'Last 30 Days', saved: '5.6K kWh', runtime: '2.0K h', co2: '4.3K kg' },
                  { period: 'Last 7 Days', saved: '1.4K kWh', runtime: '486.1 h', co2: '1.1K kg' },
                  { period: 'Today', saved: '30.5 kWh', runtime: '12.4 h', co2: '23.8 kg' },
                ].map((card) => (
                  <div key={card.period} className="phase-card" style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)' }}>{card.period}</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                      <span style={{ color: 'var(--text-muted)' }}>⚡ Saved</span>
                      <strong className="mono" style={{ color: '#16a34a' }}>{card.saved}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                      <span style={{ color: 'var(--text-muted)' }}>◷ Runtime</span>
                      <strong className="mono" style={{ color: '#2563eb' }}>{card.runtime}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                      <span style={{ color: 'var(--text-muted)' }}>🌿 CO₂ Saved</span>
                      <strong className="mono" style={{ color: '#15803d' }}>{card.co2}</strong>
                    </div>
                  </div>
                ))}
              </div>

              {/* Dual Spline Chart */}
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  background: '#f8fafc',
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  padding: '10px 8px 4px',
                  cursor: 'crosshair',
                }}
                onMouseLeave={() => setHoveredVfdIdx(null)}
              >
                {activeVfdPt && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 8,
                      right: 12,
                      zIndex: 4,
                      background: '#0f172a',
                      color: '#f8fafc',
                      padding: '5px 11px',
                      borderRadius: 8,
                      fontSize: 11.5,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      boxShadow: '0 4px 12px rgba(15,23,42,0.18)',
                      pointerEvents: 'none',
                    }}
                  >
                    <span style={{ color: '#94a3b8', fontWeight: 600 }}>
                      {activeVfdPt.label}{activeVfdPt.pinned ? ' (Pinned)' : ''}
                    </span>
                    <span className="mono" style={{ color: '#34d399', fontWeight: 700 }}>Saved {activeVfdPt.saved} kWh</span>
                    <span className="mono" style={{ color: '#60a5fa', fontWeight: 700 }}>Consumed {activeVfdPt.consumed} kWh</span>
                  </div>
                )}
                <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
                  <defs>
                    <linearGradient id="vfdSavedGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#10b981" stopOpacity="0.02" />
                    </linearGradient>
                    <linearGradient id="vfdConsumedGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.22" />
                      <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>
                  {[0, 20, 40, 60, 80].map((tick) => {
                    const y = padT + plotH - (tick / 80) * plotH;
                    return (
                      <g key={tick}>
                        <line x1={padL} y1={y} x2={w - padR} y2={y} stroke="#e2e8f0" strokeDasharray="3 3" />
                        <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="10" fill="#64748b">
                          {tick.toFixed(1)} kWh
                        </text>
                      </g>
                    );
                  })}
                  <path d={savedArea} fill="url(#vfdSavedGrad)" />
                  <path d={consumedArea} fill="url(#vfdConsumedGrad)" />
                  <path d={savedLine} fill="none" stroke="#10b981" strokeWidth="2.4" />
                  <path d={consumedLine} fill="none" stroke="#3b82f6" strokeWidth="2.2" />
                  {activeVfdPt && (
                    <g>
                      <line x1={activeVfdPt.x} y1={padT} x2={activeVfdPt.x} y2={padT + plotH} stroke="#94a3b8" strokeDasharray="3 3" strokeWidth="1.5" />
                      <circle cx={activeVfdPt.x} cy={activeVfdPt.savedY} r="5" fill="#10b981" stroke="#fff" strokeWidth="2" />
                      <circle cx={activeVfdPt.x} cy={activeVfdPt.consumedY} r="4.5" fill="#3b82f6" stroke="#fff" strokeWidth="2" />
                    </g>
                  )}
                  {savedPts.map((p, idx) => {
                    const sliceW = plotW / savedPts.length;
                    return (
                      <rect
                        key={idx}
                        x={p[0] - sliceW / 2}
                        y={padT}
                        width={sliceW}
                        height={plotH}
                        fill="transparent"
                        onMouseEnter={() => setHoveredVfdIdx(idx)}
                        onClick={() => setSelectedVfdIdx((prev) => (prev === idx ? null : idx))}
                      />
                    );
                  })}
                  {xLabels.map((lbl, i) => {
                    const x = padL + (i / (xLabels.length - 1)) * plotW;
                    return (
                      <text key={lbl} x={x} y={h - 6} textAnchor="middle" fontSize="9.5" fill="#64748b">
                        {lbl}
                      </text>
                    );
                  })}
                </svg>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, paddingTop: 10, borderTop: '1px solid var(--border)', fontSize: 12, color: 'var(--text-muted)' }}>
                <span>Data points: 43</span>
                <div style={{ display: 'flex', gap: 18 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-primary)', fontWeight: 600 }}>
                    <span style={{ width: 14, height: 3, background: '#10b981', borderRadius: 2 }} /> kWh Saved
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-primary)', fontWeight: 600 }}>
                    <span style={{ width: 14, height: 3, background: '#3b82f6', borderRadius: 2 }} /> kWh Consumed
                  </span>
                </div>
                <span>Interval: 4h</span>
              </div>

              {/* Top Sites by kWh Saved (Last 7 Days) */}
              <div style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 10 }}>
                  Top Sites by kWh Saved (Last 7 Days)
                </div>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Site</th>
                      <th style={{ textAlign: 'right' }}>Last 7D kWh Saved</th>
                      <th style={{ textAlign: 'right' }}>Last 7D Runtime (h)</th>
                      <th style={{ textAlign: 'right' }}>YTD kWh Saved</th>
                    </tr>
                  </thead>
                  <tbody>
                    {vfdRows.slice(0, 5).map((r, idx) => (
                      <tr key={r.id}>
                        <td style={{ fontWeight: 700 }}>{r.siteName}</td>
                        <td className="mono" style={{ textAlign: 'right', color: '#16a34a', fontWeight: 700 }}>
                          {(r.last7Kwh / 1000).toFixed(1)}K
                        </td>
                        <td className="mono" style={{ textAlign: 'right', color: '#2563eb', fontWeight: 600 }}>
                          {(486.1 - idx * 34.5).toFixed(1)}
                        </td>
                        <td className="mono" style={{ textAlign: 'right', fontWeight: 600 }}>
                          {(r.ytdKwh / 1000).toFixed(1)}K
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="section-card">
              <div className="section-header" style={{ marginBottom: 14 }}>
                <div>
                  <div className="section-eyebrow">ENERGY COST CONFIGURATION</div>
                  <h2 className="section-title" style={{ marginBottom: 0 }}>
                    VFD &amp; DrivePak Tariff Parameters (₹{vfdKwhRate.toFixed(2)}/kWh | ₹{vfdDemandRate}/kW)
                  </h2>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 16 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 6 }}>
                    Energy Cost per kWh (₹)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="1"
                    value={vfdKwhRate}
                    onChange={(e) => setVfdKwhRate(Number(e.target.value) || 8.5)}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 13 }}
                  />
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>Cost per kilowatt-hour of energy consumed</div>
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 6 }}>
                    Demand Cost per kW (₹)
                  </label>
                  <input
                    type="number"
                    step="10"
                    min="50"
                    value={vfdDemandRate}
                    onChange={(e) => setVfdDemandRate(Number(e.target.value) || 350)}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 13 }}
                  />
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>Cost per kilowatt of peak demand</div>
                </div>
              </div>
            </section>

            <section className="section-card" style={{ padding: '16px 20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 6 }}>Overall VFD Savings — Portfolio</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, fontSize: 13 }}>
                    <span>Lifetime: <strong className="mono" style={{ color: '#16a34a' }}>₹{totLifetime.toLocaleString('en-IN')}</strong></span>
                    <span>YTD: <strong className="mono" style={{ color: '#16a34a' }}>₹{totYtd.toLocaleString('en-IN')}</strong></span>
                    <span>MTD: <strong className="mono" style={{ color: '#16a34a' }}>₹{totMtd.toLocaleString('en-IN')}</strong></span>
                    <span>Last 7 Days: <strong className="mono" style={{ color: '#16a34a' }}>₹{tot7d.toLocaleString('en-IN')}</strong></span>
                    <span>Yesterday: <strong className="mono" style={{ color: '#16a34a' }}>₹{totYest.toLocaleString('en-IN')}</strong></span>
                    <span>Today: <strong className="mono" style={{ color: '#16a34a' }}>₹{totToday.toLocaleString('en-IN')}</strong></span>
                  </div>
                </div>
                <button type="button" className="btn btn-outline" onClick={exportVfdCsv}>
                  <Download size={13} /> Export CSV
                </button>
              </div>
            </section>

            <section className="section-card">
              <div className="section-header" style={{ marginBottom: 12 }}>
                <div>
                  <div className="section-eyebrow">SITE BREAKDOWN</div>
                  <h2 className="section-title" style={{ marginBottom: 0 }}>Detailed VFD Statistics by Site</h2>
                </div>
                <button type="button" className="btn btn-outline" onClick={exportVfdCsv}>
                  <Download size={13} /> Export CSV
                </button>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>SITE NAME</th>
                      <th style={{ background: '#eff6ff' }}>LIFETIME KWH</th>
                      <th style={{ background: '#eff6ff' }}>LIFETIME CO₂ (KG)</th>
                      <th style={{ background: '#f0fdf4' }}>YTD KWH</th>
                      <th style={{ background: '#f0fdf4' }}>YTD CO₂ (KG)</th>
                      <th style={{ background: '#fefce8' }}>MTD KWH</th>
                      <th style={{ background: '#fefce8' }}>MTD CO₂ (KG)</th>
                      <th style={{ background: '#f8fafc' }}>7D KWH</th>
                      <th style={{ background: '#f8fafc' }}>7D CO₂ (KG)</th>
                      <th style={{ background: '#faf5ff' }}>YESTERDAY KWH</th>
                      <th style={{ background: '#faf5ff' }}>YESTERDAY CO₂</th>
                    </tr>
                  </thead>
                  <tbody>
                    {vfdRows.map((r) => (
                      <tr key={r.id}>
                        <td style={{ fontWeight: 700 }}>{r.siteName}</td>
                        <td className="mono" style={{ background: '#eff6ff' }}>{r.lifetimeKwh.toLocaleString()}</td>
                        <td className="mono" style={{ background: '#eff6ff' }}>{r.lifetimeCo2.toLocaleString()}</td>
                        <td className="mono" style={{ background: '#f0fdf4' }}>{r.ytdKwh.toLocaleString()}</td>
                        <td className="mono" style={{ background: '#f0fdf4' }}>{r.ytdCo2.toLocaleString()}</td>
                        <td className="mono" style={{ background: '#fefce8' }}>{r.mtdKwh.toLocaleString()}</td>
                        <td className="mono" style={{ background: '#fefce8' }}>{r.mtdCo2.toLocaleString()}</td>
                        <td className="mono" style={{ background: '#f8fafc' }}>{r.last7Kwh.toLocaleString()}</td>
                        <td className="mono" style={{ background: '#f8fafc' }}>{r.last7Co2.toLocaleString()}</td>
                        <td className="mono" style={{ background: '#faf5ff' }}>{r.yesterdayKwh.toLocaleString()}</td>
                        <td className="mono" style={{ background: '#faf5ff' }}>{r.yesterdayCo2.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        );
      })()}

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

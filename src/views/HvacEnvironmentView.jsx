import React, { useState } from 'react';
import {
  Wind,
  Thermometer,
  Droplets,
  Users,
  Cpu,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Sliders,
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  Activity,
  Search,
  Zap,
  TrendingUp,
  Snowflake,
} from 'lucide-react';
import { DonutChart, HorizontalBarList } from '../components/AnalyticsCharts';
import Pagination from '../components/Pagination';
import {
  TARGET_VERTICALS,
  HVAC_CHILLERS,
  HVAC_AHUS,
  IAQ_ZONES,
  HVAC_AI_RECOMMENDATIONS,
  HVAC_24H_TRENDS,
  HVAC_WEEKLY_SCHEDULE,
  SCHEDULE_TIME_LABELS,
} from '../data/bmsData';

const MODE_CYCLE = ['Comfort', 'Occupancy-Led', 'Pre-Cool', 'Economy', 'Setback'];

const MODE_COLORS = {
  Comfort: { bg: '#dcfce7', color: '#166534' },
  'Occupancy-Led': { bg: '#e0f2fe', color: '#075985' },
  'Pre-Cool': { bg: '#fef3c7', color: '#92400e' },
  Economy: { bg: '#f1f5f9', color: '#334155' },
  Setback: { bg: '#f3f4f6', color: '#6b7280' },
};

export default function HvacEnvironmentView({
  vertical,
  activeSubPage = 'plant',
  onChangeSubPage,
}) {
  // Multi-page navigation state: 'plant' | 'plant-detail' | 'ahu' | 'ahu-detail' | 'iaq' | 'optimisation'
  const [detailPage, setDetailPage] = useState(null);
  const resolvedSub = activeSubPage === 'hvac-analytics' ? 'cycling' : activeSubPage;
  const page = detailPage || resolvedSub;
  const setPage = (next) => {
    if (next === 'plant-detail' || next === 'ahu-detail') {
      setDetailPage(next);
    } else {
      setDetailPage(null);
      if (onChangeSubPage) onChangeSubPage(next);
    }
  };
  const HVAC_DIAG_TABS = [
    { id: 'cycling', label: 'Cycling Analysis' },
    { id: 'hvac-energy', label: 'HVAC Energy' },
    { id: 'realtime-temp', label: 'Realtime Temp' },
    { id: 'runtime-trends', label: 'Runtime Trends' },
    { id: 'refrigeration', label: 'Refrigeration' },
    { id: 'failure', label: 'Failure Prediction' },
    { id: 'setpoint-dev', label: 'Setpoint Deviation' },
    { id: 'temp-diff', label: 'Temp Differential' },
    { id: 'runtime-eff', label: 'Runtime Efficiency' },
    { id: 'multi-site', label: 'Multi-Site' },
  ];
  const isHvacDiag = !detailPage && HVAC_DIAG_TABS.some((t) => t.id === page);
  const [minHumidity, setMinHumidity] = useState(30);
  const [maxHumidity, setMaxHumidity] = useState(70);
  const [rtSelectedIds, setRtSelectedIds] = useState(['AHU-01']);
  const [rtMetrics, setRtMetrics] = useState({
    space: true,
    supply: false,
    returnTemp: false,
    outside: false,
    setpoint: true,
  });
  const [plantSearch, setPlantSearch] = useState('');
  const [plantStatusFilter, setPlantStatusFilter] = useState('All');
  const [ahuSearch, setAhuSearch] = useState('');
  const [plantPage, setPlantPage] = useState(1);
  const [ahuPage, setAhuPage] = useState(1);
  const [hoveredTempIdx, setHoveredTempIdx] = useState(null);
  const [selectedTempIdx, setSelectedTempIdx] = useState(null);
  const [hoveredRtIdx, setHoveredRtIdx] = useState(null);
  const [selectedRtIdx, setSelectedRtIdx] = useState(null);
  const [iaqFilter, setIaqFilter] = useState('All');
  const [selectedChillerId, setSelectedChillerId] = useState('CH-01');
  const [selectedAhuId, setSelectedAhuId] = useState('AHU-01');
  const [trendIdx, setTrendIdx] = useState(4); // 12:00 default
  const [schedules, setSchedules] = useState(HVAC_WEEKLY_SCHEDULE);
  const [chwSetpoint, setChwSetpoint] = useState(6.8);
  const [damperTarget, setDamperTarget] = useState(40);
  const [approvedRecs, setApprovedRecs] = useState({});
  const [auditLog, setAuditLog] = useState([
    {
      time: '09:15 AM',
      user: 'Chief Engineer (Approved)',
      action: 'Enabled Occupancy-Led setback on AHU-05 Conference Wing',
    },
  ]);

  const selectedChiller =
    HVAC_CHILLERS.find((c) => c.id === selectedChillerId) || HVAC_CHILLERS[0];
  const selectedAhu =
    HVAC_AHUS.find((a) => a.id === selectedAhuId) || HVAC_AHUS[0];

  const handleToggleScheduleCell = (zoneIdx, slotIdx) => {
    setSchedules((prev) =>
      prev.map((row, rIdx) => {
        if (rIdx !== zoneIdx) return row;
        const nextSlots = row.slots.map((mode, sIdx) => {
          if (sIdx !== slotIdx) return mode;
          const nextIdx = (MODE_CYCLE.indexOf(mode) + 1) % MODE_CYCLE.length;
          return MODE_CYCLE[nextIdx];
        });
        return { ...row, slots: nextSlots };
      })
    );
  };

  const handleApproveRec = (rec) => {
    const nextState = !approvedRecs[rec.id];
    setApprovedRecs((prev) => ({ ...prev, [rec.id]: nextState }));
    if (nextState) {
      setAuditLog((prev) => [
        {
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          user: 'Engineering Approval',
          action: `${rec.title} (${rec.target})`,
        },
        ...prev,
      ]);
    }
  };

  // Simulator calculations
  const simDeltaTemp = chwSetpoint - 6.8;
  const simPowerSavedKw = Math.max(0, Math.round(simDeltaTemp * 18 - (damperTarget - 40) * 0.25));
  const simMonthlyKwh = simPowerSavedKw * 10 * 26;
  const simMonthlyInr = simMonthlyKwh * 8;
  const simCo2Est = Math.max(410, Math.round(720 - (damperTarget - 40) * 4.5));

  // Crisp 1120x180 SVG chart helper
  const width = 1120;
  const height = 180;
  const padL = 42;
  const padR = 18;
  const padT = 14;
  const padB = 24;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const stepX = plotW / (HVAC_24H_TRENDS.length - 1);
  const maxKw = 380;

  const kwCoords = HVAC_24H_TRENDS.map((pt, i) => ({
    x: padL + i * stepX,
    y: padT + plotH - (pt.chillerKw / maxKw) * plotH,
  }));

  const buildSmooth = (pts) => {
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i += 1) {
      const cx = (pts[i].x + pts[i + 1].x) / 2;
      d += ` C ${cx} ${pts[i].y}, ${cx} ${pts[i + 1].y}, ${pts[i + 1].x} ${pts[i + 1].y}`;
    }
    return d;
  };

  const kwLine = buildSmooth(kwCoords);
  const kwArea = `${kwLine} L ${kwCoords[kwCoords.length - 1].x} ${padT + plotH} L ${kwCoords[0].x} ${padT + plotH} Z`;
  const activeTrend = HVAC_24H_TRENDS[trendIdx] || HVAC_24H_TRENDS[0];

  const basePage = page.startsWith('plant')
    ? 'plant'
    : page.startsWith('ahu')
    ? 'ahu'
    : page;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <section className="section-card">
        {(page === 'plant-detail' || page === 'ahu-detail') && (
          <div style={{ marginBottom: 12 }}>
            <button
              type="button"
              className="btn btn-outline"
              style={{ padding: '5px 12px', fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 6 }}
              onClick={() => setPage(page === 'plant-detail' ? 'plant' : 'ahu')}
            >
              <ArrowLeft size={14} /> {page === 'plant-detail' ? 'Back to Chiller Plant' : 'Back to AHU Fleet'}
            </button>
          </div>
        )}
        <div className="section-header" style={{ marginBottom: 0 }}>
          <div>
            <div className="section-eyebrow">
              03 / HVAC &amp; ENVIRONMENT
              {page === 'plant-detail' && ` › CHILLER PLANT › ${selectedChiller.id}`}
              {page === 'ahu-detail' && ` › AHU CONSOLE › ${selectedAhu.id}`}
            </div>
            <h1 className="section-title" style={{ fontSize: 26 }}>
              Comfort with smarter control.
            </h1>
            <p className="section-subtitle">
              Monitor HVAC equipment, indoor air quality and occupancy. Optimise operating
              schedules within approved engineering and comfort limits.
            </p>
          </div>
          <span className="status-badge online">● {vertical.siteName}</span>
        </div>
      </section>

      {/* Top 4 KPIs */}
      <section className="kpi-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Chiller Plant Load</span>
            <span className="kpi-icon"><Wind size={16} /></span>
          </div>
          <div className="kpi-value mono">2 / 3 Active</div>
          <div className="kpi-sub">338 kW total • CHW Supply 6.8 °C</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Avg Indoor Temp</span>
            <span className="kpi-icon"><Thermometer size={16} /></span>
          </div>
          <div className="kpi-value mono">{vertical.kpis.iaqTemp} °C</div>
          <div className="kpi-sub good">Within 22.0–24.5 °C comfort band</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Avg CO₂ &amp; Humidity</span>
            <span className="kpi-icon"><Droplets size={16} /></span>
          </div>
          <div className="kpi-value mono">{vertical.kpis.iaqCo2} ppm</div>
          <div className="kpi-sub">{vertical.kpis.iaqRh}% RH • 1 zone elevated</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Occupancy-Led Sync</span>
            <span className="kpi-icon"><Users size={16} /></span>
          </div>
          <div className="kpi-value mono">68% Avg</div>
          <div className="kpi-sub good">HVAC &amp; lighting schedules matched</div>
        </div>
      </section>

      {/* PAGE 1: CHILLER PLANT OVERVIEW & THERMAL TREND */}
      {isHvacDiag && (
        <section className="section-card" style={{ padding: '12px 16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div className="section-eyebrow" style={{ marginBottom: 0 }}>HVAC DIAGNOSTICS &amp; TRENDS</div>
            <div className="filter-tabs" style={{ flexWrap: 'wrap' }}>
              {HVAC_DIAG_TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`filter-tab ${page === t.id ? 'active' : ''}`}
                  onClick={() => setPage(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {page === 'plant' && (
        <>
          <section className="section-card" style={{ padding: '18px 20px' }}>
            <div className="section-header" style={{ marginBottom: 10 }}>
              <div>
                <div className="section-eyebrow" style={{ fontSize: 10 }}>24-HOUR THERMAL TREND</div>
                <h2 className="section-title" style={{ fontSize: 17 }}>
                  Chiller Plant Power (kW) &amp; Chilled Water ΔT
                </h2>
              </div>
              <span className="mono" style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                {activeTrend.hour}: {activeTrend.chillerKw} kW • ΔT {activeTrend.chwDelta} °C
              </span>
            </div>

            <div className="chart-wrap">
              <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', minWidth: 600, height: 'auto', display: 'block' }}>
                <defs>
                  <linearGradient id="hvacKwGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#16a34a" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#16a34a" stopOpacity="0.02" />
                  </linearGradient>
                </defs>
                {[0, 0.5, 1].map((frac) => {
                  const y = padT + plotH * (1 - frac);
                  return (
                    <g key={frac}>
                      <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="#e5eee8" strokeWidth="1" />
                      <text x={padL - 8} y={y + 3} textAnchor="end" fontSize="9" fill="#6c7f75">
                        {Math.round(maxKw * frac)}
                      </text>
                    </g>
                  );
                })}
                <path d={kwArea} fill="url(#hvacKwGrad)" />
                <path d={kwLine} fill="none" stroke="#16a34a" strokeWidth="2.2" />
                {HVAC_24H_TRENDS.map((pt, idx) => {
                  const { x, y } = kwCoords[idx];
                  const isSel = idx === trendIdx;
                  return (
                    <g
                      key={pt.hour}
                      style={{ cursor: 'pointer' }}
                      onMouseEnter={() => setTrendIdx(idx)}
                      onClick={() => setTrendIdx(idx)}
                    >
                      <rect x={x - stepX / 2} y={padT} width={stepX} height={plotH + padB} fill="transparent" />
                      {isSel && (
                        <line x1={x} y1={padT} x2={x} y2={padT + plotH} stroke="#16a34a" strokeDasharray="3 3" />
                      )}
                      <circle
                        cx={x}
                        cy={y}
                        r={isSel ? 4 : 2.2}
                        fill={isSel ? '#15803d' : '#22c55e'}
                        stroke="#ffffff"
                        strokeWidth={isSel ? 1.8 : 1}
                      />
                      <text
                        x={x}
                        y={height - 6}
                        textAnchor="middle"
                        fontSize="9"
                        fontWeight={isSel ? '700' : '500'}
                        fill={isSel ? '#0f1f18' : '#6c7f75'}
                      >
                        {pt.hour}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </section>

          <section className="section-card">
            <div className="section-header" style={{ marginBottom: 12 }}>
              <div>
                <div className="section-eyebrow">HVAC PLANT MONITORING</div>
                <h2 className="section-title">Chillers &amp; Primary Pumps (Click to Open Asset Page)</h2>
              </div>
            </div>
            <div className="table-toolbar">
              <div className="search-input-wrap">
                <Search size={14} className="search-icon" />
                <input
                  type="text"
                  className="search-input"
                  value={plantSearch}
                  onChange={(e) => setPlantSearch(e.target.value)}
                  placeholder="Search chiller, pump, protocol..."
                />
              </div>
              <div className="filter-tabs">
                {['All', 'Running', 'Warning', 'Standby'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`filter-tab ${plantStatusFilter === st ? 'active' : ''}`}
                    onClick={() => setPlantStatusFilter(st)}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Asset ID</th>
                    <th>Equipment</th>
                    <th>Load</th>
                    <th>Supply / Return</th>
                    <th>Line Pressure</th>
                    <th>Power</th>
                    <th>Status</th>
                    <th>Drill-Down</th>
                  </tr>
                </thead>
                <tbody>
                  {HVAC_CHILLERS.filter((c) => {
                    const q = plantSearch.trim().toLowerCase();
                    const matchQ =
                      !q ||
                      c.id.toLowerCase().includes(q) ||
                      c.name.toLowerCase().includes(q) ||
                      c.protocol.toLowerCase().includes(q);
                    const matchSt = plantStatusFilter === 'All' || c.status === plantStatusFilter;
                    return matchQ && matchSt;
                  })
                    .slice((plantPage - 1) * 4, plantPage * 4)
                    .map((c) => (
                    <tr
                      key={c.id}
                      className="meter-row-clickable"
                      onClick={() => {
                        setSelectedChillerId(c.id);
                        setPage('plant-detail');
                      }}
                    >
                      <td className="mono" style={{ fontWeight: 700 }}>{c.id}</td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{c.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{c.protocol}</div>
                      </td>
                      <td className="mono">{c.loadPct}%</td>
                      <td className="mono">{c.chwSupply} °C / {c.chwReturn} °C</td>
                      <td className="mono">{c.pressureBar} bar</td>
                      <td className="mono">{c.kw} kW</td>
                      <td>
                        <span className={`status-badge ${c.status === 'Warning' ? 'warn' : 'online'}`}>
                          ● {c.status}
                        </span>
                      </td>
                      <td>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 600, color: 'var(--accent-strong)' }}>
                          Open Page <ArrowRight size={13} />
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              totalItems={
                HVAC_CHILLERS.filter((c) => {
                  const q = plantSearch.trim().toLowerCase();
                  const matchQ =
                    !q ||
                    c.id.toLowerCase().includes(q) ||
                    c.name.toLowerCase().includes(q) ||
                    c.protocol.toLowerCase().includes(q);
                  const matchSt = plantStatusFilter === 'All' || c.status === plantStatusFilter;
                  return matchQ && matchSt;
                }).length
              }
              pageSize={4}
              currentPage={plantPage}
              onPageChange={setPlantPage}
            />
          </section>
        </>
      )}

      {/* PAGE 1B: DEDICATED CHILLER / PUMP DETAIL PAGE */}
      {page === 'plant-detail' && (
        <section className="section-card">
          <div className="section-header">
            <div>
              <div className="section-eyebrow">EQUIPMENT DETAIL PAGE • {selectedChiller.protocol}</div>
              <h2 className="section-title">
                {selectedChiller.id} — {selectedChiller.name}
              </h2>
            </div>
            <span className={`status-badge ${selectedChiller.status === 'Warning' ? 'warn' : 'online'}`}>
              ● {selectedChiller.status}
            </span>
          </div>

          <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 18 }}>
            <div className="phase-card">
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Chilled Water Supply / Return</div>
              <div className="mono" style={{ fontSize: 18, fontWeight: 800, marginTop: 4 }}>
                {selectedChiller.chwSupply} °C / {selectedChiller.chwReturn} °C
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--accent-strong)' }}>
                ΔT: {(selectedChiller.chwReturn - selectedChiller.chwSupply).toFixed(1)} °C
              </div>
            </div>
            <div className="phase-card">
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Condenser Approach</div>
              <div className="mono" style={{ fontSize: 18, fontWeight: 800, marginTop: 4 }}>
                {selectedChiller.condApproach.toFixed(1)} °C
              </div>
              <div style={{ fontSize: 11.5, color: selectedChiller.condApproach > 3.5 ? '#b45309' : 'var(--text-muted)' }}>
                Design threshold: &lt; 3.5 °C
              </div>
            </div>
            <div className="phase-card">
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Line Pressure &amp; VFD</div>
              <div className="mono" style={{ fontSize: 18, fontWeight: 800, marginTop: 4 }}>
                {selectedChiller.pressureBar} bar • {selectedChiller.vfdPct}%
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Load: {selectedChiller.loadPct}%</div>
            </div>
            <div className="phase-card">
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Active Power Draw</div>
              <div className="mono" style={{ fontSize: 18, fontWeight: 800, marginTop: 4 }}>
                {selectedChiller.kw} kW
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Runtime: 4,120 hrs</div>
            </div>
          </div>

          {selectedChiller.alarmNote && (
            <div
              style={{
                padding: '12px 14px',
                borderRadius: 8,
                background: 'var(--warning-soft)',
                fontSize: 12.5,
                color: '#92400e',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <AlertTriangle size={16} />
              <span><strong>Active Plant Warning:</strong> {selectedChiller.alarmNote}</span>
            </div>
          )}
        </section>
      )}

      {/* PAGE 2: AHU & DUCTWORK CONSOLE */}
      {page === 'ahu' && (
        <section className="section-card">
          <div className="section-header">
            <div>
              <div className="section-eyebrow">AIR HANDLING &amp; VENTILATION</div>
              <h2 className="section-title">AHU Fleet Console (Click Any Unit for Detail Page)</h2>
            </div>
            <div className="search-input-wrap">
              <Search size={14} className="search-icon" />
              <input
                type="text"
                className="search-input"
                value={ahuSearch}
                onChange={(e) => setAhuSearch(e.target.value)}
                placeholder="Search AHU ID or served zone..."
              />
            </div>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Unit</th>
                  <th>Served Zone</th>
                  <th>Supply / Return</th>
                  <th>Fresh Air Damper</th>
                  <th>Fan VFD</th>
                  <th>Filter ΔP</th>
                  <th>Status</th>
                  <th>Drill-Down</th>
                </tr>
              </thead>
              <tbody>
                {HVAC_AHUS.filter((a) => {
                  const q = ahuSearch.trim().toLowerCase();
                  return !q || a.id.toLowerCase().includes(q) || a.zone.toLowerCase().includes(q);
                })
                  .slice((ahuPage - 1) * 4, ahuPage * 4)
                  .map((a) => (
                  <tr
                    key={a.id}
                    className="meter-row-clickable"
                    onClick={() => {
                      setSelectedAhuId(a.id);
                      setPage('ahu-detail');
                    }}
                  >
                    <td className="mono" style={{ fontWeight: 700 }}>{a.id}</td>
                    <td style={{ fontWeight: 600 }}>{a.zone}</td>
                    <td className="mono">{a.supplyTemp} °C / {a.returnTemp} °C</td>
                    <td className="mono">{a.damperPct}%</td>
                    <td className="mono">{a.fanVfd}%</td>
                    <td className="mono">{a.filterDp}</td>
                    <td><span className="status-badge online">● {a.status}</span></td>
                    <td>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 600, color: 'var(--accent-strong)' }}>
                        Inspect AHU <ArrowRight size={13} />
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            totalItems={
              HVAC_AHUS.filter((a) => {
                const q = ahuSearch.trim().toLowerCase();
                return !q || a.id.toLowerCase().includes(q) || a.zone.toLowerCase().includes(q);
              }).length
            }
            pageSize={4}
            currentPage={ahuPage}
            onPageChange={setAhuPage}
          />
        </section>
      )}

      {/* PAGE 2B: DEDICATED AHU DETAIL PAGE */}
      {page === 'ahu-detail' && (
        <section className="section-card">
          <div className="section-header">
            <div>
              <div className="section-eyebrow">AHU DETAIL CONSOLE</div>
              <h2 className="section-title">
                {selectedAhu.id} — {selectedAhu.zone}
              </h2>
            </div>
            <span className="status-badge online">● {selectedAhu.status}</span>
          </div>

          <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
            <div className="phase-card">
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Supply Air Temp</div>
              <div className="mono" style={{ fontSize: 20, fontWeight: 800, marginTop: 4 }}>
                {selectedAhu.supplyTemp} °C
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Setpoint: 15.0 °C</div>
            </div>
            <div className="phase-card">
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Return Air Temp</div>
              <div className="mono" style={{ fontSize: 20, fontWeight: 800, marginTop: 4 }}>
                {selectedAhu.returnTemp} °C
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--accent-strong)' }}>Zone comfort nominal</div>
            </div>
            <div className="phase-card">
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Fresh-Air Damper &amp; VFD</div>
              <div className="mono" style={{ fontSize: 20, fontWeight: 800, marginTop: 4 }}>
                {selectedAhu.damperPct}% / {selectedAhu.fanVfd}%
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>CO₂-modulated</div>
            </div>
            <div className="phase-card">
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Filter Differential (ΔP)</div>
              <div className="mono" style={{ fontSize: 20, fontWeight: 800, marginTop: 4 }}>
                {selectedAhu.filterDp}
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--accent-strong)' }}>Clean (&lt; 250 Pa)</div>
            </div>
          </div>
        </section>
      )}

      {/* PAGE 3: IAQ, HUMIDITY ANALYSIS & INTERACTIVE OCCUPANCY SCHEDULE EDITOR */}
      {page === 'iaq' && (
        <>
          <section className="threshold-bar">
            <div>
              <div className="section-eyebrow" style={{ marginBottom: 2 }}>HVAC HUMIDITY &amp; IAQ ANALYSIS</div>
              <div style={{ fontSize: 13.5, fontWeight: 700 }}>
                Acceptable Humidity Range Thresholds (Typical: 30–60% comfort, 40–60% cooling)
              </div>
            </div>
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>
                Min Humidity (%):{' '}
                <input
                  type="number"
                  className="threshold-input"
                  value={minHumidity}
                  min={10}
                  max={60}
                  onChange={(e) => setMinHumidity(Number(e.target.value) || 0)}
                />
              </label>
              <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>
                Max Humidity (%):{' '}
                <input
                  type="number"
                  className="threshold-input"
                  value={maxHumidity}
                  min={40}
                  max={90}
                  onChange={(e) => setMaxHumidity(Number(e.target.value) || 100)}
                />
              </label>
            </div>
          </section>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: 12 }}>
            {(() => {
              const withinCount = IAQ_ZONES.filter((z) => z.rh >= minHumidity && z.rh <= maxHumidity).length;
              const withinPct = IAQ_ZONES.length ? ((withinCount / IAQ_ZONES.length) * 100).toFixed(1) : '100.0';
              const avgRh = IAQ_ZONES.length
                ? (IAQ_ZONES.reduce((s, z) => s + z.rh, 0) / IAQ_ZONES.length).toFixed(1)
                : '48.0';
              const outCount = IAQ_ZONES.length - withinCount;
              return [
                { title: 'Total Devices', value: String(HVAC_CHILLERS.length + HVAC_AHUS.length), sub: 'Across all sites', color: '#0d9488', bg: '#ccfbf1', icon: <Wind size={15} color="#0d9488" /> },
                { title: 'Avg Humidity', value: `${avgRh}%`, sub: 'Fleet average', color: '#0284c7', bg: '#e0f2fe', icon: <Droplets size={15} color="#0284c7" /> },
                { title: 'Avg Control Score', value: '87.8', sub: 'Fleet average', color: '#16a34a', bg: '#dcfce7', icon: <ShieldCheck size={15} color="#16a34a" /> },
                { title: 'Within Range', value: `${withinPct}%`, sub: `${minHumidity}% – ${maxHumidity}% RH`, color: '#16a34a', bg: '#dcfce7', icon: <Activity size={15} color="#16a34a" /> },
                { title: 'Out-of-Band Zones', value: String(outCount), sub: 'Low + High combined', color: outCount > 0 ? '#dc2626' : '#16a34a', bg: outCount > 0 ? '#fee2e2' : '#dcfce7', icon: <AlertTriangle size={15} color={outCount > 0 ? '#dc2626' : '#16a34a'} /> },
                { title: 'Avg Variability', value: '4.2% RH', sub: 'Std deviation avg', color: '#7c3aed', bg: '#ede9fe', icon: <Thermometer size={15} color="#7c3aed" /> },
              ].map((k) => (
                <section key={k.title} className="section-card" style={{ marginBottom: 0, padding: '14px 15px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <div style={{ width: 28, height: 28, borderRadius: 7, background: k.bg, display: 'grid', placeItems: 'center' }}>
                      {k.icon}
                    </div>
                    <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-secondary)' }}>{k.title}</span>
                  </div>
                  <div className="mono" style={{ fontSize: 20, fontWeight: 800, color: k.color }}>{k.value}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{k.sub}</div>
                </section>
              ));
            })()}
          </div>

          <section className="analytics-3col">
            <DonutChart
              title="Humidity Rating Distribution"
              subtitle="Fleet comfort score breakdown"
              centerValue="87.8%"
              centerLabel="Control Score"
              segments={[
                { label: 'Excellent', value: 4, color: '#22c55e' },
                { label: 'Good', value: 2, color: '#3b82f6' },
                { label: 'Critical', value: 0, color: '#ef4444' },
              ]}
            />
            <DonutChart
              title="Humidity Range Distribution"
              subtitle={`Target band: ${minHumidity}% – ${maxHumidity}% RH`}
              centerValue={`${IAQ_ZONES.filter((z) => z.rh >= minHumidity && z.rh <= maxHumidity).length}/${IAQ_ZONES.length}`}
              centerLabel="In Range"
              segments={[
                {
                  label: 'Within Range',
                  value: IAQ_ZONES.filter((z) => z.rh >= minHumidity && z.rh <= maxHumidity).length,
                  color: '#22c55e',
                },
                {
                  label: 'Too Low',
                  value: IAQ_ZONES.filter((z) => z.rh < minHumidity).length,
                  color: '#3b82f6',
                },
                {
                  label: 'Too High',
                  value: IAQ_ZONES.filter((z) => z.rh > maxHumidity).length,
                  color: '#ef4444',
                },
              ]}
            />
            <DonutChart
              title="Humidity Stability Breakdown"
              subtitle="Variance over last 7 days"
              centerValue="6"
              centerLabel="Zones"
              segments={[
                { label: 'Very Stable', value: 4, color: '#0ea5e9' },
                { label: 'Moderate Variation', value: 1, color: '#16a34a' },
                { label: 'High Variation', value: 1, color: '#f97316' },
              ]}
            />
          </section>

          <section className="analytics-2col">
            <HorizontalBarList
              title="Lowest Humidity Control Scores"
              subtitle="Zones needing damper / dehumidification tuning"
              maxValue={100}
              unit="%"
              items={[
                { label: 'Parking & Basement B1', value: 78, color: '#f97316' },
                { label: 'Conference Wing (Floor 5)', value: 84, color: '#eab308' },
                { label: 'Main Lobby & Cafeteria', value: 88, color: '#22c55e' },
                { label: 'Open Workspace (Floors 4–9)', value: 94, color: '#16a34a' },
              ]}
            />
            <HorizontalBarList
              title="Zone CO₂ Levels (ppm)"
              subtitle="Fresh-air ventilation demand ranking"
              maxValue={1200}
              unit=" ppm"
              items={[
                { label: 'Conference Wing (Floor 5)', value: 940, color: '#f97316' },
                { label: 'Main Lobby & Cafeteria', value: 680, color: '#22c55e' },
                { label: 'Open Workspace (Floors 4–9)', value: 615, color: '#22c55e' },
                { label: 'Executive Suites (Floors 10–12)', value: 490, color: '#16a34a' },
              ]}
            />
          </section>

          <section className="section-card">
            <div className="section-header">
              <div>
                <div className="section-eyebrow">INDOOR ENVIRONMENTAL QUALITY</div>
                <h2 className="section-title">Zone Comfort, CO₂ &amp; Live Occupancy</h2>
              </div>
              <div className="filter-tabs">
                {['All', 'Optimal', 'Elevated CO₂'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`filter-tab ${iaqFilter === st ? 'active' : ''}`}
                    onClick={() => setIaqFilter(st)}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="insights-grid">
              {IAQ_ZONES.filter((z) => iaqFilter === 'All' || z.status === iaqFilter).map((z) => (
                <div key={z.zone} className="insight-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="status-badge online">{z.mode}</span>
                    <span className={`status-badge ${z.status === 'Optimal' ? 'online' : 'warn'}`}>
                      {z.status}
                    </span>
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 700 }}>{z.zone}</div>
                  <div className="hero-site-specs" style={{ gap: 8 }}>
                    <div className="phase-card" style={{ padding: '8px 10px' }}>
                      <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Temp / RH</div>
                      <div className="mono" style={{ fontSize: 14, fontWeight: 700 }}>
                        {z.temp}°C / {z.rh}%
                      </div>
                    </div>
                    <div className="phase-card" style={{ padding: '8px 10px' }}>
                      <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>CO₂ / PM2.5</div>
                      <div className="mono" style={{ fontSize: 14, fontWeight: 700, color: z.co2 > 850 ? '#b45309' : 'inherit' }}>
                        {z.co2} ppm
                      </div>
                    </div>
                  </div>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginBottom: 4 }}>
                      <span style={{ color: 'var(--text-secondary)' }}>Live Occupancy</span>
                      <span className="mono" style={{ fontWeight: 700 }}>{z.occupancy}%</span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${z.occupancy}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="section-card">
            <div className="section-header">
              <div>
                <div className="section-eyebrow">OCCUPANCY-LED SCHEDULES</div>
                <h2 className="section-title">Interactive Operating Schedule Matrix</h2>
                <p className="section-subtitle">
                  Click any time slot to cycle HVAC &amp; lighting schedule mode (Comfort → Occupancy-Led → Pre-Cool → Economy → Setback).
                </p>
              </div>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Zone / Floor Group</th>
                    {SCHEDULE_TIME_LABELS.map((t) => (
                      <th key={t}>{t}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {schedules.map((row, zIdx) => (
                    <tr key={row.zone}>
                      <td style={{ fontWeight: 600 }}>{row.zone}</td>
                      {row.slots.map((mode, sIdx) => {
                        const style = MODE_COLORS[mode] || MODE_COLORS.Comfort;
                        return (
                          <td key={`${row.zone}-${sIdx}`}>
                            <button
                              type="button"
                              onClick={() => handleToggleScheduleCell(zIdx, sIdx)}
                              style={{
                                border: 'none',
                                borderRadius: 6,
                                padding: '5px 8px',
                                fontSize: 11,
                                fontWeight: 600,
                                background: style.bg,
                                color: style.color,
                                cursor: 'pointer',
                                width: '100%',
                              }}
                            >
                              {mode}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              totalItems={
                HVAC_CHILLERS.filter((c) => {
                  const q = plantSearch.trim().toLowerCase();
                  const matchQ =
                    !q ||
                    c.id.toLowerCase().includes(q) ||
                    c.name.toLowerCase().includes(q) ||
                    c.protocol.toLowerCase().includes(q);
                  const matchSt = plantStatusFilter === 'All' || c.status === plantStatusFilter;
                  return matchQ && matchSt;
                }).length
              }
              pageSize={4}
              currentPage={plantPage}
              onPageChange={setPlantPage}
            />
          </section>
        </>
      )}

      {/* DEDICATED HVAC CYCLING ANALYSIS (NexRev Screenshot 13.08.39) */}
      {page === 'cycling' && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: 12 }}>
            {[
              { title: 'Total Devices', value: String(HVAC_CHILLERS.length + HVAC_AHUS.length), sub: 'Across all sites', color: '#0284c7', bg: '#e0f2fe', icon: <Activity size={15} color="#0284c7" /> },
              { title: 'Avg Wear Index', value: '33.8', sub: 'Healthy fleet', color: '#16a34a', bg: '#dcfce7', icon: <Cpu size={15} color="#16a34a" /> },
              { title: 'High-Risk Devices', value: '2', sub: 'Short cycling risk', color: '#dc2626', bg: '#fee2e2', icon: <AlertTriangle size={15} color="#dc2626" /> },
              { title: 'Total Fleet Cycles', value: '3.3k', sub: 'All modes combined', color: '#2563eb', bg: '#dbeafe', icon: <CalendarClock size={15} color="#2563eb" /> },
              { title: 'Avg Cycle Duration', value: '54.7 min', sub: 'Across active modes', color: '#7c3aed', bg: '#ede9fe', icon: <Wind size={15} color="#7c3aed" /> },
              { title: 'Short Cycling Rate', value: '24.6%', sub: 'Fleet avg short cycle %', color: '#ea580c', bg: '#ffedd5', icon: <ShieldCheck size={15} color="#ea580c" /> },
            ].map((k) => (
              <section key={k.title} className="section-card" style={{ marginBottom: 0, padding: '14px 15px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 7, background: k.bg, display: 'grid', placeItems: 'center' }}>
                    {k.icon}
                  </div>
                  <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-secondary)' }}>{k.title}</span>
                </div>
                <div className="mono" style={{ fontSize: 20, fontWeight: 800, color: k.color }}>{k.value}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{k.sub}</div>
              </section>
            ))}
          </div>

          <section className="analytics-3col">
            <DonutChart
              title="Short Cycling Risk Distribution"
              subtitle="Units flagged for rapid start/stop"
              centerValue="11"
              centerLabel="Units"
              segments={[
                { label: 'High Risk', value: 2, color: '#f97316' },
                { label: 'Low Risk', value: 9, color: '#16a34a' },
              ]}
            />
            <DonutChart
              title="Fleet Runtime Breakdown"
              subtitle="Operating mode split (7d)"
              centerValue="100%"
              centerLabel="Runtime"
              segments={[
                { label: 'Cooling', value: 64, color: '#2563eb' },
                { label: 'Ventilation', value: 33, color: '#14b8a6' },
                { label: 'Heating', value: 3, color: '#ea580c' },
              ]}
            />
            <HorizontalBarList
              title="Top Devices by Wear Index"
              subtitle="Equipment Wear Index (0–100)"
              maxValue={100}
              items={[
                { label: 'CH-02 • Water-Cooled Chiller 02', value: 88, displayValue: '88', color: '#dc2626' },
                { label: 'AHU-04 • Conference Wing', value: 76, displayValue: '76', color: '#dc2626' },
                { label: 'CH-01 • Water-Cooled Chiller 01', value: 54, displayValue: '54', color: '#f97316' },
                { label: 'AHU-01 • Lobby & Retail', value: 28, displayValue: '28', color: '#16a34a' },
                { label: 'AHU-02 • Operations Floor 4–6', value: 22, displayValue: '22', color: '#16a34a' },
                { label: 'AHU-03 • Engineering 7–9', value: 18, displayValue: '18', color: '#16a34a' },
              ]}
            />
          </section>

          <section style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 16 }}>
            <HorizontalBarList
              title="Top Short Cyclers"
              subtitle="Percentage of cycles shorter than 10 minutes"
              maxValue={100}
              unit="%"
              items={[
                { label: 'CH-02 • Water-Cooled Chiller 02', value: 68, color: '#dc2626' },
                { label: 'AHU-04 • Conference Wing', value: 58, color: '#dc2626' },
                { label: 'AHU-05 • Cafeteria & Atrium', value: 34, color: '#f97316' },
                { label: 'CH-03 • Backup Chiller', value: 18, color: '#eab308' },
                { label: 'AHU-01 • Lobby & Retail', value: 9, color: '#16a34a' },
              ]}
            />
            <DonutChart
              title="Cycling Quality Distribution"
              subtitle="Fleet cycle health rating"
              centerValue="73%"
              centerLabel="Good+"
              segments={[
                { label: 'Excellent', value: 4, color: '#16a34a' },
                { label: 'Good', value: 4, color: '#22c55e' },
                { label: 'Fair', value: 1, color: '#eab308' },
                { label: 'Poor - Frequent Short Cycling', value: 1, color: '#ea580c' },
                { label: 'N/A - Low Activity', value: 1, color: '#0ea5e9' },
              ]}
            />
          </section>
        </>
      )}

      {/* HVAC ENERGY CONSUMPTION ANALYSIS (NexRev Screenshot 13.08.56) */}
      {page === 'hvac-energy' && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: 12 }}>
            {[
              { title: 'Total Devices', value: String(HVAC_CHILLERS.length + HVAC_AHUS.length), sub: 'Across all sites', color: '#0d9488', bg: '#ccfbf1', icon: <Cpu size={15} color="#0d9488" /> },
              { title: 'Fleet Daily Energy', value: '431.3 kWh', sub: 'Total daily consumption', color: '#d97706', bg: '#fef3c7', icon: <Zap size={15} color="#d97706" /> },
              { title: 'Est. Monthly', value: '12.9 MWh', sub: 'Projected from daily', color: '#2563eb', bg: '#dbeafe', icon: <TrendingUp size={15} color="#2563eb" /> },
              { title: 'Avg Daily / Device', value: '39.2 kWh', sub: 'Per device average', color: '#7c3aed', bg: '#ede9fe', icon: <Activity size={15} color="#7c3aed" /> },
              { title: 'High Intensity', value: '4', sub: 'Very High + High devices', color: '#dc2626', bg: '#fee2e2', icon: <AlertTriangle size={15} color="#dc2626" /> },
              { title: 'Fleet Load Mix', value: '92% Cooling', sub: 'Dominant energy load', color: '#0284c7', bg: '#e0f2fe', icon: <Wind size={15} color="#0284c7" /> },
            ].map((k) => (
              <section key={k.title} className="section-card" style={{ marginBottom: 0, padding: '14px 15px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 7, background: k.bg, display: 'grid', placeItems: 'center' }}>
                    {k.icon}
                  </div>
                  <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-secondary)' }}>{k.title}</span>
                </div>
                <div className="mono" style={{ fontSize: 19, fontWeight: 800, color: k.color }}>{k.value}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{k.sub}</div>
              </section>
            ))}
          </div>

          <section className="analytics-3col">
            <DonutChart
              title="Energy Load Distribution"
              subtitle="Share by HVAC function"
              centerValue="92%"
              centerLabel="Cooling"
              segments={[
                { label: 'Cooling', value: 92, color: '#2563eb' },
                { label: 'Fan / Ventilation', value: 7, color: '#14b8a6' },
                { label: 'Heating', value: 1, color: '#ea580c' },
              ]}
            />
            <DonutChart
              title="Energy Intensity Distribution"
              subtitle="Device load intensity tiers"
              centerValue="11"
              centerLabel="Devices"
              segments={[
                { label: 'Very High', value: 2, color: '#dc2626' },
                { label: 'High', value: 2, color: '#f97316' },
                { label: 'Medium', value: 4, color: '#eab308' },
                { label: 'Low', value: 3, color: '#16a34a' },
              ]}
            />
            <HorizontalBarList
              title="Top Devices by Daily Energy"
              subtitle="Est. Daily kWh"
              maxValue={120}
              unit=" kWh"
              items={[
                { label: 'CH-01 • Water-Cooled Chiller 01', value: 112, color: '#dc2626' },
                { label: 'CH-02 • Water-Cooled Chiller 02', value: 94, color: '#dc2626' },
                { label: 'AHU-03 • Engineering Floors 7–9', value: 58, color: '#f97316' },
                { label: 'AHU-01 • Lobby & Retail', value: 48, color: '#f97316' },
                { label: 'AHU-02 • Operations 4–6', value: 36, color: '#eab308' },
                { label: 'AHU-04 • Conference Wing', value: 28, color: '#eab308' },
              ]}
            />
          </section>

          <section style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 16 }}>
            <HorizontalBarList
              title="Top Sites by Daily Energy"
              subtitle="HVAC daily consumption across portfolio"
              maxValue={1200}
              unit=" kWh"
              items={TARGET_VERTICALS.slice(0, 5).map((s) => ({
                label: s.siteName.split('—')[0].trim(),
                value: Math.round((s.kpis?.powerKw || 120) * 5.2),
                color: '#14b8a6',
              }))}
            />
            <DonutChart
              title="Dominant Load Distribution"
              subtitle="Cooling vs Fan / Ventilation"
              centerValue="92%"
              centerLabel="Cooling"
              segments={[
                { label: 'Cooling', value: 92, color: '#2563eb' },
                { label: 'Fan / Ventilation', value: 8, color: '#94a3b8' },
              ]}
            />
          </section>
        </>
      )}

      {/* DEDICATED HVAC MULTI-SITE COMPARISON (NexRev Screenshot 14.07.12) */}
      {page === 'multi-site' && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: 12 }}>
            {[
              { title: 'Total Sites', value: String(TARGET_VERTICALS.length), sub: 'Compared', color: '#0d9488', bg: '#ccfbf1', icon: <Users size={15} color="#0d9488" /> },
              { title: 'Total Devices', value: String(HVAC_CHILLERS.length + HVAC_AHUS.length), sub: 'Across all sites', color: '#2563eb', bg: '#dbeafe', icon: <Wind size={15} color="#2563eb" /> },
              { title: 'Avg Space Temp', value: '23.6 °C', sub: 'Fleet average', color: '#ea580c', bg: '#ffedd5', icon: <Thermometer size={15} color="#ea580c" /> },
              { title: 'Avg Utilization', value: '68.4%', sub: 'Fleet average', color: '#16a34a', bg: '#dcfce7', icon: <Activity size={15} color="#16a34a" /> },
              { title: 'Avg Monthly kWh', value: '28,450', sub: 'Per site average', color: '#d97706', bg: '#fef3c7', icon: <Zap size={15} color="#d97706" /> },
              {
                title: 'Good / Excellent',
                value: `${TARGET_VERTICALS.filter((s) => (s.kpis?.comfortScore ?? 90) >= 88).length}/${TARGET_VERTICALS.length}`,
                sub: 'Sites with quality',
                color: '#16a34a',
                bg: '#dcfce7',
                icon: <ShieldCheck size={15} color="#16a34a" />,
              },
            ].map((k) => (
              <section key={k.title} className="section-card" style={{ marginBottom: 0, padding: '14px 15px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 7, background: k.bg, display: 'grid', placeItems: 'center' }}>
                    {k.icon}
                  </div>
                  <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-secondary)' }}>{k.title}</span>
                </div>
                <div className="mono" style={{ fontSize: 20, fontWeight: 800, color: k.color }}>{k.value}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{k.sub}</div>
              </section>
            ))}
          </div>

          <section className="analytics-3col">
            <DonutChart
              title="Control Quality Distribution"
              subtitle="Site comfort & stability rating"
              centerValue={`${TARGET_VERTICALS.length}`}
              centerLabel="Sites"
              segments={[
                { label: 'Excellent', value: TARGET_VERTICALS.filter((s) => (s.kpis?.comfortScore ?? 90) >= 92).length, color: '#16a34a' },
                { label: 'Good', value: TARGET_VERTICALS.filter((s) => (s.kpis?.comfortScore ?? 90) >= 86 && (s.kpis?.comfortScore ?? 90) < 92).length, color: '#2563eb' },
                { label: 'Fair', value: TARGET_VERTICALS.filter((s) => (s.kpis?.comfortScore ?? 90) < 86).length || 1, color: '#eab308' },
              ]}
            />
            <DonutChart
              title="Cooling vs Heating Hours"
              subtitle="Portfolio thermal demand split"
              centerValue="96%"
              centerLabel="Cooling"
              segments={[
                { label: 'Cooling Hours', value: 96, color: '#2563eb' },
                { label: 'Heating Hours', value: 4, color: '#dc2626' },
              ]}
            />
            <HorizontalBarList
              title="Utilization Rate by Site"
              subtitle="Utilization Rate %"
              maxValue={100}
              unit="%"
              items={TARGET_VERTICALS.slice(0, 6).map((s, idx) => ({
                label: s.siteName.split('—')[0].trim(),
                value: [78, 72, 65, 84, 58, 69][idx % 6],
                color: '#16a34a',
              }))}
            />
          </section>

          <section style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 16 }}>
            <HorizontalBarList
              title="Energy Consumption by Site"
              subtitle="Estimated monthly HVAC kWh"
              maxValue={45000}
              unit=" kWh"
              items={TARGET_VERTICALS.slice(0, 6).map((s) => ({
                label: s.siteName.split('—')[0].trim(),
                value: Math.round((s.kpis?.powerKw || 120) * 160),
                color: '#ea580c',
              }))}
            />
            <HorizontalBarList
              title="Device Count by Site"
              subtitle="Monitored HVAC & zone controllers"
              maxValue={45}
              unit=" units"
              items={TARGET_VERTICALS.slice(0, 6).map((s, idx) => ({
                label: s.siteName.split('—')[0].trim(),
                value: [37, 32, 28, 34, 22, 26][idx % 6],
                color: '#0d9488',
              }))}
            />
          </section>
        </>
      )}

      {/* REALTIME TEMPERATURE MONITORING (NexRev Screenshot 14.08.10) */}
      {page === 'realtime-temp' && (() => {
        const allRtDevices = [
          ...HVAC_CHILLERS.map((c) => ({ id: c.id, label: `${c.id} (${c.name})`, space: 23.6, supply: c.chwSupply, returnTemp: c.chwReturn, setpoint: 23.5 })),
          ...HVAC_AHUS.map((a) => ({ id: a.id, label: `${a.id} (${a.zone})`, space: 23.9, supply: a.supplyTemp, returnTemp: a.returnTemp, setpoint: 23.5 })),
        ];
        const activeRtDevices = allRtDevices.filter((d) => rtSelectedIds.includes(d.id));
        const primaryDev = activeRtDevices[0] || allRtDevices[0];
        const avgSpace = activeRtDevices.length
          ? (activeRtDevices.reduce((s, d) => s + d.space, 0) / activeRtDevices.length).toFixed(1)
          : '—';
        const avgDelta = activeRtDevices.length
          ? (activeRtDevices.reduce((s, d) => s + (d.supply - d.returnTemp), 0) / activeRtDevices.length).toFixed(1)
          : '—';
        const totalPts = activeRtDevices.length * 1143;

        const metricDefs = [
          { key: 'space', label: 'Space Temp', color: '#2563eb', points: [23.2, 23.4, 23.6, 23.9, 24.1, 23.8, 23.7, 23.5, 23.4, 23.3] },
          { key: 'supply', label: 'Supply Temp', color: '#0d9488', points: [14.2, 14.0, 13.8, 13.9, 14.1, 14.3, 14.0, 13.9, 14.1, 14.2] },
          { key: 'returnTemp', label: 'Return Temp', color: '#d97706', points: [22.8, 23.0, 23.2, 23.5, 23.7, 23.4, 23.2, 23.1, 22.9, 22.8] },
          { key: 'outside', label: 'Outside Temp', color: '#64748b', points: [27.5, 28.4, 29.8, 31.2, 32.0, 31.5, 30.2, 29.0, 28.1, 27.6] },
          { key: 'setpoint', label: 'Setpoint', color: '#dc2626', points: [23.5, 23.5, 23.5, 23.5, 23.5, 23.5, 23.5, 23.5, 23.5, 23.5] },
        ];

        const toPolyline = (vals) =>
          vals
            .map((v, idx) => {
              const x = 45 + (idx / (vals.length - 1)) * 930;
              const y = 175 - ((v - 12) / 22) * 150;
              return `${x.toFixed(1)},${y.toFixed(1)}`;
            })
            .join(' ');

        return (
          <>
            <section className="section-card">
              <div className="section-header" style={{ marginBottom: 12 }}>
                <div>
                  <div className="section-eyebrow">DEVICE SELECTION</div>
                  <h2 className="section-title" style={{ marginBottom: 0 }}>
                    Realtime Temperature Monitoring ({rtSelectedIds.length} of {allRtDevices.length} selected)
                  </h2>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setRtSelectedIds(allRtDevices.map((d) => d.id))}
                  >
                    Select All
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setRtSelectedIds([])}
                  >
                    Clear All
                  </button>
                </div>
              </div>

              {rtSelectedIds.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
                  {rtSelectedIds.map((id) => (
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
                        onClick={() => setRtSelectedIds((prev) => prev.filter((x) => x !== id))}
                        style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#15803d', fontWeight: 800, padding: 0 }}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <div
                style={{
                  maxHeight: 170,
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
                {allRtDevices.map((d) => {
                  const checked = rtSelectedIds.includes(d.id);
                  return (
                    <label
                      key={d.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        fontSize: 12.5,
                        cursor: 'pointer',
                        padding: '4px 6px',
                        borderRadius: 6,
                        background: checked ? '#ecfdf5' : 'transparent',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setRtSelectedIds((prev) =>
                            checked ? prev.filter((x) => x !== d.id) : [...prev, d.id]
                          )
                        }
                        style={{ accentColor: '#16a34a' }}
                      />
                      <span className="mono" style={{ fontWeight: 700, color: '#0f172a' }}>{d.id}</span>
                      <span style={{ color: '#0f766e' }}>{d.label.replace(d.id, '').trim()}</span>
                    </label>
                  );
                })}
              </div>
            </section>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 14 }}>
              {[
                { title: 'Latest Space Temp', val: avgSpace === '—' ? '—' : `${avgSpace} °C`, sub: 'Most recent reading', color: '#0f172a', bg: '#dbeafe', icon: <Thermometer size={15} color="#2563eb" /> },
                { title: 'Avg Temp Deviation', val: activeRtDevices.length ? '+0.3 °C' : '—', sub: 'From setpoint', color: '#16a34a', bg: '#dcfce7', icon: <Activity size={15} color="#16a34a" /> },
                { title: 'Avg Supply-Return Δ', val: avgDelta === '—' ? '—' : `${avgDelta} °C`, sub: 'Temperature differential', color: '#d97706', bg: '#fef3c7', icon: <Wind size={15} color="#d97706" /> },
                { title: 'Data Points', val: totalPts.toLocaleString(), sub: `Across ${activeRtDevices.length} device${activeRtDevices.length === 1 ? '' : 's'}`, color: '#0284c7', bg: '#e0f2fe', icon: <Cpu size={15} color="#0284c7" /> },
              ].map((k) => (
                <section key={k.title} className="section-card" style={{ marginBottom: 0, padding: '14px 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <div style={{ width: 28, height: 28, borderRadius: 7, background: k.bg, display: 'grid', placeItems: 'center' }}>
                      {k.icon}
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>{k.title}</span>
                  </div>
                  <div className="mono" style={{ fontSize: 22, fontWeight: 800, color: k.color }}>{k.val}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{k.sub}</div>
                </section>
              ))}
            </div>

            <section className="section-card" style={{ padding: '14px 18px', marginBottom: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', marginRight: 4 }}>Metrics:</span>
                {metricDefs.map((m) => {
                  const active = rtMetrics[m.key];
                  return (
                    <button
                      key={m.key}
                      type="button"
                      onClick={() => setRtMetrics((prev) => ({ ...prev, [m.key]: !prev[m.key] }))}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '6px 12px',
                        borderRadius: 999,
                        border: active ? `1px solid ${m.color}` : '1px solid var(--border)',
                        background: active ? m.color : '#f8fafc',
                        color: active ? '#ffffff' : 'var(--text-secondary)',
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      <span
                        style={{
                          width: 7,
                          height: 7,
                          borderRadius: '50%',
                          background: active ? '#ffffff' : m.color,
                        }}
                      />
                      {m.label}
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="section-card">
              <div className="section-header" style={{ marginBottom: 12 }}>
                <div>
                  <h2 className="section-title" style={{ marginBottom: 2 }}>Temperature Chart</h2>
                  <p className="section-subtitle">
                    {primaryDev ? `${primaryDev.id} • 15 min interval trend — hover or click to pin` : 'Select a device above'}
                  </p>
                </div>
              </div>
              {(() => {
                const tempTimeLabels = ['00:00', '03:00', '06:00', '09:00', '12:00', '15:00', '18:00', '21:00', '23:45'];
                const tempDisplayIdx = hoveredTempIdx != null ? hoveredTempIdx : selectedTempIdx;
                const ptCount = metricDefs[0]?.points?.length || 9;
                const activeTempX = tempDisplayIdx != null ? 45 + (tempDisplayIdx / Math.max(1, ptCount - 1)) * 910 : null;
                const activeTempLabel = tempDisplayIdx != null ? tempTimeLabels[Math.min(tempTimeLabels.length - 1, Math.round((tempDisplayIdx / Math.max(1, ptCount - 1)) * (tempTimeLabels.length - 1)))] : '';
                return (
                  <div
                    style={{ position: 'relative', cursor: 'crosshair' }}
                    onMouseLeave={() => setHoveredTempIdx(null)}
                  >
                    {tempDisplayIdx != null && (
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
                          gap: 10,
                          flexWrap: 'wrap',
                          boxShadow: '0 4px 12px rgba(15,23,42,0.18)',
                          pointerEvents: 'none',
                        }}
                      >
                        <span style={{ color: '#94a3b8', fontWeight: 600 }}>
                          {activeTempLabel}{hoveredTempIdx == null && selectedTempIdx != null ? ' (Pinned)' : ''}
                        </span>
                        {metricDefs.filter((m) => rtMetrics[m.key]).map((m) => (
                          <span key={m.key} className="mono" style={{ color: m.color, fontWeight: 700 }}>
                            {m.label.split(' ')[0]} {m.points[tempDisplayIdx]}°C
                          </span>
                        ))}
                      </div>
                    )}
                    <svg viewBox="0 0 1000 205" style={{ width: '100%', height: 'auto', background: '#f8fafc', borderRadius: 10, border: '1px solid var(--border)', display: 'block' }}>
                      {[35, 75, 115, 155].map((y) => (
                        <line key={y} x1="45" y1={y} x2="975" y2={y} stroke="#e2e8f0" strokeWidth="1" />
                      ))}
                      <text x="8" y="38" fontSize="10" fill="#64748b">32°C</text>
                      <text x="8" y="78" fontSize="10" fill="#64748b">26°C</text>
                      <text x="8" y="118" fontSize="10" fill="#64748b">20°C</text>
                      <text x="8" y="158" fontSize="10" fill="#64748b">14°C</text>
                      {metricDefs.map((m) =>
                        rtMetrics[m.key] ? (
                          <polyline
                            key={m.key}
                            fill="none"
                            stroke={m.color}
                            strokeWidth="2.5"
                            strokeDasharray={m.key === 'setpoint' ? '6 4' : undefined}
                            points={toPolyline(m.points)}
                          />
                        ) : null
                      )}
                      {activeTempX != null && (
                        <line x1={activeTempX} y1="25" x2={activeTempX} y2="175" stroke="#94a3b8" strokeDasharray="3 3" strokeWidth="1.5" />
                      )}
                      {Array.from({ length: ptCount }, (_, idx) => {
                        const sliceW = 910 / ptCount;
                        const x = 45 + (idx / Math.max(1, ptCount - 1)) * 910;
                        return (
                          <rect
                            key={idx}
                            x={x - sliceW / 2}
                            y="20"
                            width={sliceW}
                            height="160"
                            fill="transparent"
                            onMouseEnter={() => setHoveredTempIdx(idx)}
                            onClick={() => setSelectedTempIdx((prev) => (prev === idx ? null : idx))}
                          />
                        );
                      })}
                      {tempTimeLabels.map((t, i) => (
                        <text key={t} x={45 + (i / 8) * 910} y="196" fontSize="10" fill="#64748b">{t}</text>
                      ))}
                    </svg>
                  </div>
                );
              })()}
            </section>
          </>
        );
      })()}

      {/* DEDICATED HVAC RUNTIME EFFICIENCY ANALYSIS (NexRev Screenshot 14.08.49) */}
      {page === 'runtime-eff' && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: 12 }}>
            {[
              { title: 'Total Devices', value: String(HVAC_CHILLERS.length + HVAC_AHUS.length), sub: 'Analyzed in period', color: '#0284c7', bg: '#e0f2fe', icon: <Wind size={15} color="#0284c7" /> },
              { title: 'Avg Cooling Eff.', value: '94.2%', sub: 'Fleet average', color: '#16a34a', bg: '#dcfce7', icon: <Activity size={15} color="#16a34a" /> },
              { title: 'Avg Heating Eff.', value: '23.9%', sub: 'Fleet average', color: '#dc2626', bg: '#fee2e2', icon: <Thermometer size={15} color="#dc2626" /> },
              { title: 'Avg Vent Eff.', value: '50.9%', sub: 'Fleet average', color: '#d97706', bg: '#fef3c7', icon: <Cpu size={15} color="#d97706" /> },
              { title: 'Total Wasted Hours', value: '186.4', sub: 'Across all modes', color: '#ea580c', bg: '#ffedd5', icon: <CalendarClock size={15} color="#ea580c" /> },
              { title: 'Devices with Issues', value: '4', sub: 'Need attention', color: '#dc2626', bg: '#fee2e2', icon: <AlertTriangle size={15} color="#dc2626" /> },
            ].map((k) => (
              <section key={k.title} className="section-card" style={{ marginBottom: 0, padding: '14px 15px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 7, background: k.bg, display: 'grid', placeItems: 'center' }}>
                    {k.icon}
                  </div>
                  <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-secondary)' }}>{k.title}</span>
                </div>
                <div className="mono" style={{ fontSize: 20, fontWeight: 800, color: k.color }}>{k.value}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{k.sub}</div>
              </section>
            ))}
          </div>

          <section className="analytics-3col">
            <DonutChart
              title="Efficiency Distribution"
              subtitle="Fleet runtime efficiency tiers"
              centerValue="11"
              centerLabel="Devices"
              segments={[
                { label: 'Excellent (≥90%)', value: 5, color: '#16a34a' },
                { label: 'Good (70–89%)', value: 4, color: '#eab308' },
                { label: 'Poor (<70%)', value: 2, color: '#dc2626' },
              ]}
            />

            <section className="section-card" style={{ marginBottom: 0, padding: '18px 20px' }}>
              <div style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 2 }}>Avg Efficiency by Mode</div>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginBottom: 12 }}>Efficiency (%)</div>
              <svg viewBox="0 0 300 185" style={{ width: '100%', height: 'auto', display: 'block' }}>
                {[30, 65, 100, 135].map((y) => (
                  <line key={y} x1="34" y1={y} x2="285" y2={y} stroke="#e2e8f0" strokeWidth="1" />
                ))}
                <text x="6" y="34" fontSize="10" fill="#64748b">100%</text>
                <text x="12" y="104" fontSize="10" fill="#64748b">50%</text>
                <text x="18" y="140" fontSize="10" fill="#64748b">0%</text>
                {[
                  { label: 'Cooling', pct: 94, color: '#16a34a', x: 64 },
                  { label: 'Heating', pct: 82, color: '#22c55e', x: 146 },
                  { label: 'Ventilation', pct: 51, color: '#dc2626', x: 228 },
                ].map((bar) => {
                  const h = (bar.pct / 100) * 105;
                  return (
                    <g key={bar.label}>
                      <rect x={bar.x} y={135 - h} width="30" height={h} rx="4" fill={bar.color} />
                      <text x={bar.x + 15} y={130 - h} textAnchor="middle" fontSize="10" fontWeight="700" fill="#0f172a">
                        {bar.pct}%
                      </text>
                      <text x={bar.x + 15} y="158" textAnchor="middle" fontSize="10.5" fill="#475569">
                        {bar.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </section>

            <DonutChart
              title="Issue Distribution"
              subtitle="Primary inefficiency root cause"
              centerValue="64%"
              centerLabel="Healthy"
              segments={[
                { label: 'No Significant Issues', value: 7, color: '#16a34a' },
                { label: 'Fan / Blower Problem', value: 3, color: '#dc2626' },
                { label: 'Damper / Economizer', value: 1, color: '#f97316' },
              ]}
            />
          </section>

          <section style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 16 }}>
            <HorizontalBarList
              title="Top Devices by Wasted Hours"
              subtitle="Unoccupied / off-schedule runtime hours (7d)"
              maxValue={60}
              unit=" hrs"
              items={[
                { label: 'AHU-04 • Conference Wing', value: 52.4, color: '#dc2626' },
                { label: 'CH-02 • Water-Cooled Chiller 02', value: 44.8, color: '#dc2626' },
                { label: 'AHU-03 • Engineering Floors 7–9', value: 28.2, color: '#ef4444' },
                { label: 'AHU-01 • Lobby & Retail', value: 22.6, color: '#f97316' },
                { label: 'CH-01 • Water-Cooled Chiller 01', value: 18.4, color: '#f97316' },
                { label: 'AHU-02 • Operations Floor 4–6', value: 12.0, color: '#eab308' },
              ]}
            />

            <section className="section-card" style={{ marginBottom: 0, padding: '18px 20px' }}>
              <div style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 2 }}>Wasted Hours by Mode</div>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginBottom: 12 }}>Hours wasted across modes</div>
              <svg viewBox="0 0 300 190" style={{ width: '100%', height: 'auto', display: 'block' }}>
                {[25, 65, 105, 145].map((y) => (
                  <line key={y} x1="36" y1={y} x2="285" y2={y} stroke="#e2e8f0" strokeWidth="1" />
                ))}
                <text x="6" y="29" fontSize="10" fill="#64748b">200h</text>
                <text x="6" y="109" fontSize="10" fill="#64748b">100h</text>
                <text x="16" y="149" fontSize="10" fill="#64748b">0h</text>
                {[
                  { label: 'Cooling', hrs: 22, color: '#2563eb', x: 66 },
                  { label: 'Heating', hrs: 8, color: '#ea580c', x: 148 },
                  { label: 'Ventilation', hrs: 156.4, color: '#06b6d4', x: 230 },
                ].map((bar) => {
                  const h = (bar.hrs / 200) * 120;
                  return (
                    <g key={bar.label}>
                      <rect x={bar.x} y={145 - h} width="30" height={h} rx="4" fill={bar.color} />
                      <text x={bar.x + 15} y={140 - h} textAnchor="middle" fontSize="10" fontWeight="700" fill="#0f172a">
                        {bar.hrs}h
                      </text>
                      <text x={bar.x + 15} y="168" textAnchor="middle" fontSize="10.5" fill="#475569">
                        {bar.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </section>
          </section>
        </>
      )}

      {/* HVAC RUNTIME TRENDS (NexRev Screenshot 14.09.40) */}
      {page === 'runtime-trends' && (() => {
        const allTrendDevices = [
          ...HVAC_CHILLERS.map((c) => ({ id: c.id, label: `${c.id} (${c.name})`, hrs: 7.8, kwh: 192 })),
          ...HVAC_AHUS.map((a) => ({ id: a.id, label: `${a.id} (${a.zone})`, hrs: 6.2, kwh: 64 })),
        ];
        const activeTrendDevices = allTrendDevices.filter((d) => rtSelectedIds.includes(d.id));
        const avgHrs = activeTrendDevices.length
          ? (activeTrendDevices.reduce((s, d) => s + d.hrs, 0) / activeTrendDevices.length).toFixed(2)
          : '0.00';
        const totalKwh = activeTrendDevices.reduce((s, d) => s + d.kwh, 0);
        const rtW = 1280;
        const rtH = 250;
        const rtPadL = 48;
        const rtPadR = 20;
        const rtPadT = 16;
        const rtPadB = 30;
        const rtPlotW = rtW - rtPadL - rtPadR;
        const rtPlotH = rtH - rtPadT - rtPadB;
        const coolCurve = [3, 22, 22, 7, 7, 20, 17, 2, 2, 16, 19, 3, 2, 18, 16, 2, 2, 25, 19, 4, 3, 6, 12, 7, 3, 9, 15, 8, 1];
        const ventCurve = [4, 15, 11, 2, 2, 17, 17, 2, 2, 24, 16, 2, 2, 22, 18, 2, 2, 20, 12, 2, 2, 2, 5, 4, 2, 4, 5, 6, 1];
        const heatCurve = [0.2, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.2, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1];
        const rtPts = (arr) =>
          arr.map((v, i) => [
            rtPadL + (i / (arr.length - 1)) * rtPlotW,
            rtPadT + rtPlotH - (v / 30) * rtPlotH,
          ]);
        const rtSmooth = (pts) =>
          pts.reduce((acc, p, i, a) => {
            if (i === 0) return `M ${p[0].toFixed(1)},${p[1].toFixed(1)}`;
            const prev = a[i - 1];
            const cx = ((prev[0] + p[0]) / 2).toFixed(1);
            return `${acc} C ${cx},${prev[1].toFixed(1)} ${cx},${p[1].toFixed(1)} ${p[0].toFixed(1)},${p[1].toFixed(1)}`;
          }, '');
        const coolPts = rtPts(coolCurve);
        const ventPts = rtPts(ventCurve);
        const heatPts = rtPts(heatCurve);
        const coolLine = rtSmooth(coolPts);
        const ventLine = rtSmooth(ventPts);
        const heatLine = rtSmooth(heatPts);
        const coolArea = `${coolLine} L ${coolPts[coolPts.length - 1][0].toFixed(1)},${rtPadT + rtPlotH} L ${coolPts[0][0].toFixed(1)},${rtPadT + rtPlotH} Z`;
        const ventArea = `${ventLine} L ${ventPts[ventPts.length - 1][0].toFixed(1)},${rtPadT + rtPlotH} L ${ventPts[0][0].toFixed(1)},${rtPadT + rtPlotH} Z`;
        const rtLabels = Array.from({ length: 8 }, (_, i) => {
          const d = new Date(Date.now() - (6 - i * (6 / 7)) * 24 * 60 * 60 * 1000);
          return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
        });
        const rtDisplayIdx = hoveredRtIdx != null ? hoveredRtIdx : selectedRtIdx;
        const activeRtPt = rtDisplayIdx != null ? {
          idx: rtDisplayIdx,
          pinned: hoveredRtIdx == null && selectedRtIdx != null,
          x: coolPts[rtDisplayIdx][0],
          coolY: coolPts[rtDisplayIdx][1],
          ventY: ventPts[rtDisplayIdx][1],
          cool: coolCurve[rtDisplayIdx],
          vent: ventCurve[rtDisplayIdx],
          heat: heatCurve[rtDisplayIdx],
          label: rtLabels[Math.min(rtLabels.length - 1, Math.round((rtDisplayIdx / (coolCurve.length - 1)) * (rtLabels.length - 1)))],
        } : null;

        return (
          <>
            <section className="section-card">
              <div className="section-header" style={{ marginBottom: 14 }}>
                <div>
                  <div className="section-eyebrow">HVAC RUNTIME TRENDS</div>
                  <h2 className="section-title" style={{ marginBottom: 2 }}>HVAC Runtime Trends</h2>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    Total runtime hours across all units by mode
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 12, marginBottom: 18 }}>
                {[
                  { label: 'Total Cooling', val: '418.3h', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
                  { label: 'Total Heating', val: '0.3h', color: '#ea580c', bg: '#fff7ed', border: '#fed7aa' },
                  { label: 'Total Vent', val: '321.5h', color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' },
                  { label: 'Est. Energy', val: '2983.7 kWh', color: 'var(--text-primary)', bg: '#f8fafc', border: 'var(--border)' },
                ].map((c) => (
                  <div
                    key={c.label}
                    style={{
                      padding: '14px 16px',
                      borderRadius: 10,
                      border: `1px solid ${c.border}`,
                      background: c.bg,
                    }}
                  >
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginBottom: 6 }}>{c.label}</div>
                    <div className="mono" style={{ fontSize: 22, fontWeight: 800, color: c.color }}>{c.val}</div>
                  </div>
                ))}
              </div>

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
                onMouseLeave={() => setHoveredRtIdx(null)}
              >
                {activeRtPt && (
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
                      {activeRtPt.label}{activeRtPt.pinned ? ' (Pinned)' : ''}
                    </span>
                    <span className="mono" style={{ color: '#60a5fa', fontWeight: 700 }}>Cooling {activeRtPt.cool}h</span>
                    <span className="mono" style={{ color: '#34d399', fontWeight: 700 }}>Vent {activeRtPt.vent}h</span>
                    <span className="mono" style={{ color: '#fb923c', fontWeight: 700 }}>Heat {activeRtPt.heat}h</span>
                  </div>
                )}
                <svg viewBox={`0 0 ${rtW} ${rtH}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
                  <defs>
                    <linearGradient id="rtCoolGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.02" />
                    </linearGradient>
                    <linearGradient id="rtVentGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity="0.22" />
                      <stop offset="100%" stopColor="#10b981" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>
                  {[0, 5, 10, 15, 20, 25, 30].map((tick) => {
                    const y = rtPadT + rtPlotH - (tick / 30) * rtPlotH;
                    return (
                      <g key={tick}>
                        <line x1={rtPadL} y1={y} x2={rtW - rtPadR} y2={y} stroke="#e2e8f0" strokeDasharray="3 3" />
                        <text x={rtPadL - 8} y={y + 4} textAnchor="end" fontSize="10" fill="#64748b">{tick}h</text>
                      </g>
                    );
                  })}
                  <path d={coolArea} fill="url(#rtCoolGrad)" />
                  <path d={ventArea} fill="url(#rtVentGrad)" />
                  <path d={coolLine} fill="none" stroke="#3b82f6" strokeWidth="2.4" />
                  <path d={ventLine} fill="none" stroke="#10b981" strokeWidth="2.2" />
                  <path d={heatLine} fill="none" stroke="#ea580c" strokeWidth="2" />
                  {activeRtPt && (
                    <g>
                      <line x1={activeRtPt.x} y1={rtPadT} x2={activeRtPt.x} y2={rtPadT + rtPlotH} stroke="#94a3b8" strokeDasharray="3 3" strokeWidth="1.5" />
                      <circle cx={activeRtPt.x} cy={activeRtPt.coolY} r="5" fill="#3b82f6" stroke="#fff" strokeWidth="2" />
                      <circle cx={activeRtPt.x} cy={activeRtPt.ventY} r="4.5" fill="#10b981" stroke="#fff" strokeWidth="2" />
                    </g>
                  )}
                  {coolPts.map((p, idx) => {
                    const sliceW = rtPlotW / coolPts.length;
                    return (
                      <rect
                        key={idx}
                        x={p[0] - sliceW / 2}
                        y={rtPadT}
                        width={sliceW}
                        height={rtPlotH}
                        fill="transparent"
                        onMouseEnter={() => setHoveredRtIdx(idx)}
                        onClick={() => setSelectedRtIdx((prev) => (prev === idx ? null : idx))}
                      />
                    );
                  })}
                  {rtLabels.map((lbl, i) => {
                    const x = rtPadL + (i / (rtLabels.length - 1)) * rtPlotW;
                    return (
                      <text key={lbl} x={x} y={rtH - 6} textAnchor="middle" fontSize="9.5" fill="#64748b">{lbl}</text>
                    );
                  })}
                </svg>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, paddingTop: 10, borderTop: '1px solid var(--border)', fontSize: 12, color: 'var(--text-muted)' }}>
                <span>Data points: 43</span>
                <div style={{ display: 'flex', gap: 18 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-primary)', fontWeight: 600 }}>
                    <span style={{ width: 14, height: 3, background: '#3b82f6', borderRadius: 2 }} /> Cooling
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-primary)', fontWeight: 600 }}>
                    <span style={{ width: 14, height: 3, background: '#ea580c', borderRadius: 2 }} /> Heating
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-primary)', fontWeight: 600 }}>
                    <span style={{ width: 14, height: 3, background: '#10b981', borderRadius: 2 }} /> Ventilation
                  </span>
                </div>
                <span>Interval: 4h</span>
              </div>
            </section>

            <section className="section-card">
              <div className="section-header" style={{ marginBottom: 12 }}>
                <div>
                  <div className="section-eyebrow">HVAC RUNTIME TRENDS</div>
                  <h2 className="section-title" style={{ marginBottom: 0 }}>
                    Devices ({rtSelectedIds.length} selected)
                  </h2>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" className="btn btn-outline" onClick={() => setRtSelectedIds(allTrendDevices.map((d) => d.id))}>
                    Select All
                  </button>
                  <button type="button" className="btn btn-outline" onClick={() => setRtSelectedIds([])}>
                    Clear All
                  </button>
                </div>
              </div>

              {rtSelectedIds.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
                  {rtSelectedIds.map((id) => (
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
                        onClick={() => setRtSelectedIds((prev) => prev.filter((x) => x !== id))}
                        style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#15803d', fontWeight: 800, padding: 0 }}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}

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
                {allTrendDevices.map((d) => {
                  const checked = rtSelectedIds.includes(d.id);
                  return (
                    <label
                      key={d.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        fontSize: 12.5,
                        cursor: 'pointer',
                        padding: '4px 6px',
                        borderRadius: 6,
                        background: checked ? '#ecfdf5' : 'transparent',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setRtSelectedIds((prev) =>
                            checked ? prev.filter((x) => x !== d.id) : [...prev, d.id]
                          )
                        }
                        style={{ accentColor: '#16a34a' }}
                      />
                      <span className="mono" style={{ fontWeight: 700, color: '#0f172a' }}>{d.id}</span>
                      <span style={{ color: '#0f766e' }}>{d.label.replace(d.id, '').trim()}</span>
                    </label>
                  );
                })}
              </div>
            </section>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: 12 }}>
              {[
                { title: 'Avg HVAC Runtime', val: `${avgHrs}h`, sub: `${activeTrendDevices.length} device(s)`, color: '#7c3aed', bg: '#ede9fe', icon: <CalendarClock size={15} color="#7c3aed" /> },
                { title: 'Avg Utilization', val: activeTrendDevices.length ? '64.2%' : '0%', sub: 'HVAC utilization', color: '#16a34a', bg: '#dcfce7', icon: <Activity size={15} color="#16a34a" /> },
                { title: 'Avg Space Temp', val: '23.7 °C', sub: 'Deviation: 0.2 °C', color: '#ea580c', bg: '#ffedd5', icon: <Thermometer size={15} color="#ea580c" /> },
                { title: 'Dominant Mode', val: 'Cooling', sub: '58% of intervals', color: '#2563eb', bg: '#dbeafe', icon: <Wind size={15} color="#2563eb" /> },
                { title: 'Est. Energy', val: String(totalKwh), sub: 'Total kWh', color: '#d97706', bg: '#fef3c7', icon: <Zap size={15} color="#d97706" /> },
                { title: 'Control Quality', val: 'Good', sub: `${activeTrendDevices.length * 168} data points`, color: '#16a34a', bg: '#dcfce7', icon: <ShieldCheck size={15} color="#16a34a" /> },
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
                title="Runtime Distribution"
                subtitle="Share of active runtime by mode"
                centerValue={`${avgHrs}h`}
                centerLabel="Avg / Day"
                segments={[
                  { label: 'Cooling', value: 58, color: '#2563eb' },
                  { label: 'Ventilation', value: 39, color: '#16a34a' },
                  { label: 'Heating', value: 3, color: '#dc2626' },
                ]}
              />
              <DonutChart
                title="Dominant Mode Distribution"
                subtitle="Interval operating modes"
                centerValue="100%"
                centerLabel="Intervals"
                segments={[
                  { label: 'Cooling', value: 58, color: '#2563eb' },
                  { label: 'Ventilation Only', value: 32, color: '#7c3aed' },
                  { label: 'Idle / Setback', value: 10, color: '#64748b' },
                ]}
              />
              <DonutChart
                title="Control Quality Distribution"
                subtitle="Comfort & stability rating"
                centerValue="84%"
                centerLabel="Good+"
                segments={[
                  { label: 'Good', value: 6, color: '#16a34a' },
                  { label: 'Fair', value: 3, color: '#eab308' },
                  { label: 'Critical / Poor', value: 2, color: '#dc2626' },
                ]}
              />
            </section>
          </>
        );
      })()}

      {/* DEDICATED SETPOINT DEVIATION ANALYSIS (NexRev Screenshot 14.10.21) */}
      {page === 'setpoint-dev' && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: 12 }}>
            {[
              { title: 'Total Devices', value: String(HVAC_CHILLERS.length + HVAC_AHUS.length), sub: 'Analyzed', color: '#0284c7', bg: '#e0f2fe', icon: <Activity size={15} color="#0284c7" /> },
              { title: 'Avg Deviation', value: '1.2 °C', sub: 'Max: 3.1 °C', color: '#d97706', bg: '#fef3c7', icon: <Thermometer size={15} color="#d97706" /> },
              { title: 'Within Tolerance', value: '72.4%', sub: '±1.0 °C threshold', color: '#16a34a', bg: '#dcfce7', icon: <ShieldCheck size={15} color="#16a34a" /> },
              { title: 'Out of Tolerance', value: '27.6%', sub: 'Fleet average', color: '#dc2626', bg: '#fee2e2', icon: <AlertTriangle size={15} color="#dc2626" /> },
              { title: 'Avg Excellent', value: '45.5%', sub: 'Performance grade', color: '#16a34a', bg: '#dcfce7', icon: <Cpu size={15} color="#16a34a" /> },
              { title: 'High Priority', value: '2', sub: 'Need attention', color: '#dc2626', bg: '#fee2e2', icon: <AlertTriangle size={15} color="#dc2626" /> },
            ].map((k) => (
              <section key={k.title} className="section-card" style={{ marginBottom: 0, padding: '14px 15px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 7, background: k.bg, display: 'grid', placeItems: 'center' }}>
                    {k.icon}
                  </div>
                  <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-secondary)' }}>{k.title}</span>
                </div>
                <div className="mono" style={{ fontSize: 20, fontWeight: 800, color: k.color }}>{k.value}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{k.sub}</div>
              </section>
            ))}
          </div>

          <section className="analytics-3col">
            <DonutChart
              title="Performance Rating Distribution"
              subtitle="Setpoint tracking accuracy"
              centerValue="11"
              centerLabel="Units"
              segments={[
                { label: 'Excellent', value: 5, color: '#16a34a' },
                { label: 'Fair', value: 2, color: '#eab308' },
                { label: 'Poor', value: 2, color: '#f97316' },
                { label: 'Critical', value: 2, color: '#dc2626' },
              ]}
            />
            <DonutChart
              title="Avg Performance Grade Mix"
              subtitle="Interval grade breakdown"
              centerValue="72%"
              centerLabel="On Target"
              segments={[
                { label: 'Excellent', value: 45, color: '#16a34a' },
                { label: 'Good', value: 18, color: '#2563eb' },
                { label: 'Fair', value: 11, color: '#eab308' },
                { label: 'Poor', value: 8, color: '#f97316' },
                { label: 'Critical', value: 18, color: '#dc2626' },
              ]}
            />
            <DonutChart
              title="Temperature Bias Distribution"
              subtitle="Warm vs Cool drift direction"
              centerValue="55%"
              centerLabel="Balanced"
              segments={[
                { label: 'Well Balanced', value: 6, color: '#16a34a' },
                { label: 'Tends Too Cool', value: 3, color: '#2563eb' },
                { label: 'Tends Too Warm', value: 2, color: '#dc2626' },
              ]}
            />
          </section>

          <section style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 16 }}>
            <HorizontalBarList
              title="Top Devices by Avg Deviation"
              subtitle="Avg Deviation (°C) from active setpoint"
              maxValue={3.5}
              unit=" °C"
              items={[
                { label: 'AHU-04 • Conference Wing', value: 2.8, color: '#dc2626' },
                { label: 'CH-02 • Water-Cooled Chiller 02', value: 2.4, color: '#dc2626' },
                { label: 'AHU-05 • Cafeteria & Atrium', value: 1.5, color: '#f97316' },
                { label: 'AHU-03 • Engineering Floors 7–9', value: 1.1, color: '#f97316' },
                { label: 'CH-01 • Water-Cooled Chiller 01', value: 0.6, color: '#16a34a' },
                { label: 'AHU-01 • Lobby & Retail', value: 0.4, color: '#16a34a' },
                { label: 'AHU-02 • Operations Floor 4–6', value: 0.3, color: '#16a34a' },
              ]}
            />
            <DonutChart
              title="Maintenance Priority Distribution"
              subtitle="Follow-up urgency by deviation"
              centerValue="11"
              centerLabel="Units"
              segments={[
                { label: 'Normal', value: 6, color: '#16a34a' },
                { label: 'Low', value: 1, color: '#2563eb' },
                { label: 'High', value: 2, color: '#eab308' },
                { label: 'Critical', value: 2, color: '#dc2626' },
              ]}
            />
          </section>
        </>
      )}

      {/* DEDICATED TEMPERATURE DIFFERENTIAL ANALYSIS (NexRev Screenshot 14.10.49) */}
      {page === 'temp-diff' && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: 12 }}>
            {[
              { title: 'Total Devices', value: String(HVAC_CHILLERS.length + HVAC_AHUS.length), sub: 'Across all sites', color: '#0284c7', bg: '#e0f2fe', icon: <Thermometer size={15} color="#0284c7" /> },
              { title: 'Avg Delta', value: '-6.8 °C', sub: 'Supply-Return avg', color: '#16a34a', bg: '#dcfce7', icon: <Activity size={15} color="#16a34a" /> },
              { title: 'Setpoint Compliance', value: '78.4%', sub: 'Avg within setpoint', color: '#ea580c', bg: '#ffedd5', icon: <ShieldCheck size={15} color="#ea580c" /> },
              { title: 'Avg Perf. Score', value: '76', sub: 'Fleet average', color: '#d97706', bg: '#fef3c7', icon: <Cpu size={15} color="#d97706" /> },
              { title: 'Low Performance', value: '3', sub: 'Score < 70', color: '#dc2626', bg: '#fee2e2', icon: <AlertTriangle size={15} color="#dc2626" /> },
              { title: 'Fleet Mode', value: '100%', sub: 'Cooling', color: '#2563eb', bg: '#dbeafe', icon: <Wind size={15} color="#2563eb" /> },
            ].map((k) => (
              <section key={k.title} className="section-card" style={{ marginBottom: 0, padding: '14px 15px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 7, background: k.bg, display: 'grid', placeItems: 'center' }}>
                    {k.icon}
                  </div>
                  <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-secondary)' }}>{k.title}</span>
                </div>
                <div className="mono" style={{ fontSize: 20, fontWeight: 800, color: k.color }}>{k.value}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{k.sub}</div>
              </section>
            ))}
          </div>

          <section className="analytics-3col">
            <DonutChart
              title="Dominant Mode Distribution"
              subtitle="Active thermal mode across units"
              centerValue="100%"
              centerLabel="Cooling"
              segments={[
                { label: 'Cooling', value: 11, color: '#2563eb' },
              ]}
            />
            <DonutChart
              title="System Efficiency Distribution"
              subtitle="ΔT coil & heat exchange health"
              centerValue="73%"
              centerLabel="Good ΔT"
              segments={[
                { label: 'Good Cooling', value: 8, color: '#16a34a' },
                { label: 'Poor Cooling - Low Delta', value: 3, color: '#2563eb' },
              ]}
            />
            <DonutChart
              title="Cooling vs Heating Runtime"
              subtitle="Thermal vs fan/other hours"
              centerValue="100%"
              centerLabel="Runtime"
              segments={[
                { label: 'Cooling', value: 62, color: '#2563eb' },
                { label: 'Other / Ventilation', value: 35, color: '#94a3b8' },
                { label: 'Heating', value: 3, color: '#ea580c' },
              ]}
            />
          </section>

          <section style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 16 }}>
            <HorizontalBarList
              title="Top Devices by Avg Supply-Return Delta"
              subtitle="Supply vs Return ΔT magnitude (°C)"
              maxValue={10}
              unit=" °C"
              items={[
                { label: 'AHU-03 • Engineering Floors 7–9', value: 8.6, displayValue: '-8.6 °C', color: '#16a34a' },
                { label: 'AHU-01 • Lobby & Retail', value: 8.2, displayValue: '-8.2 °C', color: '#16a34a' },
                { label: 'AHU-02 • Operations Floor 4–6', value: 7.4, displayValue: '-7.4 °C', color: '#16a34a' },
                { label: 'AHU-05 • Cafeteria & Atrium', value: 6.6, displayValue: '-6.6 °C', color: '#22c55e' },
                { label: 'CH-02 • Water-Cooled Chiller 02', value: 4.7, displayValue: '-4.7 °C', color: '#ea580c' },
                { label: 'AHU-04 • Conference Wing', value: 3.9, displayValue: '-3.9 °C', color: '#ea580c' },
              ]}
            />
            <HorizontalBarList
              title="Lowest Performance Scores"
              subtitle="ΔT coil performance score (0–100)"
              maxValue={100}
              items={[
                { label: 'CH-02 • Water-Cooled Chiller 02', value: 54, color: '#ea580c' },
                { label: 'AHU-04 • Conference Wing', value: 58, color: '#ea580c' },
                { label: 'AHU-05 • Cafeteria & Atrium', value: 66, color: '#ea580c' },
                { label: 'AHU-02 • Operations Floor 4–6', value: 78, color: '#eab308' },
                { label: 'AHU-01 • Lobby & Retail', value: 92, color: '#16a34a' },
                { label: 'AHU-03 • Engineering Floors 7–9', value: 95, color: '#16a34a' },
              ]}
            />
          </section>
        </>
      )}

      {/* REFRIGERATION MONITORING & COLD STORAGE (NexRev Screenshot 14.14.13) */}
      {page === 'refrigeration' && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: 12 }}>
            {[
              { title: 'Total Units', val: '4', sub: '2F • 2C (Walk-in & Pharma)', color: '#0284c7', bg: '#e0f2fe', icon: <Snowflake size={15} color="#0284c7" /> },
              { title: 'Compliance', val: '100.0%', sub: '0 sensors with excursions', color: '#16a34a', bg: '#dcfce7', icon: <ShieldCheck size={15} color="#16a34a" /> },
              { title: 'Total Alerts', val: '0', sub: 'No critical alerts', color: '#16a34a', bg: '#dcfce7', icon: <AlertTriangle size={15} color="#16a34a" /> },
              { title: 'Critical', val: '0', sub: '0 warning • 0 minor', color: '#16a34a', bg: '#dcfce7', icon: <Thermometer size={15} color="#16a34a" /> },
              { title: 'Violation Hours', val: '0.0', sub: 'Longest: 0.0h', color: '#16a34a', bg: '#dcfce7', icon: <CalendarClock size={15} color="#16a34a" /> },
              { title: 'Affected Sites', val: '0', sub: 'With temp excursions', color: '#2563eb', bg: '#dbeafe', icon: <Users size={15} color="#2563eb" /> },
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

          <section className="section-card">
            <div className="section-header" style={{ marginBottom: 14 }}>
              <div>
                <div className="section-eyebrow">COLD STORAGE COMPLIANCE</div>
                <h2 className="section-title" style={{ marginBottom: 0 }}>FDA / Cold-Chain Alert Details</h2>
                <p className="section-subtitle">No temperature excursions detected for the selected time range</p>
              </div>
              <span className="status-badge online">● 100% Compliant</span>
            </div>

            <div
              style={{
                border: '1px dashed var(--border)',
                borderRadius: 12,
                padding: '32px 20px',
                textAlign: 'center',
                background: '#f8fafc',
                marginBottom: 16,
              }}
            >
              <Snowflake size={28} color="#0284c7" style={{ marginBottom: 8 }} />
              <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>
                No Cold-Chain Excursions
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 4 }}>
                All monitored cold storage rooms and freezers are operating within safe FDA / HACCP limits.
              </div>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Unit ID</th>
                    <th>Cold Storage Zone</th>
                    <th>Type</th>
                    <th>Current Temp</th>
                    <th>Target Band</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { id: 'FRZ-01', zone: 'Deep Freezer Bay A', type: 'Freezer', temp: '-18.4 °C', band: '-22.0 to -16.0 °C' },
                    { id: 'FRZ-02', zone: 'Pharma Cold Vault', type: 'Freezer', temp: '-19.1 °C', band: '-22.0 to -16.0 °C' },
                    { id: 'CLR-01', zone: 'Walk-In Chiller 01', type: 'Cooler', temp: '3.2 °C', band: '1.0 to 5.0 °C' },
                    { id: 'CLR-02', zone: 'Food & Dairy Storage', type: 'Cooler', temp: '2.8 °C', band: '1.0 to 5.0 °C' },
                  ].map((u) => (
                    <tr key={u.id}>
                      <td className="mono" style={{ fontWeight: 700 }}>{u.id}</td>
                      <td style={{ fontWeight: 600 }}>{u.zone}</td>
                      <td>{u.type}</td>
                      <td className="mono" style={{ fontWeight: 700 }}>{u.temp}</td>
                      <td className="mono">{u.band}</td>
                      <td><span className="status-badge online">● Compliant</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {/* EXTRA NEXREV HVAC ANALYTICS PAGES (Failure Prediction) */}
      {page === 'failure' && (
        <>
          <section className="analytics-3col">
            <DonutChart
              title={
                page === 'cycling'
                  ? 'Compressor / Chiller Cycling Distribution'
                  : page === 'failure'
                  ? 'Equipment Failure Risk Breakdown'
                  : page === 'setpoint-dev'
                  ? 'Setpoint Deviation Band'
                  : page === 'temp-diff'
                  ? 'Chilled Water ΔT Health'
                  : page === 'runtime-eff'
                  ? 'Runtime Efficiency Rating'
                  : 'Multi-Site Comfort Compliance'
              }
              subtitle="Fleet-wide NexRev-style diagnostic split"
              centerValue={page === 'failure' ? '1 Flag' : '89%'}
              centerLabel={page === 'failure' ? 'CH-02' : 'Healthy'}
              segments={[
                { label: 'Optimal / Normal', value: 8, color: '#22c55e' },
                { label: 'Moderate Watch', value: 2, color: '#eab308' },
                { label: 'Action Needed', value: 1, color: '#ef4444' },
              ]}
            />
            <HorizontalBarList
              title={
                page === 'cycling'
                  ? 'Highest Daily Start/Stop Cycles'
                  : page === 'failure'
                  ? 'Predicted Maintenance Priority Score'
                  : page === 'setpoint-dev'
                  ? 'Largest Setpoint Deviations (°C)'
                  : page === 'temp-diff'
                  ? 'Zone Supply vs. Return ΔT (°C)'
                  : page === 'runtime-eff'
                  ? 'Unit Runtime Efficiency (%)'
                  : 'Site-by-Site HVAC Score (%)'
              }
              subtitle="Ranked across active units & zones"
              maxValue={page === 'setpoint-dev' ? 3 : page === 'temp-diff' ? 12 : 100}
              unit={page === 'setpoint-dev' || page === 'temp-diff' ? ' °C' : '%'}
              items={
                page === 'setpoint-dev'
                  ? [
                      { label: 'Conference Wing (Floor 5)', value: 1.8, color: '#f97316' },
                      { label: 'Main Lobby & Atrium', value: 0.9, color: '#22c55e' },
                      { label: 'Open Workspace (Floors 4–9)', value: 0.4, color: '#16a34a' },
                      { label: 'Executive Suites', value: 0.2, color: '#16a34a' },
                    ]
                  : page === 'temp-diff'
                  ? [
                      { label: 'AHU-03 (Floors 7–9)', value: 8.6, color: '#16a34a' },
                      { label: 'AHU-01 (Lobby & Retail)', value: 8.2, color: '#16a34a' },
                      { label: 'CH-02 Chiller Loop', value: 4.7, color: '#f97316' },
                      { label: 'AHU-05 (Conference)', value: 6.6, color: '#22c55e' },
                    ]
                  : [
                      { label: 'CH-02 • Water-Cooled Chiller 02', value: 86, color: '#f97316' },
                      { label: 'AHU-03 • Engineering Floors 7–9', value: 82, color: '#eab308' },
                      { label: 'CH-01 • Water-Cooled Chiller 01', value: 94, color: '#16a34a' },
                      { label: 'AHU-01 • Lobby & Retail', value: 96, color: '#16a34a' },
                    ]
              }
            />
            <div className="section-card" style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="section-eyebrow">DIAGNOSTIC SUMMARY</div>
              <div style={{ fontSize: 15, fontWeight: 700 }}>
                {page === 'cycling' && 'Cycling Analysis — Short-Cycling Check'}
                {page === 'failure' && 'Equipment Failure Prediction (AI)'}
                {page === 'setpoint-dev' && 'Setpoint Deviation vs. Target'}
                {page === 'temp-diff' && 'Temperature Differential (ΔT) Audit'}
                {page === 'runtime-eff' && 'Runtime Efficiency & Staging'}
                {page === 'multi-site' && 'Multi-Site HVAC Benchmarking'}
              </div>
              <p style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                Evaluates 7-day and 30-day controller telemetry across chillers, AHUs, and zones.
                CH-02 condenser approach (4.1 °C) and Conference Wing CO₂ (940 ppm) are surfaced for
                engineering review within safe limits.
              </p>
            </div>
          </section>
        </>
      )}

      {/* PAGE 4: AI OPTIMISATION SIMULATOR & AUDIT LOG */}
      {page === 'optimisation' && (
        <>
          <section className="ops-grid">
            <div className="section-card">
              <div className="section-header">
                <div>
                  <div className="section-eyebrow">AI-ASSISTED SIMULATOR</div>
                  <h2 className="section-title">Setpoint &amp; Damper Impact Preview</h2>
                  <p className="section-subtitle">
                    Test setpoint and ventilation adjustments within safe engineering limits before approving.
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="phase-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600 }}>
                    <span>Chilled Water Supply Setpoint</span>
                    <span className="mono">{chwSetpoint.toFixed(1)} °C</span>
                  </div>
                  <input
                    type="range"
                    min="6.5"
                    max="8.5"
                    step="0.1"
                    value={chwSetpoint}
                    onChange={(e) => setChwSetpoint(parseFloat(e.target.value))}
                    style={{ width: '100%', marginTop: 8, accentColor: '#16a34a' }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)' }}>
                    <span>6.5 °C (Max Cooling)</span>
                    <span>8.5 °C (Safe Upper Limit)</span>
                  </div>
                </div>

                <div className="phase-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600 }}>
                    <span>Fresh-Air Damper Position</span>
                    <span className="mono">{damperTarget}% Open</span>
                  </div>
                  <input
                    type="range"
                    min="20"
                    max="70"
                    step="5"
                    value={damperTarget}
                    onChange={(e) => setDamperTarget(parseInt(e.target.value, 10))}
                    style={{ width: '100%', marginTop: 8, accentColor: '#16a34a' }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)' }}>
                    <span>20% (Min Fresh Air)</span>
                    <span>70% (High Ventilation)</span>
                  </div>
                </div>

                <div className="hero-site-specs">
                  <div className="phase-card" style={{ background: '#0d1e17', color: '#ffffff' }}>
                    <div style={{ fontSize: 11, color: '#9eb5a9' }}>Projected Monthly Saving</div>
                    <div className="mono" style={{ fontSize: 18, fontWeight: 800, color: '#86efac', marginTop: 3 }}>
                      {simMonthlyKwh.toLocaleString()} kWh (₹{simMonthlyInr.toLocaleString()})
                    </div>
                  </div>
                  <div className="phase-card">
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Estimated Zone CO₂</div>
                    <div className="mono" style={{ fontSize: 18, fontWeight: 800, marginTop: 3 }}>
                      {simCo2Est} ppm
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="section-card">
              <div className="section-header">
                <div>
                  <div className="section-eyebrow">GOVERNANCE &amp; TRACEABILITY</div>
                  <h2 className="section-title">Engineering Approval Audit Log</h2>
                </div>
                <Activity size={18} color="#16a34a" />
              </div>
              <div className="event-list">
                {auditLog.map((entry, idx) => (
                  <div key={idx} className="event-row ai">
                    <div>
                      <div className="event-title">{entry.action}</div>
                      <div className="event-meta">
                        <strong>{entry.user}</strong> • {entry.time}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="section-card">
            <div className="section-header">
              <div>
                <div className="section-eyebrow">AI RECOMMENDATIONS</div>
                <h2 className="section-title">Validated Setpoint &amp; Schedule Actions</h2>
              </div>
            </div>
            <div className="insights-grid">
              {HVAC_AI_RECOMMENDATIONS.map((rec) => {
                const isApproved = !!approvedRecs[rec.id];
                return (
                  <div key={rec.id} className="insight-card Low">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="status-badge online">
                        <Sliders size={11} /> {rec.target}
                      </span>
                      <span className="mono" style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent-strong)' }}>
                        {rec.savingKwh}
                      </span>
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>{rec.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                      <strong>Comfort:</strong> {rec.comfortImpact}
                    </div>
                    <div style={{ fontSize: 12, background: 'var(--bg-sage)', padding: '8px 10px', borderRadius: 6 }}>
                      <strong>Safety:</strong> {rec.safetyCheck}
                    </div>
                    <button
                      type="button"
                      className={`btn ${isApproved ? 'btn-outline' : 'btn-primary'}`}
                      style={{ justifyContent: 'center', marginTop: 'auto' }}
                      onClick={() => handleApproveRec(rec)}
                    >
                      {isApproved ? (
                        <>
                          <CheckCircle2 size={14} color="#16a34a" /> Approved &amp; Logged
                        </>
                      ) : (
                        'Approve within Safe Limits'
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}

      {/* Mandatory Brochure Engineering & Life-Safety Disclaimer */}
      <div className="disclaimer-bar">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <ShieldCheck size={16} color="#16a34a" />
          <span>
            <strong>Engineering &amp; Life-Safety Authority:</strong> Control commands require
            compatible controllers, engineering approval, safe limits and commissioned interlocks.
            Existing life-safety systems remain authoritative.
          </span>
        </span>
        <span className="mono" style={{ fontWeight: 600 }}>03 / HVAC &amp; ENVIRONMENT</span>
      </div>
    </div>
  );
}

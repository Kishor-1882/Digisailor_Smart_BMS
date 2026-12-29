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
} from 'lucide-react';
import { DonutChart, HorizontalBarList } from '../components/AnalyticsCharts';
import Pagination from '../components/Pagination';
import {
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
  const page = detailPage || activeSubPage;
  const setPage = (next) => {
    if (next === 'plant-detail' || next === 'ahu-detail') {
      setDetailPage(next);
    } else {
      setDetailPage(null);
      if (onChangeSubPage) onChangeSubPage(next);
    }
  };
  const [minHumidity, setMinHumidity] = useState(30);
  const [maxHumidity, setMaxHumidity] = useState(70);
  const [plantSearch, setPlantSearch] = useState('');
  const [plantStatusFilter, setPlantStatusFilter] = useState('All');
  const [ahuSearch, setAhuSearch] = useState('');
  const [plantPage, setPlantPage] = useState(1);
  const [ahuPage, setAhuPage] = useState(1);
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
              <button
                type="button"
                className="btn btn-outline"
                style={{ marginBottom: 12, padding: '5px 10px', fontSize: 12 }}
                onClick={() => setPage('plant')}
              >
                <ArrowLeft size={14} /> Back to Chiller Plant
              </button>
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
              <button
                type="button"
                className="btn btn-outline"
                style={{ marginBottom: 12, padding: '5px 10px', fontSize: 12 }}
                onClick={() => setPage('ahu')}
              >
                <ArrowLeft size={14} /> Back to AHU Fleet
              </button>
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

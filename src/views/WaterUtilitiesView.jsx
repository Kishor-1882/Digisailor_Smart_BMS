import React, { useState } from 'react';
import {
  Droplets,
  Gauge,
  Wrench,
  BellRing,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Layers,
  Leaf,
  Search,
} from 'lucide-react';
import { DonutChart, HorizontalBarList } from '../components/AnalyticsCharts';
import Pagination from '../components/Pagination';
import {
  WATER_TANKS,
  WATER_24H_FLOW,
  AIR_STEAM_METERS,
  UTILITY_EQUIPMENT,
  INITIAL_SERVICE_TICKETS,
} from '../data/bmsData';

export default function WaterUtilitiesView({
  vertical,
  activeSubPage = 'overview',
  onChangeSubPage,
}) {
  const subPage = activeSubPage;
  const setSubPage = (next) => {
    if (onChangeSubPage) onChangeSubPage(next);
  };

  const [tickets, setTickets] = useState(INITIAL_SERVICE_TICKETS);
  const [flowIdx, setFlowIdx] = useState(2); // 04:00 night-flow leak window
  const [eqSearch, setEqSearch] = useState('');
  const [eqFilter, setEqFilter] = useState('All');
  const [eqPage, setEqPage] = useState(1);
  const [airSearch, setAirSearch] = useState('');
  const [airFilter, setAirFilter] = useState('All');
  const [ticketFilter, setTicketFilter] = useState('All');
  const [ticketPage, setTicketPage] = useState(1);

  const handleCreateTicket = (assetLabel, issueText) => {
    const newTicket = {
      id: `WO-${4093 + tickets.length}`,
      asset: assetLabel,
      issue: issueText,
      target: 'Asset 360',
      priority: 'Medium',
      status: 'Open',
    };
    setTickets((prev) => [newTicket, ...prev]);
    setSubPage('workflows');
  };

  const handleAdvanceTicket = (id) => {
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const next =
          t.status === 'Open' ? 'Dispatched' : t.status === 'Dispatched' ? 'Resolved' : 'Open';
        return { ...t, status: next };
      })
    );
  };

  // Crisp 1120x180 SVG water flow chart
  const width = 1120;
  const height = 180;
  const padL = 42;
  const padR = 18;
  const padT = 14;
  const padB = 24;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const stepX = plotW / (WATER_24H_FLOW.length - 1);
  const maxFlow = 75;

  const flowCoords = WATER_24H_FLOW.map((pt, i) => ({
    x: padL + i * stepX,
    y: padT + plotH - (pt.flow / maxFlow) * plotH,
  }));
  const baseCoords = WATER_24H_FLOW.map((pt, i) => ({
    x: padL + i * stepX,
    y: padT + plotH - (pt.baseline / maxFlow) * plotH,
  }));

  const buildSmooth = (pts) => {
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i += 1) {
      const cx = (pts[i].x + pts[i + 1].x) / 2;
      d += ` C ${cx} ${pts[i].y}, ${cx} ${pts[i + 1].y}, ${pts[i + 1].x} ${pts[i + 1].y}`;
    }
    return d;
  };

  const flowLine = buildSmooth(flowCoords);
  const flowArea = `${flowLine} L ${flowCoords[flowCoords.length - 1].x} ${padT + plotH} L ${flowCoords[0].x} ${padT + plotH} Z`;
  const baseLine = buildSmooth(baseCoords);
  const activeFlow = WATER_24H_FLOW[flowIdx] || WATER_24H_FLOW[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Section Header & Ecosystem Banner */}
      <section className="section-card">
        <div className="section-header" style={{ marginBottom: 14 }}>
          <div>
            <div className="section-eyebrow">04 / WATER &amp; UTILITY MANAGEMENT</div>
            <h1 className="section-title" style={{ fontSize: 26 }}>
              Manage resources. Reduce avoidable losses.
            </h1>
            <p className="section-subtitle">
              Connect utility meters, flow sensors, tank levels and equipment signals to improve
              visibility across industrial and commercial facilities.
            </p>
          </div>
          <span className="status-badge online">● {vertical.siteName}</span>
        </div>

        <div className="callout-banner">
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#ffffff' }}>
              Connect to Asset 360 and ESG 360.
            </div>
            <div style={{ fontSize: 13, color: '#b7cec2', marginTop: 2 }}>
              Use equipment histories and measured resource data for maintenance and sustainability
              reporting.
            </div>
          </div>
          <div style={{ display: 'flex', gap: 16, fontSize: 12.5 }}>
            <span className="pillar-chip" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Layers size={13} color="#86efac" /> Asset 360 Synced
            </span>
            <span className="pillar-chip" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Leaf size={13} color="#86efac" /> ESG 360 Reporting Ready
            </span>
          </div>
        </div>
      </section>

      {/* Top 4 KPIs */}
      <section className="kpi-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Live Water Flow</span>
            <span className="kpi-icon"><Droplets size={16} /></span>
          </div>
          <div className="kpi-value mono">{vertical.kpis.waterFlow} L/min</div>
          <div className="kpi-sub">Overhead Tank: {vertical.kpis.tankPct}%</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Suspected Leak Watch</span>
            <span className="kpi-icon alert"><AlertTriangle size={16} /></span>
          </div>
          <div className="kpi-value mono" style={{ color: '#b45309' }}>1 Alert</div>
          <div className="kpi-sub warn">Night-flow 12.1 L/min (02:00–04:00)</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Compressed Air &amp; Steam</span>
            <span className="kpi-icon"><Gauge size={16} /></span>
          </div>
          <div className="kpi-value mono">7.1 bar • 115 psi</div>
          <div className="kpi-sub">412 CFM Air • 1,420 kg/hr Steam</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">STP Recycled Water</span>
            <span className="kpi-icon"><Leaf size={16} /></span>
          </div>
          <div className="kpi-value mono">34% Reused</div>
          <div className="kpi-sub good">Logged to ESG 360 Water Ledger</div>
        </div>
      </section>

      {/* PAGE 1: WATER INTELLIGENCE & LEAK WATCH */}
      {subPage === 'overview' && (
        <>
          <section className="section-card">
            <div className="section-header">
              <div>
                <div className="section-eyebrow">WATER INTELLIGENCE</div>
                <h2 className="section-title">Tank Levels &amp; Storage Reserves</h2>
              </div>
            </div>
            <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
              {WATER_TANKS.map((t) => (
                <div key={t.id} className="phase-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="mono" style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)' }}>
                      {t.id}
                    </span>
                    <span className="status-badge online">{t.status}</span>
                  </div>
                  <div style={{ fontSize: 13.5, fontWeight: 700, marginTop: 6 }}>{t.name}</div>
                  <div className="mono" style={{ fontSize: 20, fontWeight: 800, marginTop: 4 }}>
                    {t.levelPct}%
                  </div>
                  <div className="progress-track" style={{ marginTop: 6 }}>
                    <div className="progress-fill" style={{ width: `${t.levelPct}%` }} />
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 5 }}>
                    {t.volumeKl}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="section-card" style={{ padding: '18px 20px' }}>
            <div className="section-header" style={{ marginBottom: 10 }}>
              <div>
                <div className="section-eyebrow" style={{ fontSize: 10 }}>CONSUMPTION TRENDS &amp; LEAK DETECTION</div>
                <h2 className="section-title" style={{ fontSize: 17 }}>
                  24-Hour Water Flow (L/min) vs. Expected Night-Flow Baseline
                </h2>
              </div>
              <span className="mono" style={{ fontSize: 12, color: activeFlow.flow > activeFlow.baseline * 2 ? '#b45309' : 'var(--text-secondary)' }}>
                {activeFlow.hour}: {activeFlow.flow} L/min (Baseline {activeFlow.baseline} L/min)
              </span>
            </div>

            <div className="chart-wrap">
              <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', minWidth: 600, height: 'auto', display: 'block' }}>
                <defs>
                  <linearGradient id="waterFlowGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.02" />
                  </linearGradient>
                </defs>
                {[0, 0.5, 1].map((frac) => {
                  const y = padT + plotH * (1 - frac);
                  return (
                    <g key={frac}>
                      <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="#e5eee8" strokeWidth="1" />
                      <text x={padL - 8} y={y + 3} textAnchor="end" fontSize="9" fill="#6c7f75">
                        {Math.round(maxFlow * frac)}
                      </text>
                    </g>
                  );
                })}
                <path d={baseLine} fill="none" stroke="#64748b" strokeWidth="1.5" strokeDasharray="5 4" />
                <path d={flowArea} fill="url(#waterFlowGrad)" />
                <path d={flowLine} fill="none" stroke="#0284c7" strokeWidth="2.2" />
                {WATER_24H_FLOW.map((pt, idx) => {
                  const { x, y } = flowCoords[idx];
                  const isSel = idx === flowIdx;
                  const isLeak = pt.hour === '02:00' || pt.hour === '04:00';
                  return (
                    <g
                      key={pt.hour}
                      style={{ cursor: 'pointer' }}
                      onMouseEnter={() => setFlowIdx(idx)}
                      onClick={() => setFlowIdx(idx)}
                    >
                      <rect x={x - stepX / 2} y={padT} width={stepX} height={plotH + padB} fill="transparent" />
                      {isSel && (
                        <line x1={x} y1={padT} x2={x} y2={padT + plotH} stroke="#0284c7" strokeDasharray="3 3" />
                      )}
                      <circle
                        cx={x}
                        cy={y}
                        r={isSel ? 4 : 2.3}
                        fill={isLeak ? '#ea580c' : '#0284c7'}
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

          <section className="analytics-2col">
            <DonutChart
              title="Water Consumption Breakdown"
              subtitle="Daily utility split (kL)"
              centerValue="142 kL"
              centerLabel="Today"
              segments={[
                { label: 'Domestic & Restrooms', value: 58, color: '#0ea5e9' },
                { label: 'HVAC Cooling Tower', value: 46, color: '#22c55e' },
                { label: 'STP Recycled / Flushing', value: 26, color: '#14b8a6' },
                { label: 'Suspected Night Loss', value: 12, color: '#f97316' },
              ]}
            />
            <HorizontalBarList
              title="Zone Flow & Suspected Leak Ranking"
              subtitle="Night-hours baseline deviation (L/min)"
              maxValue={20}
              unit=" L/min"
              items={[
                { label: 'Restroom Wing B / Riser 02 (Suspected Leak)', value: 12.1, color: '#ea580c' },
                { label: 'Cooling Tower Makeup Line', value: 4.5, color: '#22c55e' },
                { label: 'Cafeteria & Kitchen Header', value: 2.2, color: '#22c55e' },
                { label: 'Landscaping Drip Line', value: 0.8, color: '#16a34a' },
              ]}
            />
          </section>
        </>
      )}

      {/* PAGE 2: COMPRESSED AIR & STEAM */}
      {subPage === 'air-steam' && (
        <section className="section-card">
          <div className="section-header" style={{ marginBottom: 12 }}>
            <div>
              <div className="section-eyebrow">COMPRESSED AIR &amp; STEAM</div>
              <h2 className="section-title">Industrial Utility Meters</h2>
              <p className="section-subtitle">
                Track pressure, flow and consumption using suitable industrial meters.
              </p>
            </div>
          </div>
          <div className="table-toolbar">
            <div className="search-input-wrap">
              <Search size={14} className="search-icon" />
              <input
                type="text"
                className="search-input"
                value={airSearch}
                onChange={(e) => setAirSearch(e.target.value)}
                placeholder="Search meter ID, utility line, protocol..."
              />
            </div>
            <div className="filter-tabs">
              {['All', 'Online', 'Leak Watch'].map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`filter-tab ${airFilter === st ? 'active' : ''}`}
                  onClick={() => setAirFilter(st)}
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
                  <th>Meter ID</th>
                  <th>Utility Line</th>
                  <th>Pressure</th>
                  <th>Flow Rate</th>
                  <th>Line Temp</th>
                  <th>Protocol</th>
                  <th>Status</th>
                  <th>Workflow</th>
                </tr>
              </thead>
              <tbody>
                {AIR_STEAM_METERS.filter((m) => {
                  const q = airSearch.trim().toLowerCase();
                  const matchQ =
                    !q ||
                    m.id.toLowerCase().includes(q) ||
                    m.name.toLowerCase().includes(q) ||
                    m.protocol.toLowerCase().includes(q);
                  const matchSt = airFilter === 'All' || m.status === airFilter;
                  return matchQ && matchSt;
                }).map((m) => (
                  <tr key={m.id}>
                    <td className="mono" style={{ fontWeight: 700 }}>{m.id}</td>
                    <td style={{ fontWeight: 600 }}>{m.name}</td>
                    <td className="mono">{m.pressure}</td>
                    <td className="mono">{m.flow}</td>
                    <td className="mono">{m.temp}</td>
                    <td className="mono">{m.protocol}</td>
                    <td>
                      <span className={`status-badge ${m.status === 'Leak Watch' ? 'warn' : 'online'}`}>
                        ● {m.status}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="ack-btn"
                        onClick={() =>
                          handleCreateTicket(
                            `${m.id} • ${m.name}`,
                            `Check pressure/flow exception (${m.pressure}, ${m.flow})`
                          )
                        }
                      >
                        Create Task
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            totalItems={
              AIR_STEAM_METERS.filter((m) => {
                const q = airSearch.trim().toLowerCase();
                const matchQ =
                  !q ||
                  m.id.toLowerCase().includes(q) ||
                  m.name.toLowerCase().includes(q) ||
                  m.protocol.toLowerCase().includes(q);
                const matchSt = airFilter === 'All' || m.status === airFilter;
                return matchQ && matchSt;
              }).length
            }
            pageSize={4}
            currentPage={1}
            onPageChange={() => {}}
          />
        </section>
      )}

      {/* PAGE 3: PUMP & MOTOR HEALTH */}
      {subPage === 'equipment' && (
        <section className="section-card">
          <div className="section-header" style={{ marginBottom: 12 }}>
            <div>
              <div className="section-eyebrow">EQUIPMENT HEALTH</div>
              <h2 className="section-title">Pumps, Motors &amp; Condition Signals</h2>
              <p className="section-subtitle">
                Monitor pump and motor status, operating hours and available condition signals.
              </p>
            </div>
          </div>
          <div className="table-toolbar">
            <div className="search-input-wrap">
              <Search size={14} className="search-icon" />
              <input
                type="text"
                className="search-input"
                value={eqSearch}
                onChange={(e) => setEqSearch(e.target.value)}
                placeholder="Search pump, compressor, boiler..."
              />
            </div>
            <div className="filter-tabs">
              {['All', 'Running', 'Inspect', 'Standby'].map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`filter-tab ${eqFilter === st ? 'active' : ''}`}
                  onClick={() => {
                    setEqFilter(st);
                    setEqPage(1);
                  }}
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
                  <th>Operating Hours</th>
                  <th>Vibration</th>
                  <th>Bearing Temp</th>
                  <th>Health Score</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {UTILITY_EQUIPMENT.filter((eq) => {
                  const q = eqSearch.trim().toLowerCase();
                  const matchQ = !q || eq.id.toLowerCase().includes(q) || eq.name.toLowerCase().includes(q);
                  const matchSt = eqFilter === 'All' || eq.status === eqFilter;
                  return matchQ && matchSt;
                })
                  .slice((eqPage - 1) * 4, eqPage * 4)
                  .map((eq) => (
                  <tr key={eq.id}>
                    <td className="mono" style={{ fontWeight: 700 }}>{eq.id}</td>
                    <td style={{ fontWeight: 600 }}>{eq.name}</td>
                    <td className="mono">{eq.hours.toLocaleString()} hrs</td>
                    <td className="mono">{eq.vibration}</td>
                    <td className="mono">{eq.bearingTemp}</td>
                    <td className="mono" style={{ fontWeight: 700, color: eq.health < 80 ? '#b45309' : 'var(--accent-strong)' }}>
                      {eq.health}%
                    </td>
                    <td>
                      <span className={`status-badge ${eq.status === 'Inspect' ? 'warn' : 'online'}`}>
                        ● {eq.status}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="ack-btn"
                        onClick={() =>
                          handleCreateTicket(
                            `${eq.id} • ${eq.name}`,
                            `Condition inspection: ${eq.vibration} vibration, ${eq.bearingTemp} bearing temp`
                          )
                        }
                      >
                        Log to Asset 360
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            totalItems={
              UTILITY_EQUIPMENT.filter((eq) => {
                const q = eqSearch.trim().toLowerCase();
                const matchQ = !q || eq.id.toLowerCase().includes(q) || eq.name.toLowerCase().includes(q);
                const matchSt = eqFilter === 'All' || eq.status === eqFilter;
                return matchQ && matchSt;
              }).length
            }
            pageSize={4}
            currentPage={eqPage}
            onPageChange={setEqPage}
          />
        </section>
      )}

      {/* PAGE 4: ALERT & SERVICE WORKFLOWS + ASSET 360 / ESG 360 */}
      {subPage === 'workflows' && (
        <section className="ops-grid">
          <div className="section-card">
            <div className="section-header">
              <div>
                <div className="section-eyebrow">ALERT &amp; SERVICE WORKFLOWS</div>
                <h2 className="section-title">Maintenance Task Queue (Asset 360 Sync)</h2>
                <p className="section-subtitle">
                  Detect exceptions, notify teams and create maintenance tasks through integrations.
                </p>
              </div>
              <div className="filter-tabs">
                {['All', 'Open', 'Dispatched', 'Resolved'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`filter-tab ${ticketFilter === st ? 'active' : ''}`}
                    onClick={() => setTicketFilter(st)}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
            <div className="event-list">
              {tickets
                .filter((t) => ticketFilter === 'All' || t.status === ticketFilter)
                .slice((ticketPage - 1) * 4, ticketPage * 4)
                .map((t) => (
                <div key={t.id} className={`event-row ${t.priority === 'High' ? 'alarm' : 'info'}`}>
                  <div>
                    <div className="event-title">
                      <span className="mono">{t.id}</span> — {t.asset}
                    </div>
                    <div className="event-meta">
                      {t.issue} • Target: <strong>{t.target}</strong> • Priority: {t.priority}
                    </div>
                  </div>
                  <button
                    type="button"
                    className={`ack-btn ${t.status === 'Resolved' ? 'done' : ''}`}
                    onClick={() => handleAdvanceTicket(t.id)}
                  >
                    {t.status === 'Resolved' ? (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <CheckCircle2 size={12} /> Resolved
                      </span>
                    ) : (
                      <>
                        {t.status} <ArrowRight size={11} />
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
            <Pagination
              totalItems={tickets.filter((t) => ticketFilter === 'All' || t.status === ticketFilter).length}
              pageSize={4}
              currentPage={ticketPage}
              onPageChange={setTicketPage}
            />
          </div>

          <div className="section-card">
            <div className="section-header">
              <div>
                <div className="section-eyebrow">ENTERPRISE INTEGRATIONS</div>
                <h2 className="section-title">Asset 360 &amp; ESG 360 Data Bridge</h2>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="phase-card">
                <div style={{ fontSize: 13.5, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Layers size={15} color="#16a34a" /> Asset 360 — Equipment Histories
                </div>
                <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                  Automatically syncs pump/motor runtime hours, vibration alerts and preventive
                  maintenance work orders.
                </p>
              </div>
              <div className="phase-card">
                <div style={{ fontSize: 13.5, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Leaf size={15} color="#16a34a" /> ESG 360 — Sustainability Reporting
                </div>
                <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                  Streams measured water withdrawal, STP recycling %, steam/gas fuel consumption and
                  renewable offsets for audit-ready ESG disclosures.
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      <div className="disclaimer-bar">
        <span>
          <strong>Utility &amp; Integration Notice:</strong> Flow, pressure, leak watch and condition
          monitoring depend on installed meters and compatible sensors. Fire reserve tank status is
          monitored on a read-only basis.
        </span>
        <span className="mono" style={{ fontWeight: 600 }}>04 / WATER &amp; UTILITIES</span>
      </div>
    </div>
  );
}

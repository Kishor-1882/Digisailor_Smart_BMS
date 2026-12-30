import React, { useState } from 'react';
import {
  Boxes,
  Bot,
  TrendingUp,
  Send,
  ShieldCheck,
  AlertTriangle,
  Layers,
  Wind,
  Zap,
  Leaf,
  Snowflake,
  BarChart3,
  Building2,
  BellRing,
  ArrowRight,
  MessageSquare,
} from 'lucide-react';
import { DonutChart, HorizontalBarList } from '../components/AnalyticsCharts';
import {
  TWIN_FLOOR_PINS,
  AI_FORECAST_7D,
  ASSISTANT_PRESETS,
} from '../data/bmsData';

export default function AiDigitalTwinView({
  vertical,
  activeSubPage = 'floorplan',
}) {
  const [viewMode, setViewMode] = useState('2D');
  const [selectedFloor, setSelectedFloor] = useState('All');
  const [selectedPinId, setSelectedPinId] = useState('pin-mdb03');
  const [forecastIdx, setForecastIdx] = useState(3);
  const [chatInput, setChatInput] = useState('');
  const [activeSpecialist, setActiveSpecialist] = useState('Digisailor General Assistant');
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: `Connected to ${vertical.siteName} authorised telemetry & SOP repository. Ask a question or pick a quick query below.`,
    },
  ]);

  const visiblePins = TWIN_FLOOR_PINS.filter(
    (p) => selectedFloor === 'All' || p.floor === selectedFloor
  );
  const selectedPin =
    TWIN_FLOOR_PINS.find((p) => p.id === selectedPinId) || TWIN_FLOOR_PINS[0];

  const handleAsk = (questionText) => {
    const q = questionText.trim();
    if (!q) return;
    const preset = ASSISTANT_PRESETS.find(
      (p) => p.q.toLowerCase() === q.toLowerCase()
    );
    const reply = preset
      ? preset.a
      : `Authorised Query Result for ${vertical.siteName}: Live demand is ${vertical.kpis.powerKw} kW (${vertical.kpis.solarPct}% solar offset), IAQ CO₂ is ${vertical.kpis.iaqCo2} ppm, and 2 active items (MDB-03 baseload, CH-02 condenser approach) are queued for engineering review. Approved SOPs remain authoritative.`;

    setMessages((prev) => [
      ...prev,
      { role: 'user', text: q },
      { role: 'assistant', text: reply },
    ]);
    setChatInput('');
  };

  // Forecast SVG dimensions
  const width = 1120;
  const height = 185;
  const padL = 46;
  const padR = 18;
  const padT = 14;
  const padB = 24;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const stepX = plotW / (AI_FORECAST_7D.length - 1);
  const maxKwh = 9800;

  const forecastCoords = AI_FORECAST_7D.map((pt, i) => ({
    x: padL + i * stepX,
    y: padT + plotH - (pt.forecast / maxKwh) * plotH,
  }));
  const optCoords = AI_FORECAST_7D.map((pt, i) => ({
    x: padL + i * stepX,
    y: padT + plotH - (pt.optimised / maxKwh) * plotH,
  }));

  const buildSmooth = (pts) => {
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i += 1) {
      const cx = (pts[i].x + pts[i + 1].x) / 2;
      d += ` C ${cx} ${pts[i].y}, ${cx} ${pts[i + 1].y}, ${pts[i + 1].x} ${pts[i + 1].y}`;
    }
    return d;
  };

  const forecastLine = buildSmooth(forecastCoords);
  const optLine = buildSmooth(optCoords);
  const activeForecast = AI_FORECAST_7D[forecastIdx] || AI_FORECAST_7D[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <section className="section-card">
        <div className="section-header" style={{ marginBottom: 0 }}>
          <div>
            <div className="section-eyebrow">05 / AI &amp; DIGITAL TWIN</div>
            <h1 className="section-title" style={{ fontSize: 26 }}>
              A command centre for every facility.
            </h1>
            <p className="section-subtitle">
              Bring building systems, IoT data, floor plans and AI-assisted analytics together in a
              shared operational view.
            </p>
          </div>
          <span className="status-badge online">● {vertical.siteName}</span>
        </div>
      </section>

      {/* SUB-PAGE 1: 2D / 3D FLOOR PLAN TWIN */}
      {activeSubPage === 'floorplan' && (
        <section className="ops-grid">
          <div className="section-card">
            <div className="section-header">
              <div>
                <div className="section-eyebrow">DIGITAL TWIN VISUALISATION</div>
                <h2 className="section-title">Interactive Facility Floor Plan &amp; Alarm Pins</h2>
                <p className="section-subtitle">
                  View floor plans, equipment, live signals and alarm locations in 2D or optional 3D.
                </p>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <div className="filter-tabs">
                  {['All', 'Floor 5 • Operations', 'Roof & Plant'].map((fl) => (
                    <button
                      key={fl}
                      type="button"
                      className={`filter-tab ${selectedFloor === fl ? 'active' : ''}`}
                      onClick={() => setSelectedFloor(fl)}
                    >
                      {fl}
                    </button>
                  ))}
                </div>
                <div className="filter-tabs">
                  {['2D', '3D'].map((m) => (
                    <button
                      key={m}
                      type="button"
                      className={`filter-tab ${viewMode === m ? 'active' : ''}`}
                      onClick={() => setViewMode(m)}
                    >
                      {m} View
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div
              style={{
                background: '#0d1e17',
                borderRadius: 12,
                padding: 16,
                border: '1px solid rgba(34, 197, 94, 0.25)',
              }}
            >
              <svg
                viewBox="0 0 740 310"
                style={{
                  width: '100%',
                  height: 'auto',
                  display: 'block',
                  transform: viewMode === '3D' ? 'perspective(900px) rotateX(22deg)' : 'none',
                  transition: 'transform 0.35s ease',
                }}
              >
                {/* Blueprint Grid */}
                <rect x="20" y="20" width="700" height="270" rx="10" fill="#11271e" stroke="#22c55e" strokeOpacity="0.35" strokeWidth="1.5" />
                <line x1="370" y1="20" x2="370" y2="290" stroke="#22c55e" strokeOpacity="0.2" strokeDasharray="4 4" />
                <line x1="20" y1="155" x2="720" y2="155" stroke="#22c55e" strokeOpacity="0.2" strokeDasharray="4 4" />

                {/* Zone Labels */}
                <text x="36" y="42" fontSize="11" fill="#86efac" fontWeight="700">CHILLER &amp; PLANT BAY</text>
                <text x="386" y="42" fontSize="11" fill="#86efac" fontWeight="700">SOLAR ROOF &amp; CONF WING</text>
                <text x="36" y="176" fontSize="11" fill="#86efac" fontWeight="700">OPERATIONS FLOOR &amp; DBs</text>
                <text x="386" y="176" fontSize="11" fill="#86efac" fontWeight="700">UTILITY &amp; RISER CORE</text>

                {/* Equipment & Alarm Pins */}
                {visiblePins.map((pin) => {
                  const isSelected = pin.id === selectedPin.id;
                  const pinColor =
                    pin.status === 'Anomaly'
                      ? '#ef4444'
                      : pin.status === 'Warning'
                      ? '#f59e0b'
                      : '#22c55e';

                  return (
                    <g
                      key={pin.id}
                      style={{ cursor: 'pointer' }}
                      onClick={() => setSelectedPinId(pin.id)}
                    >
                      <circle
                        cx={pin.x}
                        cy={pin.y}
                        r={isSelected ? 18 : 13}
                        fill={pinColor}
                        fillOpacity="0.22"
                      />
                      <circle
                        cx={pin.x}
                        cy={pin.y}
                        r={isSelected ? 8 : 6}
                        fill={pinColor}
                        stroke="#ffffff"
                        strokeWidth="2"
                      />
                      <rect
                        x={pin.x + 12}
                        y={pin.y - 11}
                        width="116"
                        height="22"
                        rx="5"
                        fill={isSelected ? '#ffffff' : 'rgba(13, 30, 23, 0.9)'}
                        stroke={pinColor}
                        strokeWidth="1"
                      />
                      <text
                        x={pin.x + 18}
                        y={pin.y + 4}
                        fontSize="10"
                        fontWeight="700"
                        fill={isSelected ? '#0f1f18' : '#f4f9f6'}
                      >
                        {pin.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
              <div style={{ fontSize: 11, color: '#9eb5a9', marginTop: 8 }}>
                Conceptual digital twin and multi-system command centre ({viewMode} projection); not a live product screenshot.
              </div>
            </div>
          </div>

          {/* Right Twin Inspector */}
          <div className="section-card">
            <div className="section-header">
              <div>
                <div className="section-eyebrow">LIVE SIGNAL INSPECTOR</div>
                <h2 className="section-title">{selectedPin.label}</h2>
                <p className="section-subtitle">
                  {selectedPin.floor} • {selectedPin.system}
                </p>
              </div>
              <span className={`status-badge ${selectedPin.status === 'Normal' ? 'online' : 'warn'}`}>
                ● {selectedPin.status}
              </span>
            </div>

            <div className="phase-card" style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Live Telemetry Snapshot</div>
              <div className="mono" style={{ fontSize: 14, fontWeight: 700, marginTop: 4 }}>
                {selectedPin.metrics}
              </div>
            </div>

            <div
              style={{
                padding: '12px 14px',
                borderRadius: 8,
                background: selectedPin.status === 'Normal' ? 'var(--bg-sage)' : 'var(--warning-soft)',
                fontSize: 12.5,
                color: selectedPin.status === 'Normal' ? 'var(--text-primary)' : '#92400e',
                display: 'flex',
                alignItems: 'flex-start',
                gap: 8,
              }}
            >
              {selectedPin.status === 'Normal' ? (
                <Layers size={16} color="#16a34a" style={{ flexShrink: 0, marginTop: 2 }} />
              ) : (
                <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              )}
              <span>{selectedPin.note}</span>
            </div>
          </div>
        </section>
      )}

      {/* SUB-PAGE 2: ANOMALY & DEMAND FORECAST */}
      {activeSubPage === 'forecast' && (
        <>
          <section className="section-card" style={{ padding: '18px 20px' }}>
            <div className="section-header" style={{ marginBottom: 10 }}>
              <div>
                <div className="section-eyebrow" style={{ fontSize: 10 }}>FORECASTING &amp; RECOMMENDATIONS</div>
                <h2 className="section-title" style={{ fontSize: 17 }}>
                  7-Day Energy Demand Forecast vs. AI-Optimised Target (kWh/day)
                </h2>
              </div>
              <span className="mono" style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                {activeForecast.day}: Forecast {activeForecast.forecast.toLocaleString()} kWh → Optimised{' '}
                {activeForecast.optimised.toLocaleString()} kWh
              </span>
            </div>

            <div className="chart-wrap">
              <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', minWidth: 600, height: 'auto', display: 'block' }}>
                {[0, 0.5, 1].map((frac) => {
                  const y = padT + plotH * (1 - frac);
                  return (
                    <g key={frac}>
                      <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="#e5eee8" strokeWidth="1" />
                      <text x={padL - 8} y={y + 3} textAnchor="end" fontSize="9" fill="#6c7f75">
                        {Math.round(maxKwh * frac).toLocaleString()}
                      </text>
                    </g>
                  );
                })}
                <path d={forecastLine} fill="none" stroke="#64748b" strokeWidth="1.8" strokeDasharray="5 4" />
                <path d={optLine} fill="none" stroke="#16a34a" strokeWidth="2.2" />
                {AI_FORECAST_7D.map((pt, idx) => {
                  const { x, y } = optCoords[idx];
                  const isSel = idx === forecastIdx;
                  return (
                    <g
                      key={pt.day}
                      style={{ cursor: 'pointer' }}
                      onMouseEnter={() => setForecastIdx(idx)}
                      onClick={() => setForecastIdx(idx)}
                    >
                      <rect x={x - stepX / 2} y={padT} width={stepX} height={plotH + padB} fill="transparent" />
                      {isSel && (
                        <line x1={x} y1={padT} x2={x} y2={padT + plotH} stroke="#16a34a" strokeDasharray="3 3" />
                      )}
                      <circle
                        cx={x}
                        cy={y}
                        r={isSel ? 4 : 2.2}
                        fill="#16a34a"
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
                        {pt.day}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </section>

          <section className="analytics-2col">
            <DonutChart
              title="Cross-System Anomaly Detection"
              subtitle="Active anomalies & warnings by subsystem"
              centerValue="5"
              centerLabel="Total"
              segments={[
                { label: 'Energy Metering', value: 2, color: '#f97316' },
                { label: 'HVAC & IAQ', value: 2, color: '#eab308' },
                { label: 'Water & Utilities', value: 1, color: '#0ea5e9' },
              ]}
            />
            <HorizontalBarList
              title="AI Energy-Saving Opportunities (₹/month)"
              subtitle="Ranked by estimated monthly impact for engineering review"
              maxValue={15000}
              unit=" ₹/mo"
              items={[
                { label: 'Peak-Tariff Chiller & BESS Staging', value: 11960, displayValue: '₹11,960/mo', color: '#16a34a' },
                { label: 'CHW Supply Setpoint Reset (6.8 → 7.4 °C)', value: 11360, displayValue: '₹11,360/mo', color: '#22c55e' },
                { label: 'Solar-to-BESS Midday Peak Shaving', value: 7072, displayValue: '₹7,072/mo', color: '#22c55e' },
                { label: 'MDB-03 Off-Hours Baseload Lockout', value: 3408, displayValue: '₹3,408/mo', color: '#0ea5e9' },
              ]}
            />
          </section>
        </>
      )}

      {/* SUB-PAGE 3: NATURAL-LANGUAGE ASSISTANT & AI SPECIALISTS HUB */}
      {activeSubPage === 'assistant' && (
        <>
          <section className="section-card">
            <div className="section-header" style={{ marginBottom: 14 }}>
              <div>
                <div className="section-eyebrow">DIGISAILOR AI • SPECIALIST AGENTS</div>
                <h2 className="section-title" style={{ marginBottom: 2 }}>
                  AI-Powered Insights &amp; Operations Specialists
                </h2>
                <p className="section-subtitle">
                  Select a domain specialist to query authorised telemetry or retrieve approved SOPs.
                </p>
              </div>
              <span className="status-badge online">Active: {activeSpecialist}</span>
            </div>

            {[
              {
                group: 'General Assistance',
                items: [
                  { name: 'Digisailor General Assistant', desc: 'General AI assistant for energy insights, building management and operational support', icon: <MessageSquare size={15} color="#16a34a" />, prompt: `Summarise current building health & energy status for ${vertical.siteName}` },
                ],
              },
              {
                group: 'Specialists',
                items: [
                  { name: 'Digisailor HVAC Specialist', desc: 'Specialized AI for HVAC system analysis, temperature control, and energy efficiency', icon: <Wind size={15} color="#d97706" />, prompt: 'Check chiller approach temp and AHU cycling efficiency' },
                  { name: 'Digisailor Power Specialist', desc: 'AI-powered power meter analysis, consumption tracking, and demand forecasting', icon: <Zap size={15} color="#ca8a04" />, prompt: 'Analyze power factor anomalies and peak demand headroom' },
                  { name: 'Digisailor Energy Management Specialist', desc: 'Comprehensive energy management, sustainability insights, and cost optimization', icon: <Leaf size={15} color="#16a34a" />, prompt: 'Identify top kWh & ₹ tariff savings opportunities today' },
                  { name: 'Digisailor Refrigeration & Cold-Chain Specialist', desc: 'AI-powered cold storage monitoring, HACCP/FDA compliance, and excursion alerts', icon: <Snowflake size={15} color="#0284c7" />, prompt: 'Verify cold storage compliance and freezer temperature bands' },
                ],
              },
              {
                group: 'Analysts',
                items: [
                  { name: 'Digisailor Site Analyst', desc: 'Comprehensive site analysis with AI-powered insights and recommendations', icon: <BarChart3 size={15} color="#2563eb" />, prompt: `Run full diagnostic benchmarking for ${vertical.siteName}` },
                  { name: 'Digisailor Site Operations', desc: 'AI-powered site operations management, status monitoring, and performance optimization', icon: <Building2 size={15} color="#7c3aed" />, prompt: 'Review daily operational schedules and occupancy alignment' },
                ],
              },
              {
                group: 'Operations',
                items: [
                  { name: 'Digisailor Bulk Management Specialist', desc: 'AI-powered bulk portfolio, site and device operations, and batch template rollouts', icon: <Layers size={15} color="#9333ea" />, prompt: 'Recommend sites ready for occupancy-led bulk template rollout' },
                  { name: 'Digisailor Alarms & Alerts Specialist', desc: 'AI-powered alarm configuration, escalation routing, and intelligent alert analysis', icon: <BellRing size={15} color="#dc2626" />, prompt: 'Summarise active critical alarms and recommended escalations' },
                ],
              },
            ].map((sec) => (
              <div key={sec.group} style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 8 }}>
                  {sec.group}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 10 }}>
                  {sec.items.map((sp) => {
                    const isSel = activeSpecialist === sp.name;
                    return (
                      <button
                        key={sp.name}
                        type="button"
                        onClick={() => {
                          setActiveSpecialist(sp.name);
                          setMessages((prev) => [
                            ...prev,
                            { role: 'user', text: `[${sp.name}] ${sp.prompt}` },
                            {
                              role: 'assistant',
                              text: `${sp.name} ready for ${vertical.siteName}: Analysed authorised telemetry (${vertical.connectedPoints} points). Peak demand is ${vertical.kpis.peakKw} kW with ${vertical.kpis.comfortScore}% comfort compliance — all safety interlocks remain enforced.`,
                            },
                          ]);
                        }}
                        style={{
                          textAlign: 'left',
                          padding: 12,
                          borderRadius: 10,
                          border: isSel ? '2px solid #16a34a' : '1px solid var(--border)',
                          background: isSel ? '#f0fdf4' : '#f8fafc',
                          cursor: 'pointer',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 8,
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          {sp.icon}
                          <ArrowRight size={13} color="var(--text-muted)" />
                        </div>
                        <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-primary)' }}>{sp.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.35 }}>{sp.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </section>

          <section className="ops-grid">
          <div className="section-card">
            <div className="section-header">
              <div>
                <div className="section-eyebrow">NATURAL-LANGUAGE ASSISTANT</div>
                <h2 className="section-title">Query Authorised Data &amp; Approved SOPs</h2>
                <p className="section-subtitle">
                  Query authorised building data and retrieve approved operating procedures.
                </p>
              </div>
              <Bot size={22} color="#16a34a" />
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                maxHeight: 320,
                overflowY: 'auto',
                padding: 12,
                background: 'var(--bg-sage)',
                borderRadius: 10,
                border: '1px solid var(--border)',
                marginBottom: 14,
              }}
            >
              {messages.map((m, i) => (
                <div
                  key={i}
                  style={{
                    alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                    maxWidth: '85%',
                    padding: '10px 14px',
                    borderRadius: 10,
                    fontSize: 13,
                    background: m.role === 'user' ? '#0d1e17' : '#ffffff',
                    color: m.role === 'user' ? '#ffffff' : 'var(--text-primary)',
                    border: m.role === 'user' ? 'none' : '1px solid var(--border)',
                  }}
                >
                  {m.text}
                </div>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAsk(chatInput);
              }}
              style={{ display: 'flex', gap: 8 }}
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask about energy anomalies, chiller SOPs, or zone IAQ..."
                style={{
                  flex: 1,
                  padding: '10px 12px',
                  borderRadius: 8,
                  border: '1px solid var(--border)',
                  fontSize: 13,
                }}
              />
              <button type="submit" className="btn btn-primary">
                <Send size={14} /> Ask AI
              </button>
            </form>
          </div>

          <div className="section-card">
            <div className="section-header">
              <div>
                <div className="section-eyebrow">SUGGESTED PROMPTS</div>
                <h2 className="section-title">Quick Queries &amp; SOP Retrieval</h2>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {ASSISTANT_PRESETS.map((p) => (
                <button
                  key={p.q}
                  type="button"
                  className="cap-card"
                  style={{ padding: 12 }}
                  onClick={() => handleAsk(p.q)}
                >
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
                    “{p.q}”
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
        </>
      )}

      {/* Mandatory AI & Visual Disclaimer */}
      <div className="disclaimer-bar">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <ShieldCheck size={16} color="#16a34a" />
          <span>
            <strong>AI &amp; Control Notice:</strong> AI requires suitable historical data,
            configured baselines and site validation. Recommendations do not independently override
            engineering or life-safety controls.
          </span>
        </span>
        <span className="mono" style={{ fontWeight: 600 }}>05 / AI &amp; DIGITAL TWIN</span>
      </div>
    </div>
  );
}

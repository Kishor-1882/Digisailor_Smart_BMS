import React, { useState } from 'react';
import {
  Zap,
  Wind,
  Droplets,
  Lightbulb,
  Users,
  Thermometer,
  Cpu,
  Sun,
  ShieldCheck,
  Boxes,
  BellRing,
  ArrowUpRight,
  CheckCircle2,
} from 'lucide-react';
import Pagination from '../components/Pagination';
import {
  PRODUCT_CAPABILITIES,
  TARGET_VERTICALS,
  SUBSYSTEM_GATEWAYS,
  ENERGY_METERS_DETAILED,
  HVAC_CHILLERS,
  HVAC_AHUS,
  AIR_STEAM_METERS,
  UTILITY_EQUIPMENT,
  LIGHTING_ZONES,
} from '../data/bmsData';

const CAP_ICONS = {
  Zap,
  Wind,
  Droplets,
  Lightbulb,
  Users,
  Thermometer,
  Cpu,
  Sun,
  ShieldCheck,
  Boxes,
};

export default function CommandCentreView({
  vertical,
  onSelectVertical,
  events,
  onAcknowledgeEvent,
  onNavigateTab,
  liveTickOffset,
}) {
  const [eventFilter, setEventFilter] = useState('all');
  const [eventPage, setEventPage] = useState(1);

  const k = vertical.kpis;
  const livePower = Math.max(0, Math.round(k.powerKw + liveTickOffset));
  const unackCount = events.filter((e) => !e.acknowledged).length;

  const allDevices = [
    ...ENERGY_METERS_DETAILED.map((d) => d.status !== 'Standby'),
    ...HVAC_CHILLERS.map((d) => d.status !== 'Standby'),
    ...HVAC_AHUS.map(() => true),
    ...AIR_STEAM_METERS.map(() => true),
    ...UTILITY_EQUIPMENT.map((d) => d.status !== 'Standby'),
    ...LIGHTING_ZONES.map((d) => d.on),
  ];
  const totalDevices = allDevices.length;
  const activeDevices = allDevices.filter(Boolean).length;
  const inactiveDevices = totalDevices - activeDevices;

  const filteredEvents = events.filter((e) => {
    if (eventFilter === 'all') return true;
    return e.type === eventFilter;
  });
  const pagedEvents = filteredEvents.slice((eventPage - 1) * 4, eventPage * 4);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      {/* Brochure Cover + Live Facility Hero */}
      <section className="hero-banner">
        <div>
          <div className="hero-eyebrow">SMART BUILDING MANAGEMENT SYSTEM</div>
          <h1 className="hero-title">
            <span>AI-Powered</span> Smart BMS
          </h1>
          <div className="hero-subtitle">
            Intelligent buildings. Efficient operations. • Monitor. Optimise. Connect.
          </div>
          <p className="hero-desc">
            One platform for energy, HVAC, utilities, occupancy and facility operations.
            Connect existing building infrastructure, monitor operational conditions and manage
            improvement opportunities from a unified command centre.
          </p>
          <div className="pillar-row">
            <span className="pillar-chip">AI analytics</span>
            <span className="pillar-chip">IoT retrofit</span>
            <span className="pillar-chip">Digital twins</span>
            <span className="pillar-chip">Central command centre</span>
          </div>
        </div>

        <div className="hero-right-card">
          <div className="hero-right-header">
            <span>ACTIVE DEMO FACILITY</span>
            <span className="status-badge online">● Telemetry Synchronised</span>
          </div>
          <div className="hero-site-name">{vertical.siteName}</div>
          <div style={{ fontSize: '12px', color: '#9eb5a9' }}>{vertical.area}</div>
          <div className="hero-site-specs">
            <div className="spec-mini">
              <div className="spec-mini-label">Connected Data Points</div>
              <div className="spec-mini-val mono">{vertical.connectedPoints}</div>
            </div>
            <div className="spec-mini">
              <div className="spec-mini-label">Active Protocols</div>
              <div className="spec-mini-val" style={{ fontSize: '12px' }}>
                {vertical.protocols}
              </div>
            </div>
            <div className="spec-mini">
              <div className="spec-mini-label">Peak Demand Limit</div>
              <div className="spec-mini-val mono">{k.peakKw} kW</div>
            </div>
            <div className="spec-mini">
              <div className="spec-mini-label">Ecosystem Sync</div>
              <div className="spec-mini-val" style={{ fontSize: '12px', color: '#86efac' }}>
                Asset 360 • ESG 360
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Device Fleet Summary Cards (Total / Active / Inactive) */}
      <section className="kpi-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }} aria-label="Device Fleet Counts">
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Total Devices</span>
            <span className="kpi-icon"><Cpu size={16} /></span>
          </div>
          <div className="kpi-value mono">{totalDevices}</div>
          <div className="kpi-sub">Meters, chillers, AHUs, pumps &amp; lighting zones</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Active Devices</span>
            <span className="kpi-icon"><CheckCircle2 size={16} /></span>
          </div>
          <div className="kpi-value mono" style={{ color: 'var(--accent-strong)' }}>
            {activeDevices}
          </div>
          <div className="kpi-sub good">
            {Math.round((activeDevices / totalDevices) * 100)}% online &amp; reporting
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Inactive / Standby Devices</span>
            <span className="kpi-icon alert"><BellRing size={16} /></span>
          </div>
          <div className="kpi-value mono" style={{ color: '#b45309' }}>
            {inactiveDevices}
          </div>
          <div className="kpi-sub">Standby chillers, backup DG, off-schedule zones</div>
        </div>
      </section>

      {/* Site-Wide Live KPI Strip */}
      <section className="kpi-grid" aria-label="Facility Live KPIs">
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Live Power Demand</span>
            <span className="kpi-icon"><Zap size={16} /></span>
          </div>
          <div className="kpi-value mono">{livePower.toLocaleString()} kW</div>
          <div className="kpi-sub">
            {Math.round((livePower / k.peakKw) * 100)}% of {k.peakKw} kW contract limit
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Today&apos;s Energy</span>
            <span className="kpi-icon"><Cpu size={16} /></span>
          </div>
          <div className="kpi-value mono">{k.todayKwh.toLocaleString()} kWh</div>
          <div className="kpi-sub good">{k.baselineDiff}</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Solar &amp; Renewable</span>
            <span className="kpi-icon"><Sun size={16} /></span>
          </div>
          <div className="kpi-value mono">{k.solarPct}%</div>
          <div className="kpi-sub good">{k.solarKw} kW active generation</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Indoor Air Quality</span>
            <span className="kpi-icon"><Thermometer size={16} /></span>
          </div>
          <div className="kpi-value mono">{k.iaqCo2} ppm</div>
          <div className="kpi-sub">
            {k.iaqTemp} °C • {k.iaqRh}% RH (Optimal)
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Water &amp; Tank Level</span>
            <span className="kpi-icon"><Droplets size={16} /></span>
          </div>
          <div className="kpi-value mono">{k.tankPct}%</div>
          <div className="kpi-sub">{k.waterFlow} L/min flow • No leaks</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Active Alerts</span>
            <span className={`kpi-icon ${unackCount > 0 ? 'alert' : ''}`}>
              <BellRing size={16} />
            </span>
          </div>
          <div className="kpi-value mono">{unackCount}</div>
          <div className={`kpi-sub ${unackCount > 0 ? 'warn' : 'good'}`}>
            {unackCount > 0 ? 'Requires operator review' : 'All alerts acknowledged'}
          </div>
        </div>
      </section>

      {/* Section 01: 10 Product Capabilities */}
      <section className="section-card">
        <div className="section-header">
          <div>
            <div className="section-eyebrow">01 / PRODUCT CAPABILITIES</div>
            <h2 className="section-title">One platform. Connected facilities.</h2>
            <p className="section-subtitle">
              Connect existing building infrastructure, monitor operational conditions and manage
              improvement opportunities from a unified dashboard.
            </p>
          </div>
        </div>

        <div className="capabilities-grid">
          {PRODUCT_CAPABILITIES.map((cap) => {
            const Icon = CAP_ICONS[cap.icon] || Cpu;
            return (
              <button
                key={cap.id}
                type="button"
                className="cap-card"
                onClick={() => onNavigateTab(cap.targetTab)}
              >
                <div>
                  <div className="cap-header">
                    <span className="cap-icon-box">
                      <Icon size={17} />
                    </span>
                    <ArrowUpRight size={15} color="#6c7f75" />
                  </div>
                  <div className="cap-title">{cap.title}</div>
                  <p className="cap-desc">{cap.desc}</p>
                </div>
                <div className="cap-status">
                  <span>{cap.status}</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Live Multi-System Event Feed & Subsystem Protocol Matrix */}
      <section className="ops-grid">
        <div className="section-card">
          <div className="section-header">
            <div>
              <div className="section-eyebrow">LIVE COMMAND FEED</div>
              <h2 className="section-title">Alarms, AI Insights &amp; System Events</h2>
            </div>
            <div className="filter-tabs">
              {[
                { id: 'all', label: 'All' },
                { id: 'alarm', label: 'Alarms' },
                { id: 'ai', label: 'AI Insights' },
                { id: 'info', label: 'System' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`filter-tab ${eventFilter === t.id ? 'active' : ''}`}
                  onClick={() => {
                    setEventFilter(t.id);
                    setEventPage(1);
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="event-list">
            {pagedEvents.map((evt) => (
              <div key={evt.id} className={`event-row ${evt.type}`}>
                <div>
                  <div className="event-title">{evt.title}</div>
                  <div className="event-meta">
                    <strong>{evt.system}</strong> • {evt.time} — {evt.detail}
                  </div>
                </div>
                <button
                  type="button"
                  className={`ack-btn ${evt.acknowledged ? 'done' : ''}`}
                  onClick={() => onAcknowledgeEvent(evt.id)}
                  disabled={evt.acknowledged}
                >
                  {evt.acknowledged ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <CheckCircle2 size={12} /> Ack
                    </span>
                  ) : (
                    'Acknowledge'
                  )}
                </button>
              </div>
            ))}
          </div>
          <Pagination
            totalItems={filteredEvents.length}
            pageSize={4}
            currentPage={eventPage}
            onPageChange={setEventPage}
          />
        </div>

        <div className="section-card">
          <div className="section-header">
            <div>
              <div className="section-eyebrow">EDGE &amp; GATEWAY HEALTH</div>
              <h2 className="section-title">Connected Subsystems</h2>
            </div>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Subsystem</th>
                <th>Protocol</th>
                <th>Points</th>
                <th>Poll</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {SUBSYSTEM_GATEWAYS.map((row) => (
                <tr key={row.subsystem}>
                  <td style={{ fontWeight: 600 }}>{row.subsystem}</td>
                  <td className="mono">{row.protocol}</td>
                  <td className="mono">{row.points}</td>
                  <td className="mono">{row.latency}</td>
                  <td>
                    <span className="status-badge online">● {row.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Brochure Compliance & Demo Disclaimer */}
      <div className="disclaimer-bar">
        <span>
          <strong>Demo Notice:</strong> Telemetry, equipment states and conceptual command-centre
          views shown here use simulated data for demonstration purposes. Existing life-safety
          systems remain authoritative; control actions require compatible controllers, engineering
          approval and commissioned interlocks.
        </span>
        <span className="mono" style={{ fontWeight: 600 }}>
          DIGISAILOR / SMART BMS • 2027
        </span>
      </div>
    </div>
  );
}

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
        {[
          {
            label: 'Total Devices',
            icon: <Cpu size={16} />,
            value: totalDevices,
            valueColor: undefined,
            sub: 'Meters, chillers, AHUs, pumps & lighting zones',
            subClass: '',
            target: ['fleet', 'devices'],
          },
          {
            label: 'Active Devices',
            icon: <CheckCircle2 size={16} />,
            value: activeDevices,
            valueColor: 'var(--accent-strong)',
            sub: `${Math.round((activeDevices / totalDevices) * 100)}% online & reporting`,
            subClass: 'good',
            target: ['fleet', 'devices'],
          },
          {
            label: 'Inactive / Standby Devices',
            icon: <BellRing size={16} />,
            iconClass: 'alert',
            value: inactiveDevices,
            valueColor: '#b45309',
            sub: 'Standby chillers, backup DG, off-schedule zones',
            subClass: '',
            target: ['fleet', 'devices'],
          },
        ].map((card) => (
          <div
            key={card.label}
            className="kpi-card kpi-card-clickable"
            role="button"
            tabIndex={0}
            onClick={() => onNavigateTab && onNavigateTab(...card.target)}
            onKeyDown={(e) => {
              if ((e.key === 'Enter' || e.key === ' ') && onNavigateTab) {
                e.preventDefault();
                onNavigateTab(...card.target);
              }
            }}
          >
            <div className="kpi-top">
              <span className="kpi-label">{card.label}</span>
              <span className={`kpi-icon ${card.iconClass || ''}`}>{card.icon}</span>
            </div>
            <div className="kpi-value mono" style={card.valueColor ? { color: card.valueColor } : undefined}>
              {card.value}
            </div>
            <div className={`kpi-sub ${card.subClass}`}>{card.sub}</div>
          </div>
        ))}
      </section>

      {/* Site-Wide Live KPI Strip */}
      <section className="kpi-grid" aria-label="Facility Live KPIs">
        {[
          {
            label: 'Live Power Demand',
            icon: <Zap size={16} />,
            value: `${livePower.toLocaleString()} kW`,
            sub: `${Math.round((livePower / k.peakKw) * 100)}% of ${k.peakKw} kW contract limit`,
            subClass: '',
            target: ['energy', 'load'],
          },
          {
            label: "Today's Energy",
            icon: <Cpu size={16} />,
            value: `${k.todayKwh.toLocaleString()} kWh`,
            sub: k.baselineDiff,
            subClass: 'good',
            target: ['energy', 'energy-consumption'],
          },
          {
            label: 'Solar & Renewable',
            icon: <Sun size={16} />,
            value: `${k.solarPct}%`,
            sub: `${k.solarKw} kW active generation`,
            subClass: 'good',
            target: ['energy', 'renewables'],
          },
          {
            label: 'Indoor Air Quality',
            icon: <Thermometer size={16} />,
            value: `${k.iaqCo2} ppm`,
            sub: `${k.iaqTemp} °C • ${k.iaqRh}% RH (Optimal)`,
            subClass: '',
            target: ['hvac', 'iaq'],
          },
          {
            label: 'Water & Tank Level',
            icon: <Droplets size={16} />,
            value: `${k.tankPct}%`,
            sub: `${k.waterFlow} L/min flow • No leaks`,
            subClass: '',
            target: ['water'],
          },
          {
            label: 'Active Alerts',
            icon: <BellRing size={16} />,
            iconClass: unackCount > 0 ? 'alert' : '',
            value: unackCount,
            sub: unackCount > 0 ? 'Requires operator review' : 'All alerts acknowledged',
            subClass: unackCount > 0 ? 'warn' : 'good',
            target: ['dashboard', 'alarms-overview'],
          },
        ].map((card) => (
          <div
            key={card.label}
            className="kpi-card kpi-card-clickable"
            role="button"
            tabIndex={0}
            onClick={() => onNavigateTab && onNavigateTab(...card.target)}
            onKeyDown={(e) => {
              if ((e.key === 'Enter' || e.key === ' ') && onNavigateTab) {
                e.preventDefault();
                onNavigateTab(...card.target);
              }
            }}
          >
            <div className="kpi-top">
              <span className="kpi-label">{card.label}</span>
              <span className={`kpi-icon ${card.iconClass || ''}`}>{card.icon}</span>
            </div>
            <div className="kpi-value mono">{card.value}</div>
            <div className={`kpi-sub ${card.subClass}`}>{card.sub}</div>
          </div>
        ))}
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

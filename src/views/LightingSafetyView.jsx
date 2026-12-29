import React, { useState } from 'react';
import {
  Lightbulb,
  Users,
  ShieldCheck,
  Lock,
  CheckCircle2,
  Search,
} from 'lucide-react';
import { DonutChart, HorizontalBarList } from '../components/AnalyticsCharts';
import Pagination from '../components/Pagination';
import {
  LIGHTING_ZONES,
  SPACE_UTILISATION,
  FIRE_SECURITY_EVENTS,
} from '../data/bmsData';

export default function LightingSafetyView({
  vertical,
  activeSubPage = 'zones',
}) {
  const [zones, setZones] = useState(LIGHTING_ZONES);
  const [zoneSearch, setZoneSearch] = useState('');
  const [zoneFilter, setZoneFilter] = useState('All');
  const [zonePage, setZonePage] = useState(1);

  const handleToggleZone = (id) => {
    setZones((prev) =>
      prev.map((z) =>
        z.id === id
          ? {
              ...z,
              on: !z.on,
              dimPct: !z.on ? 75 : 0,
              kw: !z.on ? 12.0 : 0.0,
            }
          : z
      )
    );
  };

  const handleDimChange = (id, val) => {
    const dim = parseInt(val, 10);
    setZones((prev) =>
      prev.map((z) =>
        z.id === id
          ? {
              ...z,
              dimPct: dim,
              on: dim > 0,
              kw: Number(((dim / 100) * 42).toFixed(1)),
            }
          : z
      )
    );
  };

  const totalLtgKw = zones.reduce((s, z) => s + z.kw, 0).toFixed(1);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <section className="section-card">
        <div className="section-header" style={{ marginBottom: 0 }}>
          <div>
            <div className="section-eyebrow">01 / SMART LIGHTING, OCCUPANCY &amp; LIFE-SAFETY</div>
            <h1 className="section-title" style={{ fontSize: 26 }}>
              Connected lighting, space insights &amp; safety visibility.
            </h1>
            <p className="section-subtitle">
              Schedules, occupancy-based lighting control, room and desk utilisation, and
              consolidated status visibility from approved fire &amp; security interfaces.
            </p>
          </div>
          <span className="status-badge online">● {vertical.siteName}</span>
        </div>
      </section>

      {/* Top 4 KPIs */}
      <section className="kpi-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Active Lighting Load</span>
            <span className="kpi-icon"><Lightbulb size={16} /></span>
          </div>
          <div className="kpi-value mono">{totalLtgKw} kW</div>
          <div className="kpi-sub good">{zones.filter((z) => z.on).length}/{zones.length} zones active</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Daylight &amp; Dimming Saved</span>
            <span className="kpi-icon"><Lightbulb size={16} /></span>
          </div>
          <div className="kpi-value mono">28% Saved</div>
          <div className="kpi-sub good">Occupancy &amp; DALI daylight harvesting</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Space Utilisation</span>
            <span className="kpi-icon"><Users size={16} /></span>
          </div>
          <div className="kpi-value mono">68% Avg</div>
          <div className="kpi-sub">482 / 668 desks occupied</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Fire &amp; Security Panel</span>
            <span className="kpi-icon"><ShieldCheck size={16} /></span>
          </div>
          <div className="kpi-value" style={{ fontSize: 18, color: 'var(--accent-strong)' }}>
            Normal (Read-Only)
          </div>
          <div className="kpi-sub">24/24 detection loops healthy</div>
        </div>
      </section>

      {/* SUB-PAGE 1: SMART LIGHTING & DIMMING */}
      {activeSubPage === 'zones' && (
        <>
          <section className="section-card">
            <div className="section-header" style={{ marginBottom: 12 }}>
              <div>
                <div className="section-eyebrow">SMART LIGHTING</div>
                <h2 className="section-title">Zone Schedules &amp; Occupancy-Based Dimming</h2>
                <p className="section-subtitle">
                  Adjust dimming levels or toggle zones (within commissioned schedule &amp; safety interlocks).
                </p>
              </div>
            </div>
            <div className="table-toolbar">
              <div className="search-input-wrap">
                <Search size={14} className="search-icon" />
                <input
                  type="text"
                  className="search-input"
                  value={zoneSearch}
                  onChange={(e) => setZoneSearch(e.target.value)}
                  placeholder="Search lighting zone or protocol..."
                />
              </div>
              <div className="filter-tabs">
                {['All', 'ON', 'OFF'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`filter-tab ${zoneFilter === st ? 'active' : ''}`}
                    onClick={() => setZoneFilter(st)}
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
                    <th>Zone ID</th>
                    <th>Area</th>
                    <th>Protocol</th>
                    <th>Control Mode</th>
                    <th>Dimming Level</th>
                    <th>Load</th>
                    <th>State</th>
                  </tr>
                </thead>
                <tbody>
                  {zones
                    .filter((z) => {
                      const q = zoneSearch.trim().toLowerCase();
                      const matchQ =
                        !q ||
                        z.id.toLowerCase().includes(q) ||
                        z.zone.toLowerCase().includes(q) ||
                        z.protocol.toLowerCase().includes(q);
                      const matchSt =
                        zoneFilter === 'All' || (zoneFilter === 'ON' ? z.on : !z.on);
                      return matchQ && matchSt;
                    })
                    .slice((zonePage - 1) * 4, zonePage * 4)
                    .map((z) => (
                    <tr key={z.id}>
                      <td className="mono" style={{ fontWeight: 700 }}>{z.id}</td>
                      <td style={{ fontWeight: 600 }}>{z.zone}</td>
                      <td className="mono">{z.protocol}</td>
                      <td><span className="status-badge online">{z.mode}</span></td>
                      <td style={{ minWidth: 160 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <input
                            type="range"
                            min="0"
                            max="100"
                            step="5"
                            value={z.dimPct}
                            onChange={(e) => handleDimChange(z.id, e.target.value)}
                            style={{ width: 95, accentColor: '#16a34a' }}
                          />
                          <span className="mono" style={{ fontSize: 12, fontWeight: 700 }}>{z.dimPct}%</span>
                        </div>
                      </td>
                      <td className="mono">{z.kw} kW</td>
                      <td>
                        <button
                          type="button"
                          className={`ack-btn ${z.on ? 'done' : ''}`}
                          onClick={() => handleToggleZone(z.id)}
                        >
                          {z.on ? 'ON' : 'OFF'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              totalItems={
                zones.filter((z) => {
                  const q = zoneSearch.trim().toLowerCase();
                  const matchQ =
                    !q ||
                    z.id.toLowerCase().includes(q) ||
                    z.zone.toLowerCase().includes(q) ||
                    z.protocol.toLowerCase().includes(q);
                  const matchSt =
                    zoneFilter === 'All' || (zoneFilter === 'ON' ? z.on : !z.on);
                  return matchQ && matchSt;
                }).length
              }
              pageSize={4}
              currentPage={zonePage}
              onPageChange={setZonePage}
            />
          </section>

          <section className="analytics-2col">
            <DonutChart
              title="Lighting Energy Analytics"
              subtitle="Daily kWh share by control strategy"
              centerValue="1,640"
              centerLabel="kWh/day"
              segments={[
                { label: 'Occupancy-Led', value: 890, color: '#22c55e' },
                { label: 'Daylight Harvested', value: 420, color: '#0ea5e9' },
                { label: 'Fixed / Emergency', value: 330, color: '#64748b' },
              ]}
            />
            <HorizontalBarList
              title="Lighting Load by Zone (kW)"
              subtitle="Live active power distribution"
              maxValue={50}
              unit=" kW"
              items={zones.slice(0, 4).map((z) => ({
                label: z.zone,
                value: z.kw,
                color: z.kw > 30 ? '#16a34a' : '#22c55e',
              }))}
            />
          </section>
        </>
      )}

      {/* SUB-PAGE 2: OCCUPANCY & SPACE */}
      {activeSubPage === 'space' && (
        <>
          <section className="section-card">
            <div className="section-header">
              <div>
                <div className="section-eyebrow">OCCUPANCY &amp; SPACE</div>
                <h2 className="section-title">Room &amp; Desk Utilisation Insights</h2>
                <p className="section-subtitle">
                  Room and desk utilisation, occupancy trends and space insights across floors.
                </p>
              </div>
            </div>
            <div className="insights-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
              {SPACE_UTILISATION.map((sp) => (
                <div key={sp.floor} className="insight-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="status-badge online">{sp.trend}</span>
                    <span className="mono" style={{ fontSize: 16, fontWeight: 800, color: 'var(--accent-strong)' }}>
                      {sp.utilPct}%
                    </span>
                  </div>
                  <div style={{ fontSize: 14.5, fontWeight: 700 }}>{sp.floor}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: 'var(--text-secondary)' }}>
                    <span>Desks: <strong className="mono">{sp.desksUsed}</strong></span>
                    <span>Meeting Rooms: <strong className="mono">{sp.roomsUsed}</strong></span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${sp.utilPct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      {/* SUB-PAGE 3: FIRE & SECURITY (READ-ONLY) */}
      {activeSubPage === 'safety' && (
        <section className="section-card">
          <div className="section-header">
            <div>
              <div className="section-eyebrow">FIRE &amp; SECURITY INTEGRATION</div>
              <h2 className="section-title">Consolidated Status &amp; Event Visibility (Read-Only)</h2>
              <p className="section-subtitle">
                Consolidated status and event visibility from approved interfaces. Existing life-safety systems remain authoritative.
              </p>
            </div>
            <span className="status-badge online" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Lock size={12} /> Read-Only Supervisory Link
            </span>
          </div>

          <div className="event-list">
            {FIRE_SECURITY_EVENTS.map((ev, idx) => (
              <div key={idx} className="event-row info">
                <div>
                  <div className="event-title">{ev.system} — {ev.event}</div>
                  <div className="event-meta">Timestamp: {ev.time} • Interface: Approved Read-Only Gateway</div>
                </div>
                <span className="status-badge online">
                  <CheckCircle2 size={12} /> {ev.level}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="disclaimer-bar">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <ShieldCheck size={16} color="#16a34a" />
          <span>
            <strong>Life-Safety Notice:</strong> Fire alarm, smoke control and access-control
            systems are integrated via approved read-only interfaces. Existing life-safety systems
            remain authoritative at all times.
          </span>
        </span>
        <span className="mono" style={{ fontWeight: 600 }}>01 / LIGHTING, SPACE &amp; SAFETY</span>
      </div>
    </div>
  );
}

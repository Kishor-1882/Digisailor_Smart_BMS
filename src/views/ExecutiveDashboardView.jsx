import React, { useState } from 'react';
import {
  Users,
  Radio,
  MapPin,
  Zap,
  Wind,
  Activity,
  Rocket,
  BellRing,
  LayoutDashboard,
  Bot,
  BarChart3,
  Layers,
  Building2,
  ArrowRight,
  AlertOctagon,
  AlertTriangle,
  Info,
  ShieldAlert,
  Eye,
  Droplets,
  Gauge,
  IndianRupee,
  Cpu,
  Calendar,
  Wrench,
  HeartPulse,
  ShieldCheck,
  TrendingDown,
  Lock,
} from 'lucide-react';
import { DonutChart, HorizontalBarList } from '../components/AnalyticsCharts';
import {
  TARGET_VERTICALS,
  ENERGY_METERS_DETAILED,
  HVAC_CHILLERS,
  HVAC_AHUS,
  AIR_STEAM_METERS,
  UTILITY_EQUIPMENT,
  LIGHTING_ZONES,
} from '../data/bmsData';

export default function ExecutiveDashboardView({
  vertical,
  sites = TARGET_VERTICALS,
  events = [],
  onAcknowledgeEvent,
  activeSubPage = 'home',
  onNavigateTab,
  liveTickOffset = 0,
}) {
  const [energyRange, setEnergyRange] = useState('30d');
  const [kwhRate, setKwhRate] = useState(8.5);
  const [kwDemandRate, setKwDemandRate] = useState(350);
  const [showCostConfig, setShowCostConfig] = useState(false);
  const [maintRange, setMaintRange] = useState('30d');
  const [analyticsMode, setAnalyticsMode] = useState('Quick');
  const [analyticsRange, setAnalyticsRange] = useState('7D');
  const [analyticsInterval, setAnalyticsInterval] = useState('4h');
  const [hoveredPowerIdx, setHoveredPowerIdx] = useState(null);
  const [selectedPowerIdx, setSelectedPowerIdx] = useState(null);
  const [alarmSearch, setAlarmSearch] = useState('');
  const [alarmStatusFilter, setAlarmStatusFilter] = useState('active');
  const [alarmSiteFilter, setAlarmSiteFilter] = useState('ALL');
  const k = vertical.kpis;
  const livePower = Math.max(0, Math.round(k.powerKw + liveTickOffset));
  const dailyKwh = Math.round(livePower * 18.4);

  const totalDevices =
    ENERGY_METERS_DETAILED.length +
    HVAC_CHILLERS.length +
    HVAC_AHUS.length +
    AIR_STEAM_METERS.length +
    UTILITY_EQUIPMENT.length +
    LIGHTING_ZONES.length;

  const onlineDevices =
    ENERGY_METERS_DETAILED.filter((d) => d.status !== 'Standby').length +
    HVAC_CHILLERS.filter((d) => d.status !== 'Standby').length +
    HVAC_AHUS.length +
    AIR_STEAM_METERS.length +
    UTILITY_EQUIPMENT.filter((d) => d.status !== 'Standby').length +
    LIGHTING_ZONES.filter((d) => d.on).length;

  const excellentSites = sites.filter((s) => (s.kpis?.comfortScore ?? 92) >= 92).length;
  const goodSites = sites.filter((s) => (s.kpis?.comfortScore ?? 92) >= 85 && (s.kpis?.comfortScore ?? 92) < 92).length;
  const moderateSites = Math.max(0, sites.length - excellentSites - goodSites);

  const unackEvents = events.filter((e) => !e.acknowledged);
  const criticalCount = unackEvents.filter((e) => e.type === 'alert').length;
  const majorCount = unackEvents.filter((e) => e.type === 'warn').length;
  const minorCount = unackEvents.filter((e) => e.type === 'ai').length;
  const infoCount = unackEvents.filter((e) => e.type === 'info').length;
  const totalAlarms = unackEvents.length;
  const sitesWithAlarms = Math.min(sites.length, Math.max(criticalCount > 0 ? 1 : 0, Math.ceil(totalAlarms / 2)));
  const sitesClearPct = sites.length ? Math.round(((sites.length - sitesWithAlarms) / sites.length) * 100) : 100;

  const maxBar = Math.max(totalAlarms, 5);

  if (activeSubPage === 'alarms-overview') {
    const ackedCount = events.filter((e) => e.acknowledged).length;
    const siteHealthList = sites.slice(0, 6).map((s, idx) => {
      const isCurrent = s.id === vertical.id;
      const crit = isCurrent ? criticalCount : idx === 1 ? 1 : 0;
      const total = isCurrent ? totalAlarms : idx === 1 ? 1 : 0;
      const score = Math.max(0, 100 - crit * 60 - (total - crit) * 20);
      const rating = crit > 0 ? 'Critical' : score >= 90 ? 'Excellent' : score >= 60 ? 'Good' : 'Poor';
      return { id: s.id, name: s.siteName, code: s.area, crit, total, score, rating };
    });
    const sitesAffected = siteHealthList.filter((s) => s.total > 0).length;
    const criticalSites = siteHealthList.filter((s) => s.crit > 0).length;
    const aq = alarmSearch.trim().toLowerCase();
    const filteredAlarms = events.filter((ev) => {
      const matchSt =
        alarmStatusFilter === 'all' ||
        (alarmStatusFilter === 'active' && !ev.acknowledged) ||
        (alarmStatusFilter === 'acknowledged' && ev.acknowledged);
      const matchQ =
        !aq ||
        (ev.title || '').toLowerCase().includes(aq) ||
        (ev.detail || '').toLowerCase().includes(aq) ||
        (ev.zone || '').toLowerCase().includes(aq);
      const matchSite = alarmSiteFilter === 'ALL' || alarmSiteFilter === vertical.id;
      return matchSt && matchQ && matchSite;
    });

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <section className="section-card" style={{ padding: '16px 22px', marginBottom: 0 }}>
          <div className="section-header" style={{ marginBottom: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  background: '#fef2f2',
                  color: '#dc2626',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <BellRing size={19} />
              </div>
              <div>
                <div className="section-eyebrow">REAL-TIME ALARM TELEMETRY</div>
                <h1 className="section-title" style={{ fontSize: 22, marginBottom: 0 }}>
                  Alarms Overview
                </h1>
                <p className="section-subtitle">
                  Monitor building and equipment alarms in real-time
                </p>
              </div>
            </div>
            <span className="status-badge online">● Live • &lt; 1m ago</span>
          </div>
        </section>

        <div style={{ display: 'grid', gridTemplateColumns: '0.95fr 1.55fr', gap: 18, alignItems: 'start' }}>
          {/* Left: Sites Health */}
          <section className="section-card" style={{ marginBottom: 0 }}>
            <div className="section-header" style={{ marginBottom: 10 }}>
              <div className="section-eyebrow" style={{ marginBottom: 0 }}>SITES HEALTH</div>
              {alarmSiteFilter !== 'ALL' && (
                <button type="button" className="btn btn-outline" style={{ padding: '3px 8px', fontSize: 11 }} onClick={() => setAlarmSiteFilter('ALL')}>
                  Show All
                </button>
              )}
            </div>
            <div style={{ display: 'flex', gap: 14, fontSize: 12, marginBottom: 14 }}>
              <span>Sites Affected <strong className="mono">{sitesAffected}</strong></span>
              <span style={{ color: '#dc2626' }}>Critical Sites <strong className="mono">{criticalSites}</strong></span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {siteHealthList.map((s) => {
                const filledDots = Math.round(s.score / 20);
                const selected = alarmSiteFilter === s.id;
                const isCritSite = s.crit > 0;
                return (
                  <div
                    key={s.id}
                    onClick={() => setAlarmSiteFilter(selected ? 'ALL' : s.id)}
                    style={{
                      padding: '12px 14px',
                      borderRadius: 10,
                      border: selected
                        ? (isCritSite ? '1.5px solid #dc2626' : '1.5px solid #166534')
                        : (isCritSite ? '1.5px solid #fca5a5' : '1px solid var(--border)'),
                      borderLeft: isCritSite ? '4px solid #dc2626' : undefined,
                      background: selected
                        ? (isCritSite ? '#fee2e2' : '#f0fdf4')
                        : (isCritSite ? '#fef2f2' : '#f8fafc'),
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 13, color: isCritSite ? '#991b1b' : undefined }}>
                          {s.name.split('—')[0].trim()}
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.code}</div>
                      </div>
                      <span
                        className="status-badge mono"
                        style={{
                          fontSize: 11,
                          ...(isCritSite ? { background: '#fee2e2', color: '#dc2626', border: '1px solid #fecaca', fontWeight: 700 } : {}),
                        }}
                      >
                        🔔 {s.total}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10, fontSize: 11.5 }}>
                      {(() => {
                        const healthColor = isCritSite || s.score < 50 ? '#dc2626' : s.score < 90 ? '#d97706' : '#16a34a';
                        return (
                          <>
                            <div style={{ display: 'flex', gap: 3 }}>
                              {[1, 2, 3, 4, 5].map((d) => (
                                <span
                                  key={d}
                                  style={{
                                    width: 7,
                                    height: 7,
                                    borderRadius: '50%',
                                    background: d <= filledDots ? healthColor : '#cbd5e1',
                                  }}
                                />
                              ))}
                            </div>
                            <span className="mono" style={{ fontWeight: 700, color: healthColor }}>
                              {s.score}/100
                            </span>
                            <span style={{ color: healthColor, fontWeight: 600 }}>{s.rating}</span>
                          </>
                        );
                      })()}
                    </div>
                    {s.crit > 0 && (
                      <div style={{ marginTop: 8 }}>
                        <span className="status-badge alert" style={{ fontSize: 11 }}>• {s.crit} Critical</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Right: Alarm Overview + Alarm List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <section className="section-card" style={{ marginBottom: 0 }}>
              <div className="section-header" style={{ marginBottom: 12 }}>
                <div className="section-eyebrow" style={{ marginBottom: 0 }}>ALARM OVERVIEW</div>
                <span style={{ fontSize: 11.5, color: '#16a34a', fontWeight: 600 }}>• less than a minute ago</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 12, marginBottom: 12 }}>
                <div style={{ padding: '16px 12px', borderRadius: 10, background: '#fef2f2', border: '1px solid #fecaca', textAlign: 'center' }}>
                  <div className="mono" style={{ fontSize: 26, fontWeight: 800, color: '#dc2626' }}>{totalAlarms}</div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#991b1b', marginTop: 4 }}>ACTIVE</div>
                </div>
                <div style={{ padding: '16px 12px', borderRadius: 10, background: '#fffbeb', border: '1px solid #fde68a', textAlign: 'center' }}>
                  <div className="mono" style={{ fontSize: 26, fontWeight: 800, color: '#d97706' }}>{ackedCount}</div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#92400e', marginTop: 4 }}>ACKNOWLEDGED</div>
                </div>
                <div style={{ padding: '16px 12px', borderRadius: 10, background: '#f8fafc', border: '1px solid var(--border)', textAlign: 'center' }}>
                  <div className="mono" style={{ fontSize: 26, fontWeight: 800, color: 'var(--text-primary)' }}>0</div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginTop: 4 }}>SUPPRESSED</div>
                </div>
                <div style={{ padding: '10px 12px', borderRadius: 10, background: '#f8fafc', border: '1px solid var(--border)', textAlign: 'center' }}>
                  <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 4 }}>BY SEVERITY</div>
                  <div className="mono" style={{ fontSize: 22, fontWeight: 800 }}>{events.length}</div>
                  <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Total Events</div>
                </div>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Total Alarms <strong className="mono" style={{ color: 'var(--text-primary)' }}>{events.length}</strong>
              </div>
            </section>

            <section className="section-card" style={{ marginBottom: 0 }}>
              <div className="section-header" style={{ marginBottom: 12 }}>
                <div className="section-eyebrow" style={{ marginBottom: 0 }}>ALARM LIST</div>
                <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                  {filteredAlarms.length} of {events.length} alarms
                </span>
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
                <input
                  type="text"
                  placeholder="Search alarms by name, device, site, or code..."
                  value={alarmSearch}
                  onChange={(e) => setAlarmSearch(e.target.value)}
                  style={{ flex: 1, minWidth: 220, padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 12.5 }}
                />
                <div className="filter-tabs">
                  {[
                    { id: 'active', label: `Active (${totalAlarms})` },
                    { id: 'acknowledged', label: `Acknowledged (${ackedCount})` },
                    { id: 'all', label: 'All' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      className={`filter-tab ${alarmStatusFilter === f.id ? 'active' : ''}`}
                      onClick={() => setAlarmStatusFilter(f.id)}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {filteredAlarms.map((ev) => {
                  const isCrit = ev.type === 'alert';
                  const isActiveCrit = isCrit && !ev.acknowledged;
                  return (
                    <div
                      key={ev.id}
                      style={{
                        padding: 14,
                        borderRadius: 10,
                        border: isActiveCrit ? '1.5px solid #fca5a5' : '1px solid var(--border)',
                        borderLeft: isCrit ? '4px solid #dc2626' : undefined,
                        background: isActiveCrit ? '#fef2f2' : '#f8fafc',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 8,
                      }}
                    >
                      {isActiveCrit && (
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                          padding: '4px 10px',
                          borderRadius: 6,
                          background: '#fee2e2',
                          color: '#991b1b',
                          fontSize: 11,
                          fontWeight: 700,
                          letterSpacing: '0.04em',
                          width: 'fit-content',
                        }}>
                          🚨 CRITICAL ESCALATION • IMMEDIATE ACTION REQUIRED
                        </div>
                      )}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 14, color: isActiveCrit ? '#7f1d1d' : undefined }}>{ev.title}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>{ev.detail}</div>
                        </div>
                        <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                          <span className={`status-badge ${isCrit ? 'alert' : 'warn'}`} style={{ fontSize: 10.5 }}>
                            {isCrit ? 'CRITICAL' : 'WARNING'}
                          </span>
                          <span className={`status-badge ${ev.acknowledged ? 'online' : 'alert'}`} style={{ fontSize: 10.5 }}>
                            {ev.acknowledged ? 'Acknowledged' : 'Active'}
                          </span>
                        </div>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, fontSize: 11.5, color: 'var(--text-muted)' }}>
                        <span>📍 {vertical.siteName.split('—')[0].trim()} • {ev.zone} • {ev.time}</span>
                        {!ev.acknowledged && onAcknowledgeEvent && (
                          <button
                            type="button"
                            className="btn btn-primary"
                            style={{
                              padding: '5px 12px',
                              fontSize: 12,
                              ...(isActiveCrit ? { background: '#dc2626', borderColor: '#dc2626' } : {}),
                            }}
                            onClick={() => onAcknowledgeEvent(ev.id)}
                          >
                            <Eye size={13} /> Acknowledge
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
                {filteredAlarms.length === 0 && (
                  <div style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)', fontSize: 13 }}>
                    No alarms match the current filter.
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    );
  }

  if (activeSubPage === 'analytics-overview') {
    const hvacCards = [
      { title: 'Cycling Analysis', desc: 'HVAC cycling patterns & equipment wear analysis', tab: 'hvac', sub: 'cycling', color: '#db2777', icon: <Activity size={16} color="#db2777" /> },
      { title: 'Energy Consumption Analysis', desc: 'HVAC & facility energy consumption analysis', tab: 'energy', sub: 'load', color: '#d97706', icon: <Zap size={16} color="#d97706" /> },
      { title: 'Humidity & IAQ Analysis', desc: 'HVAC humidity & CO₂ monitoring & analysis', tab: 'hvac', sub: 'iaq', color: '#0284c7', icon: <Droplets size={16} color="#0284c7" /> },
      { title: 'Multi-Site Comparison', desc: 'Compare HVAC performance across sites', tab: 'hvac', sub: 'multi-site', color: '#16a34a', icon: <BarChart3 size={16} color="#16a34a" /> },
      { title: 'Realtime Monitoring', desc: 'Live chiller plant & loop telemetry', tab: 'hvac', sub: 'plant', color: '#0d9488', icon: <Wind size={16} color="#0d9488" /> },
      { title: 'Runtime Efficiency Analysis', desc: 'HVAC runtime efficiency & optimization', tab: 'hvac', sub: 'runtime-eff', color: '#7c3aed', icon: <Gauge size={16} color="#7c3aed" /> },
      { title: 'AHU & Ductwork Console', desc: 'AHU static pressure, supply & return trends', tab: 'hvac', sub: 'ahu', color: '#ca8a04', icon: <Wind size={16} color="#ca8a04" /> },
      { title: 'SetPoint Deviation Analysis', desc: 'HVAC setpoint deviation analysis & metrics', tab: 'hvac', sub: 'setpoint-dev', color: '#2563eb', icon: <TrendingDown size={16} color="#2563eb" /> },
      { title: 'Temperature Differential', desc: 'Temperature differential trends & analysis', tab: 'hvac', sub: 'temp-diff', color: '#0d9488', icon: <Activity size={16} color="#0d9488" /> },
      { title: 'AI Simulator & Audit Log', desc: 'Simulate setpoint offsets & track changes', tab: 'hvac', sub: 'optimisation', color: '#ea580c', icon: <Bot size={16} color="#ea580c" /> },
    ];

    const powerCards = [
      { title: 'Peak Power Demand Analysis', desc: 'Peak demand monitoring & load factor analysis', tab: 'energy', sub: 'load', color: '#16a34a', icon: <BarChart3 size={16} color="#16a34a" /> },
      { title: 'Phase Balance Analysis', desc: 'Three-phase L1/L2/L3 power balance analysis', tab: 'energy', sub: 'metering', color: '#7c3aed', icon: <Activity size={16} color="#7c3aed" /> },
      { title: 'Power Meter Anomaly Detection', desc: 'Detect power anomalies & off-hours spikes', tab: 'energy', sub: 'anomaly', color: '#dc2626', icon: <AlertTriangle size={16} color="#dc2626" /> },
      { title: 'Tariff & Cost Centres', desc: 'Live kWh pricing & cost centre allocation', tab: 'energy', sub: 'tariff', color: '#2563eb', icon: <IndianRupee size={16} color="#2563eb" /> },
      { title: 'Predictive Maintenance Alerts', desc: 'AI-powered maintenance predictions & alerts', tab: 'hvac', sub: 'failure', color: '#d97706', icon: <Wrench size={16} color="#d97706" /> },
    ];

    const otherCards = [
      { title: 'Water & Utilities Analytics', desc: 'Water tanks, leak watch & air/steam meters', tab: 'water', sub: 'overview', color: '#0284c7', icon: <Droplets size={16} color="#0284c7" /> },
      { title: 'Sensors & Device Telemetry', desc: 'Sensor health & connected device registry', tab: 'fleet', sub: 'devices', color: '#15803d', icon: <Cpu size={16} color="#15803d" /> },
    ];

    const renderGroup = (heading, cards) => (
      <section className="section-card" style={{ marginBottom: 0 }}>
        <div className="section-header" style={{ marginBottom: 14 }}>
          <h2 className="section-title" style={{ marginBottom: 0 }}>{heading}</h2>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{cards.length} modules</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 12 }}>
          {cards.map((c) => (
            <button
              key={c.title}
              type="button"
              onClick={() => onNavigateTab?.(c.tab, c.sub)}
              style={{
                textAlign: 'left',
                padding: 14,
                borderRadius: 10,
                border: '1px solid var(--border)',
                background: '#f8fafc',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 8,
                    background: '#ffffff',
                    border: '1px solid var(--border)',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  {c.icon}
                </div>
                <ArrowRight size={14} color="var(--text-muted)" />
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 3 }}>
                  {c.title}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.35 }}>
                  {c.desc}
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>
    );

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <section className="section-card" style={{ padding: '16px 22px', marginBottom: 0 }}>
          <div className="section-header" style={{ marginBottom: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  background: '#ecfdf5',
                  color: '#15803d',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <BarChart3 size={19} />
              </div>
              <div>
                <div className="section-eyebrow">EXECUTIVE PORTAL • ANALYTICS DIRECTORY</div>
                <h1 className="section-title" style={{ fontSize: 22, marginBottom: 0 }}>
                  Analytics Overview
                </h1>
                <p className="section-subtitle">
                  Deep insights into HVAC, power meters, water utilities, and sensor operations — click any card to open.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Filter Toolbar (Quick / Custom + Ranges + Interval) */}
        <section
          className="section-card"
          style={{
            padding: '12px 18px',
            marginBottom: 0,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <div style={{ display: 'inline-flex', borderRadius: 8, border: '1px solid var(--border)', overflow: 'hidden' }}>
              {['Quick', 'Custom'].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setAnalyticsMode(m)}
                  style={{
                    padding: '6px 12px',
                    border: 'none',
                    background: analyticsMode === m ? '#166534' : '#fff',
                    color: analyticsMode === m ? '#fff' : 'var(--text-main)',
                    fontSize: 12.5,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {m}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {['1H', '4H', '1D', '7D', '30D', '90D'].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setAnalyticsRange(r)}
                  style={{
                    padding: '6px 11px',
                    borderRadius: 7,
                    border: analyticsRange === r ? '1.5px solid #166534' : '1px solid var(--border)',
                    background: analyticsRange === r ? '#dcfce7' : '#fff',
                    color: analyticsRange === r ? '#166534' : 'var(--text-main)',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>Interval:</span>
            <select
              value={analyticsInterval}
              onChange={(e) => setAnalyticsInterval(e.target.value)}
              style={{
                padding: '6px 10px',
                borderRadius: 7,
                border: '1px solid var(--border)',
                fontSize: 12.5,
                fontWeight: 600,
              }}
            >
              <option value="15m">15 Min</option>
              <option value="1h">1 Hour</option>
              <option value="4h">4 Hours</option>
              <option value="1d">1 Day</option>
            </select>
          </div>
        </section>

        {/* Power Consumption Trend Card */}
        {(() => {
          const factor = analyticsRange === '1H' ? 0.85 : analyticsRange === '4H' ? 0.92 : analyticsRange === '1D' ? 0.96 : analyticsRange === '7D' ? 1 : analyticsRange === '30D' ? 1.08 : 1.15;
          const avgKw = Math.round(14 * factor);
          const minAvgKw = (7.1 * factor).toFixed(1);
          const maxAvgKw = (32.6 * factor).toFixed(1);
          const peakKw = (46.1 * factor).toFixed(1);
          const aoW = 1280;
          const aoH = 265;
          const aoPadL = 52;
          const aoPadR = 24;
          const aoPadT = 18;
          const aoPadB = 34;
          const aoPlotW = aoW - aoPadL - aoPadR;
          const aoPlotH = aoH - aoPadT - aoPadB;
          const maxC = [28, 43, 46, 36, 34, 44, 38, 12, 31, 33, 44, 36, 24, 31, 43, 36, 12, 36, 46, 38, 28, 21, 27, 37, 29, 20, 27, 35, 39, 31, 34, 21].map((v) => +(v * factor).toFixed(1));
          const avgC = [14, 27, 28, 15, 11, 25, 19, 6, 14, 15, 22, 16, 10, 14, 20, 15, 6, 16, 23, 17, 11, 7, 10, 15, 11, 8, 10, 14, 15, 10, 9, 8].map((v) => +(v * factor).toFixed(1));
          const minC = [8, 14, 10, 5, 5, 13, 8, 5, 6, 6, 13, 6, 5, 6, 13, 6, 5, 6, 12, 7, 5, 5, 5, 7, 5, 5, 5, 6, 6, 5, 6, 5].map((v) => +(v * factor).toFixed(1));
          const yMax = Math.ceil(Math.max(...maxC, 50) / 10) * 10;
          const aoPts = (arr) =>
            arr.map((v, i) => [
              aoPadL + (i / (arr.length - 1)) * aoPlotW,
              aoPadT + aoPlotH - (v / yMax) * aoPlotH,
            ]);
          const aoSmooth = (pts) =>
            pts.reduce((acc, p, i, a) => {
              if (i === 0) return `M ${p[0].toFixed(1)},${p[1].toFixed(1)}`;
              const prev = a[i - 1];
              const cx = ((prev[0] + p[0]) / 2).toFixed(1);
              return `${acc} C ${cx},${prev[1].toFixed(1)} ${cx},${p[1].toFixed(1)} ${p[0].toFixed(1)},${p[1].toFixed(1)}`;
            }, '');
          const maxPtsArr = aoPts(maxC);
          const avgPtsArr = aoPts(avgC);
          const minPtsArr = aoPts(minC);
          const avgLine = aoSmooth(avgPtsArr);
          const avgArea = `${avgLine} L ${avgPtsArr[avgPtsArr.length - 1][0].toFixed(1)},${aoPadT + aoPlotH} L ${avgPtsArr[0][0].toFixed(1)},${aoPadT + aoPlotH} Z`;
          const aoDates = (() => {
            const now = new Date();
            const count = 8;
            const spanMs =
              analyticsRange === '1H' ? 60 * 60 * 1000 :
              analyticsRange === '4H' ? 4 * 60 * 60 * 1000 :
              analyticsRange === '1D' ? 24 * 60 * 60 * 1000 :
              analyticsRange === '7D' ? 7 * 24 * 60 * 60 * 1000 :
              analyticsRange === '30D' ? 30 * 24 * 60 * 60 * 1000 :
              90 * 24 * 60 * 60 * 1000;
            return Array.from({ length: count }, (_, i) => {
              const d = new Date(now.getTime() - spanMs + (i / (count - 1)) * spanMs);
              if (analyticsRange === '1H' || analyticsRange === '4H') {
                return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
              }
              if (analyticsRange === '1D') {
                return d.toLocaleTimeString('en-IN', { hour: 'numeric', hour12: true });
              }
              if (analyticsRange === '7D') {
                return d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }) + ' ' +
                  d.toLocaleTimeString('en-IN', { hour: 'numeric', hour12: true });
              }
              return d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
            });
          })();
          const yTicks = [0, 0.2, 0.4, 0.6, 0.8, 1].map((r) => Math.round(r * yMax));
          const displayIdx = hoveredPowerIdx != null ? hoveredPowerIdx : selectedPowerIdx;
          const activePt = displayIdx != null ? {
            idx: displayIdx,
            pinned: hoveredPowerIdx == null && selectedPowerIdx != null,
            x: avgPtsArr[displayIdx][0],
            maxY: maxPtsArr[displayIdx][1],
            avgY: avgPtsArr[displayIdx][1],
            minY: minPtsArr[displayIdx][1],
            max: maxC[displayIdx],
            avg: avgC[displayIdx],
            min: minC[displayIdx],
            label: aoDates[Math.min(aoDates.length - 1, Math.round((displayIdx / (avgC.length - 1)) * (aoDates.length - 1)))],
          } : null;

          return (
            <section className="section-card" style={{ marginBottom: 0 }}>
              <div className="section-header" style={{ marginBottom: 14 }}>
                <div>
                  <div className="section-eyebrow">POWER CONSUMPTION TREND</div>
                  <h2 className="section-title" style={{ marginBottom: 2 }}>Power Consumption Trend</h2>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    Total customer power demand over time (kW) — hover or click any point to pin its reading
                  </div>
                </div>
                {onNavigateTab && (
                  <button
                    type="button"
                    className="btn btn-outline"
                    style={{ fontSize: 12, padding: '6px 12px', display: 'inline-flex', alignItems: 'center', gap: 6 }}
                    onClick={() => onNavigateTab('energy', 'energy-consumption')}
                  >
                    View Power Analytics <ArrowRight size={13} />
                  </button>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 12, marginBottom: 18 }}>
                {[
                  { label: 'Avg Power', val: `${avgKw} kW`, color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
                  { label: 'Min Avg', val: `${minAvgKw} kW`, color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' },
                  { label: 'Max Avg', val: `${maxAvgKw} kW`, color: '#ea580c', bg: '#fff7ed', border: '#fed7aa' },
                  { label: 'Peak', val: `${peakKw} kW`, color: 'var(--text-primary)', bg: '#f8fafc', border: 'var(--border)' },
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
                  padding: '12px 10px 6px',
                  cursor: 'crosshair',
                }}
                onMouseLeave={() => setHoveredPowerIdx(null)}
              >
                {activePt && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 10,
                      right: 14,
                      zIndex: 4,
                      background: '#0f172a',
                      color: '#f8fafc',
                      padding: '6px 12px',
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
                      {activePt.label}{activePt.pinned ? ' (Pinned)' : ''}
                    </span>
                    <span className="mono" style={{ color: '#fb923c', fontWeight: 700 }}>Max {activePt.max} kW</span>
                    <span className="mono" style={{ color: '#60a5fa', fontWeight: 700 }}>Avg {activePt.avg} kW</span>
                    <span className="mono" style={{ color: '#34d399', fontWeight: 700 }}>Min {activePt.min} kW</span>
                  </div>
                )}
                <svg viewBox={`0 0 ${aoW} ${aoH}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
                  <defs>
                    <linearGradient id="aoAvgGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.24" />
                      <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>
                  {yTicks.map((tick) => {
                    const y = aoPadT + aoPlotH - (tick / yMax) * aoPlotH;
                    return (
                      <g key={tick}>
                        <line x1={aoPadL} y1={y} x2={aoW - aoPadR} y2={y} stroke="#e2e8f0" strokeDasharray="3 3" />
                        <text x={aoPadL - 10} y={y + 4} textAnchor="end" fontSize="11" fill="#64748b">{tick} kW</text>
                      </g>
                    );
                  })}
                  <path d={avgArea} fill="url(#aoAvgGrad)" />
                  <path d={aoSmooth(maxPtsArr)} fill="none" stroke="#ea580c" strokeWidth="2.4" strokeDasharray="5 4" />
                  <path d={avgLine} fill="none" stroke="#2563eb" strokeWidth="2.8" />
                  <path d={aoSmooth(minPtsArr)} fill="none" stroke="#10b981" strokeWidth="2.2" strokeDasharray="3 3" />
                  {activePt && (
                    <g>
                      <line x1={activePt.x} y1={aoPadT} x2={activePt.x} y2={aoPadT + aoPlotH} stroke="#94a3b8" strokeDasharray="3 3" strokeWidth="1.5" />
                      <circle cx={activePt.x} cy={activePt.maxY} r="5" fill="#ea580c" stroke="#fff" strokeWidth="2" />
                      <circle cx={activePt.x} cy={activePt.avgY} r="5.5" fill="#2563eb" stroke="#fff" strokeWidth="2" />
                      <circle cx={activePt.x} cy={activePt.minY} r="4.5" fill="#10b981" stroke="#fff" strokeWidth="2" />
                    </g>
                  )}
                  {avgPtsArr.map((p, idx) => {
                    const sliceW = aoPlotW / avgPtsArr.length;
                    return (
                      <rect
                        key={idx}
                        x={p[0] - sliceW / 2}
                        y={aoPadT}
                        width={sliceW}
                        height={aoPlotH}
                        fill="transparent"
                        onMouseEnter={() => setHoveredPowerIdx(idx)}
                        onClick={() => setSelectedPowerIdx((prev) => (prev === idx ? null : idx))}
                      />
                    );
                  })}
                  {aoDates.map((lbl, i) => {
                    const x = aoPadL + (i / (aoDates.length - 1)) * aoPlotW;
                    return (
                      <text key={lbl} x={x} y={aoH - 8} textAnchor="middle" fontSize="11" fill="#64748b">{lbl}</text>
                    );
                  })}
                </svg>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, paddingTop: 10, borderTop: '1px solid var(--border)', fontSize: 12, color: 'var(--text-muted)' }}>
                <span>Data points: 43</span>
                <div style={{ display: 'flex', gap: 18 }}>
                  <span style={{ color: '#ea580c', fontWeight: 600 }}>--- Max Power</span>
                  <span style={{ color: '#2563eb', fontWeight: 600 }}>— Avg Power</span>
                  <span style={{ color: '#10b981', fontWeight: 600 }}>--- Min Power</span>
                </div>
                <span>Interval: {analyticsInterval}</span>
              </div>
            </section>
          );
        })()}

        {renderGroup('HVAC Systems', hvacCards)}
        {renderGroup('Power Meters', powerCards)}
        {renderGroup('Utilities & Sensors', otherCards)}
      </div>
    );
  }

  if (activeSubPage === 'maintenance-dashboard') {
    const hvacFleet = [
      ...HVAC_CHILLERS.map((c, idx) => ({
        id: c.id,
        name: `${c.id} • ${c.name}`,
        health: [68, 86, 94, 78, 91][idx % 5],
        wear: [54, 28, 18, 42, 22][idx % 5],
        risk: [88, 34, 15, 62, 20][idx % 5],
      })),
      ...HVAC_AHUS.map((a, idx) => ({
        id: a.id,
        name: `${a.id} • ${a.zone}`,
        health: [72, 90, 84, 65, 95, 88][idx % 6],
        wear: [48, 22, 31, 58, 16, 26][idx % 6],
        risk: [76, 20, 35, 92, 12, 25][idx % 6],
      })),
    ];

    const avgHealth = (hvacFleet.reduce((s, d) => s + d.health, 0) / hvacFleet.length).toFixed(1);
    const avgWear = (hvacFleet.reduce((s, d) => s + d.wear, 0) / hvacFleet.length).toFixed(1);
    const avgRisk = (hvacFleet.reduce((s, d) => s + d.risk, 0) / hvacFleet.length).toFixed(1);
    const degradingCount = hvacFleet.filter((d) => d.risk >= 50).length;

    const maintRiskDonut = [
      { label: 'Critical', value: hvacFleet.filter((d) => d.risk >= 80).length, color: '#991b1b' },
      { label: 'High', value: hvacFleet.filter((d) => d.risk >= 60 && d.risk < 80).length, color: '#dc2626' },
      { label: 'Medium', value: hvacFleet.filter((d) => d.risk >= 30 && d.risk < 60).length, color: '#ea580c' },
      { label: 'Low', value: hvacFleet.filter((d) => d.risk >= 18 && d.risk < 30).length, color: '#eab308' },
      { label: 'Minimal', value: hvacFleet.filter((d) => d.risk < 18).length, color: '#16a34a' },
    ];

    const failureRiskDonut = [
      { label: 'Critical Risk', value: hvacFleet.filter((d) => d.risk >= 75).length, color: '#991b1b' },
      { label: 'Medium Risk', value: hvacFleet.filter((d) => d.risk >= 35 && d.risk < 75).length, color: '#ea580c' },
      { label: 'Low Risk', value: hvacFleet.filter((d) => d.risk >= 18 && d.risk < 35).length, color: '#eab308' },
      { label: 'Minimal Risk', value: hvacFleet.filter((d) => d.risk < 18).length, color: '#16a34a' },
    ];

    const topRiskBars = [...hvacFleet]
      .sort((a, b) => b.risk - a.risk)
      .slice(0, 8)
      .map((d) => ({
        label: d.name,
        value: d.risk,
        displayValue: `${d.risk}`,
        color: d.risk >= 75 ? '#dc2626' : d.risk >= 35 ? '#2563eb' : '#16a34a',
      }));
    const criticalDevices = [...hvacFleet]
      .filter((d) => d.risk >= 75)
      .sort((a, b) => b.risk - a.risk);

    const primaryIssueBars = [
      { label: 'Poor Temperature Control', value: 9, displayValue: '9 devices', color: '#0d9488' },
      { label: 'Airflow or Coil Performance', value: 7, displayValue: '7 devices', color: '#0284c7' },
      { label: 'Short Cycling / Compressor Wear', value: 5, displayValue: '5 devices', color: '#2563eb' },
      { label: 'Condenser Approach Drift', value: 4, displayValue: '4 devices', color: '#d97706' },
      { label: 'Damper Hunting / IAQ Lag', value: 3, displayValue: '3 devices', color: '#7c3aed' },
    ];

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {/* Header Bar */}
        <section className="section-card" style={{ padding: '16px 22px', marginBottom: 0 }}>
          <div className="section-header" style={{ marginBottom: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  background: '#ecfdf5',
                  color: '#15803d',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <Wrench size={19} />
              </div>
              <div>
                <div className="section-eyebrow">EXECUTIVE PORTAL • PREDICTIVE MAINTENANCE</div>
                <h1 className="section-title" style={{ fontSize: 22, marginBottom: 0 }}>
                  Predictive Maintenance Dashboard
                </h1>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Calendar size={14} color="var(--text-muted)" />
              <select
                value={maintRange}
                onChange={(e) => setMaintRange(e.target.value)}
                style={{
                  padding: '7px 12px',
                  borderRadius: 8,
                  border: '1px solid var(--border)',
                  background: '#ffffff',
                  fontSize: 12.5,
                  fontWeight: 600,
                }}
              >
                <option value="24h">Last 24 hours</option>
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
              </select>
            </div>
          </div>
        </section>

        {/* 8 KPI Cards (4x2 Grid) */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 14 }}>
          {[
            {
              title: 'Total Devices',
              value: String(hvacFleet.length),
              sub: 'Across monitored fleet',
              color: 'var(--text-primary)',
              bg: '#e0f2fe',
              icon: <Cpu size={15} color="#0284c7" />,
            },
            {
              title: 'Avg Health',
              value: avgHealth,
              sub: 'Good condition',
              color: '#16a34a',
              bg: '#dcfce7',
              icon: <HeartPulse size={15} color="#16a34a" />,
            },
            {
              title: 'Avg Wear',
              value: avgWear,
              sub: 'Moderate wear',
              color: '#d97706',
              bg: '#fef3c7',
              icon: <Gauge size={15} color="#d97706" />,
            },
            {
              title: 'Critical Issues',
              value: String(hvacFleet.filter((d) => d.risk >= 75).length),
              sub: '28 total diagnostic signals',
              color: '#dc2626',
              bg: '#fee2e2',
              icon: <AlertOctagon size={15} color="#dc2626" />,
            },
            {
              title: 'Avg Failure Risk',
              value: avgRisk,
              sub: 'Score out of 100',
              color: 'var(--text-primary)',
              bg: '#dbeafe',
              icon: <ShieldCheck size={15} color="#2563eb" />,
            },
            {
              title: 'Degrading',
              value: String(degradingCount),
              sub: `${Math.round((degradingCount / hvacFleet.length) * 100)}% of fleet`,
              color: '#dc2626',
              bg: '#fee2e2',
              icon: <TrendingDown size={15} color="#dc2626" />,
            },
            {
              title: 'Multi-Signal',
              value: '2',
              sub: '≥3 degrading signals',
              color: '#ea580c',
              bg: '#ffedd5',
              icon: <Zap size={15} color="#ea580c" />,
            },
            {
              title: 'Lockouts',
              value: '0',
              sub: '>5% lockout rate',
              color: '#16a34a',
              bg: '#dcfce7',
              icon: <Lock size={15} color="#16a34a" />,
            },
          ].map((kCard) => {
            const isCritCard = kCard.title === 'Critical Issues';
            return (
              <section
                key={kCard.title}
                className={`section-card ${isCritCard ? 'kpi-card-clickable' : ''}`}
                onClick={isCritCard ? () => onNavigateTab?.('hvac', 'failure') : undefined}
                title={isCritCard ? 'View critical devices in Failure Prediction' : undefined}
                style={{ marginBottom: 0, padding: '14px 16px' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 7, background: kCard.bg, display: 'grid', placeItems: 'center' }}>
                    {kCard.icon}
                  </div>
                  <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-secondary)' }}>{kCard.title}</span>
                </div>
                <div className="mono" style={{ fontSize: 22, fontWeight: 800, color: kCard.color }}>
                  {kCard.value}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 4 }}>{kCard.sub}</div>
              </section>
            );
          })}
        </div>

        {/* Critical Devices Spotlight (Risk >= 75) */}
        {criticalDevices.length > 0 && (
          <section className="section-card" style={{ marginBottom: 0, borderColor: '#fecaca', background: '#fef2f2' }}>
            <div className="section-header" style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <AlertOctagon size={18} color="#dc2626" />
                <div>
                  <h2 className="section-title" style={{ marginBottom: 0, color: '#991b1b' }}>
                    Critical Devices Requiring Attention ({criticalDevices.length})
                  </h2>
                  <div style={{ fontSize: 12, color: '#b91c1c' }}>
                    Units with Failure Risk Score ≥ 75 — immediate inspection recommended
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-outline"
                style={{ borderColor: '#fca5a5', color: '#991b1b', background: '#fff' }}
                onClick={() => onNavigateTab?.('hvac', 'failure')}
              >
                Open Failure Prediction →
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12 }}>
              {criticalDevices.map((cd) => (
                <div
                  key={cd.id}
                  style={{
                    padding: '12px 14px',
                    borderRadius: 10,
                    background: '#ffffff',
                    border: '1px solid #fecaca',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <strong style={{ fontSize: 13, color: 'var(--text-primary)' }}>{cd.name}</strong>
                    <span className="status-badge alert mono" style={{ fontSize: 10.5, flexShrink: 0 }}>
                      CRITICAL • {cd.risk}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: 14, fontSize: 12, color: 'var(--text-muted)' }}>
                    <span>Health: <strong className="mono" style={{ color: '#d97706' }}>{cd.health}</strong></span>
                    <span>Wear: <strong className="mono" style={{ color: '#dc2626' }}>{cd.wear}</strong></span>
                    <span>Risk: <strong className="mono" style={{ color: '#dc2626' }}>{cd.risk}/100</strong></span>
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                    Signal: {cd.id.startsWith('CH') ? 'Condenser approach drift & high compressor load' : 'Supply temp deviation & damper hunting'}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Middle Row: 2 Equal Donut Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 16 }}>
          <DonutChart
            title="Maintenance Risk Distribution"
            subtitle="Fleet health tiers"
            segments={maintRiskDonut}
            centerValue={String(hvacFleet.length)}
            centerLabel="Units"
          />
          <DonutChart
            title="Failure Risk Distribution"
            subtitle="AI predictive risk bands"
            segments={failureRiskDonut}
            centerValue={avgRisk}
            centerLabel="Avg Risk"
          />
        </div>

        {/* Bar Lists Row: Top Devices + Top Primary Issues */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 16 }}>
          <HorizontalBarList
            title="Top Devices by Failure Risk"
            subtitle="Failure Risk Score (0–100)"
            items={topRiskBars}
            maxValue={100}
          />
          <HorizontalBarList
            title="Top Primary Issues"
            subtitle="Most frequent diagnostic flags"
            items={primaryIssueBars}
            maxValue={10}
          />
        </div>

        {/* Bottom Row: Health Score vs Wear Score Graph */}
        <section className="section-card" style={{ marginBottom: 0 }}>
          <div className="section-header" style={{ marginBottom: 10 }}>
            <div>
              <h2 className="section-title" style={{ marginBottom: 2 }}>Health Score vs Wear Score</h2>
              <p className="section-subtitle">Unit-by-unit comparison of equipment health (higher is better) vs mechanical wear (lower is better)</p>
            </div>
            <div style={{ display: 'flex', gap: 16, fontSize: 12, fontWeight: 600 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 10, height: 10, borderRadius: 3, background: '#16a34a' }} /> Health Score
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 10, height: 10, borderRadius: 3, background: '#ea580c' }} /> Wear Score
              </span>
            </div>
          </div>

          <div
            style={{
              background: '#f8fafc',
              borderRadius: 10,
              border: '1px solid var(--border)',
              padding: '18px 18px 12px 14px',
              display: 'flex',
              gap: 12,
            }}
          >
            {/* Y-axis */}
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: 180, fontSize: 10.5, color: '#64748b', textAlign: 'right', paddingRight: 4 }}>
              <span>100</span>
              <span>75</span>
              <span>50</span>
              <span>25</span>
              <span>0</span>
            </div>

            {/* Plot area */}
            <div style={{ flex: 1, position: 'relative', display: 'flex', flexDirection: 'column' }}>
              <div style={{ height: 180, position: 'relative', display: 'grid', gridTemplateColumns: `repeat(${hvacFleet.length}, minmax(0, 1fr))`, gap: 8, alignItems: 'end', borderBottom: '1px solid #cbd5e1', padding: '0 6px' }}>
                {[25, 50, 75, 100].map((pct) => (
                  <div
                    key={pct}
                    style={{
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      bottom: `${pct}%`,
                      borderTop: '1px dashed #e2e8f0',
                      pointerEvents: 'none',
                    }}
                  />
                ))}
                {hvacFleet.map((d) => {
                  const wearColor = d.risk >= 75 ? '#dc2626' : '#ea580c';
                  return (
                    <div
                      key={d.id}
                      title={`${d.name} — Health: ${d.health}/100 | Wear: ${d.wear}/100 | Risk: ${d.risk}`}
                      style={{
                        height: '100%',
                        display: 'flex',
                        alignItems: 'flex-end',
                        justifyContent: 'center',
                        gap: 5,
                        position: 'relative',
                        zIndex: 1,
                      }}
                    >
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end', width: 16 }}>
                        <span className="mono" style={{ fontSize: 9.5, fontWeight: 700, color: '#15803d', marginBottom: 2 }}>{d.health}</span>
                        <div style={{ width: '100%', height: `${d.health}%`, background: '#16a34a', borderRadius: '4px 4px 0 0', transition: 'height 0.2s' }} />
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end', width: 16 }}>
                        <span className="mono" style={{ fontSize: 9.5, fontWeight: 700, color: wearColor, marginBottom: 2 }}>{d.wear}</span>
                        <div style={{ width: '100%', height: `${d.wear}%`, background: wearColor, borderRadius: '4px 4px 0 0', transition: 'height 0.2s' }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* X-axis labels */}
              <div style={{ display: 'grid', gridTemplateColumns: `repeat(${hvacFleet.length}, minmax(0, 1fr))`, gap: 8, padding: '8px 6px 0' }}>
                {hvacFleet.map((d) => (
                  <div key={d.id} className="mono" style={{ textAlign: 'center', fontSize: 11, fontWeight: 700, color: d.risk >= 75 ? '#dc2626' : '#475569' }}>
                    {d.id}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  if (activeSubPage === 'energy-dashboard') {
    const daysMultiplier = energyRange === '24h' ? 1 : energyRange === '7d' ? 7 : 30;
    const topSites = sites.slice(0, 6);
    const totalMwh = (
      topSites.reduce((acc, s) => acc + ((s.kpis?.powerKw || 120) * 16 * daysMultiplier) / 1000, 0)
    ).toFixed(1);
    const estMonthlyCost = Math.round(
      topSites.reduce((acc, s) => acc + (s.kpis?.powerKw || 120) * 16 * 30 * kwhRate, 0)
    );
    const avgComfortScore = (
      topSites.reduce((acc, s) => acc + (s.kpis?.comfortScore || 90), 0) / Math.max(1, topSites.length)
    ).toFixed(1);
    const hvacDeviceCount = HVAC_CHILLERS.length + HVAC_AHUS.length;
    const hvacDailyKwh = (livePower * 0.56 * 14.2).toFixed(1);

    const palette = ['#14b8a6', '#16a34a', '#2563eb', '#f59e0b', '#8b5cf6', '#0ea5e9'];
    const rawSiteCosts = topSites.map((s, idx) => ({
      label: s.siteName.split('—')[0].trim(),
      value: Math.round((s.kpis?.powerKw || 120) * 16 * daysMultiplier * kwhRate),
      color: palette[idx % palette.length],
    }));
    const totSiteCost = rawSiteCosts.reduce((sum, x) => sum + x.value, 0) || 1;
    const siteCostDonut = [...rawSiteCosts]
      .sort((a, b) => b.value - a.value)
      .map((item) => {
        const pct = Math.round((item.value / totSiteCost) * 100);
        const amt = item.value >= 100000 ? `₹${(item.value / 100000).toFixed(1)}L` : `₹${item.value.toLocaleString('en-IN')}`;
        return { ...item, displayValue: `${amt} (${pct}%)` };
      });
    const siteEnergyBars = topSites.map((s, idx) => {
      const val = Math.round((s.kpis?.powerKw || 120) * 16 * daysMultiplier);
      return {
        label: s.siteName.split('—')[0].trim(),
        value: val,
        displayValue: `${val.toLocaleString()} kWh`,
        color: palette[idx % palette.length],
      };
    });
    const maxSiteEnergy = Math.max(...siteEnergyBars.map((b) => b.value), 1);
    const hvacLoadDonut = [
      { label: 'Cooling (Chillers)', value: 58, color: '#2563eb' },
      { label: 'Ventilation (AHUs)', value: 26, color: '#14b8a6' },
      { label: 'Pumps & Aux', value: 12, color: '#16a34a' },
      { label: 'Reheat / Dehumid.', value: 4, color: '#f59e0b' },
    ];
    const rawHvacCosts = topSites.map((s, idx) => ({
      label: s.siteName.split('—')[0].trim(),
      value: Math.round((s.kpis?.powerKw || 120) * 0.56 * 16 * daysMultiplier * kwhRate),
      color: palette[idx % palette.length],
    }));
    const totHvacCost = rawHvacCosts.reduce((sum, x) => sum + x.value, 0) || 1;
    const hvacSiteCostDonut = [...rawHvacCosts]
      .sort((a, b) => b.value - a.value)
      .map((item) => {
        const pct = Math.round((item.value / totHvacCost) * 100);
        const amt = item.value >= 100000 ? `₹${(item.value / 100000).toFixed(1)}L` : `₹${item.value.toLocaleString('en-IN')}`;
        return { ...item, displayValue: `${amt} (${pct}%)` };
      });
    const hvacDailyBars = topSites.map((s) => {
      const val = Math.round((s.kpis?.powerKw || 120) * 0.56 * 16);
      return {
        label: s.siteName.split('—')[0].trim(),
        value: val,
        displayValue: `${val.toLocaleString()} kWh/d`,
        color: '#16a34a',
      };
    });
    const maxHvacDaily = Math.max(...hvacDailyBars.map((b) => b.value), 1);

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {/* Header Bar */}
        <section className="section-card" style={{ padding: '16px 22px', marginBottom: 0 }}>
          <div className="section-header" style={{ marginBottom: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  background: '#ecfdf5',
                  color: '#15803d',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <Zap size={19} />
              </div>
              <div>
                <div className="section-eyebrow">EXECUTIVE PORTAL • ENERGY ANALYTICS</div>
                <h1 className="section-title" style={{ fontSize: 22, marginBottom: 0 }}>
                  Executive Energy Dashboard
                </h1>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Calendar size={14} color="var(--text-muted)" />
              <select
                value={energyRange}
                onChange={(e) => setEnergyRange(e.target.value)}
                style={{
                  padding: '7px 12px',
                  borderRadius: 8,
                  border: '1px solid var(--border)',
                  background: '#ffffff',
                  fontSize: 12.5,
                  fontWeight: 600,
                }}
              >
                <option value="24h">Last 24 hours</option>
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
              </select>
            </div>
          </div>
        </section>

        {/* Energy Cost Configuration Bar */}
        <section className="section-card" style={{ padding: '12px 18px', marginBottom: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 13 }}>
              <strong style={{ color: 'var(--text-primary)' }}>Energy Cost Configuration</strong>
              <span className="mono" style={{ color: '#15803d', fontWeight: 700 }}>
                ₹{kwhRate.toFixed(2)}/kWh | ₹{kwDemandRate}/kW
              </span>
            </div>
            <button
              type="button"
              className="btn btn-outline"
              style={{ padding: '5px 12px', fontSize: 12 }}
              onClick={() => setShowCostConfig((v) => !v)}
            >
              {showCostConfig ? 'Done' : 'Configure Tariff'}
            </button>
          </div>
          {showCostConfig && (
            <div style={{ display: 'flex', gap: 16, marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border)', flexWrap: 'wrap' }}>
              <div>
                <label style={{ fontSize: 11, fontWeight: 600, display: 'block', marginBottom: 4 }}>Unit Rate (₹/kWh)</label>
                <input
                  type="number"
                  step="0.5"
                  min="1"
                  value={kwhRate}
                  onChange={(e) => setKwhRate(Number(e.target.value) || 8.5)}
                  style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5, width: 130 }}
                />
              </div>
              <div>
                <label style={{ fontSize: 11, fontWeight: 600, display: 'block', marginBottom: 4 }}>Peak Demand Charge (₹/kW)</label>
                <input
                  type="number"
                  step="10"
                  min="50"
                  value={kwDemandRate}
                  onChange={(e) => setKwDemandRate(Number(e.target.value) || 350)}
                  style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5, width: 140 }}
                />
              </div>
            </div>
          )}
        </section>

        {/* 6 KPI Cards in 1 Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: 12 }}>
          {[
            {
              title: 'Total Energy',
              value: `${totalMwh} MWh`,
              sub: `Across ${topSites.length} site${topSites.length === 1 ? '' : 's'}`,
              color: '#16a34a',
              bg: '#dcfce7',
              icon: <Zap size={15} color="#16a34a" />,
            },
            {
              title: 'Est. Monthly Cost',
              value: `₹${(estMonthlyCost / 100000).toFixed(2)}L`,
              sub: 'Projected monthly',
              color: '#2563eb',
              bg: '#dbeafe',
              icon: <IndianRupee size={15} color="#2563eb" />,
            },
            {
              title: 'Avg Score',
              value: avgComfortScore,
              sub: 'Good • Comfort & Eff.',
              color: '#16a34a',
              bg: '#dcfce7',
              icon: <Gauge size={15} color="#7c3aed" />,
            },
            {
              title: 'HVAC Devices',
              value: String(hvacDeviceCount),
              sub: `Avg ${Math.round(Number(hvacDailyKwh) / hvacDeviceCount)} kWh/day`,
              color: '#d97706',
              bg: '#fef3c7',
              icon: <Cpu size={15} color="#d97706" />,
            },
            {
              title: 'HVAC Daily Energy',
              value: `${hvacDailyKwh} kWh`,
              sub: `${hvacDeviceCount} of ${hvacDeviceCount} reporting`,
              color: '#0284c7',
              bg: '#e0f2fe',
              icon: <Wind size={15} color="#0284c7" />,
            },
            {
              title: 'Critical Issues',
              value: String(criticalCount),
              sub: criticalCount === 0 ? 'No issues detected' : 'Needs attention',
              color: criticalCount === 0 ? '#16a34a' : '#dc2626',
              bg: criticalCount === 0 ? '#dcfce7' : '#fee2e2',
              icon: <AlertTriangle size={15} color={criticalCount === 0 ? '#16a34a' : '#dc2626'} />,
            },
          ].map((kCard) => (
            <section key={kCard.title} className="section-card" style={{ marginBottom: 0, padding: '14px 15px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <div style={{ width: 28, height: 28, borderRadius: 7, background: kCard.bg, display: 'grid', placeItems: 'center' }}>
                  {kCard.icon}
                </div>
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>{kCard.title}</span>
              </div>
              <div className="mono" style={{ fontSize: 21, fontWeight: 800, color: kCard.color }}>
                {kCard.value}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{kCard.sub}</div>
            </section>
          ))}
        </div>

        {/* Middle Row: 2 Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 16 }}>
          <DonutChart
            title="Energy Cost by Site (Power Meters)"
            subtitle="Estimated electricity cost share"
            segments={siteCostDonut}
            centerValue={`₹${(siteCostDonut.reduce((s, i) => s + i.value, 0) / 100000).toFixed(1)}L`}
            centerLabel="Total Cost"
          />
          <HorizontalBarList
            title="Top Sites by Energy (Power Meters)"
            subtitle={`Consumption over ${energyRange}`}
            items={siteEnergyBars}
            maxValue={maxSiteEnergy}
          />
        </div>

        {/* Bottom Row: 3 Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 16 }}>
          <DonutChart
            title="HVAC Load Distribution"
            subtitle="Share by subsystem"
            segments={hvacLoadDonut}
            centerValue="100%"
            centerLabel="HVAC Load"
          />
          <DonutChart
            title="Est. Energy Cost by Site (HVAC)"
            subtitle="HVAC share of electricity bill"
            segments={hvacSiteCostDonut}
            centerValue={`₹${(hvacSiteCostDonut.reduce((s, i) => s + i.value, 0) / 100000).toFixed(1)}L`}
            centerLabel="HVAC Cost"
          />
          <HorizontalBarList
            title="Top Sites by Daily Energy (HVAC)"
            subtitle="Average kWh per day"
            items={hvacDailyBars}
            maxValue={maxHvacDaily}
          />
        </div>
      </div>
    );
  }

  const kpiCards = [
    {
      title: 'Active Users',
      subtitle: 'Platform Operators',
      value: '96',
      badge: 'Online',
      badgeColor: '#15803d',
      badgeBg: '#dcfce7',
      icon: <Users size={16} color="#7c3aed" />,
      iconBg: '#ede9fe',
      targetTab: 'admin',
      targetSub: 'personas',
      rows: [
        { label: 'Chief Engineers', val: '12' },
        { label: 'Facility Operators', val: '46' },
        { label: 'ESG / Auditors', val: '38' },
      ],
    },
    {
      title: 'Connected Devices',
      subtitle: 'Online devices (per site)',
      value: `${onlineDevices} / ${totalDevices}`,
      badge: 'BACnet / IoT',
      badgeColor: '#1d4ed8',
      badgeBg: '#dbeafe',
      icon: <Radio size={16} color="#16a34a" />,
      iconBg: '#dcfce7',
      targetTab: 'fleet',
      targetSub: 'devices',
      rows: [
        { label: 'Energy Sub-Meters', val: ENERGY_METERS_DETAILED.length },
        { label: 'HVAC Chillers & AHUs', val: HVAC_CHILLERS.length + HVAC_AHUS.length },
        { label: 'Air / Utilities', val: AIR_STEAM_METERS.length + UTILITY_EQUIPMENT.length },
        { label: 'Lighting Zones', val: LIGHTING_ZONES.length },
      ],
    },
    {
      title: 'Sites / Locations',
      subtitle: 'Active portfolio sites',
      value: String(sites.length),
      badge: 'Multi-Site',
      badgeColor: '#0f766e',
      badgeBg: '#ccfbf1',
      icon: <MapPin size={16} color="#2563eb" />,
      iconBg: '#dbeafe',
      targetTab: 'fleet',
      targetSub: 'sites',
      rows: [
        { label: 'Excellent', val: excellentSites, color: '#16a34a' },
        { label: 'Good', val: goodSites, color: '#d97706' },
        { label: 'Moderate', val: moderateSites, color: '#ea580c' },
        { label: 'Poor', val: 0, color: '#dc2626' },
      ],
    },
    {
      title: 'Daily Energy (kWh)',
      subtitle: vertical.siteName,
      value: `${dailyKwh.toLocaleString()} kWh`,
      badge: '-11.8% vs yesterday',
      badgeColor: '#15803d',
      badgeBg: '#dcfce7',
      icon: <Zap size={16} color="#d97706" />,
      iconBg: '#fef3c7',
      targetTab: 'energy',
      targetSub: 'energy-consumption',
      rows: [
        { label: 'Main Meters', val: `${Math.round(dailyKwh * 0.68).toLocaleString()} kWh`, color: '#d97706' },
        { label: 'Sub Meters', val: `${Math.round(dailyKwh * 0.32).toLocaleString()} kWh` },
        { label: 'Week Total', val: `${(dailyKwh * 6.8).toLocaleString()} kWh` },
        { label: 'Meters Online', val: `${ENERGY_METERS_DETAILED.length}/${ENERGY_METERS_DETAILED.length}`, color: '#16a34a' },
      ],
    },
    {
      title: 'Daily HVAC Runtime',
      subtitle: 'Avg vent runtime (24h)',
      value: '7.4h',
      badge: `${HVAC_CHILLERS.length + HVAC_AHUS.length} units`,
      badgeColor: '#0369a1',
      badgeBg: '#e0f2fe',
      icon: <Wind size={16} color="#0284c7" />,
      iconBg: '#e0f2fe',
      targetTab: 'hvac',
      targetSub: 'runtime-trends',
      rows: [
        { label: 'Vent Utilization', val: '74.2%', color: '#16a34a' },
        { label: 'Avg Heating', val: '0.0h' },
        { label: 'Avg Cooling', val: '7.4h' },
        { label: 'Mode', val: 'Cooling Dominant' },
      ],
    },
    {
      title: 'Sensor Health',
      subtitle: 'Healthy sensor percentage',
      value: '98.6%',
      badge: 'Healthy',
      badgeColor: '#15803d',
      badgeBg: '#dcfce7',
      icon: <Activity size={16} color="#16a34a" />,
      iconBg: '#dcfce7',
      targetTab: 'fleet',
      targetSub: 'sensors',
      rows: [
        { label: 'Total Points', val: vertical.connectedPoints },
        { label: 'Active Gateways', val: '6 / 6' },
        { label: 'Uptime', val: '99.4%', color: '#16a34a' },
        { label: 'Score', val: 'Excellent', color: '#16a34a' },
      ],
    },
  ];

  const quickLaunchItems = [
    {
      id: 'overview',
      title: 'Command Centre',
      desc: 'Live facility telemetry, product capabilities & event feed',
      icon: <LayoutDashboard size={17} color="#15803d" />,
    },
    {
      id: 'assistant',
      title: 'Enterprise Assistant',
      desc: 'Alarm Rules, ADR Programs, Demand Limiting & Floor Plans',
      icon: <Bot size={17} color="#1d4ed8" />,
    },
    {
      id: 'energy',
      title: 'Energy Intelligence',
      desc: 'Load curves, anomaly detection, 3-phase meters & tariffs',
      icon: <BarChart3 size={17} color="#d97706" />,
    },
    {
      id: 'bulk',
      title: 'Bulk Action & Jobs',
      desc: 'Deploy templates, schedules & rules across multiple sites',
      icon: <Layers size={17} color="#7c3aed" />,
    },
    {
      id: 'fleet',
      title: 'Sites & Device Registry',
      desc: 'OpenStreetMap fleet view, devices, templates & SOPs',
      icon: <Building2 size={17} color="#0f766e" />,
    },
    {
      id: 'admin',
      sub: 'rma',
      title: 'RMA (Return Merchandise)',
      desc: 'Track warranty returns, device replacements & logistics',
      icon: <Wrench size={17} color="#0284c7" />,
    },
    {
      id: 'admin',
      sub: 'fota',
      title: 'FOTA (Firmware Over-the-Air)',
      desc: 'Deploy firmware updates across COMMS, T8, T2 & CDC units',
      icon: <Cpu size={17} color="#16a34a" />,
    },
  ];

  const alarmRows = [
    { label: 'Critical', count: criticalCount, color: '#dc2626', icon: <AlertOctagon size={14} color="#dc2626" /> },
    { label: 'Major', count: majorCount, color: '#ea580c', icon: <ShieldAlert size={14} color="#ea580c" /> },
    { label: 'Minor', count: minorCount, color: '#d97706', icon: <AlertTriangle size={14} color="#d97706" /> },
    { label: 'Warning', count: 0, color: '#ca8a04', icon: <AlertTriangle size={14} color="#ca8a04" /> },
    { label: 'Info', count: infoCount, color: '#2563eb', icon: <Info size={14} color="#2563eb" /> },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header Banner */}
      <section className="section-card" style={{ padding: '18px 22px' }}>
        <div className="section-header" style={{ marginBottom: 0 }}>
          <div>
            <div className="section-eyebrow">DIGISAILOR SMART BMS • EXECUTIVE PORTAL</div>
            <h1 className="section-title" style={{ fontSize: 24, marginBottom: 2 }}>
              Platform Executive Dashboard
            </h1>
            <p className="section-subtitle">
              Portfolio-wide KPIs, quick module launch, and live alarm status across {sites.length} facilities.
            </p>
          </div>
          <span className="status-badge online">● {vertical.siteName}</span>
        </div>
      </section>

      {/* Top Row: 6 Executive Breakdown KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: 12 }}>
        {kpiCards.map((card) => (
          <section
            key={card.title}
            className="section-card kpi-card-clickable"
            onClick={() => onNavigateTab?.(card.targetTab, card.targetSub)}
            title={`Open ${card.title}`}
            style={{ marginBottom: 0, padding: '13px 14px', display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 8,
                  background: card.iconBg,
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                }}
              >
                {card.icon}
              </div>
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  padding: '2px 7px',
                  borderRadius: 999,
                  background: card.badgeBg,
                  color: card.badgeColor,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {card.badge}
              </span>
            </div>

            <div>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-primary)' }}>{card.title}</div>
              <div style={{ fontSize: 10.5, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {card.subtitle}
              </div>
              <div className="mono" style={{ fontSize: 19, fontWeight: 800, marginTop: 5, color: 'var(--text-primary)' }}>
                {card.value}
              </div>
            </div>

            <div
              style={{
                borderTop: '1px solid var(--border)',
                paddingTop: 7,
                marginTop: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
                fontSize: 11,
              }}
            >
              {card.rows.map((r) => (
                <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-muted)' }}>{r.label}</span>
                  <strong className="mono" style={{ color: r.color || 'var(--text-primary)' }}>
                    {r.val}
                  </strong>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* Bottom Row: Quick Launch + Alarm Status */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 18 }}>
        {/* Left: Quick Launch */}
        <section className="section-card" style={{ marginBottom: 0 }}>
          <div className="section-header" style={{ marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Rocket size={18} color="#15803d" />
              <h2 className="section-title" style={{ marginBottom: 0 }}>Quick Launch</h2>
            </div>
            <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Jump to module</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {quickLaunchItems.map((item) => (
              <button
                key={`${item.id}-${item.sub || item.title}`}
                type="button"
                onClick={() => onNavigateTab?.(item.id, item.sub)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  padding: '12px 14px',
                  borderRadius: 10,
                  border: '1px solid var(--border)',
                  background: '#f8fafc',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 8,
                      background: '#ffffff',
                      border: '1px solid var(--border)',
                      display: 'grid',
                      placeItems: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {item.icon}
                  </div>
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--text-primary)' }}>{item.title}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{item.desc}</div>
                  </div>
                </div>
                <ArrowRight size={15} color="var(--text-muted)" />
              </button>
            ))}
          </div>
        </section>

        {/* Right: Alarm Status */}
        <section className="section-card" style={{ marginBottom: 0, display: 'flex', flexDirection: 'column' }}>
          <div className="section-header" style={{ marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <BellRing size={18} color="#dc2626" />
              <h2 className="section-title" style={{ marginBottom: 0 }}>Alarm Status</h2>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>{sites.length} sites</span>
              <button
                type="button"
                className="btn btn-outline"
                style={{ padding: '4px 10px', fontSize: 12 }}
                onClick={() => onNavigateTab?.('dashboard', 'alarms-overview')}
              >
                <Eye size={13} /> View
              </button>
            </div>
          </div>

          {/* 3 Summary Tiles */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10, marginBottom: 16 }}>
            <div className="phase-card" style={{ textAlign: 'center', padding: '12px 8px' }}>
              <div className="mono" style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)' }}>
                {totalAlarms}
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Total Alarms</div>
            </div>
            <div className="phase-card" style={{ textAlign: 'center', padding: '12px 8px' }}>
              <div className="mono" style={{ fontSize: 22, fontWeight: 800, color: '#dc2626' }}>
                {criticalCount}
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Critical</div>
            </div>
            <div className="phase-card" style={{ textAlign: 'center', padding: '12px 8px' }}>
              <div className="mono" style={{ fontSize: 22, fontWeight: 800, color: sitesClearPct >= 80 ? '#16a34a' : '#d97706' }}>
                {sitesClearPct}%
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Sites Clear</div>
            </div>
          </div>

          {/* 5 Severity Progress Bars */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {alarmRows.map((row) => {
              const pct = Math.min(100, Math.round((row.count / maxBar) * 100));
              return (
                <div key={row.label}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12.5, marginBottom: 4 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                      {row.icon}
                      {row.label}
                    </span>
                    <strong className="mono" style={{ color: row.count > 0 ? row.color : 'var(--text-muted)' }}>
                      {row.count}
                    </strong>
                  </div>
                  <div style={{ height: 6, borderRadius: 999, background: '#e2e8f0', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${pct}%`,
                        height: '100%',
                        borderRadius: 999,
                        background: row.color,
                        transition: 'width 0.3s ease',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div
            style={{
              borderTop: '1px solid var(--border)',
              marginTop: 'auto',
              paddingTop: 12,
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 12,
            }}
          >
            <span style={{ color: 'var(--text-muted)' }}>
              {sitesWithAlarms} of {sites.length} sites with alarms
            </span>
            <strong style={{ color: criticalCount > 0 ? '#dc2626' : '#16a34a' }}>
              {criticalCount > 0 ? `${criticalCount} critical alert${criticalCount === 1 ? '' : 's'}` : 'All critical alerts clear'}
            </strong>
          </div>
        </section>
      </div>

      {/* Subsystem Health & Insights (2x2 Donut Ring Cards) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 18 }}>
        {[
          {
            title: 'HVAC Systems',
            subtitle: `${HVAC_CHILLERS.length + HVAC_AHUS.length} units monitored`,
            badge: 'Needs Attention',
            badgeBg: '#fef3c7',
            badgeColor: '#b45309',
            icon: <Wind size={17} color="#ea580c" />,
            iconBg: '#ffedd5',
            pct: 88,
            ringColor: '#16a34a',
            ringWarn: '#dc2626',
            target: 'hvac',
            metrics: [
              { label: 'Online', val: HVAC_CHILLERS.length + HVAC_AHUS.length - 1, color: '#16a34a' },
              { label: 'Issues', val: 1, color: '#dc2626' },
              { label: 'Est. Monthly Cost', val: `₹${Math.round(livePower * 185).toLocaleString('en-IN')}` },
            ],
          },
          {
            title: 'Power Meters',
            subtitle: `${ENERGY_METERS_DETAILED.length} meters monitored`,
            badge: 'All Online',
            badgeBg: '#dcfce7',
            badgeColor: '#15803d',
            icon: <Zap size={17} color="#7c3aed" />,
            iconBg: '#ede9fe',
            pct: 100,
            ringColor: '#16a34a',
            target: 'energy',
            metrics: [
              { label: 'Current Power', val: `${livePower} kW` },
              { label: 'Energy Consumed', val: `${dailyKwh.toLocaleString()} kWh` },
              { label: 'Live Updates', val: ENERGY_METERS_DETAILED.length, color: '#2563eb' },
            ],
          },
          {
            title: 'Water & Utilities',
            subtitle: `${AIR_STEAM_METERS.length + UTILITY_EQUIPMENT.length} assets monitored`,
            badge: 'Normal',
            badgeBg: '#ccfbf1',
            badgeColor: '#0f766e',
            icon: <Droplets size={17} color="#0284c7" />,
            iconBg: '#e0f2fe',
            pct: 98,
            ringColor: '#0d9488',
            target: 'water',
            metrics: [
              { label: 'Compliance Rate', val: '98.4%', color: '#16a34a' },
              { label: 'Critical Violations', val: 0 },
              { label: 'Leak Alerts', val: 0 },
            ],
          },
          {
            title: 'Sensors & IAQ',
            subtitle: '24 sensors monitored',
            badge: 'All Active',
            badgeBg: '#dcfce7',
            badgeColor: '#15803d',
            icon: <Activity size={17} color="#2563eb" />,
            iconBg: '#dbeafe',
            pct: 100,
            ringColor: '#16a34a',
            target: 'fleet',
            metrics: [
              { label: 'Active', val: 24, color: '#16a34a' },
              { label: 'Uptime', val: '99.4%' },
              { label: 'Health Score', val: 'Excellent', color: '#16a34a' },
            ],
          },
        ].map((sub) => {
          const r = 24;
          const circ = 2 * Math.PI * r;
          const dash = (sub.pct / 100) * circ;
          return (
            <section key={sub.title} className="section-card" style={{ marginBottom: 0, padding: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 9,
                      background: sub.iconBg,
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
                    {sub.icon}
                  </div>
                  <div>
                    <div style={{ fontSize: 14.5, fontWeight: 700 }}>{sub.title}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{sub.subtitle}</div>
                  </div>
                </div>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    padding: '4px 10px',
                    borderRadius: 999,
                    background: sub.badgeBg,
                    color: sub.badgeColor,
                  }}
                >
                  ● {sub.badge}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                <svg width="64" height="64" viewBox="0 0 64 64" style={{ flexShrink: 0 }}>
                  <circle
                    cx="32"
                    cy="32"
                    r={r}
                    fill="none"
                    stroke={sub.ringWarn || '#e2e8f0'}
                    strokeWidth="7"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r={r}
                    fill="none"
                    stroke={sub.ringColor}
                    strokeWidth="7"
                    strokeDasharray={`${dash} ${circ - dash}`}
                    strokeDashoffset={circ * 0.25}
                    strokeLinecap="round"
                  />
                  <text
                    x="32"
                    y="36"
                    textAnchor="middle"
                    fontSize="12.5"
                    fontWeight="800"
                    fill="#0f172a"
                    className="mono"
                  >
                    {sub.pct}%
                  </text>
                </svg>

                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12.5 }}>
                  {sub.metrics.map((m) => (
                    <div key={m.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: 'var(--text-muted)' }}>{m.label}</span>
                      <strong className="mono" style={{ color: m.color || 'var(--text-primary)' }}>
                        {m.val}
                      </strong>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ padding: '5px 10px' }}
                  title={`Open ${sub.title}`}
                  onClick={() => onNavigateTab?.(sub.target)}
                >
                  <Eye size={14} />
                </button>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

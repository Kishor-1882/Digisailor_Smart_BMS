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
  activeSubPage = 'home',
  onNavigateTab,
  liveTickOffset = 0,
}) {
  const [energyRange, setEnergyRange] = useState('30d');
  const [kwhRate, setKwhRate] = useState(8.5);
  const [kwDemandRate, setKwDemandRate] = useState(350);
  const [showCostConfig, setShowCostConfig] = useState(false);
  const [maintRange, setMaintRange] = useState('30d');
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
          ].map((kCard) => (
            <section key={kCard.title} className="section-card" style={{ marginBottom: 0, padding: '14px 16px' }}>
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
          ))}
        </div>

        {/* Middle Row: 3 Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 16 }}>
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
          <HorizontalBarList
            title="Top Devices by Failure Risk"
            subtitle="Failure Risk Score (0–100)"
            items={topRiskBars}
            maxValue={100}
          />
        </div>

        {/* Bottom Row: 2 Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.25fr 1fr', gap: 16 }}>
          <section className="section-card" style={{ marginBottom: 0 }}>
            <div className="section-header" style={{ marginBottom: 10 }}>
              <div>
                <h2 className="section-title" style={{ marginBottom: 2 }}>Health Score vs Wear Score</h2>
                <p className="section-subtitle">Each dot represents an HVAC asset plotted by wear (X) vs health (Y)</p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 14, fontSize: 11.5, marginBottom: 8, flexWrap: 'wrap' }}>
              {[
                { label: 'High Risk', color: '#dc2626' },
                { label: 'Medium Risk', color: '#ea580c' },
                { label: 'Low Risk', color: '#eab308' },
                { label: 'Minimal Risk', color: '#16a34a' },
              ].map((leg) => (
                <span key={leg.label} style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <span style={{ width: 9, height: 9, borderRadius: '50%', background: leg.color }} />
                  {leg.label}
                </span>
              ))}
            </div>
            <svg viewBox="0 0 520 220" style={{ width: '100%', height: 220, background: '#f8fafc', borderRadius: 10, border: '1px solid var(--border)' }}>
              {[40, 80, 120, 160].map((y) => (
                <line key={y} x1="42" y1={y} x2="500" y2={y} stroke="#e2e8f0" strokeWidth="1" />
              ))}
              {[120, 220, 320, 420].map((x) => (
                <line key={x} x1={x} y1="16" x2={x} y2="192" stroke="#e2e8f0" strokeWidth="1" />
              ))}
              <text x="14" y="26" fontSize="10" fill="#64748b">100</text>
              <text x="18" y="106" fontSize="10" fill="#64748b">75</text>
              <text x="18" y="190" fontSize="10" fill="#64748b">50</text>
              <text x="44" y="210" fontSize="10" fill="#64748b">Wear: 0</text>
              <text x="260" y="210" fontSize="10" fill="#64748b">40</text>
              <text x="465" y="210" fontSize="10" fill="#64748b">80+</text>
              {hvacFleet.map((d) => {
                const cx = 48 + (d.wear / 80) * 440;
                const cy = 190 - ((d.health - 50) / 50) * 168;
                const fill = d.risk >= 75 ? '#dc2626' : d.risk >= 40 ? '#ea580c' : d.risk >= 22 ? '#eab308' : '#16a34a';
                return (
                  <g key={d.id}>
                    <circle cx={cx} cy={cy} r="6.5" fill={fill} opacity="0.88" stroke="#ffffff" strokeWidth="1.5">
                      <title>{`${d.name}: Health ${d.health}, Wear ${d.wear}, Risk ${d.risk}`}</title>
                    </circle>
                  </g>
                );
              })}
            </svg>
          </section>

          <HorizontalBarList
            title="Top Primary Issues"
            subtitle="Most frequent diagnostic flags"
            items={primaryIssueBars}
            maxValue={10}
          />
        </div>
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
    const siteCostDonut = topSites.map((s, idx) => ({
      label: s.siteName.split('—')[0].trim(),
      value: Math.round((s.kpis?.powerKw || 120) * 16 * daysMultiplier * kwhRate),
      color: palette[idx % palette.length],
    }));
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
    const hvacSiteCostDonut = topSites.map((s, idx) => ({
      label: s.siteName.split('—')[0].trim(),
      value: Math.round((s.kpis?.powerKw || 120) * 0.56 * 16 * daysMultiplier * kwhRate),
      color: palette[idx % palette.length],
    }));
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
            className="section-card"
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
                key={item.id}
                type="button"
                onClick={() => onNavigateTab?.(item.id)}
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
            <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>{sites.length} sites</span>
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

      {/* Subsystem Health & Insights (4 status pills + 2x2 Donut Ring Cards) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 12 }}>
        {[
          { label: 'HVAC', status: '1 Issue', bg: '#fefce8', border: '#fde68a', dot: '#d97706', text: '#92400e', target: 'hvac' },
          { label: 'Power', status: 'All Online', bg: '#f0fdf4', border: '#bbf7d0', dot: '#16a34a', text: '#166534', target: 'energy' },
          { label: 'Water & Utilities', status: 'Normal', bg: '#f0fdfa', border: '#99f6e4', dot: '#0d9488', text: '#115e59', target: 'water' },
          { label: 'Sensors', status: 'All Active', bg: '#f0fdf4', border: '#bbf7d0', dot: '#16a34a', text: '#166534', target: 'fleet' },
        ].map((pill) => (
          <button
            key={pill.label}
            type="button"
            onClick={() => onNavigateTab?.(pill.target)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 14px',
              borderRadius: 10,
              border: `1px solid ${pill.border}`,
              background: pill.bg,
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: pill.dot, flexShrink: 0 }} />
            <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-primary)' }}>{pill.label}</span>
            <span style={{ fontSize: 12, color: pill.text, fontWeight: 600 }}>{pill.status}</span>
          </button>
        ))}
      </div>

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

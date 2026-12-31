import React, { useMemo, useState } from 'react';
import {
  MapPin,
  Cpu,
  BookOpen,
  Search,
  Plus,
  Eye,
  CheckCircle2,
  List,
  Map as MapIcon,
  ArrowLeft,
  ArrowRight,
  Sun,
  Cloud,
  CloudRain,
  Thermometer,
  ShieldCheck,
  Calendar,
  Clock,
  Sliders,
  Pencil,
  Layers,
  Activity,
  Gauge,
  AlertTriangle,
  Wifi,
} from 'lucide-react';
import Pagination from '../components/Pagination';
import SitesOpenStreetMap from '../components/SitesOpenStreetMap';
import { DonutChart, HorizontalBarList } from '../components/AnalyticsCharts';
import {
  TARGET_VERTICALS,
  ENERGY_METERS_DETAILED,
  HVAC_CHILLERS,
  HVAC_AHUS,
  AIR_STEAM_METERS,
  UTILITY_EQUIPMENT,
  LIGHTING_ZONES,
  NEXREV_TEMPLATES,
  KNOWLEDGE_ARTICLES,
} from '../data/bmsData';

export default function FleetPlatformView({
  sites = TARGET_VERTICALS,
  selectedOrgId = 'ALL',
  vertical,
  onSelectVertical,
  activeSubPage = 'sites',
  onNavigateTab,
}) {
  // Sites List state
  const [siteSearch, setSiteSearch] = useState('');
  const [sitePage, setSitePage] = useState(1);
  const [siteViewMode, setSiteViewMode] = useState('list'); // 'list' | 'map' | 'detail'
  const [inspectedSiteId, setInspectedSiteId] = useState(vertical.id);

  const SITE_EXTRA = {
    'it-park': { code: 'DIGI-001', health: 'Excellent', outsideTemp: 31.4, efficiency: '94%', coords: [13.0827, 80.2707] },
    factory: { code: 'DIGI-002', health: 'Moderate', outsideTemp: 33.0, efficiency: '87%', coords: [12.7409, 77.8253] },
    hospital: { code: 'DIGI-003', health: 'Excellent', outsideTemp: 28.5, efficiency: '92%', coords: [12.9716, 77.5946] },
    hotel: { code: 'DIGI-004', health: 'Good', outsideTemp: 30.8, efficiency: '90%', coords: [19.076, 72.8777] },
    airport: { code: 'DIGI-005', health: 'Excellent', outsideTemp: 32.1, efficiency: '93%', coords: [17.385, 78.4867] },
    campus: { code: 'DIGI-006', health: 'Excellent', outsideTemp: 29.4, efficiency: '95%', coords: [18.5204, 73.8567] },
    warehouse: { code: 'DIGI-007', health: 'Good', outsideTemp: 32.6, efficiency: '91%', coords: [12.9675, 79.9419] },
    'data-centre': { code: 'DIGI-008', health: 'Excellent', outsideTemp: 31.0, efficiency: '96%', coords: [19.033, 73.0297] },
    'factory-2': { code: 'DIGI-009', health: 'Good', outsideTemp: 30.2, efficiency: '91%', coords: [11.0168, 76.9558] },
    'hotel-2': { code: 'DIGI-010', health: 'Excellent', outsideTemp: 29.8, efficiency: '93%', coords: [9.9312, 76.2673] },
  };

  // Device Registry state (combines all 37 devices + allows adding new devices!)
  const initialDevices = useMemo(
    () => [
      ...ENERGY_METERS_DETAILED.map((d) => ({
        id: d.id,
        name: d.name,
        category: 'Energy Meter',
        protocol: d.protocol,
        zone: d.zone,
        primaryMetric: `${d.kw} kW • ${d.kwh.toLocaleString()} kWh`,
        secondaryInfo: `PF ${d.pf.toFixed(2)} • ${d.protocol}`,
        active: d.status !== 'Standby',
      })),
      ...HVAC_CHILLERS.map((d) => ({
        id: d.id,
        name: d.name,
        category: 'HVAC Plant',
        protocol: d.protocol,
        zone: 'Chiller Room',
        primaryMetric: `${d.loadPct}% Load • ${d.chwSupply}°C / ${d.chwReturn}°C`,
        secondaryInfo: `${d.pressureBar} bar • ${d.kw} kW`,
        active: d.status !== 'Standby',
      })),
      ...HVAC_AHUS.map((d) => ({
        id: d.id,
        name: d.zone,
        category: 'AHU / Ventilation',
        protocol: 'BACnet/IP',
        zone: d.zone,
        primaryMetric: `${d.supplyTemp}°C / ${d.returnTemp}°C`,
        secondaryInfo: `VFD ${d.fanVfd}% • Damper ${d.damperPct}%`,
        active: true,
      })),
      ...AIR_STEAM_METERS.map((d) => ({
        id: d.id,
        name: d.name,
        category: 'Air & Steam Meter',
        protocol: d.protocol,
        zone: 'Utility Header',
        primaryMetric: `${d.pressure} • ${d.flow}`,
        secondaryInfo: `${d.temp} • ${d.protocol}`,
        active: true,
      })),
      ...UTILITY_EQUIPMENT.map((d) => ({
        id: d.id,
        name: d.name,
        category: 'Pump / Compressor',
        protocol: 'OPC UA',
        zone: 'Utility Yard',
        primaryMetric: `Health ${d.health}% • ${d.vibration}`,
        secondaryInfo: `${d.hours.toLocaleString()} hrs • ${d.bearingTemp}`,
        active: d.status !== 'Standby',
      })),
      ...LIGHTING_ZONES.map((d) => ({
        id: d.id,
        name: d.zone,
        category: 'Smart Lighting',
        protocol: d.protocol,
        zone: d.zone,
        primaryMetric: `${d.dimPct}% Dim • ${d.kw} kW`,
        secondaryInfo: `${d.mode} • ${d.protocol}`,
        active: d.on,
      })),
    ],
    []
  );

  const [siteDevFilter, setSiteDevFilter] = useState('All');
  const [siteDevPage, setSiteDevPage] = useState(1);
  const [siteDetailTab, setSiteDetailTab] = useState('devices'); // 'devices' | 'details'

  const [devices, setDevices] = useState(initialDevices);
  const [devSearch, setDevSearch] = useState('');
  const [devCat, setDevCat] = useState('All');
  const [devPage, setDevPage] = useState(1);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newDev, setNewDev] = useState({
    id: '',
    name: '',
    category: 'Energy Meter',
    protocol: 'Modbus TCP',
    zone: 'Floor 1',
  });

  // Templates & KB state
  const [templates, setTemplates] = useState(
    NEXREV_TEMPLATES.map((t) => ({
      ...t,
      coolingSetpoint: '23.5 °C',
      chwSupply: '6.8 °C',
      co2Limit: '850 ppm',
      humidityBand: '30% – 70% RH',
      comfortHours: '08:00 – 18:30',
      setbackHours: '20:30 – 06:30',
    }))
  );
  const [tplSearch, setTplSearch] = useState('');
  const [showAddTpl, setShowAddTpl] = useState(false);
  const [selectedTpl, setSelectedTpl] = useState(null);
  const [tplDetailTab, setTplDetailTab] = useState('overview');
  const [isEditingTpl, setIsEditingTpl] = useState(false);
  const [editTplForm, setEditTplForm] = useState(null);
  const [tplSavedMsg, setTplSavedMsg] = useState('');

  const startEditTpl = () => {
    if (!selectedTpl) return;
    setEditTplForm({ ...selectedTpl });
    setIsEditingTpl(true);
    setTplSavedMsg('');
  };

  const handleSaveEditTpl = (e) => {
    e.preventDefault();
    if (!editTplForm?.name?.trim()) return;
    setTemplates((prev) => prev.map((t) => (t.id === editTplForm.id ? editTplForm : t)));
    setSelectedTpl(editTplForm);
    setIsEditingTpl(false);
    setTplSavedMsg('Template changes saved.');
    setTimeout(() => setTplSavedMsg(''), 3000);
  };
  const [newTpl, setNewTpl] = useState({
    name: '',
    category: 'Default • IT Parks',
    org: 'South & West Commercial Division',
    status: 'Published',
    equipmentList: ['HVAC Chillers & AHUs', 'Smart Lighting (KNX/DALI)', 'Energy Sub-Meters'],
    comfortHours: '08:00 – 18:30',
    setbackHours: '20:30 – 06:30',
    coolingSetpoint: '23.5 °C',
    chwSupply: '6.8 °C',
    co2Limit: '850 ppm',
    humidityBand: '30% – 70% RH',
    schedules: 6,
  });
  const [kbSearch, setKbSearch] = useState('');
  const [kbArticles, setKbArticles] = useState(() =>
    KNOWLEDGE_ARTICLES.map((a, idx) => ({
      ...a,
      featured: idx === 0,
      isNew: idx >= 2,
      author: idx % 2 === 0 ? 'Arjun Kumar' : 'Priya Nair',
    }))
  );
  const [showAddTutorial, setShowAddTutorial] = useState(false);
  const [newTutorial, setNewTutorial] = useState({ title: '', desc: '', tag: 'Getting Started', level: 'beginner' });
  const [selectedFleetDevice, setSelectedFleetDevice] = useState(null);
  const [fleetDevTab, setFleetDevTab] = useState('setpoints');
  const [showDevExtraDetails, setShowDevExtraDetails] = useState(true);
  const [fleetDevFlags, setFleetDevFlags] = useState({ allowAdr: false, bulkUpdates: false, testActive: false, weatherData: true });

  const TPL_EQUIPMENT_OPTIONS = [
    'HVAC Chillers & AHUs',
    'Energy Sub-Meters',
    'Smart Lighting (KNX/DALI)',
    'Indoor Air Quality (CO₂/RH)',
    'Water & Utilities',
    'Solar / BESS',
  ];

  const toggleTplEquip = (eq) => {
    setNewTpl((prev) => ({
      ...prev,
      equipmentList: prev.equipmentList.includes(eq)
        ? prev.equipmentList.filter((item) => item !== eq)
        : [...prev.equipmentList, eq],
    }));
  };

  const handleAddTemplate = (e) => {
    e.preventDefault();
    if (!newTpl.name.trim()) return;
    const created = {
      id: `tpl-${templates.length + 1}`,
      startDate: '12/30/2026',
      name: newTpl.name,
      category: newTpl.category,
      equipment: newTpl.equipmentList.join(' • ') || 'HVAC • Lighting',
      schedules: newTpl.schedules,
      org: newTpl.org,
      status: newTpl.status,
      coolingSetpoint: newTpl.coolingSetpoint,
      chwSupply: newTpl.chwSupply,
      co2Limit: newTpl.co2Limit,
      humidityBand: newTpl.humidityBand,
      comfortHours: newTpl.comfortHours,
      setbackHours: newTpl.setbackHours,
    };
    setTemplates((prev) => [created, ...prev]);
    setSelectedTpl(created);
    setNewTpl({
      name: '',
      category: 'Default • IT Parks',
      org: 'South & West Commercial Division',
      status: 'Published',
      equipmentList: ['HVAC Chillers & AHUs', 'Smart Lighting (KNX/DALI)', 'Energy Sub-Meters'],
      comfortHours: '08:00 – 18:30',
      setbackHours: '20:30 – 06:30',
      coolingSetpoint: '23.5 °C',
      chwSupply: '6.8 °C',
      co2Limit: '850 ppm',
      humidityBand: '30% – 70% RH',
      schedules: 6,
    });
    setShowAddTpl(false);
  };

  const handleToggleDevice = (id) => {
    setDevices((prev) =>
      prev.map((d) => (d.id === id ? { ...d, active: !d.active } : d))
    );
  };

  const handleAddDevice = (e) => {
    e.preventDefault();
    if (!newDev.id.trim() || !newDev.name.trim()) return;
    setDevices((prev) => [{ ...newDev, active: true }, ...prev]);
    setNewDev({ id: '', name: '', category: 'Energy Meter', protocol: 'Modbus TCP', zone: 'Floor 1' });
    setShowAddForm(false);
    setDevPage(1);
  };

  const filteredSites = sites.filter((s) => {
    const q = siteSearch.trim().toLowerCase();
    return (
      !q ||
      s.siteName.toLowerCase().includes(q) ||
      s.label.toLowerCase().includes(q) ||
      s.location.toLowerCase().includes(q)
    );
  });

  const filteredDevices = devices.filter((d) => {
    const q = devSearch.trim().toLowerCase();
    const matchQ =
      !q ||
      d.id.toLowerCase().includes(q) ||
      d.name.toLowerCase().includes(q) ||
      d.protocol.toLowerCase().includes(q) ||
      d.zone.toLowerCase().includes(q);
    const matchCat = devCat === 'All' || d.category === devCat;
    return matchQ && matchCat;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* PAGE 1: SITES LIST & MAP (NexRev Sites List style) */}
      {activeSubPage === 'sites' && siteViewMode !== 'detail' && (
        <section className="section-card">
          <div className="section-header" style={{ marginBottom: 12 }}>
            <div>
              <div className="section-eyebrow">MULTI-SITE PORTFOLIO</div>
              <h1 className="section-title" style={{ fontSize: 24 }}>
                Sites List ({filteredSites.length} Connected Facilities)
              </h1>
              <p className="section-subtitle">
                Inspect equipment health, outdoor/indoor temperatures, energy demand, and efficiency across sites.
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div className="filter-tabs">
                <button
                  type="button"
                  className={`filter-tab ${siteViewMode === 'map' ? 'active' : ''}`}
                  onClick={() => setSiteViewMode('map')}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                >
                  <MapIcon size={13} /> Map
                </button>
                <button
                  type="button"
                  className={`filter-tab ${siteViewMode === 'list' ? 'active' : ''}`}
                  onClick={() => setSiteViewMode('list')}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                >
                  <List size={13} /> List
                </button>
              </div>
              <span className="status-badge online">Active: {vertical.label}</span>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 10, marginBottom: 14 }}>
            {[
              { label: 'Total Sites', val: String(sites.length), color: '#0f172a' },
              { label: '● Active', val: String(sites.length), color: '#16a34a' },
              { label: '● Inactive', val: '0', color: '#dc2626' },
              { label: '● Warning', val: '1', color: '#d97706' },
              { label: 'Devices', val: String(devices.length * sites.length), color: '#0f172a' },
              { label: 'Sensors', val: String(sites.length * 24), color: '#0f172a' },
              { label: 'Active Alerts', val: '4', color: '#dc2626' },
            ].map((k) => (
              <div key={k.label} className="phase-card" style={{ padding: '10px 12px', background: '#f8fafc' }}>
                <div style={{ fontSize: 10.5, fontWeight: 600, color: 'var(--text-muted)' }}>{k.label}</div>
                <div className="mono" style={{ fontSize: 18, fontWeight: 800, color: k.color, marginTop: 3 }}>{k.val}</div>
              </div>
            ))}
          </div>

          <div className="table-toolbar">
            <div className="search-input-wrap">
              <Search size={14} className="search-icon" />
              <input
                type="text"
                className="search-input"
                value={siteSearch}
                onChange={(e) => {
                  setSiteSearch(e.target.value);
                  setSitePage(1);
                }}
                placeholder="Search site ID, name, vertical, city..."
              />
            </div>
          </div>

          {siteViewMode === 'map' ? (
            <SitesOpenStreetMap
              sites={filteredSites}
              activeSiteId={vertical.id}
              siteExtra={SITE_EXTRA}
              onSelectSite={(id) => {
                setInspectedSiteId(id);
                setSiteViewMode('detail');
              }}
            />
          ) : (
            <>
              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Site ID</th>
                      <th>Site Name</th>
                      <th>Address</th>
                      <th>Status</th>
                      <th>Equipment Health</th>
                      <th>Outside Temp</th>
                      <th>Inside Temp</th>
                      <th>Energy Demand</th>
                      <th>Daily Usage</th>
                      <th>Efficiency</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSites.slice((sitePage - 1) * 10, sitePage * 10).map((s) => {
                      const ext = SITE_EXTRA[s.id] || { code: 'DIGI-000', health: 'Good', outsideTemp: 30.0, efficiency: '90%' };
                      return (
                        <tr
                          key={s.id}
                          className={`meter-row-clickable ${s.id === vertical.id ? 'selected' : ''}`}
                        >
                          <td className="mono" style={{ fontWeight: 700 }}>{ext.code}</td>
                          <td>
                            <div style={{ fontWeight: 600 }}>{s.siteName}</div>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.label}</div>
                          </td>
                          <td style={{ color: 'var(--text-secondary)' }}>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                              <MapPin size={12} /> {s.location}
                            </span>
                          </td>
                          <td><span className="status-badge online">● Online</span></td>
                          <td>
                            <span className={`status-badge ${ext.health === 'Moderate' ? 'warn' : 'online'}`}>
                              {ext.health}
                            </span>
                          </td>
                          <td className="mono">{ext.outsideTemp} °C</td>
                          <td className="mono">{s.kpis.iaqTemp} °C</td>
                          <td className="mono">{s.kpis.powerKw} kW</td>
                          <td className="mono">{s.kpis.todayKwh.toLocaleString()} kWh</td>
                          <td className="mono" style={{ fontWeight: 700, color: 'var(--accent-strong)' }}>
                            {ext.efficiency}
                          </td>
                          <td>
                            <button
                              type="button"
                              className="ack-btn"
                              style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                              onClick={() => {
                                setInspectedSiteId(s.id);
                                setSiteViewMode('detail');
                              }}
                            >
                              <Eye size={12} /> View
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <Pagination
                totalItems={filteredSites.length}
                pageSize={10}
                currentPage={sitePage}
                onPageChange={setSitePage}
              />
            </>
          )}
        </section>
      )}

      {/* SITE DETAIL PAGE (Opened when clicking View or a Map pin) */}
      {activeSubPage === 'sites' && siteViewMode === 'detail' && (() => {
        const site = TARGET_VERTICALS.find((v) => v.id === inspectedSiteId) || vertical;
        const ext = SITE_EXTRA[site.id] || { code: 'DIGI-000', health: 'Good', outsideTemp: 30.0, efficiency: '90%' };
        return (
          <section className="section-card">
            <div className="section-header">
              <div>
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ marginBottom: 10, padding: '5px 10px', fontSize: 12 }}
                  onClick={() => setSiteViewMode('list')}
                >
                  <ArrowLeft size={14} /> Back to Sites List
                </button>
                <div className="section-eyebrow">SITE DETAIL • {ext.code} • {site.label}</div>
                <h1 className="section-title" style={{ fontSize: 24 }}>{site.siteName}</h1>
                <p className="section-subtitle">{site.location} • {site.area} • {site.protocols}</p>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  onSelectVertical(site.id);
                  onNavigateTab('overview');
                }}
              >
                Load into Live Command Centre <ArrowRight size={14} />
              </button>
            </div>

            {/* Comfort Score & Equipment Health Progress Cards (matching Screenshot 12.52.04) */}
            <div className="analytics-2col" style={{ marginBottom: 18 }}>
              <div className="phase-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Thermometer size={14} color="#16a34a" /> COMFORT SCORE
                  </span>
                  <span className="mono" style={{ fontSize: 20, fontWeight: 800, color: 'var(--accent-strong)' }}>
                    {ext.efficiency}
                  </span>
                </div>
                <div className="progress-track" style={{ marginTop: 10 }}>
                  <div className="progress-fill" style={{ width: ext.efficiency }} />
                </div>
              </div>

              <div className="phase-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <ShieldCheck size={14} color={ext.health === 'Moderate' ? '#ea580c' : '#16a34a'} /> EQUIPMENT HEALTH
                  </span>
                  <span
                    style={{
                      fontSize: 18,
                      fontWeight: 800,
                      color: ext.health === 'Moderate' ? '#ea580c' : 'var(--accent-strong)',
                    }}
                  >
                    {ext.health}
                  </span>
                </div>
                <div className="progress-track" style={{ marginTop: 10 }}>
                  <div
                    className="progress-fill"
                    style={{
                      width: ext.health === 'Excellent' ? '92%' : ext.health === 'Good' ? '78%' : '56%',
                      background: ext.health === 'Moderate' ? '#ea580c' : 'var(--accent-strong)',
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
              <div className="phase-card">
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Inside / Outside Temp</div>
                <div className="mono" style={{ fontSize: 18, fontWeight: 800, marginTop: 4 }}>
                  {site.kpis.iaqTemp} °C / {ext.outsideTemp} °C
                </div>
              </div>
              <div className="phase-card">
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Energy Demand &amp; Daily Usage</div>
                <div className="mono" style={{ fontSize: 18, fontWeight: 800, marginTop: 4 }}>
                  {site.kpis.powerKw} kW • {site.kpis.todayKwh.toLocaleString()} kWh
                </div>
              </div>
              <div className="phase-card">
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Solar Offset &amp; Points</div>
                <div className="mono" style={{ fontSize: 18, fontWeight: 800, marginTop: 4 }}>
                  {site.kpis.solarPct}% • {site.connectedPoints}
                </div>
              </div>
              <div className="phase-card">
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Indoor CO₂ &amp; Humidity</div>
                <div className="mono" style={{ fontSize: 18, fontWeight: 800, marginTop: 4 }}>
                  {site.kpis.iaqCo2} ppm • {site.kpis.iaqRh}% RH
                </div>
              </div>
            </div>

            {/* 5-Day Weather Forecast with Icons & High/Low */}
            <div style={{ marginTop: 22 }}>
              <div className="section-eyebrow" style={{ marginBottom: 10 }}>
                ENVIRONMENTAL CONDITIONS • 5-DAY WEATHER FORECAST
              </div>
              <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(5, 1fr)' }}>
                {[
                  { day: 'TODAY', icon: Cloud, hiLo: `${ext.outsideTemp}° / ${(ext.outsideTemp - 6.5).toFixed(0)}°`, cond: 'Partly Cloudy. Warm afternoon, mild evening.', active: true },
                  { day: 'DAY +1', icon: CloudRain, hiLo: `${(ext.outsideTemp + 0.6).toFixed(0)}° / ${(ext.outsideTemp - 6.0).toFixed(0)}°`, cond: 'Light showers possible in the afternoon.', active: false },
                  { day: 'DAY +2', icon: Cloud, hiLo: `${(ext.outsideTemp - 1.2).toFixed(0)}° / ${(ext.outsideTemp - 7.1).toFixed(0)}°`, cond: 'Morning clouds followed by afternoon sun.', active: false },
                  { day: 'DAY +3', icon: Sun, hiLo: `${(ext.outsideTemp - 0.5).toFixed(0)}° / ${(ext.outsideTemp - 6.2).toFixed(0)}°`, cond: 'Mostly sunny with moderate humidity.', active: false },
                  { day: 'DAY +4', icon: Sun, hiLo: `${(ext.outsideTemp + 1.1).toFixed(0)}° / ${(ext.outsideTemp - 5.4).toFixed(0)}°`, cond: 'Clear & warm. Peak chiller load expected.', active: false },
                ].map((w) => {
                  const WIcon = w.icon;
                  return (
                    <div
                      key={w.day}
                      className="phase-card"
                      style={{
                        background: w.active ? '#e0f2fe' : 'var(--bg-sage)',
                        borderColor: w.active ? '#38bdf8' : 'var(--border)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 11, fontWeight: 700, color: w.active ? '#0369a1' : 'var(--text-muted)' }}>
                          {w.day}
                        </span>
                        <WIcon size={16} color={w.active ? '#0284c7' : '#64748b'} />
                      </div>
                      <div className="mono" style={{ fontSize: 18, fontWeight: 800, marginTop: 8 }}>
                        {w.hiLo}
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', marginTop: 4 }}>
                        {w.cond}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ASHRAE Climate & Grid Region */}
            <div className="phase-card" style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="section-eyebrow">INDOOR ENVIRONMENT &amp; ZONING</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, paddingBottom: 8, borderBottom: '1px solid var(--border)' }}>
                <span style={{ color: 'var(--text-secondary)' }}>ASHRAE Climate</span>
                <strong className="mono">1A / 2B (Tropical / Warm)</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                <span style={{ color: 'var(--text-secondary)' }}>eGrid / Utility Region</span>
                <strong className="mono">Southern / Western Grid (IST)</strong>
              </div>
            </div>

            {/* Devices | Details Tab Switcher (matching Screenshot 12.53.43) */}
            <div className="subtab-bar" style={{ marginTop: 22, marginBottom: 18 }}>
              <button
                type="button"
                className={`subtab-btn ${siteDetailTab === 'devices' ? 'active' : ''}`}
                onClick={() => setSiteDetailTab('devices')}
              >
                <Cpu size={14} /> Devices ({devices.length})
              </button>
              <button
                type="button"
                className={`subtab-btn ${siteDetailTab === 'details' ? 'active' : ''}`}
                onClick={() => setSiteDetailTab('details')}
              >
                <ShieldCheck size={14} /> Details
              </button>
            </div>

            {siteDetailTab === 'devices' ? (
              <>
                {/* Connected Devices (37): Device Types + Health Status Donut */}
                <div className="analytics-2col">
              <div className="section-card" style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ fontSize: 13.5, fontWeight: 700 }}>
                  Connected Devices (37) — Device Types
                </div>
                {[
                  { label: 'Energy Meters (Modbus / BACnet)', count: 11, pct: 30, targetCat: 'Energy Meter' },
                  { label: 'HVAC Chillers, Pumps & AHUs', count: 11, pct: 30, targetCat: 'HVAC Plant' },
                  { label: 'Water, Air & Steam Utilities', count: 9, pct: 24, targetCat: 'Pump / Compressor' },
                  { label: 'Smart Lighting & DALI Zones', count: 6, pct: 16, targetCat: 'Smart Lighting' },
                ].map((dt) => (
                  <button
                    key={dt.label}
                    type="button"
                    onClick={() => {
                      setDevCat(dt.targetCat);
                      setDevPage(1);
                      onNavigateTab('fleet', 'devices');
                    }}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 4,
                      background: 'transparent',
                      border: 'none',
                      padding: '4px 6px',
                      borderRadius: 6,
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                    className="meter-row-clickable"
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, width: '100%' }}>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{dt.label}</span>
                      <span className="mono" style={{ fontWeight: 700, color: 'var(--accent-strong)' }}>
                        {dt.count} →
                      </span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${dt.pct}%` }} />
                    </div>
                  </button>
                ))}
              </div>

              <DonutChart
                title="Health Status"
                subtitle="33 Healthy • 2 Warning/Anomaly • 2 Standby"
                centerValue="89%"
                centerLabel="Healthy"
                segments={[
                  { label: 'Healthy', value: 33, color: '#22c55e' },
                  { label: 'Issues / Warning', value: 2, color: '#f97316' },
                  { label: 'Standby', value: 2, color: '#64748b' },
                ]}
              />
            </div>

            {/* Site Connected Devices Table (matching Screenshot 12.52.12) */}
            <div style={{ marginTop: 22 }}>
              <div className="table-toolbar">
                <div className="filter-tabs">
                  {['All', 'Energy Meter', 'HVAC Plant', 'AHU / Ventilation', 'Smart Lighting'].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={`filter-tab ${siteDevFilter === cat ? 'active' : ''}`}
                      onClick={() => {
                        setSiteDevFilter(cat);
                        setSiteDevPage(1);
                      }}
                    >
                      {cat === 'All' ? `All (${devices.length})` : cat}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Device</th>
                      <th>Status</th>
                      <th>Primary Metrics</th>
                      <th>Secondary Info</th>
                    </tr>
                  </thead>
                  <tbody>
                    {devices
                      .filter((d) => siteDevFilter === 'All' || d.category === siteDevFilter)
                      .slice((siteDevPage - 1) * 10, siteDevPage * 10)
                      .map((d) => (
                        <tr key={d.id}>
                          <td>
                            <div style={{ fontWeight: 700 }}>{d.id} — {d.name}</div>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                              {d.category} • {d.zone}
                            </div>
                          </td>
                          <td>
                            <span className={`status-badge ${d.active ? 'online' : 'warn'}`}>
                              {d.active ? '● ONLINE' : '○ STANDBY'}
                            </span>
                          </td>
                          <td className="mono" style={{ fontSize: 12.5 }}>{d.primaryMetric}</td>
                          <td className="mono" style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{d.secondaryInfo}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
              <Pagination
                totalItems={devices.filter((d) => siteDevFilter === 'All' || d.category === siteDevFilter).length}
                pageSize={10}
                currentPage={siteDevPage}
                onPageChange={setSiteDevPage}
              />
            </div>
              </>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="phase-card" style={{ background: '#ffffff', padding: 18 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                    <div style={{ fontSize: 14.5, fontWeight: 700 }}>Site Details</div>
                    <span className="status-badge online">● Active</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 14, fontSize: 12.5 }}>
                    <div><div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Site Name</div><strong>{site.siteName}</strong></div>
                    <div><div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Site Number</div><strong className="mono">{site.id.toUpperCase()}</strong></div>
                    <div><div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Vertical / Brand</div><strong>{site.label}</strong></div>
                    <div><div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Region</div><strong>{site.location}</strong></div>
                    <div><div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Size / Area</div><strong className="mono">{site.area}</strong></div>
                    <div><div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>kWh Rate</div><strong className="mono">₹8.00 / kWh</strong></div>
                    <div><div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Water Rate</div><strong className="mono">₹45.00 / kL</strong></div>
                    <div><div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Floorplans</div><span className="status-badge online">Enabled</span></div>
                  </div>
                  <div style={{ borderTop: '1px solid var(--border)', marginTop: 14, paddingTop: 10, display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)' }}>
                    <span className="mono"># Site ID: {site.id.toUpperCase()}-BMS-01</span>
                    <span className="mono"># Protocols: {site.protocols}</span>
                  </div>
                </div>

                <div className="analytics-2col">
                <div className="phase-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, paddingBottom: 6, borderBottom: '1px solid var(--border)' }}>
                    Site Information
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Organization</span>
                    <strong>Digisailor Enterprise ({site.label})</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Time Zone</span>
                    <strong className="mono">Asia/Kolkata (IST)</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Last Weather Update</span>
                    <strong className="mono">Today, 09:30 AM</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Created</span>
                    <strong className="mono">01/15/2027</strong>
                  </div>
                </div>

                <div className="phase-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, paddingBottom: 6, borderBottom: '1px solid var(--border)' }}>
                    Energy Overview
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Rate</span>
                    <strong className="mono">₹8.00 / kWh</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Current Demand</span>
                    <strong className="mono">{site.kpis.powerKw} kW</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Peak Demand Limit</span>
                    <strong className="mono">{site.kpis.peakKw} kW</strong>
                  </div>
                </div>

                <div className="phase-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, paddingBottom: 6, borderBottom: '1px solid var(--border)' }}>
                    Numerical Metrics
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Comfort Score</span>
                    <strong className="mono">{ext.efficiency}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Energy Efficiency</span>
                    <strong className="mono">{site.kpis.baselineDiff}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Sustainability (Solar Offset)</span>
                    <strong className="mono">{site.kpis.solarPct}%</strong>
                  </div>
                </div>

                <div className="phase-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, paddingBottom: 6, borderBottom: '1px solid var(--border)' }}>
                    System Updates
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Last Weather Update</span>
                    <strong className="mono">Today, 09:30 AM</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Last Telemetry Sync</span>
                    <strong className="mono">Live (Simulated)</strong>
                  </div>
                </div>
              </div>
              </div>
            )}
          </section>
        );
      })()}

      {/* PAGE 2: DEVICE DETAILS & ADD DEVICE (NexRev Device Details style) */}
      {activeSubPage === 'devices' && selectedFleetDevice && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            Device Details &rsaquo; <strong style={{ color: 'var(--text-primary)' }}>{selectedFleetDevice.name}</strong>
          </div>

          <section className="section-card" style={{ marginBottom: 0, padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <button
                type="button"
                className="btn"
                onClick={() => setSelectedFleetDevice(null)}
                style={{ padding: '6px 10px', fontWeight: 600 }}
              >
                ← Back
              </button>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontWeight: 800, fontSize: 16 }}>{selectedFleetDevice.name}</span>
                  <span className={`status-badge ${selectedFleetDevice.active ? 'online' : 'alert'}`} style={{ fontSize: 11 }}>
                    • {selectedFleetDevice.active ? 'Active' : 'Standby'}
                  </span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                  {selectedFleetDevice.primaryMetric || selectedFleetDevice.zone} • {selectedFleetDevice.category}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <span className="mono" style={{ padding: '5px 10px', borderRadius: 7, background: '#f8fafc', border: '1px solid var(--border)', fontSize: 11, color: 'var(--text-muted)' }}>
                ID 70361A55-C832-492F-81CB-{selectedFleetDevice.id}
              </span>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => handleToggleDevice(selectedFleetDevice.id)}
              >
                <Pencil size={13} /> Toggle Status
              </button>
            </div>
          </section>

          <div style={{ display: 'grid', gridTemplateColumns: '0.95fr 1.25fr', gap: 16, alignItems: 'start' }}>
            {/* Left Column: 5 Tabs */}
            <section className="section-card" style={{ marginBottom: 0, padding: 16 }}>
              <div className="filter-tabs" style={{ marginBottom: 14, flexWrap: 'wrap' }}>
                {[
                  { id: 'setpoints', label: 'Setpoints' },
                  { id: 'clp', label: 'CLP' },
                  { id: 'history', label: 'Setting History' },
                  { id: 'docs', label: 'Documents' },
                  { id: 'raw', label: 'Raw Settings' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className={`filter-tab ${fleetDevTab === t.id ? 'active' : ''}`}
                    onClick={() => setFleetDevTab(t.id)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {fleetDevTab === 'raw' ? (
                <pre className="mono" style={{ fontSize: 11.5, background: '#f8fafc', padding: 14, borderRadius: 8, border: '1px solid var(--border)', overflowX: 'auto', margin: 0 }}>
                  {JSON.stringify(
                    {
                      deviceId: selectedFleetDevice.id,
                      name: selectedFleetDevice.name,
                      category: selectedFleetDevice.category,
                      protocol: selectedFleetDevice.protocol,
                      zone: selectedFleetDevice.zone,
                      active: selectedFleetDevice.active,
                    },
                    null,
                    2
                  )}
                </pre>
              ) : (
                <div style={{ padding: '44px 18px', borderRadius: 10, border: '1px dashed var(--border)', background: '#f8fafc', textAlign: 'center', color: 'var(--text-muted)' }}>
                  <div style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--text-main)', marginBottom: 4 }}>
                    No data available for this section
                  </div>
                  <div style={{ fontSize: 12 }}>
                    Data will appear here once configured on the device
                  </div>
                </div>
              )}
            </section>

            {/* Right Column: Info, Counts, Collapsible IDs & Flags */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <section className="section-card" style={{ marginBottom: 0, padding: 16 }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12 }}>
                  <div>
                    <div className="section-eyebrow" style={{ marginBottom: 4 }}>DEVICE INFO</div>
                    <div style={{ fontWeight: 700, fontSize: 13 }}>{selectedFleetDevice.name}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>{selectedFleetDevice.category}</div>
                  </div>
                  <div>
                    <div className="section-eyebrow" style={{ marginBottom: 4 }}>NETWORK &amp; FIRMWARE</div>
                    <div style={{ fontWeight: 700, fontSize: 13 }}>{selectedFleetDevice.protocol}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>v2.2.0</div>
                  </div>
                  <div>
                    <div className="section-eyebrow" style={{ marginBottom: 4 }}>SITE &amp; LOCATION</div>
                    <div style={{ fontWeight: 700, fontSize: 13 }}>Digisailor Enterprise</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>{vertical.siteName.split('—')[0].trim()} • {selectedFleetDevice.zone}</div>
                  </div>
                </div>
              </section>

              <section className="section-card" style={{ marginBottom: 0, padding: 16 }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12, fontSize: 12.5 }}>
                  <div>
                    <div className="section-eyebrow" style={{ marginBottom: 6 }}>COUNTS &amp; STATUS</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Energy</span><span className="status-badge">• Off</span></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}><span>Location</span><span className="status-badge online">• On</span></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}><span>Sensor</span><span className="status-badge">• Off</span></div>
                  </div>
                  <div>
                    <div className="section-eyebrow" style={{ marginBottom: 6 }}>ELECTRICAL</div>
                    <div style={{ display: 'flex', gap: 18 }}>
                      <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Current</div><strong className="mono">0 A</strong></div>
                      <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Voltage</div><strong className="mono">0 V</strong></div>
                    </div>
                  </div>
                  <div>
                    <div className="section-eyebrow" style={{ marginBottom: 6 }}>ENERGY</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Last Reading</div>
                    <strong>—</strong>
                  </div>
                </div>
              </section>

              <section className="section-card" style={{ marginBottom: 0, padding: 16 }}>
                <button
                  type="button"
                  onClick={() => setShowDevExtraDetails((v) => !v)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px 12px',
                    borderRadius: 8,
                    border: '1px solid #bfdbfe',
                    background: '#eff6ff',
                    color: '#1d4ed8',
                    fontWeight: 700,
                    fontSize: 12.5,
                    cursor: 'pointer',
                  }}
                >
                  <span>{showDevExtraDetails ? '⌃ Hide Details' : '⌄ Show Details'}</span>
                </button>

                {showDevExtraDetails && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 14 }}>
                    <div>
                      <div className="section-eyebrow" style={{ marginBottom: 8 }}>IDS</div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12 }}>
                        <div><span style={{ color: 'var(--text-muted)' }}>Device ID:</span> <strong className="mono">70361A55-C832-492F-81CB-{selectedFleetDevice.id}</strong></div>
                        <div><span style={{ color: 'var(--text-muted)' }}>Device Type ID:</span> <strong className="mono">2A1919DD-0032-402C-A95C-CD59D2667555</strong></div>
                        <div><span style={{ color: 'var(--text-muted)' }}>Site ID:</span> <strong className="mono">{vertical.id.toUpperCase()}_001</strong></div>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10, marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--border)', fontSize: 12 }}>
                        <div><div style={{ color: 'var(--text-muted)' }}>Device Number</div><strong className="mono">1</strong></div>
                        <div><div style={{ color: 'var(--text-muted)' }}>Prefix</div><strong className="mono">RTU</strong></div>
                        <div><div style={{ color: 'var(--text-muted)' }}>Suffix</div><strong className="mono">a</strong></div>
                      </div>
                      <div style={{ marginTop: 10 }}>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Card Category</div>
                        <span className="status-badge info mono">TRICARD</span>
                      </div>
                    </div>

                    <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
                      <div className="section-eyebrow" style={{ marginBottom: 8 }}>FLAGS</div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: 12.5 }}>
                        {[
                          { key: 'allowAdr', label: 'Allow ADR' },
                          { key: 'bulkUpdates', label: 'Bulk Updates' },
                          { key: 'testActive', label: 'Test Active' },
                          { key: 'weatherData', label: 'Weather Data' },
                        ].map((fl) => (
                          <div key={fl.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span>{fl.label}</span>
                            <button
                              type="button"
                              onClick={() => setFleetDevFlags((p) => ({ ...p, [fl.key]: !p[fl.key] }))}
                              className={`status-badge ${fleetDevFlags[fl.key] ? 'online' : ''}`}
                              style={{ cursor: 'pointer', fontSize: 11 }}
                            >
                              • {fleetDevFlags[fl.key] ? 'On' : 'Off'}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </section>
            </div>
          </div>
        </div>
      )}

      {activeSubPage === 'devices' && !selectedFleetDevice && (
        <section className="section-card">
          <div className="section-header" style={{ marginBottom: 12 }}>
            <div>
              <div className="section-eyebrow">DEVICE MANAGEMENT</div>
              <h1 className="section-title" style={{ fontSize: 24 }}>
                Device Details ({devices.length} Registered Devices)
              </h1>
              <p className="section-subtitle">
                Manage connected meters, chillers, AHUs, pumps, and lighting controllers—or register new hardware.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  const headers = ['Device ID', 'Device Name', 'Description', 'Device Type', 'Device Category', 'Network', 'Status'];
                  const csv = [
                    headers.join(','),
                    ...filteredDevices.map((d) => [d.id, d.name, d.primaryMetric || d.zone, d.zone, d.category, d.protocol, d.active ? 'Active' : 'Inactive'].join(',')),
                  ].join('\n');
                  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'device-details.csv';
                  a.click();
                  URL.revokeObjectURL(url);
                }}
              >
                Export
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setShowAddForm((v) => !v)}
              >
                <Plus size={14} /> Add Device
              </button>
            </div>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleAddDevice}
              className="phase-card"
              style={{ marginBottom: 16, display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10, alignItems: 'end' }}
            >
              <div>
                <label style={{ fontSize: 11, fontWeight: 600 }}>Device ID</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. MDB-05"
                  value={newDev.id}
                  onChange={(e) => setNewDev({ ...newDev, id: e.target.value })}
                  style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                />
              </div>
              <div>
                <label style={{ fontSize: 11, fontWeight: 600 }}>Device Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. New Chiller Meter"
                  value={newDev.name}
                  onChange={(e) => setNewDev({ ...newDev, name: e.target.value })}
                  style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                />
              </div>
              <div>
                <label style={{ fontSize: 11, fontWeight: 600 }}>Category</label>
                <select
                  value={newDev.category}
                  onChange={(e) => setNewDev({ ...newDev, category: e.target.value })}
                  style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                >
                  <option>Energy Meter</option>
                  <option>HVAC Plant</option>
                  <option>AHU / Ventilation</option>
                  <option>Pump / Compressor</option>
                  <option>Smart Lighting</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: 11, fontWeight: 600 }}>Protocol</label>
                <select
                  value={newDev.protocol}
                  onChange={(e) => setNewDev({ ...newDev, protocol: e.target.value })}
                  style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                >
                  <option>Modbus TCP</option>
                  <option>BACnet/IP</option>
                  <option>KNX / DALI</option>
                  <option>OPC UA</option>
                  <option>MQTT</option>
                </select>
              </div>
              <button type="submit" className="btn btn-primary" style={{ justifyContent: 'center' }}>
                Save Device
              </button>
            </form>
          )}

          <div className="table-toolbar">
            <div className="search-input-wrap">
              <Search size={14} className="search-icon" />
              <input
                type="text"
                className="search-input"
                value={devSearch}
                onChange={(e) => {
                  setDevSearch(e.target.value);
                  setDevPage(1);
                }}
                placeholder="Search device ID, name, protocol, zone..."
              />
            </div>
            <div className="filter-tabs">
              {['All', 'Energy Meter', 'HVAC Plant', 'AHU / Ventilation', 'Pump / Compressor', 'Smart Lighting'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`filter-tab ${devCat === cat ? 'active' : ''}`}
                  onClick={() => {
                    setDevCat(cat);
                    setDevPage(1);
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>DEVICE ID</th>
                  <th>DEVICE NAME</th>
                  <th>DESCRIPTION</th>
                  <th>DEVICE TYPE</th>
                  <th>DEVICE CATEGORY</th>
                  <th>NETWORK</th>
                  <th>STATUS</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {filteredDevices.slice((devPage - 1) * 10, devPage * 10).map((d) => (
                  <tr key={d.id}>
                    <td className="mono" style={{ fontWeight: 700, fontSize: 12 }}>{d.id}</td>
                    <td style={{ fontWeight: 700 }}>{d.name}</td>
                    <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{d.primaryMetric || d.zone}</td>
                    <td style={{ fontSize: 12 }}>{d.zone}</td>
                    <td style={{ fontSize: 12 }}>{d.category}</td>
                    <td className="mono" style={{ fontSize: 12 }}>{d.protocol}</td>
                    <td>
                      <button
                        type="button"
                        onClick={() => handleToggleDevice(d.id)}
                        style={{
                          width: 38,
                          height: 20,
                          borderRadius: 999,
                          border: 'none',
                          background: d.active ? '#16a34a' : '#dc2626',
                          position: 'relative',
                          cursor: 'pointer',
                        }}
                        title={d.active ? 'Active (click to disable)' : 'Inactive (click to enable)'}
                      >
                        <span
                          style={{
                            position: 'absolute',
                            top: 2,
                            left: d.active ? 20 : 2,
                            width: 16,
                            height: 16,
                            borderRadius: '50%',
                            background: '#fff',
                          }}
                        />
                      </button>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button type="button" className="btn btn-outline" style={{ padding: '4px 8px' }} onClick={() => { setSelectedFleetDevice(d); setFleetDevTab('setpoints'); }} title="View Device Details">
                          <Eye size={13} />
                        </button>
                        <button type="button" className="btn btn-outline" style={{ padding: '4px 8px' }} onClick={() => setShowAddForm(true)} title="Configure Device">
                          <Pencil size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            totalItems={filteredDevices.length}
            pageSize={10}
            currentPage={devPage}
            onPageChange={setDevPage}
          />
        </section>
      )}

      {/* PAGE 3: AUTOMATION TEMPLATES (NexRev Templates style) */}
      {activeSubPage === 'templates' && selectedTpl && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <section className="section-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ padding: '7px 11px' }}
                  onClick={() => { setSelectedTpl(null); setTplDetailTab('overview'); setIsEditingTpl(false); }}
                  title="Back to Templates"
                >
                  <ArrowLeft size={16} />
                </button>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    background: '#1e3a8a',
                    color: '#fff',
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Layers size={19} />
                </div>
                <div>
                  <h1 className="section-title" style={{ fontSize: 21, marginBottom: 2 }}>
                    {selectedTpl.name}
                  </h1>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {selectedTpl.org} • {selectedTpl.category} • Active Since {selectedTpl.startDate}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={startEditTpl}
                >
                  <Pencil size={13} /> Edit
                </button>
                <span className="status-badge online">
                  <CheckCircle2 size={11} /> {selectedTpl.status}
                </span>
                <span className="status-badge" style={{ background: '#1e3a8a', color: '#fff', borderColor: '#1e3a8a' }}>
                  Template
                </span>
              </div>
            </div>

            {tplSavedMsg && (
              <div className="event-row info" style={{ marginTop: 12 }}>
                <div className="event-title">{tplSavedMsg}</div>
              </div>
            )}

            {isEditingTpl && editTplForm && (
              <form
                onSubmit={handleSaveEditTpl}
                className="phase-card"
                style={{
                  marginTop: 16,
                  background: '#f8fafc',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                  gap: 10,
                  alignItems: 'end',
                }}
              >
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Template Name</label>
                  <input
                    type="text"
                    required
                    value={editTplForm.name}
                    onChange={(e) => setEditTplForm({ ...editTplForm, name: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Category / Vertical</label>
                  <input
                    type="text"
                    value={editTplForm.category}
                    onChange={(e) => setEditTplForm({ ...editTplForm, category: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Organization</label>
                  <input
                    type="text"
                    value={editTplForm.org}
                    onChange={(e) => setEditTplForm({ ...editTplForm, org: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Status</label>
                  <select
                    value={editTplForm.status}
                    onChange={(e) => setEditTplForm({ ...editTplForm, status: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                  >
                    <option value="Published">Published</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Comfort Hours</label>
                  <input
                    type="text"
                    value={editTplForm.comfortHours}
                    onChange={(e) => setEditTplForm({ ...editTplForm, comfortHours: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Setback Hours</label>
                  <input
                    type="text"
                    value={editTplForm.setbackHours}
                    onChange={(e) => setEditTplForm({ ...editTplForm, setbackHours: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Zone Cooling Setpoint</label>
                  <input
                    type="text"
                    value={editTplForm.coolingSetpoint}
                    onChange={(e) => setEditTplForm({ ...editTplForm, coolingSetpoint: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                  />
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                    Save Changes
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setIsEditingTpl(false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div
              style={{
                display: 'flex',
                gap: 6,
                marginTop: 18,
                paddingTop: 12,
                borderTop: '1px solid var(--border)',
                flexWrap: 'wrap',
              }}
            >
              {[
                { id: 'overview', label: 'Overview' },
                { id: 'schedules', label: `Schedules (${selectedTpl.schedules})` },
                { id: 'areas', label: 'Control Areas' },
                { id: 'settings', label: 'Settings' },
              ].map((tab) => {
                const isActive = tplDetailTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setTplDetailTab(tab.id)}
                    style={{
                      padding: '8px 16px',
                      borderRadius: 8,
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: 13,
                      fontWeight: isActive ? 700 : 500,
                      background: isActive ? '#ecfdf5' : 'transparent',
                      color: isActive ? '#15803d' : 'var(--text-secondary)',
                      borderBottom: isActive ? '2px solid #16a34a' : '2px solid transparent',
                    }}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </section>

          {tplDetailTab === 'overview' && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 14 }}>
                {[
                  {
                    value: selectedTpl.schedules,
                    label: 'Active Schedules',
                    icon: <Calendar size={18} color="#1d4ed8" />,
                    bg: '#dbeafe',
                  },
                  {
                    value: 7,
                    label: 'Control Areas',
                    icon: <MapPin size={18} color="#0f766e" />,
                    bg: '#ccfbf1',
                  },
                  {
                    value: selectedTpl.equipment.split('•').filter((s) => s.trim()).length,
                    label: 'Equipment Types',
                    icon: <Cpu size={18} color="#d97706" />,
                    bg: '#fef3c7',
                  },
                  {
                    value: 'Today, 11:30 AM',
                    label: 'Last Updated',
                    icon: <Clock size={18} color="#475569" />,
                    bg: '#f1f5f9',
                    small: true,
                  },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="kpi-card"
                    style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '16px 18px' }}
                  >
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 10,
                        background: kpi.bg,
                        display: 'grid',
                        placeItems: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {kpi.icon}
                    </div>
                    <div>
                      <div className="kpi-value" style={{ fontSize: kpi.small ? 16 : 22, lineHeight: 1.2 }}>
                        {kpi.value}
                      </div>
                      <div className="kpi-label" style={{ marginTop: 2 }}>{kpi.label}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 16 }}>
                <section className="section-card" style={{ marginBottom: 0 }}>
                  <div className="section-eyebrow" style={{ marginBottom: 12 }}>GENERAL INFORMATION</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 11, fontSize: 13 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Mode</span>
                      <span className="status-badge online">Default</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Category / Vertical</span>
                      <strong>{selectedTpl.category}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Active Since</span>
                      <strong className="mono">{selectedTpl.startDate}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Created By</span>
                      <strong>System</strong>
                    </div>
                  </div>
                </section>

                <section className="section-card" style={{ marginBottom: 0 }}>
                  <div className="section-eyebrow" style={{ marginBottom: 12 }}>EQUIPMENT TYPES</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {selectedTpl.equipment.split('•').map((eq) => eq.trim()).filter(Boolean).map((eq) => (
                      <span
                        key={eq}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          padding: '8px 12px',
                          borderRadius: 8,
                          border: '1px solid var(--border)',
                          background: '#f8fafc',
                          fontSize: 12.5,
                          fontWeight: 600,
                          color: 'var(--text-primary)',
                        }}
                      >
                        <Cpu size={13} color="#16a34a" />
                        {eq}
                      </span>
                    ))}
                  </div>
                </section>

                <section className="section-card" style={{ marginBottom: 0 }}>
                  <div className="section-eyebrow" style={{ marginBottom: 12 }}>ORGANIZATION DETAILS</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 11, fontSize: 13 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Organization</span>
                      <strong>{selectedTpl.org}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Zone / CHW Setpoint</span>
                      <strong className="mono">{selectedTpl.coolingSetpoint} • {selectedTpl.chwSupply}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: 'var(--text-muted)' }}>IAQ Safe Limits</span>
                      <strong className="mono">CO₂ &lt; {selectedTpl.co2Limit}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Humidity Band</span>
                      <strong className="mono">{selectedTpl.humidityBand}</strong>
                    </div>
                  </div>
                </section>
              </div>

              <section className="section-card">
                <div className="section-header" style={{ marginBottom: 12 }}>
                  <div>
                    <div className="section-eyebrow">SCHEDULES</div>
                    <h2 className="section-title">Primary Operating Schedule</h2>
                  </div>
                  <span className="status-badge online">Primary</span>
                </div>
                <div className="phase-card" style={{ background: '#ffffff', padding: 18 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: 8,
                          background: '#eff6ff',
                          color: '#1d4ed8',
                          fontWeight: 800,
                          display: 'grid',
                          placeItems: 'center',
                          fontSize: 14,
                        }}
                      >
                        1
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14.5 }}>Schedule 1 — Comfort &amp; Occupancy</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Sun, Mon, Tue, Wed, Thu, Fri, Sat</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <span className="status-badge" style={{ background: '#f8fafc' }}>
                        <Clock size={12} /> {selectedTpl.comfortHours}
                      </span>
                      <span className="status-badge" style={{ background: '#f8fafc' }}>
                        <Calendar size={12} /> 7 days/week
                      </span>
                    </div>
                  </div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginTop: 16, marginBottom: 8, letterSpacing: '0.04em' }}>
                    WEEKLY SCHEDULE
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 8 }}>
                    {[
                      { day: 'SUN', hrs: '09:00 – 17:00' },
                      { day: 'MON', hrs: selectedTpl.comfortHours },
                      { day: 'TUE', hrs: selectedTpl.comfortHours },
                      { day: 'WED', hrs: selectedTpl.comfortHours },
                      { day: 'THU', hrs: selectedTpl.comfortHours },
                      { day: 'FRI', hrs: selectedTpl.comfortHours },
                      { day: 'SAT', hrs: '08:00 – 19:00' },
                    ].map((d) => (
                      <div
                        key={d.day}
                        style={{
                          border: '1px solid var(--border)',
                          borderRadius: 8,
                          padding: '10px 6px',
                          textAlign: 'center',
                          background: '#f8fafc',
                        }}
                      >
                        <div style={{ fontSize: 10.5, fontWeight: 700, color: '#15803d' }}>{d.day}</div>
                        <div className="mono" style={{ fontSize: 11, marginTop: 4, color: 'var(--text-primary)' }}>{d.hrs}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </>
          )}

          {tplDetailTab === 'schedules' && (
            <section className="section-card">
              <div className="section-header" style={{ marginBottom: 16 }}>
                <div>
                  <div className="section-eyebrow">TEMPLATE SCHEDULES</div>
                  <h2 className="section-title">Configured Operating Windows</h2>
                  <p className="section-subtitle">
                    Daily comfort, setback, weekend, and holiday operating schedules applied by this framework.
                  </p>
                </div>
                <span className="status-badge online">{selectedTpl.schedules} Total Schedules</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {[
                  {
                    num: 1,
                    name: 'Schedule 1 — Primary Comfort & Occupancy',
                    days: 'Mon, Tue, Wed, Thu, Fri',
                    hrs: selectedTpl.comfortHours,
                    freq: '5 days/week',
                    mode: 'Occupied',
                    primary: true,
                    weekly: ['Standby', selectedTpl.comfortHours, selectedTpl.comfortHours, selectedTpl.comfortHours, selectedTpl.comfortHours, selectedTpl.comfortHours, '08:00 – 14:00'],
                  },
                  {
                    num: 2,
                    name: 'Schedule 2 — Night Economy Setback',
                    days: 'Sun, Mon, Tue, Wed, Thu, Fri, Sat',
                    hrs: selectedTpl.setbackHours,
                    freq: '7 days/week',
                    mode: 'Economy Setback',
                    primary: false,
                    weekly: Array(7).fill(selectedTpl.setbackHours),
                  },
                  {
                    num: 3,
                    name: 'Schedule 3 — Weekend Retail & Lobby',
                    days: 'Sat, Sun',
                    hrs: '09:00 – 19:00',
                    freq: '2 days/week',
                    mode: 'Partial Zone',
                    primary: false,
                    weekly: ['09:00 – 19:00', 'Off', 'Off', 'Off', 'Off', 'Off', '09:00 – 19:00'],
                  },
                  {
                    num: 4,
                    name: 'Schedule 4 — Holiday Standby',
                    days: 'Public Holidays',
                    hrs: '00:00 – 23:59',
                    freq: 'Calendar Override',
                    mode: 'Minimum Ventilation',
                    primary: false,
                    weekly: Array(7).fill('Standby'),
                  },
                ].map((s) => (
                  <div
                    key={s.num}
                    className="phase-card"
                    style={{ background: '#ffffff', padding: 18, border: '1px solid var(--border)' }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div
                          style={{
                            width: 34,
                            height: 34,
                            borderRadius: 8,
                            background: s.primary ? '#eff6ff' : '#ecfdf5',
                            color: s.primary ? '#1d4ed8' : '#15803d',
                            fontWeight: 800,
                            display: 'grid',
                            placeItems: 'center',
                            fontSize: 14,
                            flexShrink: 0,
                          }}
                        >
                          {s.num}
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 14.5 }}>{s.name}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.days}</div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                        <span className="status-badge" style={{ background: '#f8fafc' }}>
                          <Clock size={12} /> {s.hrs}
                        </span>
                        <span className="status-badge" style={{ background: '#f8fafc' }}>
                          <Calendar size={12} /> {s.freq}
                        </span>
                        <span className={`status-badge ${s.primary ? 'online' : ''}`} style={s.primary ? undefined : { background: '#f1f5f9', color: '#334155' }}>
                          {s.mode}
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 8, marginTop: 14 }}>
                      {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((day, idx) => {
                        const val = s.weekly[idx];
                        const isOff = val === 'Off' || val === 'Standby';
                        return (
                          <div
                            key={day}
                            style={{
                              border: '1px solid var(--border)',
                              borderRadius: 8,
                              padding: '8px 6px',
                              textAlign: 'center',
                              background: isOff ? '#f8fafc' : '#f0fdf4',
                            }}
                          >
                            <div style={{ fontSize: 10, fontWeight: 700, color: isOff ? 'var(--text-muted)' : '#15803d' }}>
                              {day}
                            </div>
                            <div className="mono" style={{ fontSize: 11, marginTop: 3, color: isOff ? 'var(--text-muted)' : 'var(--text-primary)' }}>
                              {val}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {tplDetailTab === 'areas' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <section className="section-card">
                <div className="section-header" style={{ marginBottom: 14 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Thermometer size={18} color="#15803d" />
                    <h2 className="section-title" style={{ marginBottom: 0 }}>HVAC / RTU &amp; AHU</h2>
                  </div>
                  <span className="status-badge" style={{ background: '#1e3a8a', color: '#fff', borderColor: '#1e3a8a' }}>
                    5 areas
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {[
                    {
                      group: 'Operations & Workstations',
                      zones: ['Floor 1 - North Wing', 'Floor 2 - South Wing', 'Conference & Collaboration'],
                      schedule: 'Schedule 1',
                      setpoint: `${selectedTpl.coolingSetpoint} / 21.0 °C`,
                      feature: 'DCV Enabled',
                    },
                    {
                      group: 'Lobby & Service Wing',
                      zones: ['Main Reception & Atrium', 'Loading & Utility Bay'],
                      schedule: 'Schedule 1',
                      setpoint: `${selectedTpl.coolingSetpoint} / 21.0 °C`,
                      feature: 'DCV Enabled',
                    },
                  ].map((grp) => (
                    <div
                      key={grp.group}
                      className="phase-card"
                      style={{ background: '#ffffff', border: '1px solid var(--border)', padding: 16 }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 13.5, marginBottom: 10 }}>
                        <Layers size={14} color="#15803d" />
                        <span>{grp.group}</span>
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                        {grp.zones.map((z) => (
                          <span
                            key={z}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 6,
                              padding: '6px 12px',
                              borderRadius: 8,
                              border: '1px solid var(--border)',
                              background: '#f8fafc',
                              fontSize: 12,
                              fontWeight: 500,
                            }}
                          >
                            <MapPin size={12} color="var(--text-muted)" />
                            {z}
                          </span>
                        ))}
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        <span className="status-badge" style={{ background: '#f8fafc' }}>
                          <Calendar size={11} /> {grp.schedule}
                        </span>
                        <span className="status-badge" style={{ background: '#f8fafc' }}>
                          <Thermometer size={11} /> {grp.setpoint}
                        </span>
                        <span className="status-badge online">
                          {grp.feature}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="section-card">
                <div className="section-header" style={{ marginBottom: 14 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Sun size={18} color="#d97706" />
                    <h2 className="section-title" style={{ marginBottom: 0 }}>Lighting</h2>
                  </div>
                  <span className="status-badge" style={{ background: '#1e3a8a', color: '#fff', borderColor: '#1e3a8a' }}>
                    2 areas
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 14 }}>
                  {[
                    { area: 'Operations & Workstations', schedule: 'Schedule 1', load: 'Load 1' },
                    { area: 'Lobby & Service Wing', schedule: 'Schedule 1', load: 'Load 2' },
                  ].map((l) => (
                    <div
                      key={l.area}
                      className="phase-card"
                      style={{ background: '#ffffff', border: '1px solid var(--border)', padding: 16 }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 13.5, marginBottom: 10 }}>
                        <Sun size={14} color="#d97706" />
                        <span>{l.area}</span>
                      </div>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <span className="status-badge" style={{ background: '#f8fafc' }}>
                          <Calendar size={11} /> {l.schedule}
                        </span>
                        <span className="status-badge" style={{ background: '#f8fafc' }}>
                          {l.load}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {tplDetailTab === 'settings' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 16 }}>
                <section className="section-card" style={{ marginBottom: 0 }}>
                  <div className="section-header" style={{ marginBottom: 14 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Sliders size={16} color="#15803d" />
                      <h2 className="section-title" style={{ marginBottom: 0 }}>General Settings</h2>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 13 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Template Mode</span>
                      <span className="status-badge" style={{ background: '#1e3a8a', color: '#fff', borderColor: '#1e3a8a' }}>
                        Enabled
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Read Only</span>
                      <span className="status-badge" style={{ background: '#f1f5f9', color: '#475569' }}>
                        Disabled
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Status</span>
                      <span className="status-badge online">{selectedTpl.status}</span>
                    </div>
                  </div>
                </section>

                <section className="section-card" style={{ marginBottom: 0 }}>
                  <div className="section-header" style={{ marginBottom: 14 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Clock size={16} color="#15803d" />
                      <h2 className="section-title" style={{ marginBottom: 0 }}>Timestamps</h2>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 11, fontSize: 13 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Created</span>
                      <strong className="mono">{selectedTpl.startDate}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Created By</span>
                      <strong>System</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Last Updated</span>
                      <strong className="mono">Today, 11:30 AM</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Updated By</span>
                      <strong>System</strong>
                    </div>
                  </div>
                </section>
              </div>

              <section className="section-card">
                <div className="section-header">
                  <div>
                    <div className="section-eyebrow">SAFE LIMITS &amp; COMFORT PARAMETERS</div>
                    <h2 className="section-title">Active Setpoints</h2>
                  </div>
                  <Sliders size={18} color="#16a34a" />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 12 }}>
                  <div className="phase-card">
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Zone Cooling Setpoint</div>
                    <div className="mono" style={{ fontSize: 16, fontWeight: 700, marginTop: 4 }}>{selectedTpl.coolingSetpoint}</div>
                  </div>
                  <div className="phase-card">
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>CHW Supply Temp</div>
                    <div className="mono" style={{ fontSize: 16, fontWeight: 700, marginTop: 4 }}>{selectedTpl.chwSupply}</div>
                  </div>
                  <div className="phase-card">
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>CO₂ Upper Limit</div>
                    <div className="mono" style={{ fontSize: 16, fontWeight: 700, marginTop: 4 }}>{selectedTpl.co2Limit}</div>
                  </div>
                  <div className="phase-card">
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Humidity Safe Band</div>
                    <div className="mono" style={{ fontSize: 16, fontWeight: 700, marginTop: 4 }}>{selectedTpl.humidityBand}</div>
                  </div>
                </div>
              </section>
            </div>
          )}
        </div>
      )}

      {activeSubPage === 'templates' && !selectedTpl && (
        <section className="section-card">
          <div className="section-header" style={{ marginBottom: 12 }}>
            <div>
              <div className="section-eyebrow">ENTERPRISE ASSISTANT</div>
              <h1 className="section-title" style={{ fontSize: 24 }}>
                Automation Templates ({templates.length})
              </h1>
              <p className="section-subtitle">
                Standardised schedule, setpoint, and alarm frameworks per facility vertical.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setShowAddTpl((v) => !v)}
            >
              <Plus size={14} /> Create Configuration
            </button>
          </div>

          {showAddTpl && (
            <form
              onSubmit={handleAddTemplate}
              className="phase-card"
              style={{ marginBottom: 18, padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: 14 }}>New Automation Template Configuration</strong>
                <button type="button" className="ack-btn" onClick={() => setShowAddTpl(false)}>
                  Cancel
                </button>
              </div>

              <div className="analytics-3col" style={{ gap: 10 }}>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Template Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Tech Park Energy Saver"
                    value={newTpl.name}
                    onChange={(e) => setNewTpl({ ...newTpl, name: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Facility Vertical / Category</label>
                  <select
                    value={newTpl.category}
                    onChange={(e) => setNewTpl({ ...newTpl, category: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                  >
                    <option>Default • IT Parks</option>
                    <option>Industrial • Factories</option>
                    <option>Healthcare • Hospitals</option>
                    <option>Hospitality • Hotels</option>
                    <option>Education • Campuses</option>
                    <option>Logistics • Warehouses</option>
                    <option>Critical • Data Centres</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Target Organization</label>
                  <select
                    value={newTpl.org}
                    onChange={(e) => setNewTpl({ ...newTpl, org: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                  >
                    <option>South &amp; West Commercial Division</option>
                    <option>Industrial Manufacturing Corridor</option>
                    <option>Hospitality &amp; Transit Group</option>
                  </select>
                </div>
              </div>

              <div>
                <div style={{ fontSize: 11, fontWeight: 600, marginBottom: 6 }}>Included Equipment &amp; Subsystems</div>
                <div className="verticals-strip">
                  {TPL_EQUIPMENT_OPTIONS.map((eq) => (
                    <button
                      key={eq}
                      type="button"
                      className={`vertical-pill ${newTpl.equipmentList.includes(eq) ? 'active' : ''}`}
                      onClick={() => toggleTplEquip(eq)}
                    >
                      {eq}
                    </button>
                  ))}
                </div>
              </div>

              <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Comfort Window</label>
                  <input
                    type="text"
                    value={newTpl.comfortHours}
                    onChange={(e) => setNewTpl({ ...newTpl, comfortHours: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12 }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Unoccupied Setback</label>
                  <input
                    type="text"
                    value={newTpl.setbackHours}
                    onChange={(e) => setNewTpl({ ...newTpl, setbackHours: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12 }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Zone Cooling Setpoint</label>
                  <input
                    type="text"
                    value={newTpl.coolingSetpoint}
                    onChange={(e) => setNewTpl({ ...newTpl, coolingSetpoint: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12 }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>CHW Supply &amp; Safe CO₂</label>
                  <input
                    type="text"
                    value={`${newTpl.chwSupply} / ${newTpl.co2Limit}`}
                    onChange={(e) => setNewTpl({ ...newTpl, co2Limit: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12 }}
                  />
                </div>
              </div>

              <div className="analytics-3col" style={{ gap: 10, alignItems: 'end' }}>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Humidity Safe Band</label>
                  <input
                    type="text"
                    value={newTpl.humidityBand}
                    onChange={(e) => setNewTpl({ ...newTpl, humidityBand: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12 }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Schedules Count</label>
                  <input
                    type="number"
                    min="1"
                    max="25"
                    value={newTpl.schedules}
                    onChange={(e) => setNewTpl({ ...newTpl, schedules: Number(e.target.value) || 1 })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12 }}
                  />
                </div>
                <button type="submit" className="btn btn-primary" style={{ justifyContent: 'center' }}>
                  Save Full Template Configuration
                </button>
              </div>
            </form>
          )}

          <div className="table-toolbar">
            <div className="search-input-wrap">
              <Search size={14} className="search-icon" />
              <input
                type="text"
                className="search-input"
                value={tplSearch}
                onChange={(e) => setTplSearch(e.target.value)}
                placeholder="Search templates..."
              />
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Template Name</th>
                  <th>Equipment Types</th>
                  <th>Schedules</th>
                  <th>Organisation</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {templates.filter((t) => {
                  const q = tplSearch.trim().toLowerCase();
                  return !q || t.name.toLowerCase().includes(q) || t.category.toLowerCase().includes(q);
                }).map((t) => (
                  <tr
                    key={t.id}
                    className="meter-row-clickable"
                    onClick={() => { setSelectedTpl(t); setTplDetailTab('overview'); }}
                  >
                    <td>
                      <div style={{ fontWeight: 700 }}>{t.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        {t.category} • Start: {t.startDate}
                      </div>
                    </td>
                    <td style={{ fontSize: 12 }}>{t.equipment}</td>
                    <td className="mono" style={{ fontWeight: 700 }}>{t.schedules}</td>
                    <td>{t.org}</td>
                    <td>
                      <span className={`status-badge ${t.status === 'Published' ? 'online' : 'warn'}`}>
                        <CheckCircle2 size={11} /> {t.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* PAGE 4: KNOWLEDGE BASE & SOPs (NexRev Knowledge Base style) */}
      {activeSubPage === 'knowledge' && (() => {
        const q = kbSearch.trim().toLowerCase();
        const filteredKb = kbArticles.filter((a) => !q || a.title.toLowerCase().includes(q) || a.desc.toLowerCase().includes(q));
        const featuredKb = kbArticles.slice(0, 3);
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <section className="section-card" style={{ marginBottom: 0 }}>
              <div className="section-header" style={{ marginBottom: 12 }}>
                <div>
                  <div className="section-eyebrow">KNOWLEDGE BASE</div>
                  <h1 className="section-title" style={{ fontSize: 24, marginBottom: 2 }}>
                    Knowledge Base
                  </h1>
                  <p className="section-subtitle">
                    Guides, tutorials, and reference documentation for the Digisailor Smart BMS platform
                  </p>
                </div>
                <BookOpen size={22} color="#16a34a" />
              </div>

              <div className="search-input-wrap" style={{ width: '100%' }}>
                <Search size={14} className="search-icon" />
                <input
                  type="text"
                  className="search-input"
                  style={{ width: '100%' }}
                  value={kbSearch}
                  onChange={(e) => setKbSearch(e.target.value)}
                  placeholder="Search tutorials by title or description..."
                />
              </div>
            </section>

            {/* Featured Articles */}
            <section className="section-card" style={{ marginBottom: 0 }}>
              <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 12 }}>★ Featured Articles</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 14 }}>
                {featuredKb.map((a) => (
                  <div
                    key={`feat-${a.id}`}
                    className="phase-card"
                    style={{
                      padding: 16,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: 10,
                      background: '#f8fafc',
                    }}
                  >
                    <div>
                      <span className="status-badge info" style={{ fontSize: 11, marginBottom: 8 }}>{a.tag}</span>
                      <div style={{ fontWeight: 700, fontSize: 14.5, marginTop: 6 }}>{a.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4, lineHeight: 1.45 }}>{a.desc}</div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11.5, color: 'var(--text-muted)' }}>
                      <span>👁 {a.views}</span>
                      <span>→</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Tutorials Section */}
            <section className="section-card" style={{ marginBottom: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 17 }}>Tutorials</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                    <strong className="mono">{kbArticles.length}</strong> total •{' '}
                    <strong className="mono">{kbArticles.filter((x) => x.featured).length}</strong> featured •{' '}
                    <strong className="mono">{kbArticles.filter((x) => x.isNew).length}</strong> new •{' '}
                    <strong className="mono">1</strong> video
                  </div>
                </div>
                <button type="button" className="btn btn-primary" onClick={() => setShowAddTutorial((v) => !v)}>
                  + Add Tutorial
                </button>
              </div>

              {showAddTutorial && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newTutorial.title.trim()) return;
                    setKbArticles((prev) => [
                      {
                        id: `kb-${Date.now()}`,
                        title: newTutorial.title.trim(),
                        desc: newTutorial.desc.trim() || 'Step-by-step commissioning and operations guide.',
                        tag: newTutorial.tag,
                        level: newTutorial.level,
                        views: 1,
                        featured: false,
                        isNew: true,
                        author: 'Raj Sankaravadivel',
                      },
                      ...prev,
                    ]);
                    setNewTutorial({ title: '', desc: '', tag: 'Getting Started', level: 'beginner' });
                    setShowAddTutorial(false);
                  }}
                  className="phase-card"
                  style={{ display: 'grid', gridTemplateColumns: '1.5fr 2fr 1fr auto', gap: 8, marginBottom: 14, background: '#f8fafc' }}
                >
                  <input type="text" required placeholder="Tutorial title" value={newTutorial.title} onChange={(e) => setNewTutorial({ ...newTutorial, title: e.target.value })} style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }} />
                  <input type="text" placeholder="Short description" value={newTutorial.desc} onChange={(e) => setNewTutorial({ ...newTutorial, desc: e.target.value })} style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }} />
                  <select value={newTutorial.tag} onChange={(e) => setNewTutorial({ ...newTutorial, tag: e.target.value })} style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}>
                    <option>Getting Started</option>
                    <option>Hardware</option>
                    <option>Analytics</option>
                    <option>SOP</option>
                  </select>
                  <button type="submit" className="btn btn-primary">Save</button>
                </form>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 14 }}>
                {filteredKb.map((a) => (
                  <div
                    key={a.id}
                    className="phase-card"
                    style={{
                      padding: 16,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: 12,
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                        <BookOpen size={17} color="#2563eb" />
                        <div style={{ display: 'flex', gap: 6 }}>
                          {a.featured && <span className="status-badge warn" style={{ fontSize: 10.5 }}>Featured</span>}
                          {a.isNew && <span className="status-badge info" style={{ fontSize: 10.5 }}>New</span>}
                          <span className="status-badge online" style={{ fontSize: 10.5 }}>{a.level}</span>
                        </div>
                      </div>
                      <div style={{ fontWeight: 700, fontSize: 14.5 }}>{a.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 5, lineHeight: 1.45 }}>{a.desc}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 8 }}>
                        {a.tag} • {a.author}
                      </div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTop: '1px solid var(--border)', fontSize: 11.5, color: 'var(--text-muted)' }}>
                      <span>★ — &nbsp; {a.views} views</span>
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ padding: '2px 8px', fontSize: 11 }}
                        onClick={() => setKbArticles((prev) => prev.filter((x) => x.id !== a.id))}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        );
      })()}
      {/* PAGE 5: SENSORS ANALYTICS (NexRev Screenshot 14.14.37) */}
      {activeSubPage === 'sensors' && (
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
                  <Activity size={19} />
                </div>
                <div>
                  <div className="section-eyebrow">SENSOR FLEET TELEMETRY</div>
                  <h1 className="section-title" style={{ fontSize: 22, marginBottom: 0 }}>
                    Sensors Analytics
                  </h1>
                  <p className="section-subtitle">
                    Reporting health, measure types, and operational zone distribution across {sites.length} sites.
                  </p>
                </div>
              </div>
              <span className="status-badge online">● 26 / 27 Reporting</span>
            </div>
          </section>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: 12 }}>
            {[
              { title: 'Total Sensors', val: '27', sub: `4 types across ${sites.length} sites`, color: '#0d9488', bg: '#ccfbf1', icon: <Activity size={15} color="#0d9488" /> },
              { title: 'Active Rate', val: '96.3%', sub: '26 reporting / 27 total', color: '#16a34a', bg: '#dcfce7', icon: <Gauge size={15} color="#16a34a" /> },
              { title: 'Avg Reading', val: '23.6 °C', sub: 'Space Temp average', color: '#2563eb', bg: '#dbeafe', icon: <Thermometer size={15} color="#2563eb" /> },
              { title: 'Devices', val: '11', sub: 'Unique controllers', color: '#7c3aed', bg: '#ede9fe', icon: <Wifi size={15} color="#7c3aed" /> },
              { title: 'Stale Sensors', val: '1', sub: '3.7% of fleet (>24h)', color: '#d97706', bg: '#fef3c7', icon: <AlertTriangle size={15} color="#d97706" /> },
              { title: 'Operations', val: '7', sub: 'Areas of operations', color: '#16a34a', bg: '#dcfce7', icon: <Cpu size={15} color="#16a34a" /> },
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
              title="Sensor Type Distribution"
              subtitle="Registered sensor profiles"
              centerValue="27"
              centerLabel="Sensors"
              segments={[
                { label: 'temp_humidity', value: 14, color: '#2563eb' },
                { label: 'iaq_co2', value: 6, color: '#16a34a' },
                { label: 'power_meter', value: 4, color: '#f59e0b' },
                { label: 'water_flow', value: 3, color: '#0d9488' },
              ]}
            />
            <DonutChart
              title="Reading Status"
              subtitle="Last telemetry heartbeat"
              centerValue="96.3%"
              centerLabel="Active"
              segments={[
                { label: 'Active (<24h)', value: 26, color: '#16a34a' },
                { label: 'Stale (>24h)', value: 1, color: '#eab308' },
                { label: 'No Reading', value: 0, color: '#94a3b8' },
              ]}
            />
            <HorizontalBarList
              title="Measure Type Distribution"
              subtitle="Sensor Count by telemetry metric"
              maxValue={30}
              items={[
                { label: 'temperature', value: 27, color: '#2563eb' },
                { label: 'humidity', value: 18, color: '#0d9488' },
                { label: 'co2_ppm', value: 10, color: '#16a34a' },
                { label: 'kw_power', value: 11, color: '#f59e0b' },
              ]}
            />
          </section>

          <section style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 16 }}>
            <HorizontalBarList
              title="Sensors by Site (Top 10)"
              subtitle="Deployed telemetry sensors per site"
              maxValue={32}
              unit=" sensors"
              items={sites.slice(0, 6).map((s, idx) => ({
                label: s.siteName.split('—')[0].trim(),
                value: [27, 24, 21, 18, 16, 14][idx % 6],
                color: '#0d9488',
              }))}
            />
            <DonutChart
              title="Area of Operations"
              subtitle="Sensors mapped by facility zone"
              centerValue="7"
              centerLabel="Zones"
              segments={[
                { label: 'Operations Offices', value: 9, color: '#0d9488' },
                { label: 'Server Room', value: 4, color: '#2563eb' },
                { label: 'Executive Offices', value: 4, color: '#f97316' },
                { label: 'Conference Wing', value: 3, color: '#8b5cf6' },
                { label: 'Lobby & Retail', value: 3, color: '#16a34a' },
                { label: 'Chiller Plant', value: 2, color: '#eab308' },
                { label: 'Cafeteria / Atrium', value: 2, color: '#ec4899' },
              ]}
            />
          </section>

          {/* Sensor Network Section */}
          <section className="section-card" style={{ marginBottom: 0 }}>
            <div className="section-header" style={{ marginBottom: 14 }}>
              <div>
                <div className="section-eyebrow">SENSOR NETWORK</div>
                <h2 className="section-title" style={{ marginBottom: 2 }}>Sensor Network</h2>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Live sensor readings and network health
                </div>
              </div>
              <span className="status-badge online">● 29 / 29 Active</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 12, marginBottom: 18 }}>
              {[
                { label: 'Sites', val: sites.length, sub: '', bg: '#f8fafc', border: 'var(--border)', color: 'var(--text-primary)' },
                { label: 'Sensors', val: '29', sub: '', bg: '#f8fafc', border: 'var(--border)', color: 'var(--text-primary)' },
                { label: 'Devices', val: '8', sub: '', bg: '#f8fafc', border: 'var(--border)', color: 'var(--text-primary)' },
                { label: 'Active', val: '• 29', sub: '', bg: '#f0fdf4', border: '#bbf7d0', color: '#16a34a' },
                { label: 'Good Quality', val: '29', sub: '100%', bg: '#eff6ff', border: '#bfdbfe', color: '#2563eb' },
              ].map((c) => (
                <div
                  key={c.label}
                  style={{
                    padding: '14px 16px',
                    borderRadius: 10,
                    border: `1px solid ${c.border}`,
                    background: c.bg,
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginBottom: 6 }}>{c.label}</div>
                  <div className="mono" style={{ fontSize: 22, fontWeight: 800, color: c.color }}>{c.val}</div>
                  {c.sub && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{c.sub}</div>}
                </div>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: 16, marginBottom: 18 }}>
              <DonutChart
                title="SENSOR TYPES"
                subtitle="Active hardware profile"
                centerValue="29"
                centerLabel="sensors"
                segments={[{ label: 'Temp Humidity', value: 29, color: '#2563eb' }]}
              />

              <div className="phase-card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <div className="section-eyebrow" style={{ marginBottom: 10 }}>TOP AREAS</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {[
                      { name: 'Operations Offices', count: 12 },
                      { name: 'Server Room', count: 3 },
                      { name: 'Executive Offices', count: 3 },
                      { name: 'Laboratory', count: 3 },
                      { name: 'Tech Offices', count: 3 },
                      { name: 'Technology Offices', count: 3 },
                      { name: 'ManagersOfficeHVAC', count: 1 },
                      { name: 'StockRoomHVAC', count: 1 },
                    ].map((a) => (
                      <div key={a.name} style={{ display: 'grid', gridTemplateColumns: '150px 1fr 28px', alignItems: 'center', gap: 10, fontSize: 12 }}>
                        <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{a.name}</span>
                        <div style={{ height: 7, borderRadius: 999, background: '#e2e8f0', overflow: 'hidden' }}>
                          <div style={{ width: `${(a.count / 12) * 100}%`, height: '100%', background: '#2563eb', borderRadius: 999 }} />
                        </div>
                        <span className="mono" style={{ textAlign: 'right', fontWeight: 700 }}>{a.count}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
                  <div className="section-eyebrow" style={{ marginBottom: 8 }}>NETWORK HEALTH</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12.5 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Active sensors</span>
                      <strong className="mono">29 / 29 (100%)</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Good quality</span>
                      <strong className="mono">29 / 29 (100%)</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Avg battery</span>
                      <strong className="mono" style={{ color: '#16a34a' }}>3.06V</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Total readings</span>
                      <strong className="mono">162,742</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <div className="section-eyebrow" style={{ marginBottom: 0 }}>RECENT READINGS</div>
                <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>15 of 29 sensors</span>
              </div>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Area</th>
                    <th>Type</th>
                    <th>Primary</th>
                    <th>Humidity</th>
                    <th>Battery</th>
                    <th>Status</th>
                    <th>Site</th>
                    <th style={{ textAlign: 'right' }}>Last seen</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { area: 'Laboratory', temp: '24.8 °C', hum: '46.2%', batt: 3.06, site: vertical.siteName, seen: '1m ago' },
                    { area: 'Executive Offices', temp: '23.4 °C', hum: '48.0%', batt: 3.26, site: vertical.siteName, seen: '1m ago' },
                    { area: 'Operations Offices', temp: '24.1 °C', hum: '49.8%', batt: 3.01, site: vertical.siteName, seen: '1m ago' },
                    { area: 'Server Room', temp: '20.5 °C', hum: '42.5%', batt: 3.18, site: vertical.siteName, seen: '1m ago' },
                    { area: 'Tech Offices', temp: '23.9 °C', hum: '47.1%', batt: 3.09, site: vertical.siteName, seen: '2m ago' },
                  ].map((r, idx) => (
                    <tr key={`${r.area}-${idx}`}>
                      <td style={{ fontWeight: 600 }}>{r.area}</td>
                      <td>
                        <span className="status-badge" style={{ background: '#f0fdf4', color: '#166534', borderColor: '#bbf7d0', fontSize: 11 }}>
                          temp humidity
                        </span>
                      </td>
                      <td className="mono" style={{ color: '#d97706', fontWeight: 700 }}>{r.temp}</td>
                      <td className="mono">{r.hum}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div style={{ width: 42, height: 6, borderRadius: 999, background: '#e2e8f0', overflow: 'hidden' }}>
                            <div style={{ width: `${Math.min(100, (r.batt / 3.3) * 100)}%`, height: '100%', background: '#16a34a' }} />
                          </div>
                          <span className="mono" style={{ fontSize: 12, color: '#16a34a', fontWeight: 600 }}>{r.batt.toFixed(2)}V</span>
                        </div>
                      </td>
                      <td><span className="status-badge online">• active</span></td>
                      <td style={{ fontSize: 12 }}>{r.site.split('—')[0].trim()}</td>
                      <td className="mono" style={{ textAlign: 'right', fontSize: 12, color: 'var(--text-muted)' }}>{r.seen}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {activeSubPage === 'portfolio' && (() => {
        const portfolioSites = sites.slice(0, 10).map((s, idx) => {
          const extra = SITE_EXTRA[s.id] || { code: `DIGI-00${idx + 1}`, health: 'Good' };
          const kwhToday = Math.round((s.kpis?.powerKw || 240) * 18.4);
          const hvacRuntime = (18.5 + ((idx * 1.7) % 5.5)).toFixed(1);
          const trendVal = (-(4.2 + ((idx * 3.1) % 14.5))).toFixed(1);
          return { ...s, code: extra.code, kwhToday, hvacRuntime, trendVal };
        });
        const totalKwhToday = portfolioSites.reduce((acc, s) => acc + s.kwhToday, 0);
        const totalHvacUnits = (HVAC_CHILLERS.length + HVAC_AHUS.length) * sites.length;
        const totalMeters = ENERGY_METERS_DETAILED.length * sites.length;

        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
                Portfolio Overview
              </h1>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 3 }}>
                Manage all your locations and equipment
              </div>
            </div>

            <section
              className="section-card"
              style={{
                marginBottom: 0,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 20,
                padding: '18px 24px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    background: '#ecfdf5',
                    border: '1px solid #bbf7d0',
                    display: 'grid',
                    placeItems: 'center',
                    color: '#15803d',
                  }}
                >
                  <MapIcon size={20} />
                </div>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>
                    Total Portfolio Overview
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                    Manage all your locations and equipment in one place
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 36, flexWrap: 'wrap' }}>
                <div style={{ textAlign: 'center' }}>
                  <div className="mono" style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-primary)' }}>
                    {sites.length}
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Total Locations</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div className="mono" style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-primary)' }}>
                    {totalKwhToday.toLocaleString('en-IN')}
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Total kWh Today</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div className="mono" style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-primary)' }}>
                    {totalHvacUnits}
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>HVAC Units</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div className="mono" style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-primary)' }}>
                    {totalMeters}
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Electric Meters</div>
                </div>
              </div>
            </section>

            <section className="section-card" style={{ marginBottom: 0 }}>
              <div className="section-header" style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <MapPin size={17} color="#15803d" />
                  <h2 className="section-title" style={{ marginBottom: 0 }}>Site Usage Overview - Top 10</h2>
                </div>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Click any site to inspect details</span>
              </div>

              <table className="data-table">
                <thead>
                  <tr>
                    <th style={{ width: 70 }}>RANK</th>
                    <th>SITE NAME</th>
                    <th style={{ textAlign: 'right' }}>ENERGY USAGE</th>
                    <th style={{ textAlign: 'right' }}>HVAC RUNTIME</th>
                    <th>STATUS</th>
                    <th style={{ textAlign: 'right' }}>TREND</th>
                  </tr>
                </thead>
                <tbody>
                  {portfolioSites.map((s, idx) => (
                    <tr
                      key={s.id}
                      className="meter-row-clickable"
                      onClick={() => {
                        onSelectVertical?.(s.id);
                        setInspectedSiteId(s.id);
                        setSiteViewMode('detail');
                        onNavigateTab?.('fleet', 'sites');
                      }}
                    >
                      <td>
                        <span
                          className="mono"
                          style={{
                            width: 24,
                            height: 24,
                            borderRadius: '50%',
                            background: '#dcfce7',
                            color: '#166534',
                            fontWeight: 700,
                            fontSize: 12,
                            display: 'inline-grid',
                            placeItems: 'center',
                          }}
                        >
                          {idx + 1}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div
                            style={{
                              width: 30,
                              height: 30,
                              borderRadius: 8,
                              background: '#eff6ff',
                              color: '#1d4ed8',
                              display: 'grid',
                              placeItems: 'center',
                              flexShrink: 0,
                            }}
                          >
                            <MapPin size={14} />
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                              {s.code}_{s.siteName}
                            </div>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.label}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div className="mono" style={{ fontWeight: 700 }}>{s.kwhToday.toLocaleString('en-IN')}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>kWh today</div>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div className="mono" style={{ fontWeight: 700 }}>{s.hvacRuntime}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>hours</div>
                      </td>
                      <td>
                        <span className="status-badge online">Active</span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <span className="mono" style={{ color: '#16a34a', fontWeight: 700 }}>
                          ↘ {s.trendVal}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </div>
        );
      })()}
    </div>
  );
}

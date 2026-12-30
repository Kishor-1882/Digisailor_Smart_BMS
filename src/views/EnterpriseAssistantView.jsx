import React, { useState } from 'react';
import {
  BellRing,
  Zap,
  Map,
  CheckCircle2,
  Sliders,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  Search,
  Layers,
  Building2,
  Info,
  Check,
  Upload,
} from 'lucide-react';
import Pagination from '../components/Pagination';
import { ALARM_ASSISTANT_RULES, NEXREV_TEMPLATES, TARGET_VERTICALS } from '../data/bmsData';

export default function EnterpriseAssistantView({
  vertical,
  activeSubPage = 'alarm-assistant',
}) {
  const [rules, setRules] = useState(
    ALARM_ASSISTANT_RULES.map((r, idx) => ({
      ...r,
      desc:
        idx === 0
          ? 'Sustained off-hours power baseload exceeds 30-day average'
          : idx === 1
          ? 'Condenser approach temperature exceeds 3.5 °C design limit'
          : idx === 2
          ? 'Zone CO₂ remains above 900 ppm for 15+ minutes'
          : 'Unexpected domestic water flow during 01:00–05:00 window',
      controlArea: idx === 1 ? 'Chiller Plant' : idx === 2 ? 'Conference Wing' : 'Facility-Wide',
      instances: [12, 4, 18, 6][idx] || 4,
      telemetry: ['Power Demand (kW)', 'Condenser Temp', 'CO₂ (ppm)', 'Water Flow (L/min)'][idx] || 'Telemetry',
      deviceType: ['Energy Meter', 'HVAC / Chiller', 'IAQ Sensor', 'Water Riser'][idx] || 'Sensor',
    }))
  );
  const [showNewRule, setShowNewRule] = useState(false);
  const [newRule, setNewRule] = useState({
    name: '',
    desc: '',
    controlArea: 'Operations Floors',
    telemetry: 'Space Temp (°C)',
    operator: '>',
    threshold: '26',
    durationMins: '15',
    severity: 'High',
    deviceType: 'HVAC / Chiller',
    notify: 'Chief Engineer + Asset 360',
  });
  const [adrArmed, setAdrArmed] = useState(true);
  const [adrConfigs, setAdrConfigs] = useState([
    {
      id: 'ADR-01',
      name: 'Peak Grid Curtailment — Commercial',
      desc: 'Automated +1.0 °C drift & BESS dispatch during utility DR events',
      org: 'South & West Commercial Division',
      provider: 'OpenADR 2.0b / DISCOM',
      eligibleSites: 4,
      sequenceType: 'temperatureDrift',
      siteOverrides: 0,
      areaOverrides: 1,
    },
    {
      id: 'ADR-02',
      name: 'Industrial Demand Response Tier-1',
      desc: 'Non-critical HVAC & lighting shed on utility curtailment signal',
      org: 'Industrial Manufacturing Corridor',
      provider: 'Utility Automated DR',
      eligibleSites: 3,
      sequenceType: 'stagedLoadShed',
      siteOverrides: 1,
      areaOverrides: 0,
    },
  ]);
  const [showNewAdr, setShowNewAdr] = useState(false);
  const [newAdr, setNewAdr] = useState({
    name: '',
    desc: '',
    org: 'South & West Commercial Division',
    provider: 'OpenADR 2.0b / DISCOM',
    eligibleSites: 4,
    sequenceType: 'temperatureDrift',
  });
  const [demandLimitKw, setDemandLimitKw] = useState(vertical.kpis.peakKw);
  const [dlConfigs, setDlConfigs] = useState([
    {
      id: 'DL-01',
      name: 'Sales Floor & Lobby',
      desc: 'Sales floor and main lobby peak demand drift configuration',
      customer: 'South & West Commercial Division',
      participatingSites: 1,
      sequenceType: 'temperatureDrift',
      siteOverrides: 0,
      areaOverrides: 3,
    },
    {
      id: 'DL-02',
      name: 'Chiller & Production Peak Guard',
      desc: 'Automated peak demand limiting across chiller plant & BESS',
      customer: 'Industrial Manufacturing Corridor',
      participatingSites: 2,
      sequenceType: 'temperatureDrift',
      siteOverrides: 1,
      areaOverrides: 2,
    },
  ]);
  const [dlPage, setDlPage] = useState(1);
  const [fpTemplates, setFpTemplates] = useState([
    {
      id: 'FP-01',
      name: 'DS-BLR-01 — Floorplan',
      subtitle: 'Main IT Tower & Chiller Roof',
      customer: 'South & West Commercial Division',
      site: 'BLR_ITPark_01',
      buildingTemplate: 'IT Park — Default Smart BMS Framework',
      floors: 3,
      modifiedDate: '12/18/2026',
    },
    {
      id: 'FP-02',
      name: 'DS-CHE-02 — Floorplan',
      subtitle: 'Assembly & Cleanroom Bays',
      customer: 'Industrial Manufacturing Corridor',
      site: 'CHE_Plant_02',
      buildingTemplate: 'Industrial Chiller & AHU Optimization',
      floors: 2,
      modifiedDate: '12/15/2026',
    },
    {
      id: 'FP-03',
      name: 'DS-MUM-03 — Floorplan',
      subtitle: 'Lobby, Retail & Guest Floors',
      customer: 'Hospitality & Transit Group',
      site: 'MUM_Hotel_03',
      buildingTemplate: 'Hospitality Guestroom & Lobby Comfort',
      floors: 4,
      modifiedDate: '12/10/2026',
    },
    {
      id: 'FP-04',
      name: 'DS-HYD-04 — Floorplan',
      subtitle: 'ICU & Diagnostic Wing',
      customer: 'South & West Commercial Division',
      site: 'HYD_Health_04',
      buildingTemplate: 'Healthcare IAQ & Positive Pressure',
      floors: 2,
      modifiedDate: '12/04/2026',
    },
    {
      id: 'FP-05',
      name: 'DS-PUN-05 — Floorplan',
      subtitle: 'Cold Storage & Loading Dock',
      customer: 'Industrial Manufacturing Corridor',
      site: 'PUN_Logistics_05',
      buildingTemplate: 'Warehouse & Dock Peak Shaving',
      floors: 1,
      modifiedDate: '11/28/2026',
    },
    {
      id: 'FP-06',
      name: 'DS-DEL-06 — Floorplan',
      subtitle: 'Terminal Concourse & Baggage',
      customer: 'Hospitality & Transit Group',
      site: 'DEL_Transit_06',
      buildingTemplate: 'Transit Hub Demand-Controlled Ventilation',
      floors: 2,
      modifiedDate: '11/20/2026',
    },
  ]);
  const [fpSearch, setFpSearch] = useState('');
  const [fpSortBy, setFpSortBy] = useState('name');
  const [fpPage, setFpPage] = useState(1);
  const [showNewFp, setShowNewFp] = useState(false);
  const [fpWizardStep, setFpWizardStep] = useState(1);
  const [fpWizardMode, setFpWizardMode] = useState('create');
  const [activeFloorIdx, setActiveFloorIdx] = useState(0);
  const [placingPinMode, setPlacingPinMode] = useState(false);
  const [selectedPinIdx, setSelectedPinIdx] = useState(null);
  const [selectedFp, setSelectedFp] = useState(null);
  const [newFp, setNewFp] = useState({
    id: null,
    name: '',
    subtitle: '',
    customer: 'South & West Commercial Division',
    site: vertical.siteName,
    buildingTemplate: NEXREV_TEMPLATES[0]?.name || 'IT Park — Default Smart BMS Framework',
    floors: 2,
    floorZones: [
      {
        floor: 'Floor 1',
        zone: 'Zone A • Lobby & Retail',
        assets: 'AHU-01, LTG-01, MDB-03',
        imageUrl: '',
        pins: [
          { id: 'AHU-01', area: 'Main Lobby', x: 26, y: 66 },
          { id: 'LTG-01', area: 'Retail & Reception', x: 34, y: 46 },
          { id: 'MDB-03', area: 'Center Core', x: 52, y: 38 },
          { id: 'CH-01', area: 'Plant Bay', x: 74, y: 32 },
        ],
      },
      {
        floor: 'Floor 2',
        zone: 'Zone B • Operations Wing',
        assets: 'AHU-02, AHU-03, LTG-02',
        imageUrl: '',
        pins: [
          { id: 'AHU-02', area: 'North Wing', x: 32, y: 42 },
          { id: 'AHU-03', area: 'South Wing', x: 64, y: 52 },
          { id: 'IAQ-04', area: 'Conference Room', x: 48, y: 62 },
        ],
      },
    ],
  });

  const openCreateFpWizard = () => {
    setFpWizardMode('create');
    setFpWizardStep(1);
    setActiveFloorIdx(0);
    setPlacingPinMode(false);
    setSelectedPinIdx(null);
    setNewFp({
      id: null,
      name: '',
      subtitle: '',
      customer: 'South & West Commercial Division',
      site: vertical.siteName,
      buildingTemplate: NEXREV_TEMPLATES[0]?.name || 'IT Park — Default Smart BMS Framework',
      floors: 2,
      floorZones: [
        {
          floor: 'Floor 1',
          zone: 'Zone A • Lobby & Retail',
          assets: 'AHU-01, LTG-01, MDB-03',
          imageUrl: '',
          pins: [
            { id: 'AHU-01', area: 'Main Lobby', x: 26, y: 66 },
            { id: 'LTG-01', area: 'Retail & Reception', x: 34, y: 46 },
            { id: 'MDB-03', area: 'Center Core', x: 52, y: 38 },
            { id: 'CH-01', area: 'Plant Bay', x: 74, y: 32 },
          ],
        },
        {
          floor: 'Floor 2',
          zone: 'Zone B • Operations Wing',
          assets: 'AHU-02, AHU-03, LTG-02',
          imageUrl: '',
          pins: [
            { id: 'AHU-02', area: 'North Wing', x: 32, y: 42 },
            { id: 'AHU-03', area: 'South Wing', x: 64, y: 52 },
            { id: 'IAQ-04', area: 'Conference Room', x: 48, y: 62 },
          ],
        },
      ],
    });
    setShowNewFp(true);
  };

  const openViewFpWizard = (f) => {
    setSelectedFp(f);
    setFpWizardMode('view');
    setFpWizardStep(1);
    setActiveFloorIdx(0);
    setPlacingPinMode(false);
    setSelectedPinIdx(null);
    setNewFp({
      id: f.id,
      name: f.name,
      subtitle: f.subtitle || '',
      customer: f.customer,
      site: f.site,
      buildingTemplate: f.buildingTemplate,
      floors: f.floors,
      floorZones: Array.from({ length: f.floors }, (_, i) => ({
        floor: `Floor ${i + 1}`,
        zone: i === 0 ? 'Zone A • Lobby & Retail' : i === 1 ? 'Zone B • Operations Floors' : `Zone ${String.fromCharCode(65 + i)} • Expansion Wing`,
        assets: i === 0 ? 'AHU-01, LTG-01, MDB-03' : 'AHU-02, AHU-03, LTG-02',
        imageUrl: '',
        pins:
          i === 0
            ? [
                { id: 'AHU-01', area: 'Main Lobby', x: 26, y: 66 },
                { id: 'LTG-01', area: 'Retail & Reception', x: 34, y: 46 },
                { id: 'MDB-03', area: 'Center Core', x: 52, y: 38 },
                { id: 'CH-01', area: 'Plant Bay', x: 74, y: 32 },
              ]
            : [
                { id: 'AHU-02', area: 'North Wing', x: 32, y: 42 },
                { id: 'AHU-03', area: 'South Wing', x: 64, y: 52 },
              ],
      })),
    });
    setShowNewFp(true);
  };

  const handleSaveFpWizard = () => {
    if (!newFp.name.trim()) return;
    if (fpWizardMode === 'view' && newFp.id) {
      setFpTemplates((prev) =>
        prev.map((item) =>
          item.id === newFp.id
            ? {
                ...item,
                name: newFp.name,
                subtitle: newFp.subtitle,
                customer: newFp.customer,
                site: newFp.site,
                buildingTemplate: newFp.buildingTemplate,
                floors: newFp.floorZones.length,
                modifiedDate: '12/30/2026',
              }
            : item
        )
      );
    } else {
      setFpTemplates((prev) => [
        {
          id: `FP-0${prev.length + 1}`,
          name: newFp.name,
          subtitle: newFp.subtitle,
          customer: newFp.customer,
          site: newFp.site,
          buildingTemplate: newFp.buildingTemplate,
          floors: newFp.floorZones.length,
          modifiedDate: '12/30/2026',
        },
        ...prev,
      ]);
    }
    setShowNewFp(false);
  };

  const filteredFp = fpTemplates
    .filter((f) => {
      const q = fpSearch.trim().toLowerCase();
      return (
        !q ||
        f.name.toLowerCase().includes(q) ||
        f.customer.toLowerCase().includes(q) ||
        f.site.toLowerCase().includes(q) ||
        f.buildingTemplate.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (fpSortBy === 'floors') return b.floors - a.floors;
      if (fpSortBy === 'date') return b.modifiedDate.localeCompare(a.modifiedDate);
      return a.name.localeCompare(b.name);
    });
  const [showDlForm, setShowDlForm] = useState(false);
  const [editingDlId, setEditingDlId] = useState(null);
  const [dlForm, setDlForm] = useState({
    name: '',
    desc: '',
    customer: 'South & West Commercial Division',
    participatingSites: 1,
    sequenceType: 'temperatureDrift',
    siteOverrides: 0,
    areaOverrides: 0,
  });

  const handleOpenNewDl = () => {
    setEditingDlId(null);
    setDlForm({
      name: '',
      desc: '',
      customer: 'South & West Commercial Division',
      participatingSites: 1,
      sequenceType: 'temperatureDrift',
      siteOverrides: 0,
      areaOverrides: 0,
    });
    setShowDlForm((v) => !v);
  };

  const handleEditDl = (cfg) => {
    setEditingDlId(cfg.id);
    setDlForm({
      name: cfg.name,
      desc: cfg.desc,
      customer: cfg.customer,
      participatingSites: cfg.participatingSites,
      sequenceType: cfg.sequenceType,
      siteOverrides: cfg.siteOverrides,
      areaOverrides: cfg.areaOverrides,
    });
    setShowDlForm(true);
  };

  const handleDeleteDl = (id) => {
    setDlConfigs((prev) => prev.filter((c) => c.id !== id));
  };

  const handleSaveDl = (e) => {
    e.preventDefault();
    if (!dlForm.name.trim()) return;
    if (editingDlId) {
      setDlConfigs((prev) =>
        prev.map((c) => (c.id === editingDlId ? { ...c, ...dlForm } : c))
      );
    } else {
      setDlConfigs((prev) => [
        {
          id: `DL-0${prev.length + 1}`,
          ...dlForm,
          desc: dlForm.desc || 'Demand limiting configuration',
        },
        ...prev,
      ]);
    }
    setShowDlForm(false);
    setEditingDlId(null);
  };

  const handleAddAdr = (e) => {
    e.preventDefault();
    if (!newAdr.name.trim()) return;
    setAdrConfigs((prev) => [
      {
        id: `ADR-0${prev.length + 1}`,
        ...newAdr,
        desc: newAdr.desc || 'Automated demand response sequence',
        siteOverrides: 0,
        areaOverrides: 0,
      },
      ...prev,
    ]);
    setNewAdr({
      name: '',
      desc: '',
      org: 'South & West Commercial Division',
      provider: 'OpenADR 2.0b / DISCOM',
      eligibleSites: 4,
      sequenceType: 'temperatureDrift',
    });
    setShowNewAdr(false);
  };

  const toggleRule = (id) => {
    setRules((prev) => prev.map((r) => (r.id === id ? { ...r, active: !r.active } : r)));
  };

  const handleAddRule = (e) => {
    e.preventDefault();
    if (!newRule.name.trim()) return;
    const conditionSummary = `${newRule.telemetry} ${newRule.operator} ${newRule.threshold} for ${newRule.durationMins} mins (${newRule.severity})`;
    setRules((prev) => [
      {
        id: `ALM-R${prev.length + 1}`,
        name: `${newRule.name} (${newRule.operator} ${newRule.threshold})`,
        desc: newRule.desc || conditionSummary,
        target: newRule.controlArea,
        controlArea: newRule.controlArea,
        instances: 1,
        telemetry: newRule.telemetry,
        deviceType: newRule.deviceType,
        notify: newRule.notify,
        active: true,
      },
      ...prev,
    ]);
    setNewRule({
      name: '',
      desc: '',
      controlArea: 'Operations Floors',
      telemetry: 'Space Temp (°C)',
      operator: '>',
      threshold: '26',
      durationMins: '15',
      severity: 'High',
      deviceType: 'HVAC / Chiller',
      notify: 'Chief Engineer + Asset 360',
    });
    setShowNewRule(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <section className="section-card">
        <div className="section-header" style={{ marginBottom: 0 }}>
          <div>
            <div className="section-eyebrow">ENTERPRISE ASSISTANT</div>
            <h1 className="section-title" style={{ fontSize: 25 }}>
              {activeSubPage === 'alarm-assistant' && 'Alarm Assistant — Automated Rules & Escalation'}
              {activeSubPage === 'adr-assistant' && 'ADR Assistant — Automated Demand Response'}
              {activeSubPage === 'demand-limiting' && 'Demand Limiting Assistant — Peak Guard'}
              {activeSubPage === 'floor-plan' && 'Floor Plan Assistant — Zone & Template Mapping'}
            </h1>
            <p className="section-subtitle">
              Configure automated rules, demand-limiting safeguards, and floor-plan zone assignments for {vertical.siteName}.
            </p>
          </div>
          <span className="status-badge online">● {vertical.label}</span>
        </div>
      </section>

      {activeSubPage === 'alarm-assistant' && (
        <section className="section-card">
          <div className="section-header">
            <div>
              <div className="section-eyebrow">ALARM RULES &amp; TEMPLATES</div>
              <h2 className="section-title">Active Escalation Policies ({rules.length})</h2>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setShowNewRule((v) => !v)}
            >
              <Plus size={14} /> New Alarm Rule
            </button>
          </div>

          {showNewRule && (
            <form
              onSubmit={handleAddRule}
              className="phase-card"
              style={{ marginBottom: 16, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, alignItems: 'end' }}
            >
              <div>
                <label style={{ fontSize: 11, fontWeight: 600 }}>Rule / Template Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. High Zone Temp (> 26 °C)"
                  value={newRule.name}
                  onChange={(e) => setNewRule({ ...newRule, name: e.target.value })}
                  style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                />
              </div>
              <div>
                <label style={{ fontSize: 11, fontWeight: 600 }}>Description</label>
                <input
                  type="text"
                  placeholder="Sustained duration or condition..."
                  value={newRule.desc}
                  onChange={(e) => setNewRule({ ...newRule, desc: e.target.value })}
                  style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                />
              </div>
              <div>
                <label style={{ fontSize: 11, fontWeight: 600 }}>Control Area</label>
                <input
                  type="text"
                  value={newRule.controlArea}
                  onChange={(e) => setNewRule({ ...newRule, controlArea: e.target.value })}
                  style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                />
              </div>
              <div>
                <label style={{ fontSize: 11, fontWeight: 600 }}>Telemetry Signal</label>
                <select
                  value={newRule.telemetry}
                  onChange={(e) => setNewRule({ ...newRule, telemetry: e.target.value })}
                  style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                >
                  <option>Space Temp (°C)</option>
                  <option>Supply Temp (°C)</option>
                  <option>Power Demand (kW)</option>
                  <option>CO₂ (ppm)</option>
                  <option>Water Flow (L/min)</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: 11, fontWeight: 600 }}>Condition &amp; Threshold</label>
                <div style={{ display: 'flex', gap: 6 }}>
                  <select
                    value={newRule.operator}
                    onChange={(e) => setNewRule({ ...newRule, operator: e.target.value })}
                    style={{ width: 62, padding: '7px 6px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                  >
                    <option value=">">&gt;</option>
                    <option value="<">&lt;</option>
                    <option value="=">=</option>
                  </select>
                  <input
                    type="number"
                    step="0.1"
                    value={newRule.threshold}
                    onChange={(e) => setNewRule({ ...newRule, threshold: e.target.value })}
                    placeholder="Value"
                    style={{ flex: 1, padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                  />
                </div>
              </div>
              <div>
                <label style={{ fontSize: 11, fontWeight: 600 }}>Sustained Duration (mins)</label>
                <input
                  type="number"
                  min="1"
                  max="240"
                  value={newRule.durationMins}
                  onChange={(e) => setNewRule({ ...newRule, durationMins: e.target.value })}
                  style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                />
              </div>
              <div>
                <label style={{ fontSize: 11, fontWeight: 600 }}>Severity &amp; Notification Route</label>
                <div style={{ display: 'flex', gap: 6 }}>
                  <select
                    value={newRule.severity}
                    onChange={(e) => setNewRule({ ...newRule, severity: e.target.value })}
                    style={{ width: 95, padding: '7px 6px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                  >
                    <option>Critical</option>
                    <option>High</option>
                    <option>Medium</option>
                  </select>
                  <select
                    value={newRule.notify}
                    onChange={(e) => setNewRule({ ...newRule, notify: e.target.value })}
                    style={{ flex: 1, padding: '7px 8px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12 }}
                  >
                    <option>Chief Engineer + Asset 360</option>
                    <option>Email + Mobile + BMS</option>
                    <option>Facility Operator</option>
                    <option>Plumbing + Asset 360</option>
                  </select>
                </div>
              </div>
              <div>
                <label style={{ fontSize: 11, fontWeight: 600 }}>Device Type</label>
                <select
                  value={newRule.deviceType}
                  onChange={(e) => setNewRule({ ...newRule, deviceType: e.target.value })}
                  style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                >
                  <option>HVAC / Chiller</option>
                  <option>Energy Meter</option>
                  <option>IAQ Sensor</option>
                  <option>Water Riser</option>
                </select>
              </div>
              <button type="submit" className="btn btn-primary" style={{ justifyContent: 'center' }}>
                Save Alarm Rule
              </button>
            </form>
          )}

          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Template / Rule</th>
                  <th>Control Area</th>
                  <th>Active Instances</th>
                  <th>Telemetry</th>
                  <th>Device Type</th>
                  <th>Notification Route</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {rules.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{r.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        <span className="mono">{r.id}</span> • {r.desc}
                      </div>
                    </td>
                    <td>{r.controlArea}</td>
                    <td className="mono" style={{ fontWeight: 700 }}>{r.instances}</td>
                    <td><span className="status-badge online">{r.telemetry}</span></td>
                    <td>{r.deviceType}</td>
                    <td style={{ fontSize: 12 }}>{r.notify}</td>
                    <td>
                      <button
                        type="button"
                        className={`ack-btn ${r.active ? 'done' : ''}`}
                        onClick={() => toggleRule(r.id)}
                      >
                        {r.active ? '● Active' : '○ Paused'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeSubPage === 'adr-assistant' && (
        <>
          <section className="ops-grid">
            <div className="section-card">
              <div className="section-header">
                <div>
                  <div className="section-eyebrow">AUTOMATED DEMAND RESPONSE (OpenADR / Utility Signal)</div>
                  <h2 className="section-title">Grid Curtailment Readiness</h2>
                </div>
                <Zap size={20} color="#16a34a" />
              </div>
              <div className="hero-site-specs" style={{ gap: 12 }}>
                <div className="phase-card">
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Curtailment Capacity</div>
                  <div className="mono" style={{ fontSize: 20, fontWeight: 800 }}>110 kW</div>
                  <div style={{ fontSize: 11.5, color: 'var(--accent-strong)' }}>HVAC + Non-Critical Lighting</div>
                </div>
                <div className="phase-card">
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>BESS Dispatch Ready</div>
                  <div className="mono" style={{ fontSize: 20, fontWeight: 800 }}>42 kW</div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>76% SoC available</div>
                </div>
              </div>
              <button
                type="button"
                className={`btn ${adrArmed ? 'btn-primary' : 'btn-outline'}`}
                style={{ marginTop: 14 }}
                onClick={() => setAdrArmed((v) => !v)}
              >
                <CheckCircle2 size={15} /> {adrArmed ? 'ADR Event Response Armed' : 'ADR Response Disarmed'}
              </button>
            </div>
            <div className="section-card">
              <div className="section-header">
                <div>
                  <div className="section-eyebrow">SAFEGUARDS</div>
                  <h2 className="section-title">Commissioned Shed Priority</h2>
                </div>
              </div>
              <div className="event-list">
                <div className="event-row info"><div><div className="event-title">Tier 1: Perimeter &amp; Signage Lighting (-18 kW)</div><div className="event-meta">Zero occupant comfort impact</div></div></div>
                <div className="event-row info"><div><div className="event-title">Tier 2: BESS Peak Discharge (-42 kW)</div><div className="event-meta">Automated inverter sync</div></div></div>
                <div className="event-row ai"><div><div className="event-title">Tier 3: Chiller Setpoint +1.0 °C Offset (-50 kW)</div><div className="event-meta">Within ASHRAE comfort &amp; life-safety interlocks</div></div></div>
              </div>
            </div>
          </section>

          <section className="section-card">
            <div className="section-header">
              <div>
                <div className="section-eyebrow">ADR CONFIGURATIONS</div>
                <h2 className="section-title">Active Demand Response Programs ({adrConfigs.length})</h2>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setShowNewAdr((v) => !v)}
              >
                <Plus size={14} /> New ADR Configuration
              </button>
            </div>

            {showNewAdr && (
              <form
                onSubmit={handleAddAdr}
                className="phase-card"
                style={{ marginBottom: 16, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, alignItems: 'end' }}
              >
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Configuration Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Summer Peak DR Event"
                    value={newAdr.name}
                    onChange={(e) => setNewAdr({ ...newAdr, name: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Description</label>
                  <input
                    type="text"
                    placeholder="Curtailment sequence details..."
                    value={newAdr.desc}
                    onChange={(e) => setNewAdr({ ...newAdr, desc: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Organization</label>
                  <select
                    value={newAdr.org}
                    onChange={(e) => setNewAdr({ ...newAdr, org: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                  >
                    <option>South &amp; West Commercial Division</option>
                    <option>Industrial Manufacturing Corridor</option>
                    <option>Hospitality &amp; Transit Group</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>DR Provider</label>
                  <select
                    value={newAdr.provider}
                    onChange={(e) => setNewAdr({ ...newAdr, provider: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                  >
                    <option>OpenADR 2.0b / DISCOM</option>
                    <option>Utility Automated DR</option>
                    <option>Grid Aggregator API</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Sequence Type</label>
                  <select
                    value={newAdr.sequenceType}
                    onChange={(e) => setNewAdr({ ...newAdr, sequenceType: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                  >
                    <option value="temperatureDrift">temperatureDrift (+1.0 °C)</option>
                    <option value="stagedLoadShed">stagedLoadShed</option>
                    <option value="bessPeakDispatch">bessPeakDispatch</option>
                  </select>
                </div>
                <button type="submit" className="btn btn-primary" style={{ justifyContent: 'center' }}>
                  Save ADR Configuration
                </button>
              </form>
            )}

            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Configuration Name</th>
                    <th>Organization</th>
                    <th>Provider</th>
                    <th>Eligible Sites</th>
                    <th>Sequence Type</th>
                    <th>Site Overrides</th>
                    <th>Area Overrides</th>
                  </tr>
                </thead>
                <tbody>
                  {adrConfigs.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <div style={{ fontWeight: 700 }}>{c.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{c.desc}</div>
                      </td>
                      <td>{c.org}</td>
                      <td>{c.provider}</td>
                      <td className="mono" style={{ fontWeight: 700 }}>{c.eligibleSites}</td>
                      <td><span className="status-badge online mono">{c.sequenceType}</span></td>
                      <td className="mono">{c.siteOverrides}</td>
                      <td className="mono">{c.areaOverrides}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {activeSubPage === 'demand-limiting' && (
        <>
          <section className="section-card">
            <div className="section-header">
              <div>
                <div className="section-eyebrow">PEAK DEMAND GUARD</div>
                <h2 className="section-title">Demand Limiting Threshold</h2>
              </div>
              <Sliders size={20} color="#16a34a" />
            </div>
            <div className="phase-card" style={{ maxWidth: 520 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, fontWeight: 700 }}>
                <span>Target Demand Ceiling</span>
                <span className="mono">{demandLimitKw} kW</span>
              </div>
              <input
                type="range"
                min={Math.round(vertical.kpis.peakKw * 0.7)}
                max={vertical.kpis.peakKw}
                step="10"
                value={demandLimitKw}
                onChange={(e) => setDemandLimitKw(Number(e.target.value))}
                style={{ width: '100%', marginTop: 10, accentColor: '#16a34a' }}
              />
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 6 }}>
                Triggers staged BESS discharge &amp; non-critical load shedding before hitting utility contract peak ({vertical.kpis.peakKw} kW).
              </div>
            </div>
          </section>

          <section className="section-card">
            <div className="section-header">
              <div>
                <div className="section-eyebrow">DEMAND LIMITING ASSISTANT</div>
                <h2 className="section-title">Demand Limiting Configurations</h2>
                <p className="section-subtitle">
                  Showing {dlConfigs.length} demand limiting configuration{dlConfigs.length === 1 ? '' : 's'}
                </p>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setDlPage(1)}
                >
                  <RefreshCw size={14} /> Refresh
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleOpenNewDl}
                >
                  <Plus size={14} /> New Demand Limiting Configuration
                </button>
              </div>
            </div>

            {showDlForm && (
              <form
                onSubmit={handleSaveDl}
                className="phase-card"
                style={{
                  marginBottom: 16,
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, 1fr)',
                  gap: 10,
                  alignItems: 'end',
                }}
              >
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Configuration Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sales Floor"
                    value={dlForm.name}
                    onChange={(e) => setDlForm({ ...dlForm, name: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Description</label>
                  <input
                    type="text"
                    placeholder="Peak limiting sequence..."
                    value={dlForm.desc}
                    onChange={(e) => setDlForm({ ...dlForm, desc: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Customer</label>
                  <select
                    value={dlForm.customer}
                    onChange={(e) => setDlForm({ ...dlForm, customer: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                  >
                    <option>South &amp; West Commercial Division</option>
                    <option>Industrial Manufacturing Corridor</option>
                    <option>Hospitality &amp; Transit Group</option>
                    <option>Digisailor Demo</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Sequence Type</label>
                  <select
                    value={dlForm.sequenceType}
                    onChange={(e) => setDlForm({ ...dlForm, sequenceType: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                  >
                    <option value="temperatureDrift">temperatureDrift</option>
                    <option value="stagedLoadShed">stagedLoadShed</option>
                    <option value="bessPeakShaving">bessPeakShaving</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Participating Sites</label>
                  <input
                    type="number"
                    min="1"
                    value={dlForm.participatingSites}
                    onChange={(e) => setDlForm({ ...dlForm, participatingSites: Number(e.target.value) })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Site Overrides</label>
                  <input
                    type="number"
                    min="0"
                    value={dlForm.siteOverrides}
                    onChange={(e) => setDlForm({ ...dlForm, siteOverrides: Number(e.target.value) })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Area Overrides</label>
                  <input
                    type="number"
                    min="0"
                    value={dlForm.areaOverrides}
                    onChange={(e) => setDlForm({ ...dlForm, areaOverrides: Number(e.target.value) })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                  />
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                    {editingDlId ? 'Update' : 'Save'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => { setShowDlForm(false); setEditingDlId(null); }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Actions</th>
                    <th>Configuration Name</th>
                    <th>Description</th>
                    <th>Customer</th>
                    <th>Participating Sites</th>
                    <th>Sequence Type</th>
                    <th>Site Overrides</th>
                    <th>Area Overrides</th>
                  </tr>
                </thead>
                <tbody>
                  {dlConfigs.slice((dlPage - 1) * 20, dlPage * 20).map((cfg) => (
                    <tr key={cfg.id}>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{ padding: '4px 7px', color: '#2563eb', borderColor: '#bfdbfe', background: '#eff6ff' }}
                            title="Edit configuration"
                            onClick={() => handleEditDl(cfg)}
                          >
                            <Pencil size={13} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{ padding: '4px 7px', color: '#dc2626', borderColor: '#fecaca', background: '#fef2f2' }}
                            title="Delete configuration"
                            onClick={() => handleDeleteDl(cfg.id)}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                      <td style={{ fontWeight: 700 }}>{cfg.name}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{cfg.desc}</td>
                      <td>{cfg.customer}</td>
                      <td className="mono" style={{ fontWeight: 700 }}>{cfg.participatingSites}</td>
                      <td><span className="status-badge online mono">{cfg.sequenceType}</span></td>
                      <td className="mono">{cfg.siteOverrides}</td>
                      <td className="mono">{cfg.areaOverrides}</td>
                    </tr>
                  ))}
                  {dlConfigs.length === 0 && (
                    <tr>
                      <td colSpan={8} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>
                        No demand limiting configurations. Click &ldquo;+ New Demand Limiting Configuration&rdquo; to create one.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <Pagination
              totalItems={dlConfigs.length}
              pageSize={20}
              currentPage={dlPage}
              onPageChange={setDlPage}
            />
          </section>
        </>
      )}

      {activeSubPage === 'floor-plan' && (
        <>
          <section className="section-card">
            <div className="section-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 10,
                    background: '#eff6ff',
                    color: '#1d4ed8',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  <Building2 size={19} />
                </div>
                <div>
                  <h2 className="section-title" style={{ marginBottom: 2 }}>Floor Plan Templates</h2>
                  <p className="section-subtitle">
                    Showing {filteredFp.length} of {fpTemplates.length} floor plan templates
                  </p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <button type="button" className="btn btn-outline" onClick={() => setFpPage(1)}>
                  <RefreshCw size={14} /> Refresh
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={openCreateFpWizard}
                >
                  <Plus size={14} /> Create Floor Plan Template
                </button>
              </div>
            </div>

            {showNewFp && (
              <div
                className="phase-card"
                style={{
                  marginBottom: 18,
                  padding: 0,
                  overflow: 'hidden',
                  border: '1px solid var(--border)',
                  background: '#ffffff',
                  display: 'grid',
                  gridTemplateColumns: '230px minmax(0, 1fr)',
                }}
              >
                <div style={{ borderRight: '1px solid var(--border)', padding: 18, background: '#f8fafc' }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16 }}>
                    Steps
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                    <button
                      type="button"
                      onClick={() => setFpWizardStep(1)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        padding: 0,
                        textAlign: 'left',
                      }}
                    >
                      <span
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: '50%',
                          display: 'grid',
                          placeItems: 'center',
                          background: fpWizardStep === 2 ? '#15803d' : fpWizardStep === 1 ? '#1d4ed8' : '#e2e8f0',
                          color: '#ffffff',
                          flexShrink: 0,
                        }}
                      >
                        {fpWizardStep === 2 ? <Check size={14} /> : <Info size={14} />}
                      </span>
                      <span style={{ fontSize: 13, fontWeight: fpWizardStep === 1 ? 700 : 500, color: fpWizardStep === 1 ? '#15803d' : 'var(--text-secondary)' }}>
                        Template Information
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => { if (newFp.name.trim()) setFpWizardStep(2); }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        padding: 0,
                        textAlign: 'left',
                      }}
                    >
                      <span
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: '50%',
                          display: 'grid',
                          placeItems: 'center',
                          background: fpWizardStep === 2 ? '#15803d' : '#e2e8f0',
                          color: fpWizardStep === 2 ? '#ffffff' : '#475569',
                          flexShrink: 0,
                        }}
                      >
                        <Layers size={14} />
                      </span>
                      <span style={{ fontSize: 13, fontWeight: fpWizardStep === 2 ? 700 : 500, color: fpWizardStep === 2 ? '#15803d' : 'var(--text-secondary)' }}>
                        Floor Plan Editor
                      </span>
                    </button>
                  </div>
                </div>

                <div style={{ padding: 20 }}>
                  <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: 12, marginBottom: 16 }}>
                    <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>
                      {fpWizardMode === 'view' ? 'View Floor Plan Template' : 'Create Floor Plan Template'}
                    </h3>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                      {fpWizardStep === 1
                        ? 'Enter template information'
                        : 'Configure floors and map equipment zones from the selected Building Automation Template'}
                    </div>
                  </div>

                  {fpWizardStep === 1 ? (
                    <>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 14 }}>
                        <div>
                          <label style={{ fontSize: 11.5, fontWeight: 600 }}>Template Name *</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. DS-BLR-01 — Floorplan"
                            value={newFp.name}
                            onChange={(e) => setNewFp({ ...newFp, name: e.target.value })}
                            style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 13, marginTop: 4 }}
                          />
                        </div>
                        <div>
                          <label style={{ fontSize: 11.5, fontWeight: 600 }}>Customer *</label>
                          <select
                            value={newFp.customer}
                            onChange={(e) => setNewFp({ ...newFp, customer: e.target.value })}
                            style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 13, marginTop: 4 }}
                          >
                            <option>South &amp; West Commercial Division</option>
                            <option>Industrial Manufacturing Corridor</option>
                            <option>Hospitality &amp; Transit Group</option>
                          </select>
                        </div>
                        <div>
                          <label style={{ fontSize: 11.5, fontWeight: 600 }}>Building Automation Template *</label>
                          <select
                            value={newFp.buildingTemplate}
                            onChange={(e) => setNewFp({ ...newFp, buildingTemplate: e.target.value })}
                            style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 13, marginTop: 4 }}
                          >
                            {NEXREV_TEMPLATES.map((t) => (
                              <option key={t.id} value={t.name}>{t.name}</option>
                            ))}
                          </select>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                            This template will be used to pull area configurations for zone setup
                          </div>
                        </div>
                        <div>
                          <label style={{ fontSize: 11.5, fontWeight: 600 }}>Site *</label>
                          <select
                            value={newFp.site}
                            onChange={(e) => setNewFp({ ...newFp, site: e.target.value })}
                            style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 13, marginTop: 4 }}
                          >
                            {TARGET_VERTICALS.map((s) => (
                              <option key={s.id} value={s.siteName}>{s.siteName}</option>
                            ))}
                          </select>
                        </div>
                        <div style={{ gridColumn: '1 / -1' }}>
                          <label style={{ fontSize: 11.5, fontWeight: 600 }}>Description</label>
                          <textarea
                            rows={2}
                            placeholder="Optional notes about floors, wings, or equipment layout..."
                            value={newFp.subtitle}
                            onChange={(e) => setNewFp({ ...newFp, subtitle: e.target.value })}
                            style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 13, marginTop: 4, resize: 'vertical' }}
                          />
                        </div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
                        <button type="button" className="btn btn-outline" onClick={() => setShowNewFp(false)}>
                          Close
                        </button>
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={() => {
                            if (!newFp.name.trim()) return;
                            setFpWizardStep(2);
                          }}
                        >
                          Next
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      {(() => {
                        const currentFloor = newFp.floorZones[activeFloorIdx] || newFp.floorZones[0];
                        const currentPins = currentFloor?.pins || [];
                        return (
                          <>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
                              <div>
                                <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>Floors</div>
                                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                                  {newFp.floorZones.map((fz, idx) => (
                                    <button
                                      key={idx}
                                      type="button"
                                      onClick={() => { setActiveFloorIdx(idx); setSelectedPinIdx(null); }}
                                      style={{
                                        padding: '6px 14px',
                                        borderRadius: 8,
                                        border: activeFloorIdx === idx ? '1px solid #15803d' : '1px solid var(--border)',
                                        background: activeFloorIdx === idx ? '#ecfdf5' : '#ffffff',
                                        color: activeFloorIdx === idx ? '#15803d' : 'var(--text-secondary)',
                                        fontWeight: activeFloorIdx === idx ? 700 : 500,
                                        fontSize: 12.5,
                                        cursor: 'pointer',
                                      }}
                                    >
                                      {fz.floor}
                                    </button>
                                  ))}
                                  <button
                                    type="button"
                                    className="btn btn-outline"
                                    style={{ padding: '5px 10px', fontSize: 12 }}
                                    onClick={() => {
                                      const nextIdx = newFp.floorZones.length;
                                      setNewFp((prev) => ({
                                        ...prev,
                                        floorZones: [
                                          ...prev.floorZones,
                                          {
                                            floor: `Floor ${nextIdx + 1}`,
                                            zone: `Zone ${String.fromCharCode(65 + nextIdx)} • New Area`,
                                            assets: 'AHU-04, LTG-04',
                                            imageUrl: '',
                                            pins: [{ id: `AHU-0${nextIdx + 2}`, area: 'Main Zone', x: 45, y: 50 }],
                                          },
                                        ],
                                      }));
                                      setActiveFloorIdx(nextIdx);
                                    }}
                                  >
                                    <Plus size={12} /> Add Floor
                                  </button>
                                </div>
                              </div>

                              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                                <label
                                  className="btn btn-outline"
                                  style={{ cursor: 'pointer', fontSize: 12 }}
                                >
                                  <Upload size={13} /> Upload Floor Image
                                  <input
                                    type="file"
                                    accept="image/*"
                                    style={{ display: 'none' }}
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (!file) return;
                                      const url = URL.createObjectURL(file);
                                      const updated = [...newFp.floorZones];
                                      updated[activeFloorIdx] = { ...updated[activeFloorIdx], imageUrl: url };
                                      setNewFp({ ...newFp, floorZones: updated });
                                    }}
                                  />
                                </label>
                                <button
                                  type="button"
                                  className={`btn ${placingPinMode ? 'btn-primary' : 'btn-outline'}`}
                                  style={{ fontSize: 12 }}
                                  onClick={() => setPlacingPinMode((v) => !v)}
                                >
                                  <Plus size={13} /> {placingPinMode ? 'Click Canvas to Place Pin...' : 'Place Equipment Pin'}
                                </button>
                              </div>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, marginBottom: 8 }}>
                              <span style={{ color: '#15803d', fontWeight: 600 }}>
                                <CheckCircle2 size={13} style={{ verticalAlign: 'text-bottom', marginRight: 4 }} />
                                {currentFloor?.imageUrl ? 'Custom floor plan image uploaded' : 'Conceptual Isometric Floor Plan Blueprint Loaded'}
                              </span>
                              <span style={{ color: 'var(--text-muted)' }}>
                                Canvas: 1200px × 800px • Click a pin to edit or click canvas to place
                              </span>
                            </div>

                            <div
                              onClick={(e) => {
                                if (!placingPinMode) return;
                                const rect = e.currentTarget.getBoundingClientRect();
                                const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
                                const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
                                const updated = [...newFp.floorZones];
                                const nextNum = (updated[activeFloorIdx].pins?.length || 0) + 1;
                                updated[activeFloorIdx] = {
                                  ...updated[activeFloorIdx],
                                  pins: [
                                    ...(updated[activeFloorIdx].pins || []),
                                    { id: `DEV-0${nextNum}`, area: currentFloor.zone || 'New Zone', x, y },
                                  ],
                                };
                                setNewFp({ ...newFp, floorZones: updated });
                                setPlacingPinMode(false);
                                setSelectedPinIdx(updated[activeFloorIdx].pins.length - 1);
                              }}
                              style={{
                                position: 'relative',
                                width: '100%',
                                height: 390,
                                borderRadius: 12,
                                border: placingPinMode ? '2px dashed #16a34a' : '1px solid var(--border)',
                                background: '#f8fafc',
                                overflow: 'hidden',
                                cursor: placingPinMode ? 'crosshair' : 'default',
                              }}
                            >
                              {currentFloor?.imageUrl ? (
                                <img
                                  src={currentFloor.imageUrl}
                                  alt={currentFloor.floor}
                                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                                />
                              ) : activeFloorIdx === 0 ? (
                                <svg viewBox="0 0 1000 500" style={{ width: '100%', height: '100%' }}>
                                  <defs>
                                    <pattern id="fp-grid" width="25" height="25" patternUnits="userSpaceOnUse">
                                      <path d="M 25 0 L 0 0 0 25" fill="none" stroke="#e2e8f0" strokeWidth="1" />
                                    </pattern>
                                  </defs>
                                  <rect width="1000" height="500" fill="url(#fp-grid)" />
                                  {/* Isometric building floor blueprint */}
                                  <polygon points="150,310 680,100 880,210 350,430" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="2" />
                                  <polygon points="150,310 350,430 350,452 150,332" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1.5" />
                                  <polygon points="350,430 880,210 880,232 350,452" fill="#94a3b8" stroke="#64748b" strokeWidth="1.5" />
                                  {/* Interior zone partitions */}
                                  <line x1="330" y1="238" x2="530" y2="355" stroke="#64748b" strokeWidth="2" strokeDasharray="6 4" />
                                  <line x1="510" y1="167" x2="710" y2="282" stroke="#64748b" strokeWidth="2" strokeDasharray="6 4" />
                                  <rect x="265" y="135" width="75" height="48" rx="6" fill="#334155" opacity="0.85" />
                                  <text x="302" y="164" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700">CHILLER / RTU</text>
                                  <text x="295" y="330" fill="#334155" fontSize="12" fontWeight="700">LOBBY &amp; RETAIL</text>
                                  <text x="485" y="258" fill="#334155" fontSize="12" fontWeight="700">CENTER CORE</text>
                                  <text x="675" y="195" fill="#334155" fontSize="12" fontWeight="700">OPERATIONS / PLANT</text>
                                </svg>
                              ) : (
                                <svg viewBox="0 0 1000 500" style={{ width: '100%', height: '100%', background: '#ffffff' }}>
                                  {/* 2D CAD Architectural Floor Plan for Upper Office Floors */}
                                  <rect x="70" y="65" width="860" height="360" fill="#ffffff" stroke="#0f172a" strokeWidth="4" />
                                  {/* Top perimeter cabins */}
                                  {[70, 155, 240, 325, 410].map((x) => (
                                    <rect key={x} x={x} y="65" width="85" height="90" fill="#f8fafc" stroke="#0f172a" strokeWidth="2" />
                                  ))}
                                  {/* Conference Room */}
                                  <rect x="550" y="65" width="210" height="95" fill="#f8fafc" stroke="#0f172a" strokeWidth="2.5" />
                                  <rect x="595" y="95" width="120" height="34" rx="8" fill="#e2e8f0" stroke="#475569" strokeWidth="1.5" />
                                  <text x="655" y="116" textAnchor="middle" fill="#334155" fontSize="10" fontWeight="700">CONFERENCE ROOM</text>
                                  {/* Right side cabins */}
                                  <rect x="760" y="65" width="85" height="95" fill="#f8fafc" stroke="#0f172a" strokeWidth="2" />
                                  <rect x="845" y="65" width="85" height="95" fill="#f8fafc" stroke="#0f172a" strokeWidth="2" />
                                  {/* Left side executive suites */}
                                  <rect x="70" y="155" width="95" height="90" fill="#f8fafc" stroke="#0f172a" strokeWidth="2" />
                                  <rect x="70" y="245" width="95" height="90" fill="#f8fafc" stroke="#0f172a" strokeWidth="2" />
                                  <rect x="70" y="335" width="190" height="90" fill="#f8fafc" stroke="#0f172a" strokeWidth="2" />
                                  {/* Open Workstation Pods */}
                                  {[
                                    { x: 320, y: 215 },
                                    { x: 430, y: 215 },
                                    { x: 320, y: 315 },
                                    { x: 430, y: 315 },
                                    { x: 640, y: 215 },
                                    { x: 750, y: 215 },
                                    { x: 695, y: 315 },
                                  ].map((pod, idx) => (
                                    <g key={idx}>
                                      <rect x={pod.x} y={pod.y} width="56" height="44" rx="4" fill="#f1f5f9" stroke="#64748b" strokeWidth="1.5" />
                                      <line x1={pod.x + 28} y1={pod.y} x2={pod.x + 28} y2={pod.y + 44} stroke="#94a3b8" strokeWidth="1" />
                                      <line x1={pod.x} y1={pod.y + 22} x2={pod.x + 56} y2={pod.y + 22} stroke="#94a3b8" strokeWidth="1" />
                                    </g>
                                  ))}
                                  {/* Dimension callout lines */}
                                  <line x1="70" y1="38" x2="930" y2="38" stroke="#94a3b8" strokeWidth="1" strokeDasharray="4 3" />
                                  <text x="240" y="32" fill="#64748b" fontSize="11" fontFamily="monospace">56&apos;-0&quot; NORTH WING</text>
                                  <text x="655" y="32" fill="#64748b" fontSize="11" fontFamily="monospace">23&apos;-0&quot; CONFERENCE</text>
                                  <text x="495" y="458" textAnchor="middle" fill="#64748b" fontSize="11" fontFamily="monospace">120&apos;-0&quot; OVERALL FLOORPLATE • CAD ARCHITECTURAL VIEW</text>
                                </svg>
                              )}

                              {currentPins.map((pin, pIdx) => (
                                <button
                                  key={`${pin.id}-${pIdx}`}
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedPinIdx(pIdx);
                                  }}
                                  style={{
                                    position: 'absolute',
                                    left: `${pin.x}%`,
                                    top: `${pin.y}%`,
                                    transform: 'translate(-12%, -50%)',
                                    background: '#ffffff',
                                    border: selectedPinIdx === pIdx ? '2px solid #15803d' : '1.5px solid #2563eb',
                                    borderLeft: '6px solid #2563eb',
                                    borderRadius: 6,
                                    padding: '5px 10px',
                                    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.14)',
                                    textAlign: 'left',
                                    cursor: 'pointer',
                                    minWidth: 110,
                                  }}
                                >
                                  <div className="mono" style={{ fontSize: 11.5, fontWeight: 800, color: '#0f172a' }}>
                                    {pin.id}
                                  </div>
                                  <div style={{ fontSize: 10.5, color: '#475569' }}>{pin.area}</div>
                                </button>
                              ))}
                            </div>

                            {selectedPinIdx !== null && currentPins[selectedPinIdx] && (
                              <div
                                className="phase-card"
                                style={{
                                  marginTop: 12,
                                  display: 'grid',
                                  gridTemplateColumns: '1fr 1fr auto',
                                  gap: 10,
                                  alignItems: 'end',
                                  background: '#f8fafc',
                                }}
                              >
                                <div>
                                  <label style={{ fontSize: 11, fontWeight: 600 }}>Equipment ID</label>
                                  <input
                                    type="text"
                                    value={currentPins[selectedPinIdx].id}
                                    onChange={(e) => {
                                      const updated = [...newFp.floorZones];
                                      const pins = [...updated[activeFloorIdx].pins];
                                      pins[selectedPinIdx] = { ...pins[selectedPinIdx], id: e.target.value };
                                      updated[activeFloorIdx] = { ...updated[activeFloorIdx], pins };
                                      setNewFp({ ...newFp, floorZones: updated });
                                    }}
                                    style={{ width: '100%', padding: '6px 8px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                                  />
                                </div>
                                <div>
                                  <label style={{ fontSize: 11, fontWeight: 600 }}>Zone / Location Label</label>
                                  <input
                                    type="text"
                                    value={currentPins[selectedPinIdx].area}
                                    onChange={(e) => {
                                      const updated = [...newFp.floorZones];
                                      const pins = [...updated[activeFloorIdx].pins];
                                      pins[selectedPinIdx] = { ...pins[selectedPinIdx], area: e.target.value };
                                      updated[activeFloorIdx] = { ...updated[activeFloorIdx], pins };
                                      setNewFp({ ...newFp, floorZones: updated });
                                    }}
                                    style={{ width: '100%', padding: '6px 8px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                                  />
                                </div>
                                <button
                                  type="button"
                                  className="btn btn-outline"
                                  style={{ color: '#dc2626', borderColor: '#fecaca' }}
                                  onClick={() => {
                                    const updated = [...newFp.floorZones];
                                    const pins = updated[activeFloorIdx].pins.filter((_, i) => i !== selectedPinIdx);
                                    updated[activeFloorIdx] = { ...updated[activeFloorIdx], pins };
                                    setNewFp({ ...newFp, floorZones: updated });
                                    setSelectedPinIdx(null);
                                  }}
                                >
                                  <Trash2 size={13} /> Remove Pin
                                </button>
                              </div>
                            )}

                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
                              <button type="button" className="btn btn-outline" onClick={() => setFpWizardStep(1)}>
                                Back
                              </button>
                              <button type="button" className="btn btn-primary" onClick={handleSaveFpWizard}>
                                {fpWizardMode === 'view' ? 'Save Floor Plan Changes' : 'Create Floor Plan Template'}
                              </button>
                            </div>
                          </>
                        );
                      })()}
                    </>
                  )}
                </div>
              </div>
            )}

            <div className="table-toolbar" style={{ marginBottom: 14 }}>
              <div className="search-input-wrap" style={{ width: '100%', maxWidth: 340 }}>
                <Search size={14} className="search-icon" />
                <input
                  type="text"
                  className="search-input"
                  style={{ width: '100%' }}
                  value={fpSearch}
                  onChange={(e) => { setFpSearch(e.target.value); setFpPage(1); }}
                  placeholder="Search templates..."
                />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Sort by</span>
                <select
                  value={fpSortBy}
                  onChange={(e) => setFpSortBy(e.target.value)}
                  style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 12.5, background: '#fff' }}
                >
                  <option value="name">Template Name</option>
                  <option value="floors">Floors</option>
                  <option value="date">Modified Date</option>
                </select>
              </div>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>TEMPLATE NAME</th>
                    <th>CUSTOMER</th>
                    <th>SITE</th>
                    <th>BUILDING TEMPLATE</th>
                    <th>FLOORS</th>
                    <th>MODIFIED DATE</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredFp.slice((fpPage - 1) * 10, fpPage * 10).map((f) => (
                    <tr
                      key={f.id}
                      className={`meter-row-clickable ${selectedFp?.id === f.id ? 'selected' : ''}`}
                      onClick={() => openViewFpWizard(f)}
                    >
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
                            <Building2 size={15} />
                          </div>
                          <div>
                            <div style={{ fontWeight: 700 }}>{f.name}</div>
                            {f.subtitle && (
                              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{f.subtitle}</div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>{f.customer}</td>
                      <td className="mono">{f.site}</td>
                      <td>{f.buildingTemplate}</td>
                      <td>
                        <span
                          className="status-badge"
                          style={{ background: '#eff6ff', color: '#1d4ed8', borderColor: '#bfdbfe' }}
                        >
                          <Layers size={11} /> {f.floors}
                        </span>
                      </td>
                      <td className="mono">{f.modifiedDate}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-outline"
                          style={{ padding: '4px 7px', color: '#dc2626', borderColor: '#fecaca', background: '#fef2f2' }}
                          title="Delete floor plan template"
                          onClick={(e) => {
                            e.stopPropagation();
                            setFpTemplates((prev) => prev.filter((item) => item.id !== f.id));
                            if (selectedFp?.id === f.id) setSelectedFp(null);
                          }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              totalItems={filteredFp.length}
              pageSize={10}
              currentPage={fpPage}
              onPageChange={setFpPage}
            />
          </section>

          <section className="section-card">
            <div className="section-header">
              <div>
                <div className="section-eyebrow">ZONE-TO-EQUIPMENT MAPPING</div>
                <h2 className="section-title">
                  {selectedFp ? `${selectedFp.name} — Mapped Zones` : 'Zone-to-Equipment Mapping'}
                </h2>
              </div>
              <Map size={20} color="#16a34a" />
            </div>
            <div className="insights-grid">
              {[
                { zone: 'Zone A • Lobby & Retail', assets: 'AHU-01, LTG-01, MDB-03', template: 'Occupancy-Led + Daylight' },
                { zone: 'Zone B • Operations Floors 4–9', assets: 'AHU-02, AHU-03, LTG-02, LTG-03', template: 'Comfort 08:00–18:00' },
                { zone: 'Zone C • Chiller & Solar Roof', assets: 'CH-01, CH-02, CH-03, SOL-01', template: 'Peak Shaving + Safe Limits' },
              ].map((z) => (
                <div key={z.zone} className="insight-card Low">
                  <div style={{ fontSize: 14, fontWeight: 700 }}>{z.zone}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Mapped Assets: <strong>{z.assets}</strong></div>
                  <div className="status-badge online">{z.template}</div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

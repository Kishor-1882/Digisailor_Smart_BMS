import React, { useState } from 'react';
import {
  Layers,
  ListChecks,
  Play,
  Search,
  CheckCircle2,
  Clock,
  AlertTriangle,
  CalendarClock,
  Sliders,
  ArrowRight,
  ArrowLeft,
  BellRing,
} from 'lucide-react';
import Pagination from '../components/Pagination';
import {
  INITIAL_BULK_JOBS,
  TARGET_VERTICALS,
  NEXREV_ORGANIZATIONS,
  NEXREV_TEMPLATES,
  ALARM_ASSISTANT_RULES,
} from '../data/bmsData';

const WIZARD_STEPS = [
  { id: 1, label: 'Site List' },
  { id: 2, label: 'Configuration' },
  { id: 3, label: 'Area Configuration' },
  { id: 4, label: 'Summary' },
];

const AREA_OPTIONS = [
  'Main Lobby & Retail',
  'Operations Floors',
  'Executive Suites',
  'Conference Wing',
  'Chiller & HVAC Plant',
  'Smart Lighting & DALI Zones',
];

export default function BulkActionView({ orgSites = TARGET_VERTICALS, selectedOrgId = 'ALL' }) {
  const [tab, setTab] = useState('bulk'); // 'bulk' | 'jobs'
  const [wizardStep, setWizardStep] = useState(1);
  const [jobs, setJobs] = useState(INITIAL_BULK_JOBS);
  const [selectedSiteIds, setSelectedSiteIds] = useState(orgSites.map((s) => s.id));
  const [configPath, setConfigPath] = useState('Global Schedules'); // 'Global Schedules' | 'Global Setpoints' | 'Automation Template' | 'Alarm / ADR / Demand Rule'
  const [jobName, setJobName] = useState('Apply Occupancy-Led HVAC & Lighting Schedule');
  const [schedulePreset, setSchedulePreset] = useState('Comfort 08:00–18:00 / Setback 20:00');
  const [setpointVal, setSetpointVal] = useState(23.5);
  const [selectedTemplateName, setSelectedTemplateName] = useState(NEXREV_TEMPLATES[0]?.name || 'IT Park — Default Smart BMS Framework');
  const [assistantRuleType, setAssistantRuleType] = useState('Alarm Rule');
  const [selectedAssistantRule, setSelectedAssistantRule] = useState(ALARM_ASSISTANT_RULES[0]?.name || 'Off-hours Power Baseload Spike');
  const [selectedAreas, setSelectedAreas] = useState(['Operations Floors', 'Conference Wing']);
  const [execType, setExecType] = useState('Immediate');

  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const toggleSite = (id) => {
    setSelectedSiteIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleArea = (area) => {
    setSelectedAreas((prev) =>
      prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]
    );
  };

  const getOrgName = (orgId) =>
    NEXREV_ORGANIZATIONS.find((o) => o.id === orgId)?.name || 'Digisailor Enterprise';

  const handleRunBulk = () => {
    const orgLabel =
      selectedOrgId === 'ALL'
        ? 'All Organizations'
        : getOrgName(selectedOrgId);
    const newJobId = `JOB-${905 + jobs.length}`;
    const newJob = {
      id: newJobId,
      name: `${jobName} (${configPath})`,
      org: orgLabel,
      siteCount: selectedSiteIds.length || orgSites.length,
      created: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      execType,
      scheduled: execType === 'Scheduled' ? 'Today 18:00' : 'Permanent',
      status: execType === 'Scheduled' ? 'Scheduled' : 'Processing',
    };
    setJobs((prev) => [newJob, ...prev]);
    setTab('jobs');
    setWizardStep(1);
    setPage(1);

    if (execType !== 'Scheduled') {
      setTimeout(() => {
        setJobs((prev) =>
          prev.map((j) => (j.id === newJobId ? { ...j, status: 'Completed' } : j))
        );
      }, 1500);
    }
  };

  const completedCount = jobs.filter((j) => j.status === 'Completed').length;
  const processingCount = jobs.filter((j) => j.status === 'Processing').length;
  const scheduledCount = jobs.filter((j) => j.status === 'Scheduled').length;
  const failedCount = jobs.filter((j) => j.status === 'Failed').length;

  const filteredJobs = jobs.filter((j) => {
    const q = search.trim().toLowerCase();
    const matchQ = !q || j.name.toLowerCase().includes(q) || j.org.toLowerCase().includes(q);
    const matchSt = statusFilter === 'All' || j.status === statusFilter;
    return matchQ && matchSt;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <section className="section-card">
        <div className="section-header" style={{ marginBottom: 14 }}>
          <div>
            <div className="section-eyebrow">ENTERPRISE MULTI-SITE OPERATIONS</div>
            <h1 className="section-title" style={{ fontSize: 24 }}>
              Bulk Action &amp; Jobs
            </h1>
            <p className="section-subtitle">
              Push global schedules or global setpoints across multiple sites in an Organization.
            </p>
          </div>
          <div className="subtab-bar" style={{ borderBottom: 'none', paddingBottom: 0 }}>
            <button
              type="button"
              className={`subtab-btn ${tab === 'bulk' ? 'active' : ''}`}
              onClick={() => setTab('bulk')}
            >
              <Layers size={14} /> Bulk Action
            </button>
            <button
              type="button"
              className={`subtab-btn ${tab === 'jobs' ? 'active' : ''}`}
              onClick={() => setTab('jobs')}
            >
              <ListChecks size={14} /> Jobs ({jobs.length})
            </button>
          </div>
        </div>
      </section>

      {/* TAB 1: 4-STEP BULK ACTION WIZARD (matching Screenshot 13.00.48) */}
      {tab === 'bulk' && (
        <section className="section-card">
          <div style={{ marginBottom: 14 }}>
            <div className="section-eyebrow">CONFIGURE BULK CHANGES</div>
            <h2 className="section-title">Step {wizardStep} of 4 — {WIZARD_STEPS[wizardStep - 1].label}</h2>
          </div>

          {/* Horizontal Stepper Line (matching Screenshot 13.00.48) */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 0,
              marginBottom: 24,
              padding: '12px 8px',
            }}
          >
            {WIZARD_STEPS.map((st, idx) => {
              const isActive = wizardStep === st.id;
              const isDone = wizardStep > st.id;
              return (
                <React.Fragment key={st.id}>
                  <button
                    type="button"
                    onClick={() => setWizardStep(st.id)}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 6,
                      background: isActive ? '#edf4ef' : 'transparent',
                      border: isActive ? '1.5px solid #16a34a' : '1.5px solid transparent',
                      borderRadius: 10,
                      padding: '8px 14px',
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                  >
                    <span
                      className="mono"
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        background: isActive || isDone ? '#16a34a' : '#e2e8f0',
                        color: isActive || isDone ? '#ffffff' : '#64748b',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 12,
                        fontWeight: 800,
                      }}
                    >
                      {isDone ? '✓' : st.id}
                    </span>
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: isActive ? 700 : 500,
                        color: isActive ? '#0f1f18' : '#6c7f75',
                      }}
                    >
                      {st.label}
                    </span>
                  </button>
                  {idx < WIZARD_STEPS.length - 1 && (
                    <div
                      style={{
                        flex: 1,
                        height: 2,
                        background: wizardStep > st.id ? '#16a34a' : '#dce7e0',
                        margin: '0 6px',
                      }}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {/* STEP 1: SITE LIST & CONFIGURATION PATH */}
          {wizardStep === 1 && (
            <div className="ops-grid">
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <strong style={{ fontSize: 13.5 }}>Available Sites ({orgSites.length} available)</strong>
                  <button
                    type="button"
                    className="ack-btn"
                    onClick={() =>
                      setSelectedSiteIds(
                        selectedSiteIds.length === orgSites.length ? [] : orgSites.map((s) => s.id)
                      )
                    }
                  >
                    {selectedSiteIds.length === orgSites.length ? 'Clear All' : 'Select All'}
                  </button>
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th style={{ width: 32 }} />
                        <th>Site Name</th>
                        <th>Organization</th>
                        <th>Default Mode</th>
                        <th>Current Mode</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orgSites.map((s) => {
                        const checked = selectedSiteIds.includes(s.id);
                        return (
                          <tr key={s.id} className="meter-row-clickable" onClick={() => toggleSite(s.id)}>
                            <td>
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => {}}
                                style={{ accentColor: '#16a34a' }}
                              />
                            </td>
                            <td style={{ fontWeight: 600 }}>{s.siteName}</td>
                            <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{getOrgName(s.orgId)}</td>
                            <td><span className="status-badge online">Comfort</span></td>
                            <td><span className="status-badge online">Occupancy-Led</span></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="phase-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ fontSize: 13, fontWeight: 700 }}>
                  {selectedSiteIds.length} Site(s) Selected — Choose Configuration Path
                </div>
                {[
                  { id: 'Global Schedules', icon: CalendarClock, desc: 'Time-based automation rules across sites' },
                  { id: 'Global Setpoints', icon: Sliders, desc: 'Equipment & zone setpoint configuration' },
                  { id: 'Automation Template', icon: Layers, desc: 'Deploy a saved Building Automation Template' },
                  { id: 'Alarm / ADR / Demand Rule', icon: BellRing, desc: 'Push Alarm, ADR, or Demand Limiting rules' },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const isSel = configPath === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setConfigPath(opt.id)}
                      style={{
                        textAlign: 'left',
                        padding: '12px 14px',
                        borderRadius: 10,
                        border: isSel ? '2px solid #16a34a' : '1px solid var(--border)',
                        background: isSel ? '#e3f1e8' : '#ffffff',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                      }}
                    >
                      <Icon size={18} color="#16a34a" />
                      <div>
                        <div style={{ fontSize: 13.5, fontWeight: 700 }}>{opt.id}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>{opt.desc}</div>
                      </div>
                    </button>
                  );
                })}
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={selectedSiteIds.length === 0}
                  style={{ justifyContent: 'center', marginTop: 'auto' }}
                  onClick={() => setWizardStep(2)}
                >
                  Next: {configPath} <ArrowRight size={14} />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: CONFIGURATION */}
          {wizardStep === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 640 }}>
              <div className="phase-card">
                <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 6 }}>
                  Job Name
                </label>
                <input
                  type="text"
                  value={jobName}
                  onChange={(e) => setJobName(e.target.value)}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 13 }}
                />
              </div>

              {configPath === 'Global Schedules' && (
                <div className="phase-card">
                  <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 6 }}>
                    Global Schedule Template
                  </label>
                  <select
                    value={schedulePreset}
                    onChange={(e) => setSchedulePreset(e.target.value)}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 13 }}
                  >
                    <option>Comfort 08:00–18:00 / Setback 20:00</option>
                    <option>Occupancy-Led Dynamic Schedule (All Day)</option>
                    <option>Weekend &amp; Holiday Economy Setback</option>
                  </select>
                </div>
              )}

              {configPath === 'Global Setpoints' && (
                <div className="phase-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600 }}>
                    <span>Target Cooling Setpoint (°C)</span>
                    <span className="mono">{setpointVal.toFixed(1)} °C</span>
                  </div>
                  <input
                    type="range"
                    min="21.0"
                    max="26.0"
                    step="0.5"
                    value={setpointVal}
                    onChange={(e) => setSetpointVal(parseFloat(e.target.value))}
                    style={{ width: '100%', marginTop: 8, accentColor: '#16a34a' }}
                  />
                </div>
              )}

              {configPath === 'Automation Template' && (
                <div className="phase-card">
                  <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 6 }}>
                    Select Building Automation Template
                  </label>
                  <select
                    value={selectedTemplateName}
                    onChange={(e) => setSelectedTemplateName(e.target.value)}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 13 }}
                  >
                    {NEXREV_TEMPLATES.map((t) => (
                      <option key={t.id} value={t.name}>{t.name} ({t.category})</option>
                    ))}
                  </select>
                </div>
              )}

              {configPath === 'Alarm / ADR / Demand Rule' && (
                <div className="phase-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 6 }}>
                      Rule Category
                    </label>
                    <select
                      value={assistantRuleType}
                      onChange={(e) => setAssistantRuleType(e.target.value)}
                      style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 13 }}
                    >
                      <option>Alarm Rule</option>
                      <option>ADR Configuration</option>
                      <option>Demand Limiting Configuration</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 6 }}>
                      Select Policy / Configuration
                    </label>
                    <select
                      value={selectedAssistantRule}
                      onChange={(e) => setSelectedAssistantRule(e.target.value)}
                      style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 13 }}
                    >
                      {assistantRuleType === 'Alarm Rule' &&
                        ALARM_ASSISTANT_RULES.map((r) => (
                          <option key={r.id} value={r.name}>{r.name}</option>
                        ))}
                      {assistantRuleType === 'ADR Configuration' && (
                        <>
                          <option>Peak Grid Curtailment — Commercial (temperatureDrift)</option>
                          <option>Industrial Demand Response Tier-1 (stagedLoadShed)</option>
                        </>
                      )}
                      {assistantRuleType === 'Demand Limiting Configuration' && (
                        <>
                          <option>Sales Floor &amp; Lobby (temperatureDrift)</option>
                          <option>Chiller &amp; Production Peak Guard (bessPeakShaving)</option>
                        </>
                      )}
                    </select>
                  </div>
                </div>
              )}

              <div className="phase-card">
                <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 6 }}>
                  Execution Type
                </label>
                <select
                  value={execType}
                  onChange={(e) => setExecType(e.target.value)}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 13 }}
                >
                  <option>Immediate</option>
                  <option>Scheduled</option>
                  <option>Manual</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" className="btn btn-outline" onClick={() => setWizardStep(1)}>
                  <ArrowLeft size={14} /> Back
                </button>
                <button type="button" className="btn btn-primary" onClick={() => setWizardStep(3)}>
                  Next: Area Configuration <ArrowRight size={14} />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: AREA CONFIGURATION */}
          {wizardStep === 3 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="insights-grid">
                {AREA_OPTIONS.map((area) => {
                  const checked = selectedAreas.includes(area);
                  return (
                    <label
                      key={area}
                      className="phase-card"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        cursor: 'pointer',
                        borderColor: checked ? '#16a34a' : undefined,
                        background: checked ? '#e3f1e8' : undefined,
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleArea(area)}
                        style={{ accentColor: '#16a34a' }}
                      />
                      <span style={{ fontSize: 13, fontWeight: 600 }}>{area}</span>
                    </label>
                  );
                })}
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" className="btn btn-outline" onClick={() => setWizardStep(2)}>
                  <ArrowLeft size={14} /> Back
                </button>
                <button type="button" className="btn btn-primary" onClick={() => setWizardStep(4)}>
                  Next: Summary <ArrowRight size={14} />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: SUMMARY */}
          {wizardStep === 4 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 640 }}>
              <div className="phase-card">
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Job Name &amp; Path</div>
                <div style={{ fontSize: 15, fontWeight: 700, marginTop: 2 }}>
                  {jobName} • {configPath}
                </div>
              </div>
              <div className="phase-card">
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Target Sites &amp; Areas</div>
                <div style={{ fontSize: 13, fontWeight: 600, marginTop: 2 }}>
                  {selectedSiteIds.length} Site(s) • Areas: {selectedAreas.join(', ') || 'All Areas'}
                </div>
              </div>
              <div className="phase-card">
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Configuration &amp; Execution</div>
                <div style={{ fontSize: 13, fontWeight: 600, marginTop: 2 }}>
                  {configPath === 'Global Schedules' && schedulePreset}
                  {configPath === 'Global Setpoints' && `Target Setpoint: ${setpointVal.toFixed(1)} °C`}
                  {configPath === 'Automation Template' && `Template: ${selectedTemplateName}`}
                  {configPath === 'Alarm / ADR / Demand Rule' && `${assistantRuleType}: ${selectedAssistantRule}`}
                  {' '}• {execType}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" className="btn btn-outline" onClick={() => setWizardStep(3)}>
                  <ArrowLeft size={14} /> Back
                </button>
                <button type="button" className="btn btn-primary" onClick={handleRunBulk}>
                  <Play size={14} /> Submit Bulk Job
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* TAB 2: JOBS */}
      {tab === 'jobs' && (
        <>
          <section className="kpi-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
            <div className="kpi-card">
              <div className="kpi-top"><span className="kpi-label">Completed</span><span className="kpi-icon"><CheckCircle2 size={16} /></span></div>
              <div className="kpi-value mono">{completedCount}</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-top"><span className="kpi-label">Processing</span><span className="kpi-icon"><Clock size={16} /></span></div>
              <div className="kpi-value mono">{processingCount}</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-top"><span className="kpi-label">Scheduled</span><span className="kpi-icon"><Clock size={16} /></span></div>
              <div className="kpi-value mono">{scheduledCount}</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-top"><span className="kpi-label">Failed</span><span className="kpi-icon alert"><AlertTriangle size={16} /></span></div>
              <div className="kpi-value mono">{failedCount}</div>
            </div>
          </section>

          <section className="section-card">
            <div className="table-toolbar">
              <div className="search-input-wrap">
                <Search size={14} className="search-icon" />
                <input
                  type="text"
                  className="search-input"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search jobs..."
                />
              </div>
              <div className="filter-tabs">
                {['All', 'Completed', 'Processing', 'Scheduled'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`filter-tab ${statusFilter === st ? 'active' : ''}`}
                    onClick={() => {
                      setStatusFilter(st);
                      setPage(1);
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
                    <th>Job Name</th>
                    <th>Organization</th>
                    <th>Sites</th>
                    <th>Created</th>
                    <th>Execution Type</th>
                    <th>Scheduled</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredJobs.slice((page - 1) * 5, page * 5).map((j) => (
                    <tr key={j.id}>
                      <td>
                        <div style={{ fontWeight: 700 }}>{j.name}</div>
                        <div className="mono" style={{ fontSize: 11, color: 'var(--text-muted)' }}>{j.id}</div>
                      </td>
                      <td>{j.org}</td>
                      <td className="mono">{j.siteCount}</td>
                      <td className="mono">{j.created}</td>
                      <td><span className="status-badge online">{j.execType}</span></td>
                      <td className="mono">{j.scheduled}</td>
                      <td>
                        <span className={`status-badge ${j.status === 'Completed' ? 'online' : 'warn'}`}>
                          ● {j.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              totalItems={filteredJobs.length}
              pageSize={5}
              currentPage={page}
              onPageChange={setPage}
            />
          </section>
        </>
      )}
    </div>
  );
}

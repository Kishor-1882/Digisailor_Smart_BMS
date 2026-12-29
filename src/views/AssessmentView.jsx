import React, { useState } from 'react';
import {
  ClipboardCheck,
  CheckCircle2,
  Building2,
  Globe,
} from 'lucide-react';
import { TARGET_VERTICALS } from '../data/bmsData';

const PROTOCOLS = ['BACnet/IP', 'Modbus TCP/RTU', 'KNX / DALI', 'OPC UA', 'MQTT'];
const MODULES = [
  'Energy Management',
  'HVAC & IAQ Control',
  'Water & Utilities',
  'Smart Lighting & Occupancy',
  'Digital Twin & AI',
  'Asset 360 / ESG 360 Sync',
];

export default function AssessmentView({ vertical }) {
  const [facilityType, setFacilityType] = useState(vertical.label);
  const [orgName, setOrgName] = useState('');
  const [email, setEmail] = useState('');
  const [selectedProtocols, setSelectedProtocols] = useState(['BACnet/IP', 'Modbus TCP/RTU']);
  const [selectedModules, setSelectedModules] = useState(['Energy Management', 'HVAC & IAQ Control']);
  const [submitted, setSubmitted] = useState(false);

  const toggleItem = (list, setList, item) => {
    setList(list.includes(item) ? list.filter((i) => i !== item) : [...list, item]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <section className="callout-banner">
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', color: '#86efac' }}>
            DIGISAILOR / SMART BMS • PRODUCT OVERVIEW 2027
          </div>
          <h1 style={{ fontSize: 26, fontWeight: 800, marginTop: 4 }}>
            Request a Smart BMS assessment
          </h1>
          <p style={{ fontSize: 13.5, color: '#b7cec2', marginTop: 4 }}>
            Discuss your facility, existing systems and improvement targets.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 600 }}>
          <Globe size={16} color="#86efac" /> www.digisailor.com
        </div>
      </section>

      <section className="ops-grid">
        <form className="section-card" onSubmit={handleSubmit}>
          <div className="section-header">
            <div>
              <div className="section-eyebrow">FACILITY SCOPING</div>
              <h2 className="section-title">Site &amp; System Details</h2>
            </div>
            <ClipboardCheck size={20} color="#16a34a" />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 5 }}>
                Facility Vertical
              </label>
              <select
                value={facilityType}
                onChange={(e) => setFacilityType(e.target.value)}
                style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 13 }}
              >
                {TARGET_VERTICALS.map((v) => (
                  <option key={v.id} value={v.label}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="analytics-2col" style={{ gap: 10 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 5 }}>
                  Organisation / Site Name
                </label>
                <input
                  type="text"
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  placeholder="e.g. Acme Tech Park"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 13 }}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 5 }}>
                  Work Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="facilities@company.com"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 13 }}
                />
              </div>
            </div>

            <div>
              <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
                Existing Protocols / Interfaces
              </div>
              <div className="verticals-strip">
                {PROTOCOLS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={`vertical-pill ${selectedProtocols.includes(p) ? 'active' : ''}`}
                    onClick={() => toggleItem(selectedProtocols, setSelectedProtocols, p)}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
                Target Smart BMS Modules
              </div>
              <div className="verticals-strip">
                {MODULES.map((m) => (
                  <button
                    key={m}
                    type="button"
                    className={`vertical-pill ${selectedModules.includes(m) ? 'active' : ''}`}
                    onClick={() => toggleItem(selectedModules, setSelectedModules, m)}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ justifyContent: 'center', marginTop: 6 }}>
              {submitted ? (
                <>
                  <CheckCircle2 size={16} /> Assessment Brief Generated (Demo)
                </>
              ) : (
                'Generate Smart BMS Assessment Request'
              )}
            </button>
          </div>
        </form>

        {/* Live Scoping Summary */}
        <div className="section-card">
          <div className="section-header">
            <div>
              <div className="section-eyebrow">ASSESSMENT BRIEF PREVIEW</div>
              <h2 className="section-title">Scope Summary</h2>
            </div>
            <Building2 size={20} color="#16a34a" />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="phase-card">
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Target Vertical &amp; Site</div>
              <div style={{ fontSize: 14, fontWeight: 700, marginTop: 2 }}>
                {facilityType} — {orgName || vertical.siteName}
              </div>
            </div>
            <div className="phase-card">
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Protocols to Survey</div>
              <div className="mono" style={{ fontSize: 12.5, fontWeight: 600, marginTop: 2 }}>
                {selectedProtocols.length > 0 ? selectedProtocols.join(' • ') : 'To be surveyed on-site'}
              </div>
            </div>
            <div className="phase-card">
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Selected Modules</div>
              <div style={{ fontSize: 12.5, fontWeight: 600, marginTop: 2 }}>
                {selectedModules.length > 0 ? selectedModules.join(', ') : 'None selected'}
              </div>
            </div>
            <div className="phase-card">
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Next Step</div>
              <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                01 Assess → Survey existing protocols, data points, network segmentation and
                commissioning requirements.
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

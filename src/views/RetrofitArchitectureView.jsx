import React, { useState } from 'react';
import {
  Network,
  Server,
  Cloud,
  ShieldCheck,
  CheckSquare,
  ArrowDown,
  Lock,
} from 'lucide-react';
import { ARCHITECTURE_LAYERS, RBAC_ROLES } from '../data/bmsData';

export default function RetrofitArchitectureView({
  vertical,
  activeSubPage = 'stack',
}) {
  const [selectedLayerId, setSelectedLayerId] = useState('layer-2');
  const [deployMode, setDeployMode] = useState('hybrid');

  const selectedLayer =
    ARCHITECTURE_LAYERS.find((l) => l.id === selectedLayerId) || ARCHITECTURE_LAYERS[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <section className="section-card">
        <div className="section-header" style={{ marginBottom: 0 }}>
          <div>
            <div className="section-eyebrow">06 / RETROFIT &amp; ARCHITECTURE</div>
            <h1 className="section-title" style={{ fontSize: 26 }}>
              Keep your infrastructure. Add intelligence.
            </h1>
            <p className="section-subtitle">
              Integrate compatible installed BMS, meters, sensors and automation controllers; add
              new hardware only where needed.
            </p>
          </div>
          <span className="status-badge online">● {vertical.protocols}</span>
        </div>
      </section>

      {/* SUB-PAGE 1: 4-LAYER RETROFIT STACK */}
      {activeSubPage === 'stack' && (
        <section className="ops-grid">
          <div className="section-card">
            <div className="section-header">
              <div>
                <div className="section-eyebrow">SYSTEM ARCHITECTURE</div>
                <h2 className="section-title">4-Layer Retrofit Stack (Click Any Layer)</h2>
              </div>
              <Network size={20} color="#16a34a" />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {ARCHITECTURE_LAYERS.map((layer, idx) => {
                const isSel = layer.id === selectedLayer.id;
                return (
                  <React.Fragment key={layer.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedLayerId(layer.id)}
                      style={{
                        textAlign: 'left',
                        padding: '14px 16px',
                        borderRadius: 10,
                        border: isSel ? '2px solid #16a34a' : '1px solid var(--border)',
                        background: isSel ? '#0d1e17' : 'var(--bg-sage)',
                        color: isSel ? '#ffffff' : 'var(--text-primary)',
                        cursor: 'pointer',
                      }}
                    >
                      <div style={{ fontSize: 14, fontWeight: 700 }}>{layer.title}</div>
                      <div
                        className="mono"
                        style={{
                          fontSize: 11.5,
                          marginTop: 4,
                          color: isSel ? '#86efac' : 'var(--text-secondary)',
                        }}
                      >
                        {layer.summary}
                      </div>
                    </button>
                    {idx < ARCHITECTURE_LAYERS.length - 1 && (
                      <div style={{ display: 'flex', justifyContent: 'center', color: '#16a34a' }}>
                        <ArrowDown size={16} />
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* Layer Detail Inspector */}
          <div className="section-card">
            <div className="section-header">
              <div>
                <div className="section-eyebrow">LAYER SPECIFICATION</div>
                <h2 className="section-title">{selectedLayer.title}</h2>
                <p className="section-subtitle">{selectedLayer.summary}</p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {selectedLayer.details.map((d, i) => (
                <div key={i} className="phase-card" style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <CheckSquare size={16} color="#16a34a" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span style={{ fontSize: 13 }}>{d}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SUB-PAGE 2: DEPLOYMENT & RETROFIT VALIDATION */}
      {activeSubPage === 'deployment' && (
        <section className="analytics-2col">
          <div className="section-card">
            <div className="section-header">
              <div>
                <div className="section-eyebrow">DEPLOYMENT OPTIONS</div>
                <h2 className="section-title">On-Premises / Edge vs. Cloud / Hybrid</h2>
              </div>
              <div className="filter-tabs">
                <button
                  type="button"
                  className={`filter-tab ${deployMode === 'edge' ? 'active' : ''}`}
                  onClick={() => setDeployMode('edge')}
                >
                  On-Prem / Edge
                </button>
                <button
                  type="button"
                  className={`filter-tab ${deployMode === 'hybrid' ? 'active' : ''}`}
                  onClick={() => setDeployMode('hybrid')}
                >
                  Cloud / Hybrid
                </button>
              </div>
            </div>

            {deployMode === 'edge' ? (
              <div className="phase-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, fontWeight: 700 }}>
                  <Server size={18} color="#16a34a" /> On-Premises / Edge Processing
                </div>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 6 }}>
                  Local data processing and approved control interfaces inside your facility OT/IT
                  network—ideal for strict data-residency or air-gapped industrial sites.
                </p>
              </div>
            ) : (
              <div className="phase-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, fontWeight: 700 }}>
                  <Cloud size={18} color="#16a34a" /> Cloud / Hybrid Multi-Site
                </div>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 6 }}>
                  Multi-site analytics, central command dashboards, AI forecasting and remote support,
                  paired with local edge gateways for resilient telemetry buffering.
                </p>
              </div>
            )}
          </div>

          <div className="section-card">
            <div className="section-header">
              <div>
                <div className="section-eyebrow">RETROFIT VALIDATION</div>
                <h2 className="section-title">Site Assessment &amp; Commissioning Scope</h2>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                'Survey existing protocols (BACnet, Modbus, KNX, OPC UA, MQTT)',
                'Audit available data points, meter registers and sensor coverage',
                'Verify OT/IT network segmentation & firewall rules',
                'Validate commissioning requirements & safety interlocks',
              ].map((step) => (
                <div key={step} className="phase-card" style={{ fontSize: 13, display: 'flex', gap: 8 }}>
                  <CheckSquare size={16} color="#16a34a" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{step}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SUB-PAGE 3: SECURITY, RBAC & AUDIT */}
      {activeSubPage === 'security' && (
        <section className="section-card">
          <div className="section-header">
            <div>
              <div className="section-eyebrow">SECURITY &amp; GOVERNANCE</div>
              <h2 className="section-title">Role-Based Access, Audit Trails &amp; Network Segmentation</h2>
              <p className="section-subtitle">
                Role-based access, audit trails, network segmentation and secure APIs.
              </p>
            </div>
            <span className="status-badge online" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Lock size={12} /> Zero-Trust OT/IT Boundary
            </span>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Role / Identity</th>
                  <th>Telemetry Access</th>
                  <th>Control / Setpoints</th>
                  <th>Admin Scope</th>
                  <th>Auth / Transport</th>
                </tr>
              </thead>
              <tbody>
                {RBAC_ROLES.map((r) => (
                  <tr key={r.role}>
                    <td style={{ fontWeight: 700 }}>{r.role}</td>
                    <td>{r.telemetry}</td>
                    <td>{r.setpoints}</td>
                    <td>{r.admin}</td>
                    <td><span className="status-badge online">{r.mfa}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <div className="disclaimer-bar">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <ShieldCheck size={16} color="#16a34a" />
          <span>
            <strong>Compatibility Notice:</strong> Protocol support and device compatibility are
            confirmed during site assessment.
          </span>
        </span>
        <span className="mono" style={{ fontWeight: 600 }}>06 / RETROFIT &amp; ARCHITECTURE</span>
      </div>
    </div>
  );
}

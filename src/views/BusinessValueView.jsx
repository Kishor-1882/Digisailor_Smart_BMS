import React, { useState } from 'react';
import {
  TrendingUp,
  RotateCcw,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

const ROADMAP_STEPS = [
  {
    step: '01 Assess',
    desc: 'Survey infrastructure, data points and operating objectives.',
    deliverable: 'Protocol inventory, metering gap list & baseline scope',
  },
  {
    step: '02 Connect',
    desc: 'Integrate selected meters, sensors and existing controllers.',
    deliverable: 'Edge gateway onboarding (BACnet / Modbus / KNX / OPC UA / MQTT)',
  },
  {
    step: '03 Validate',
    desc: 'Establish baseline, test alerts and review control safeguards.',
    deliverable: 'Commissioned interlocks, alarm routing & verified baseline',
  },
  {
    step: '04 Expand',
    desc: 'Scale validated modules, track benefits and improve continuously.',
    deliverable: 'Multi-site rollout, Asset 360 / ESG 360 sync & ongoing AI tuning',
  },
];

export default function BusinessValueView({ onRequestAssessment }) {
  const [monthlyKwh, setMonthlyKwh] = useState(50000);
  const [reductionPct, setReductionPct] = useState(10);
  const [tariffRate, setTariffRate] = useState(8);
  const [activePhase, setActivePhase] = useState('01 Assess');

  const savedMonthlyKwh = Math.round((monthlyKwh * reductionPct) / 100);
  const optimisedKwh = monthlyKwh - savedMonthlyKwh;
  const savedAnnualKwh = savedMonthlyKwh * 12;
  const savedMonthlyInr = savedMonthlyKwh * tariffRate;

  const handleReset = () => {
    setMonthlyKwh(50000);
    setReductionPct(10);
    setTariffRate(8);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <section className="section-card">
        <div className="section-header" style={{ marginBottom: 0 }}>
          <div>
            <div className="section-eyebrow">07 / BUSINESS VALUE &amp; IMPLEMENTATION</div>
            <h1 className="section-title" style={{ fontSize: 26 }}>
              Build a measurable energy-saving case.
            </h1>
            <p className="section-subtitle">
              Start with a baseline, validate one building or utility system, then expand using
              measured performance.
            </p>
          </div>
          <button type="button" className="btn btn-outline" onClick={handleReset}>
            <RotateCcw size={14} /> Reset to Brochure Baseline
          </button>
        </div>
      </section>

      {/* 3 Brochure Illustrative Metric Cards */}
      <section className="kpi-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Illustrative Reduction</span>
            <span className="kpi-icon"><TrendingUp size={16} /></span>
          </div>
          <div className="kpi-value mono" style={{ fontSize: 28, color: 'var(--accent-strong)' }}>
            {reductionPct}%
          </div>
          <div className="kpi-sub mono">
            {monthlyKwh.toLocaleString()} → {optimisedKwh.toLocaleString()} kWh/month
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">kWh Saved Monthly</span>
            <span className="kpi-icon"><TrendingUp size={16} /></span>
          </div>
          <div className="kpi-value mono" style={{ fontSize: 28, color: 'var(--accent-strong)' }}>
            {savedMonthlyKwh.toLocaleString()}
          </div>
          <div className="kpi-sub">
            Baseline minus scenario (₹{savedMonthlyInr.toLocaleString()}/month at ₹{tariffRate}/kWh)
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">kWh Saved Annually</span>
            <span className="kpi-icon"><TrendingUp size={16} /></span>
          </div>
          <div className="kpi-value mono" style={{ fontSize: 28, color: 'var(--accent-strong)' }}>
            {savedAnnualKwh.toLocaleString()}
          </div>
          <div className="kpi-sub">12 equal months assumed</div>
        </div>
      </section>

      {/* Interactive Scenario & Baseline Comparison */}
      <section className="ops-grid">
        <div className="section-card">
          <div className="section-header">
            <div>
              <div className="section-eyebrow">ILLUSTRATIVE ENERGY BASELINE</div>
              <h2 className="section-title">Baseline vs. Optimised Scenario</h2>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginBottom: 20 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, marginBottom: 6 }}>
                <span style={{ fontWeight: 600 }}>Baseline</span>
                <span className="mono" style={{ fontWeight: 700 }}>{monthlyKwh.toLocaleString()} kWh</span>
              </div>
              <div className="progress-track" style={{ height: 14 }}>
                <div className="progress-fill" style={{ width: '100%', background: '#64748b' }} />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, marginBottom: 6 }}>
                <span style={{ fontWeight: 600 }}>Optimised scenario</span>
                <span className="mono" style={{ fontWeight: 700, color: 'var(--accent-strong)' }}>
                  {optimisedKwh.toLocaleString()} kWh
                </span>
              </div>
              <div className="progress-track" style={{ height: 14 }}>
                <div
                  className="progress-fill"
                  style={{ width: `${Math.max(0, 100 - reductionPct)}%`, background: 'var(--accent-strong)' }}
                />
              </div>
            </div>
          </div>

          <div className="disclaimer-bar" style={{ fontSize: 11.5 }}>
            <span>
              <strong>Scenario only:</strong> {reductionPct}% reduction from an assumed{' '}
              {monthlyKwh.toLocaleString()} kWh monthly baseline. At an illustrative ₹{tariffRate}/kWh
              variable energy charge, this equals ₹{savedMonthlyInr.toLocaleString()}/month before
              implementation and operating costs; actual tariffs, weather, occupancy and production
              affect results. Not a verified customer outcome or guaranteed saving.
            </span>
          </div>
        </div>

        {/* Interactive Facility Sliders */}
        <div className="section-card">
          <div className="section-header">
            <div>
              <div className="section-eyebrow">CUSTOMISE FOR CLIENT FACILITY</div>
              <h2 className="section-title">Scenario Parameter Controls</h2>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="phase-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600 }}>
                <span>Monthly Baseline Consumption</span>
                <span className="mono">{monthlyKwh.toLocaleString()} kWh</span>
              </div>
              <input
                type="range"
                min="20000"
                max="250000"
                step="5000"
                value={monthlyKwh}
                onChange={(e) => setMonthlyKwh(parseInt(e.target.value, 10))}
                style={{ width: '100%', marginTop: 8, accentColor: '#16a34a' }}
              />
            </div>

            <div className="phase-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600 }}>
                <span>Illustrative Reduction (%)</span>
                <span className="mono">{reductionPct}%</span>
              </div>
              <input
                type="range"
                min="5"
                max="25"
                step="1"
                value={reductionPct}
                onChange={(e) => setReductionPct(parseInt(e.target.value, 10))}
                style={{ width: '100%', marginTop: 8, accentColor: '#16a34a' }}
              />
            </div>

            <div className="phase-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600 }}>
                <span>Variable Energy Charge (₹/kWh)</span>
                <span className="mono">₹{tariffRate}/kWh</span>
              </div>
              <input
                type="range"
                min="5"
                max="15"
                step="0.5"
                value={tariffRate}
                onChange={(e) => setTariffRate(parseFloat(e.target.value))}
                style={{ width: '100%', marginTop: 8, accentColor: '#16a34a' }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4-Step Implementation Roadmap */}
      <section className="section-card">
        <div className="section-header">
          <div>
            <div className="section-eyebrow">IMPLEMENTATION ROADMAP</div>
            <h2 className="section-title">01 Assess → 02 Connect → 03 Validate → 04 Expand</h2>
          </div>
          <button type="button" className="btn btn-primary" onClick={onRequestAssessment}>
            Request a Smart BMS Assessment <ArrowRight size={14} />
          </button>
        </div>

        <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
          {ROADMAP_STEPS.map((item) => {
            const isSel = activePhase === item.step;
            return (
              <button
                key={item.step}
                type="button"
                className="cap-card"
                onClick={() => setActivePhase(item.step)}
                style={{
                  borderColor: isSel ? '#16a34a' : undefined,
                  background: isSel ? '#e3f1e8' : undefined,
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="mono" style={{ fontSize: 15, fontWeight: 800, color: 'var(--accent-strong)' }}>
                      {item.step}
                    </span>
                    <CheckCircle2 size={16} color={isSel ? '#16a34a' : '#94a3b8'} />
                  </div>
                  <p className="cap-desc" style={{ marginTop: 8, color: 'var(--text-primary)', fontWeight: 500 }}>
                    {item.desc}
                  </p>
                </div>
                <div className="cap-status" style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                  {item.deliverable}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <div className="disclaimer-bar">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <ShieldCheck size={16} color="#16a34a" />
          <span>
            <strong>Business Case Notice:</strong> All figures above are illustrative scenario
            projections only and not verified customer outcomes or guaranteed savings.
          </span>
        </span>
        <span className="mono" style={{ fontWeight: 600 }}>07 / BUSINESS VALUE</span>
      </div>
    </div>
  );
}

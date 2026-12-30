import React, { useState } from 'react';
import {
  BellRing,
  X,
  AlertTriangle,
  MapPin,
  Server,
  Clock,
  Eye,
  CheckCircle2,
} from 'lucide-react';

export default function AlarmsDrawer({
  open,
  onClose,
  events = [],
  sites = [],
  vertical,
  onAcknowledgeEvent,
}) {
  const [drawerTab, setDrawerTab] = useState('dashboard'); // 'dashboard' | 'rollup'

  if (!open) return null;

  const activeAlarms = events.filter((e) => !e.acknowledged);

  const critCount = activeAlarms.filter((e) => e.type === 'alert').length;
  const warnCount = activeAlarms.filter((e) => e.type === 'warn').length;
  const infoCount = activeAlarms.filter((e) => e.type !== 'alert' && e.type !== 'warn').length;

  const siteList = sites.length ? sites : [vertical];
  const siteRollups = siteList.map((s, idx) => {
    const isCurrent = s.id === vertical.id;
    const siteCrit = isCurrent ? critCount : idx === 1 && activeAlarms.length > 0 ? 1 : 0;
    const siteWarn = isCurrent ? warnCount : 0;
    const total = siteCrit + siteWarn;
    return {
      id: s.id,
      name: s.siteName,
      area: s.area,
      crit: siteCrit,
      warn: siteWarn,
      hasAlarm: total > 0,
    };
  });
  const sitesWithAlarms = siteRollups.filter((s) => s.hasAlarm).length;

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.45)',
        zIndex: 1200,
        display: 'flex',
        justifyContent: 'flex-end',
      }}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 410,
          maxWidth: '94vw',
          height: '100vh',
          background: '#f8fafc',
          borderLeft: '1px solid var(--border)',
          boxShadow: '-8px 0 32px rgba(15, 23, 42, 0.16)',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '16px 18px',
            background: '#ffffff',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 9,
                background: '#eff6ff',
                color: '#1d4ed8',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <BellRing size={17} />
            </div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>Alarms</div>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>System Alarms</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              border: '1px solid var(--border)',
              background: '#ffffff',
              borderRadius: 8,
              width: 30,
              height: 30,
              display: 'grid',
              placeItems: 'center',
              cursor: 'pointer',
              color: 'var(--text-secondary)',
            }}
            title="Close Alarms"
          >
            <X size={16} />
          </button>
        </div>

        {/* Toggle Bar: Dashboard | Rollup */}
        <div style={{ padding: '12px 18px 8px' }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              background: '#e2e8f0',
              padding: 3,
              borderRadius: 9,
              gap: 4,
            }}
          >
            {[
              { id: 'dashboard', label: 'Dashboard' },
              { id: 'rollup', label: 'Rollup' },
            ].map((t) => {
              const active = drawerTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setDrawerTab(t.id)}
                  style={{
                    padding: '7px 10px',
                    borderRadius: 7,
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: 12.5,
                    fontWeight: 700,
                    background: active ? '#15803d' : 'transparent',
                    color: active ? '#ffffff' : 'var(--text-secondary)',
                  }}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ padding: '6px 18px', fontSize: 11.5, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.04em' }}>
          <AlertTriangle size={12} style={{ verticalAlign: 'text-bottom', marginRight: 5 }} />
          {activeAlarms.length} ACTIVE ALARM{activeAlarms.length === 1 ? '' : 'S'}
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '8px 18px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          {drawerTab === 'dashboard' ? (
            activeAlarms.length === 0 ? (
              <div
                style={{
                  background: '#ffffff',
                  border: '1px solid var(--border)',
                  borderRadius: 12,
                  padding: 28,
                  textAlign: 'center',
                }}
              >
                <CheckCircle2 size={28} color="#16a34a" style={{ marginBottom: 8 }} />
                <div style={{ fontSize: 14, fontWeight: 700 }}>All System Alarms Acknowledged</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                  Click &ldquo;Simulate Anomaly&rdquo; in the top bar to test a live alert.
                </div>
              </div>
            ) : (
              activeAlarms.map((ev) => {
                const isCrit = ev.type === 'alert';
                const accent = isCrit ? '#dc2626' : ev.type === 'warn' ? '#d97706' : '#2563eb';
                return (
                  <div
                    key={ev.id}
                    style={{
                      background: '#ffffff',
                      border: '1px solid var(--border)',
                      borderTop: `3px solid ${accent}`,
                      borderRadius: 10,
                      padding: 14,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                      <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--text-primary)' }}>
                        {ev.title}
                      </div>
                      <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                        <span
                          style={{
                            fontSize: 10,
                            fontWeight: 800,
                            padding: '2px 7px',
                            borderRadius: 999,
                            background: isCrit ? '#fee2e2' : '#fef3c7',
                            color: accent,
                          }}
                        >
                          {isCrit ? 'CRITICAL' : ev.type === 'warn' ? 'WARNING' : 'INFO'}
                        </span>
                        <span
                          style={{
                            fontSize: 10,
                            fontWeight: 700,
                            padding: '2px 7px',
                            borderRadius: 999,
                            background: '#fef2f2',
                            color: '#dc2626',
                          }}
                        >
                          Active
                        </span>
                      </div>
                    </div>

                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                      {ev.detail}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 11.5, color: 'var(--text-muted)' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <MapPin size={12} /> {vertical.siteName}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <Server size={12} /> {ev.source || 'BMS Controller'}
                      </span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 6, borderTop: '1px solid var(--border)' }}>
                      <span className="mono" style={{ fontSize: 11, color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <Clock size={11} /> {ev.time}
                      </span>
                      <button
                        type="button"
                        className="btn btn-primary"
                        style={{ padding: '5px 12px', fontSize: 12 }}
                        onClick={() => onAcknowledgeEvent?.(ev.id)}
                      >
                        <Eye size={13} /> Acknowledge
                      </button>
                    </div>
                  </div>
                );
              })
            )
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div
                style={{
                  background: '#ffffff',
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  padding: 14,
                }}
              >
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.04em' }}>
                  CUSTOMER SUMMARY
                </div>
                <div style={{ fontSize: 12.5, marginTop: 3, marginBottom: 10, color: 'var(--text-secondary)' }}>
                  <strong>{siteList.length}</strong> sites • <strong>{sitesWithAlarms}</strong> with alarms
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 8 }}>
                  {[
                    { label: 'CRITICAL', val: critCount, color: '#dc2626', bg: '#fef2f2', border: '#fecaca' },
                    { label: 'MAJOR', val: warnCount, color: '#ea580c', bg: '#fff7ed', border: '#fed7aa' },
                    { label: 'MINOR', val: infoCount, color: '#ca8a04', bg: '#fefce8', border: '#fef08a' },
                    { label: 'WARNING', val: 0, color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
                  ].map((box) => (
                    <div
                      key={box.label}
                      style={{
                        background: box.bg,
                        border: `1px solid ${box.border}`,
                        borderRadius: 8,
                        padding: '8px 4px',
                        textAlign: 'center',
                      }}
                    >
                      <div className="mono" style={{ fontSize: 18, fontWeight: 800, color: box.color }}>
                        {box.val}
                      </div>
                      <div style={{ fontSize: 9, fontWeight: 700, color: box.color, marginTop: 2 }}>
                        {box.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {siteRollups.map((s) => (
                <div
                  key={s.id}
                  style={{
                    background: '#ffffff',
                    border: '1px solid var(--border)',
                    borderLeft: `4px solid ${s.hasAlarm ? '#dc2626' : '#16a34a'}`,
                    borderRadius: 10,
                    padding: '12px 14px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 10,
                  }}
                >
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>
                      {s.name}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                      <MapPin size={10} style={{ verticalAlign: 'text-bottom', marginRight: 3 }} />
                      {s.area}
                    </div>
                    {s.hasAlarm && (
                      <div style={{ display: 'flex', gap: 6, marginTop: 7 }}>
                        {s.crit > 0 && (
                          <span
                            style={{
                              fontSize: 10.5,
                              fontWeight: 700,
                              padding: '2px 8px',
                              borderRadius: 999,
                              background: '#fef2f2',
                              color: '#dc2626',
                              border: '1px solid #fecaca',
                            }}
                          >
                            ● {s.crit} Critical
                          </span>
                        )}
                        {s.warn > 0 && (
                          <span
                            style={{
                              fontSize: 10.5,
                              fontWeight: 700,
                              padding: '2px 8px',
                              borderRadius: 999,
                              background: '#fffbeb',
                              color: '#d97706',
                              border: '1px solid #fde68a',
                            }}
                          >
                            ● {s.warn} Major
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  <span
                    style={{
                      width: 9,
                      height: 9,
                      borderRadius: '50%',
                      background: s.hasAlarm ? '#dc2626' : '#16a34a',
                      marginTop: 4,
                      flexShrink: 0,
                    }}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

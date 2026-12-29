import React, { useEffect, useState } from 'react';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import CommandCentreView from './views/CommandCentreView';
import EnergyIntelligenceView from './views/EnergyIntelligenceView';
import HvacEnvironmentView from './views/HvacEnvironmentView';
import WaterUtilitiesView from './views/WaterUtilitiesView';
import AiDigitalTwinView from './views/AiDigitalTwinView';
import LightingSafetyView from './views/LightingSafetyView';
import RetrofitArchitectureView from './views/RetrofitArchitectureView';
import BusinessValueView from './views/BusinessValueView';
import AssessmentView from './views/AssessmentView';
import {
  TARGET_VERTICALS,
  INITIAL_EVENTS,
  SIDEBAR_GROUPS,
} from './data/bmsData';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [activeSubPage, setActiveSubPage] = useState('load');
  const [verticalId, setVerticalId] = useState(TARGET_VERTICALS[0].id);
  const [events, setEvents] = useState(INITIAL_EVENTS);
  const [liveTickOffset, setLiveTickOffset] = useState(0);
  const [clockText, setClockText] = useState(() => new Date().toLocaleTimeString());

  useEffect(() => {
    const timer = setInterval(() => {
      setClockText(new Date().toLocaleTimeString());
      setLiveTickOffset(Math.round((Math.random() - 0.5) * 14));
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const selectedVertical =
    TARGET_VERTICALS.find((v) => v.id === verticalId) || TARGET_VERTICALS[0];

  const activeAlarmCount = events.filter((e) => !e.acknowledged).length;

  const handleAcknowledgeEvent = (id) => {
    setEvents((prev) =>
      prev.map((evt) => (evt.id === id ? { ...evt, acknowledged: true } : evt))
    );
  };

  const handleInjectAnomaly = () => {
    const newEvt = {
      id: `evt-${Date.now()}`,
      type: 'alarm',
      time: 'Just now',
      system: `${selectedVertical.label} • Edge Gateway`,
      title: `Simulated peak demand spike (+18.6 kW) on ${selectedVertical.siteName}`,
      detail: 'Demo trigger: AI flagged unusual load ramp; review HVAC & chiller staging.',
      acknowledged: false,
    };
    setEvents((prev) => [newEvt, ...prev]);
    setActiveTab('overview');
  };

  const activeItem = SIDEBAR_GROUPS.flatMap((g) => g.items).find(
    (i) => i.id === activeTab
  );

  const handleSelectTab = (tabId, subPageId) => {
    setActiveTab(tabId);
    if (subPageId) {
      setActiveSubPage(subPageId);
    } else if (tabId === 'energy') {
      setActiveSubPage('load');
    } else if (tabId === 'hvac') {
      setActiveSubPage('plant');
    } else if (tabId === 'water') {
      setActiveSubPage('overview');
    } else if (tabId === 'twin') {
      setActiveSubPage('floorplan');
    } else if (tabId === 'lighting') {
      setActiveSubPage('zones');
    } else if (tabId === 'architecture') {
      setActiveSubPage('stack');
    }
  };

  return (
    <div className="app-shell">
      <Sidebar
        activeTab={activeTab}
        activeSubPage={activeSubPage}
        onSelectTab={handleSelectTab}
        activeAlarmCount={activeAlarmCount}
      />

      <div className="main-wrapper">
        <TopBar
          selectedVertical={selectedVertical}
          onChangeVertical={setVerticalId}
          onInjectAnomaly={handleInjectAnomaly}
          onRequestAssessment={() => handleSelectTab('assessment')}
          onNavigate={handleSelectTab}
          clockText={clockText}
        />

        <main className="page-content">
          {activeTab === 'overview' ? (
            <CommandCentreView
              vertical={selectedVertical}
              onSelectVertical={setVerticalId}
              events={events}
              onAcknowledgeEvent={handleAcknowledgeEvent}
              onNavigateTab={handleSelectTab}
              liveTickOffset={liveTickOffset}
            />
          ) : activeTab === 'energy' ? (
            <EnergyIntelligenceView
              vertical={selectedVertical}
              liveTickOffset={liveTickOffset}
              activeSubPage={activeSubPage}
              onChangeSubPage={setActiveSubPage}
            />
          ) : activeTab === 'hvac' ? (
            <HvacEnvironmentView
              vertical={selectedVertical}
              activeSubPage={activeSubPage}
              onChangeSubPage={setActiveSubPage}
            />
          ) : activeTab === 'water' ? (
            <WaterUtilitiesView
              vertical={selectedVertical}
              activeSubPage={activeSubPage}
              onChangeSubPage={setActiveSubPage}
            />
          ) : activeTab === 'twin' ? (
            <AiDigitalTwinView
              vertical={selectedVertical}
              activeSubPage={activeSubPage}
            />
          ) : activeTab === 'lighting' ? (
            <LightingSafetyView
              vertical={selectedVertical}
              activeSubPage={activeSubPage}
            />
          ) : activeTab === 'architecture' ? (
            <RetrofitArchitectureView
              vertical={selectedVertical}
              activeSubPage={activeSubPage}
            />
          ) : activeTab === 'roi' ? (
            <BusinessValueView
              onRequestAssessment={() => handleSelectTab('assessment')}
            />
          ) : activeTab === 'assessment' ? (
            <AssessmentView vertical={selectedVertical} />
          ) : (
            <div className="coming-soon-card">
              <div className="section-eyebrow">NEXT SIDEBAR MODULE</div>
              <h2 className="section-title" style={{ marginBottom: 8 }}>
                {activeItem?.label} ({activeItem?.badge})
              </h2>
              <p className="section-subtitle" style={{ marginBottom: 20 }}>
                We are building this application sidebar-by-sidebar. Once you review and
                approve <strong>Sidebar 1 (Command Centre &amp; Overview)</strong>, we will
                build this module next with full brochure content and simulated telemetry.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setActiveTab('overview')}
              >
                Back to Command Centre
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export const SIDEBAR_GROUPS = [
  {
    group: 'Operations',
    items: [
      { id: 'overview', label: 'Command Centre', badge: 'Live', badgeType: 'live', ready: true },
      { id: 'energy', label: 'Energy Intelligence', badge: 'Live', badgeType: 'live', ready: true },
      { id: 'hvac', label: 'HVAC & Environment', badge: 'Live', badgeType: 'live', ready: true },
      { id: 'water', label: 'Water & Utilities', badge: 'Step 4', badgeType: 'soon', ready: false },
    ],
  },
  {
    group: 'Intelligence',
    items: [
      { id: 'twin', label: 'AI & Digital Twin', badge: 'Step 5', badgeType: 'soon', ready: false },
      { id: 'lighting', label: 'Lighting, Space & Safety', badge: 'Step 6', badgeType: 'soon', ready: false },
    ],
  },
  {
    group: 'Platform',
    items: [
      { id: 'architecture', label: 'Retrofit & Architecture', badge: 'Step 7', badgeType: 'soon', ready: false },
    ],
  },
  {
    group: 'Business Case',
    items: [
      { id: 'roi', label: 'Business Value & ROI', badge: 'Step 8', badgeType: 'soon', ready: false },
      { id: 'assessment', label: 'Request Assessment', badge: 'Step 9', badgeType: 'soon', ready: false },
    ],
  },
];

export const TARGET_VERTICALS = [
  {
    id: 'it-park',
    label: 'IT Parks',
    siteName: 'Digisailor Tech Park — Tower A & B',
    location: 'Chennai, India',
    area: '420,000 sq.ft • 12 Floors',
    connectedPoints: '1,840 pts',
    protocols: 'BACnet/IP • Modbus TCP • MQTT',
    kpis: {
      powerKw: 642,
      peakKw: 780,
      todayKwh: 8420,
      baselineDiff: '-9.4% vs baseline',
      solarPct: 24,
      solarKw: 154,
      iaqCo2: 615,
      iaqTemp: 23.4,
      iaqRh: 52,
      waterFlow: 42.5,
      tankPct: 78,
    },
  },
  {
    id: 'factory',
    label: 'Factories',
    siteName: 'Precision Auto Components Plant 02',
    location: 'Hosur Industrial Corridor',
    area: '285,000 sq.ft • 3 Production Bays',
    connectedPoints: '2,410 pts',
    protocols: 'Modbus RTU/TCP • OPC UA • MQTT',
    kpis: {
      powerKw: 1280,
      peakKw: 1450,
      todayKwh: 19650,
      baselineDiff: '-11.2% vs baseline',
      solarPct: 31,
      solarKw: 396,
      iaqCo2: 740,
      iaqTemp: 26.1,
      iaqRh: 48,
      waterFlow: 86.0,
      tankPct: 82,
    },
  },
  {
    id: 'hospital',
    label: 'Hospitals',
    siteName: 'MedCare Multi-Specialty Centre',
    location: 'Bengaluru, India',
    area: '310,000 sq.ft • 8 Clinical Floors',
    connectedPoints: '2,120 pts',
    protocols: 'BACnet/IP • KNX • Modbus TCP',
    kpis: {
      powerKw: 890,
      peakKw: 960,
      todayKwh: 14200,
      baselineDiff: '-7.8% vs baseline',
      solarPct: 14,
      solarKw: 125,
      iaqCo2: 495,
      iaqTemp: 21.8,
      iaqRh: 49,
      waterFlow: 112.4,
      tankPct: 91,
    },
  },
  {
    id: 'hotel',
    label: 'Hotels',
    siteName: 'Grand Horizon Business Hotel',
    location: 'Mumbai, India',
    area: '240,000 sq.ft • 220 Keys',
    connectedPoints: '1,560 pts',
    protocols: 'KNX • BACnet/IP • Modbus',
    kpis: {
      powerKw: 515,
      peakKw: 640,
      todayKwh: 7980,
      baselineDiff: '-10.5% vs baseline',
      solarPct: 18,
      solarKw: 93,
      iaqCo2: 560,
      iaqTemp: 22.5,
      iaqRh: 54,
      waterFlow: 94.0,
      tankPct: 85,
    },
  },
  {
    id: 'airport',
    label: 'Airports',
    siteName: 'Regional Terminal Concourse B',
    location: 'Hyderabad, India',
    area: '680,000 sq.ft • 18 Gates',
    connectedPoints: '3,650 pts',
    protocols: 'BACnet/IP • OPC UA • Modbus TCP',
    kpis: {
      powerKw: 1940,
      peakKw: 2250,
      todayKwh: 28400,
      baselineDiff: '-8.6% vs baseline',
      solarPct: 28,
      solarKw: 543,
      iaqCo2: 680,
      iaqTemp: 23.0,
      iaqRh: 50,
      waterFlow: 148.2,
      tankPct: 88,
    },
  },
  {
    id: 'campus',
    label: 'Campuses',
    siteName: 'National Institute Innovation Campus',
    location: 'Pune, India',
    area: '540,000 sq.ft • 6 Academic Blocks',
    connectedPoints: '2,290 pts',
    protocols: 'BACnet/IP • MQTT • Modbus',
    kpis: {
      powerKw: 720,
      peakKw: 890,
      todayKwh: 9350,
      baselineDiff: '-12.1% vs baseline',
      solarPct: 36,
      solarKw: 259,
      iaqCo2: 590,
      iaqTemp: 24.0,
      iaqRh: 51,
      waterFlow: 64.5,
      tankPct: 74,
    },
  },
  {
    id: 'warehouse',
    label: 'Warehouses',
    siteName: 'South Hub Cold & Dry Logistics',
    location: 'Sriperumbudur, India',
    area: '360,000 sq.ft • 4 Cold Chambers',
    connectedPoints: '980 pts',
    protocols: 'Modbus TCP • MQTT • LoRaWAN',
    kpis: {
      powerKw: 430,
      peakKw: 510,
      todayKwh: 6720,
      baselineDiff: '-9.9% vs baseline',
      solarPct: 42,
      solarKw: 181,
      iaqCo2: 510,
      iaqTemp: 18.2,
      iaqRh: 45,
      waterFlow: 21.0,
      tankPct: 80,
    },
  },
  {
    id: 'data-centre',
    label: 'Data Centres',
    siteName: 'EdgeCore Tier-III Colocation Facility',
    location: 'Navi Mumbai, India',
    area: '180,000 sq.ft • 4 Data Halls',
    connectedPoints: '4,120 pts',
    protocols: 'Modbus TCP • OPC UA • BACnet/IP',
    kpis: {
      powerKw: 3420,
      peakKw: 3680,
      todayKwh: 58900,
      baselineDiff: '-6.4% PUE gain',
      solarPct: 12,
      solarKw: 410,
      iaqCo2: 430,
      iaqTemp: 20.5,
      iaqRh: 44,
      waterFlow: 132.0,
      tankPct: 94,
    },
  },
];

export const PRODUCT_CAPABILITIES = [
  {
    id: 'energy',
    title: 'Energy management',
    desc: 'Metering, demand, power factor, cost allocation and abnormal usage.',
    status: '24 Meters Online • PF 0.98',
    targetTab: 'energy',
    icon: 'Zap',
  },
  {
    id: 'hvac',
    title: 'HVAC management',
    desc: 'Chillers, AHUs, ventilation, setpoints and operating schedules.',
    status: '3/4 Chillers • 12 AHUs Active',
    targetTab: 'hvac',
    icon: 'Wind',
  },
  {
    id: 'water',
    title: 'Water & utilities',
    desc: 'Water, steam, compressed air, gas and fuel consumption.',
    status: 'Flow Normal • Tanks 78%',
    targetTab: 'water',
    icon: 'Droplets',
  },
  {
    id: 'lighting',
    title: 'Smart lighting',
    desc: 'Schedules, occupancy-based control and lighting energy analytics.',
    status: '18 Zones • Auto-Dimming',
    targetTab: 'lighting',
    icon: 'Lightbulb',
  },
  {
    id: 'occupancy',
    title: 'Occupancy & space',
    desc: 'Room and desk utilisation, occupancy trends and space insights.',
    status: '68% Live Utilisation',
    targetTab: 'lighting',
    icon: 'Users',
  },
  {
    id: 'iaq',
    title: 'Indoor air quality',
    desc: 'Temperature, humidity, CO₂ and supported air-quality sensors.',
    status: 'CO₂ 615 ppm • Optimal',
    targetTab: 'hvac',
    icon: 'Thermometer',
  },
  {
    id: 'equipment',
    title: 'Equipment monitoring',
    desc: 'Pumps, motors, generators, lifts and equipment alarms.',
    status: '42 Assets Monitored',
    targetTab: 'water',
    icon: 'Cpu',
  },
  {
    id: 'renewables',
    title: 'Renewable energy',
    desc: 'Solar generation, storage and grid import/export visibility.',
    status: 'Solar + BESS Synchronised',
    targetTab: 'energy',
    icon: 'Sun',
  },
  {
    id: 'fire',
    title: 'Fire & security integration',
    desc: 'Consolidated status and event visibility from approved interfaces.',
    status: 'Life-Safety Panel: Normal',
    targetTab: 'lighting',
    icon: 'ShieldCheck',
  },
  {
    id: 'twin',
    title: 'Digital twin & AI',
    desc: 'Visualise facility conditions, detect anomalies and prioritise actions.',
    status: '2 AI Recommendations',
    targetTab: 'twin',
    icon: 'Boxes',
  },
];

export const INITIAL_EVENTS = [
  {
    id: 'evt-1',
    type: 'ai',
    time: '2 mins ago',
    system: 'AI & Energy Analytics',
    title: 'Abnormal baseload detected on Sub-Meter MDB-03 (+14.2 kW off-hours)',
    detail: 'Recommended: Verify AHU-04 night schedule interlock.',
    acknowledged: false,
  },
  {
    id: 'evt-2',
    type: 'alarm',
    time: '11 mins ago',
    system: 'HVAC Plant',
    title: 'Chiller-02 condenser approach temperature approaching upper limit',
    detail: '4.1 °C delta observed; engineering review suggested.',
    acknowledged: false,
  },
  {
    id: 'evt-3',
    type: 'info',
    time: '28 mins ago',
    system: 'Renewable Integration',
    title: 'Rooftop Solar Array reached 24% facility load offset',
    detail: 'Grid import reduced by 154 kW during peak tariff window.',
    acknowledged: true,
  },
  {
    id: 'evt-4',
    type: 'info',
    time: '45 mins ago',
    system: 'Fire & Security Interface',
    title: 'Hourly supervisory heartbeat verified (read-only interface)',
    detail: 'All zones normal; existing life-safety panel authoritative.',
    acknowledged: true,
  },
];

export const SUBSYSTEM_GATEWAYS = [
  { subsystem: 'Main & Sub-Metering', protocol: 'Modbus TCP', points: 420, latency: '1.2 s', status: 'Online' },
  { subsystem: 'Chillers & AHUs', protocol: 'BACnet/IP', points: 680, latency: '0.8 s', status: 'Online' },
  { subsystem: 'Lighting & Room Panels', protocol: 'KNX / DALI', points: 310, latency: '1.5 s', status: 'Online' },
  { subsystem: 'Pumps, Air & Steam', protocol: 'OPC UA', points: 245, latency: '1.0 s', status: 'Online' },
  { subsystem: 'IAQ & Occupancy Nodes', protocol: 'MQTT', points: 185, latency: '0.5 s', status: 'Online' },
];


export const ENERGY_24H_PROFILE = [
  { hour: '00:00', load: 290, baseline: 310, solar: 0, tariff: 6.2, period: 'Off-Peak' },
  { hour: '02:00', load: 275, baseline: 300, solar: 0, tariff: 6.2, period: 'Off-Peak' },
  { hour: '04:00', load: 280, baseline: 305, solar: 0, tariff: 6.2, period: 'Off-Peak' },
  { hour: '06:00', load: 340, baseline: 370, solar: 18, tariff: 8.0, period: 'Normal' },
  { hour: '08:00', load: 495, baseline: 540, solar: 82, tariff: 8.0, period: 'Normal' },
  { hour: '10:00', load: 615, baseline: 675, solar: 142, tariff: 10.4, period: 'Peak' },
  { hour: '12:00', load: 642, baseline: 710, solar: 168, tariff: 10.4, period: 'Peak' },
  { hour: '14:00', load: 635, baseline: 705, solar: 154, tariff: 8.0, period: 'Normal' },
  { hour: '16:00', load: 590, baseline: 655, solar: 96, tariff: 8.0, period: 'Normal' },
  { hour: '18:00', load: 560, baseline: 620, solar: 22, tariff: 10.4, period: 'Peak' },
  { hour: '20:00', load: 445, baseline: 490, solar: 0, tariff: 10.4, period: 'Peak' },
  { hour: '22:00', load: 330, baseline: 360, solar: 0, tariff: 6.2, period: 'Off-Peak' },
];

export const ENERGY_METERS = [
  { id: 'MDB-01', name: 'Main Incomer (HT/LT)', kwh: 8420, kw: 642, kva: 655, voltage: '415 V', current: '912 A', pf: 0.98, status: 'Online' },
  { id: 'MDB-02', name: 'HVAC Chiller Plant', kwh: 3890, kw: 298, kva: 307, voltage: '414 V', current: '428 A', pf: 0.97, status: 'Online' },
  { id: 'MDB-03', name: 'Lighting & Floor DBs', kwh: 1640, kw: 118, kva: 123, voltage: '416 V', current: '171 A', pf: 0.96, status: 'Anomaly' },
  { id: 'MDB-04', name: 'IT / Server & Critical', kwh: 1920, kw: 145, kva: 146, voltage: '415 V', current: '204 A', pf: 0.99, status: 'Online' },
  { id: 'SOL-01', name: 'Rooftop Solar Inverter', kwh: 1180, kw: 154, kva: 154, voltage: '418 V', current: '213 A', pf: 1.00, status: 'Generating' },
  { id: 'BESS-01', name: 'Battery Storage (250 kWh)', kwh: 310, kw: 42, kva: 42, voltage: '415 V', current: '58 A', pf: 0.99, status: 'Discharging' },
];

export const COST_CENTRES = [
  { name: 'HVAC & Chillers', share: 46, kwh: 3890, peakCost: 18420, offPeakCost: 12180 },
  { name: 'IT & Critical Load', share: 23, kwh: 1920, peakCost: 8940, offPeakCost: 6410 },
  { name: 'Lighting & Common', share: 19, kwh: 1640, peakCost: 7810, offPeakCost: 4920 },
  { name: 'Pumps & Utilities', share: 12, kwh: 970, peakCost: 4320, offPeakCost: 3190 },
];

export const AI_ENERGY_INSIGHTS = [
  {
    id: 'ai-e1',
    severity: 'High',
    title: 'Abnormal off-hours baseload on MDB-03 (Lighting & Floor DBs)',
    detail: 'Nighttime load between 23:00–05:00 averaged 34.2 kW vs. 20.0 kW configured baseline.',
    savingKwh: '426 kWh/mo',
    savingInr: '₹3,408/mo',
    recommendation: 'Enforce occupancy-led floor DB schedule after 22:30.',
  },
  {
    id: 'ai-e2',
    severity: 'Medium',
    title: 'Recurring demand spike (10:30–12:00) during Peak Tariff window',
    detail: 'Simultaneous chiller staging and EV/utility startup pushes demand near 92% of contract limit.',
    savingKwh: '1,150 kWh/mo',
    savingInr: '₹11,960/mo',
    recommendation: 'Stagger Chiller-02 soft-start by 20 mins and discharge BESS-01 at 10:15.',
  },
  {
    id: 'ai-e3',
    severity: 'Low',
    title: 'Solar-to-BESS peak shaving opportunity',
    detail: 'Surplus midday solar generation (12:00–14:00) can charge BESS-01 for 18:00–21:00 peak tariff.',
    savingKwh: '680 kWh/mo',
    savingInr: '₹7,072/mo',
    recommendation: 'Enable automated midday BESS charge profile.',
  },
];


export const ENERGY_7D_PROFILE = [
  { label: 'Mon', load: 8420, baseline: 9250, solar: 1180, peakKva: 685 },
  { label: 'Tue', load: 8690, baseline: 9300, solar: 1240, peakKva: 702 },
  { label: 'Wed', load: 8150, baseline: 9180, solar: 1310, peakKva: 660 },
  { label: 'Thu', load: 8510, baseline: 9220, solar: 1090, peakKva: 694 },
  { label: 'Fri', load: 8380, baseline: 9150, solar: 1215, peakKva: 678 },
  { label: 'Sat', load: 5420, baseline: 6100, solar: 1340, peakKva: 440 },
  { label: 'Sun', load: 4180, baseline: 4850, solar: 1380, peakKva: 345 },
];

export const ENERGY_30D_PROFILE = [
  { label: 'Wk 1', load: 52400, baseline: 58200, solar: 8200, peakKva: 710 },
  { label: 'Wk 2', load: 51100, baseline: 57800, solar: 8650, peakKva: 695 },
  { label: 'Wk 3', load: 53600, baseline: 58900, solar: 7900, peakKva: 724 },
  { label: 'Wk 4', load: 49800, baseline: 57400, solar: 8820, peakKva: 672 },
];

export const ENERGY_METERS_DETAILED = [
  {
    id: 'MDB-01', name: 'Main Incomer (HT/LT)', zone: 'Substation', protocol: 'Modbus TCP',
    kwh: 8420, kw: 642, kva: 655, kvar: 129, pf: 0.98, hz: 50.02, thd: 2.1, status: 'Online',
    phases: { l1V: 239.4, l2V: 240.1, l3V: 238.9, l1A: 910, l2A: 918, l3A: 906 },
  },
  {
    id: 'MDB-02', name: 'HVAC Chiller Plant', zone: 'Roof / Plant', protocol: 'BACnet/IP',
    kwh: 3890, kw: 298, kva: 307, kvar: 74, pf: 0.97, hz: 50.01, thd: 3.4, status: 'Online',
    phases: { l1V: 238.8, l2V: 239.5, l3V: 238.2, l1A: 425, l2A: 432, l3A: 426 },
  },
  {
    id: 'MDB-03', name: 'Lighting & Floor DBs', zone: 'Floors 1–12', protocol: 'KNX / Modbus',
    kwh: 1640, kw: 118, kva: 123, kvar: 34, pf: 0.96, hz: 50.02, thd: 4.8, status: 'Anomaly',
    phases: { l1V: 240.5, l2V: 241.0, l3V: 239.7, l1A: 178, l2A: 164, l3A: 171 },
  },
  {
    id: 'MDB-04', name: 'IT / Server & UPS Room', zone: 'Floor 3', protocol: 'Modbus TCP',
    kwh: 1920, kw: 145, kva: 146, kvar: 18, pf: 0.99, hz: 50.00, thd: 1.8, status: 'Online',
    phases: { l1V: 239.9, l2V: 240.0, l3V: 239.8, l1A: 204, l2A: 205, l3A: 203 },
  },
  {
    id: 'AHU-P1', name: 'AHU & Ventilation Bank', zone: 'Floors 1–6', protocol: 'BACnet/IP',
    kwh: 740, kw: 56, kva: 59, kvar: 18, pf: 0.95, hz: 50.01, thd: 3.9, status: 'Online',
    phases: { l1V: 239.1, l2V: 238.6, l3V: 239.0, l1A: 82, l2A: 84, l3A: 81 },
  },
  {
    id: 'PMP-01', name: 'Domestic & Chilled Pumps', zone: 'Basement', protocol: 'OPC UA',
    kwh: 520, kw: 38, kva: 41, kvar: 15, pf: 0.93, hz: 50.02, thd: 4.1, status: 'Online',
    phases: { l1V: 238.2, l2V: 239.0, l3V: 238.5, l1A: 57, l2A: 58, l3A: 56 },
  },
  {
    id: 'LFT-01', name: 'Passenger & Service Lifts', zone: 'Core A & B', protocol: 'Modbus RTU',
    kwh: 310, kw: 24, kva: 26, kvar: 10, pf: 0.92, hz: 50.01, thd: 5.2, status: 'Online',
    phases: { l1V: 239.0, l2V: 239.4, l3V: 238.8, l1A: 36, l2A: 38, l3A: 35 },
  },
  {
    id: 'EVC-01', name: 'EV Charging Bay (6x 22kW)', zone: 'Parking B1', protocol: 'OCPP / MQTT',
    kwh: 280, kw: 44, kva: 45, kvar: 6, pf: 0.99, hz: 50.02, thd: 2.3, status: 'Online',
    phases: { l1V: 240.1, l2V: 240.2, l3V: 239.9, l1A: 63, l2A: 62, l3A: 64 },
  },
  {
    id: 'SOL-01', name: 'Rooftop Solar Inverter', zone: 'Roof Array', protocol: 'Modbus TCP',
    kwh: 1180, kw: 154, kva: 154, kvar: 0, pf: 1.00, hz: 50.02, thd: 1.6, status: 'Generating',
    phases: { l1V: 241.2, l2V: 241.4, l3V: 241.0, l1A: 213, l2A: 214, l3A: 212 },
  },
  {
    id: 'BESS-01', name: 'Battery Storage (250 kWh)', zone: 'Utility Yard', protocol: 'Modbus TCP',
    kwh: 310, kw: 42, kva: 42, kvar: 4, pf: 0.99, hz: 50.01, thd: 1.9, status: 'Discharging',
    phases: { l1V: 240.0, l2V: 240.1, l3V: 239.9, l1A: 58, l2A: 58, l3A: 59 },
  },
  {
    id: 'DG-01', name: 'Backup DG Set (1010 kVA)', zone: 'Utility Yard', protocol: 'Modbus RTU',
    kwh: 0, kw: 0, kva: 0, kvar: 0, pf: 1.00, hz: 0.00, thd: 0.0, status: 'Standby',
    phases: { l1V: 0, l2V: 0, l3V: 0, l1A: 0, l2A: 0, l3A: 0 },
  },
];

export const TOD_TARIFF_BREAKDOWN = [
  { period: 'Off-Peak (22:00–06:00)', rate: 6.2, kwh: 2180, share: 26, color: '#0ea5e9' },
  { period: 'Normal (06:00–10:00, 14:00–18:00)', rate: 8.0, kwh: 3690, share: 44, color: '#22c55e' },
  { period: 'Peak (10:00–14:00, 18:00–22:00)', rate: 10.4, kwh: 2550, share: 30, color: '#f59e0b' },
];

export const SOLAR_STRINGS = [
  { stringId: 'INV-01 • East Wing', capacityKw: 75, liveKw: 62, yieldToday: 465, efficiency: '97.4%', temp: '44 °C' },
  { stringId: 'INV-02 • West Wing', capacityKw: 75, liveKw: 58, yieldToday: 442, efficiency: '96.9%', temp: '46 °C' },
  { stringId: 'INV-03 • Carport Canopy', capacityKw: 50, liveKw: 34, yieldToday: 273, efficiency: '98.1%', temp: '41 °C' },
];


export const HVAC_CHILLERS = [
  {
    id: 'CH-01', name: 'Water-Cooled Chiller 01 (350 TR)', status: 'Running', loadPct: 78,
    chwSupply: 6.8, chwReturn: 11.9, condApproach: 1.8, pressureBar: 11.4, kw: 142, vfdPct: 82,
    protocol: 'BACnet/IP',
  },
  {
    id: 'CH-02', name: 'Water-Cooled Chiller 02 (350 TR)', status: 'Warning', loadPct: 86,
    chwSupply: 7.4, chwReturn: 12.1, condApproach: 4.1, pressureBar: 13.8, kw: 156, vfdPct: 91,
    protocol: 'BACnet/IP',
    alarmNote: 'Condenser approach temp 4.1 °C approaching upper limit; tube cleaning review suggested.',
  },
  {
    id: 'CH-03', name: 'Water-Cooled Chiller 03 (350 TR)', status: 'Standby', loadPct: 0,
    chwSupply: 12.4, chwReturn: 12.5, condApproach: 0.0, pressureBar: 4.2, kw: 0, vfdPct: 0,
    protocol: 'BACnet/IP',
  },
  {
    id: 'CHWP-01', name: 'Primary Chilled Water Pump 01', status: 'Running', loadPct: 80,
    chwSupply: 6.8, chwReturn: 6.8, condApproach: 0.0, pressureBar: 4.6, kw: 18, vfdPct: 80,
    protocol: 'Modbus TCP',
  },
  {
    id: 'CWP-01', name: 'Condenser Water Pump 01', status: 'Running', loadPct: 85,
    chwSupply: 29.2, chwReturn: 33.6, condApproach: 0.0, pressureBar: 3.9, kw: 22, vfdPct: 85,
    protocol: 'Modbus TCP',
  },
];

export const HVAC_AHUS = [
  { id: 'AHU-01', zone: 'Floors 1–3 (Lobby & Retail)', supplyTemp: 15.2, returnTemp: 23.4, damperPct: 35, fanVfd: 68, filterDp: '145 Pa', status: 'Running' },
  { id: 'AHU-02', zone: 'Floors 4–6 (Operations)', supplyTemp: 14.8, returnTemp: 22.9, damperPct: 40, fanVfd: 74, filterDp: '160 Pa', status: 'Running' },
  { id: 'AHU-03', zone: 'Floors 7–9 (Engineering)', supplyTemp: 15.5, returnTemp: 24.1, damperPct: 55, fanVfd: 82, filterDp: '210 Pa', status: 'Running' },
  { id: 'AHU-04', zone: 'Floors 10–12 (Executive)', supplyTemp: 16.0, returnTemp: 23.2, damperPct: 30, fanVfd: 58, filterDp: '130 Pa', status: 'Running' },
  { id: 'AHU-05', zone: 'Conference & Auditorium', supplyTemp: 15.8, returnTemp: 22.4, damperPct: 20, fanVfd: 42, filterDp: '110 Pa', status: 'Economy' },
  { id: 'FAP-01', zone: 'Basement Ventilation Fan', supplyTemp: 26.5, returnTemp: 27.8, damperPct: 100, fanVfd: 60, filterDp: '95 Pa', status: 'Running' },
];

export const IAQ_ZONES = [
  { zone: 'Open Workspace (Floors 4–9)', temp: 23.4, rh: 52, co2: 615, pm25: 12, occupancy: 74, mode: 'Comfort', status: 'Optimal' },
  { zone: 'Executive Suites (Floors 10–12)', temp: 22.8, rh: 49, co2: 490, pm25: 9, occupancy: 48, mode: 'Comfort', status: 'Optimal' },
  { zone: 'Conference Wing (Floor 5)', temp: 24.2, rh: 55, co2: 940, pm25: 16, occupancy: 88, mode: 'Fresh Air Boost', status: 'Elevated CO₂' },
  { zone: 'Main Lobby & Cafeteria', temp: 23.9, rh: 54, co2: 680, pm25: 18, occupancy: 62, mode: 'Occupancy-Led', status: 'Optimal' },
  { zone: 'IT / Server Support Zone', temp: 20.6, rh: 44, co2: 430, pm25: 7, occupancy: 10, mode: '24x7 Precision', status: 'Optimal' },
  { zone: 'Parking & Basement B1', temp: 27.4, rh: 58, co2: 520, pm25: 24, occupancy: 22, mode: 'CO-Interlocked', status: 'Optimal' },
];

export const HVAC_AI_RECOMMENDATIONS = [
  {
    id: 'hvac-ai-1',
    title: 'Raise CHW Supply Setpoint from 6.8 °C to 7.4 °C during partial load',
    target: 'CH-01 • Primary Chiller Loop',
    comfortImpact: 'Zone temps stay within 23.0–24.0 °C band',
    safetyCheck: 'Within commissioned interlocks & ASHRAE comfort limits',
    savingKwh: '1,420 kWh/mo',
    savingInr: '₹11,360/mo',
  },
  {
    id: 'hvac-ai-2',
    title: 'Increase Fresh-Air Damper (40% → 65%) in Conference Wing before 14:00 peak',
    target: 'AHU-05 • Conference Wing',
    comfortImpact: 'Reduces CO₂ from 940 ppm to < 650 ppm',
    safetyCheck: 'Damper limits & fire-smoke interlocks verified',
    savingKwh: 'Comfort & IAQ Gain',
    savingInr: 'Zero comfort penalty',
  },
  {
    id: 'hvac-ai-3',
    title: 'Shift Floors 10–12 AHU-04 to Unoccupied Setback at 20:00 (from 21:30)',
    target: 'AHU-04 • Occupancy-Led Schedule',
    comfortImpact: 'Occupancy drops below 8% after 19:45',
    safetyCheck: 'Overrideable via local wall thermostat & BMS',
    savingKwh: '860 kWh/mo',
    savingInr: '₹6,880/mo',
  },
];


export const HVAC_24H_TRENDS = [
  { hour: '00:00', chillerKw: 95, chwDelta: 3.8, supplyTemp: 16.5, returnTemp: 22.8, co2: 420 },
  { hour: '04:00', chillerKw: 88, chwDelta: 3.6, supplyTemp: 16.8, returnTemp: 22.4, co2: 410 },
  { hour: '08:00', chillerKw: 245, chwDelta: 4.8, supplyTemp: 15.2, returnTemp: 23.6, co2: 580 },
  { hour: '10:00', chillerKw: 315, chwDelta: 5.2, supplyTemp: 14.8, returnTemp: 24.1, co2: 720 },
  { hour: '12:00', chillerKw: 342, chwDelta: 5.4, supplyTemp: 14.6, returnTemp: 24.4, co2: 790 },
  { hour: '14:00', chillerKw: 338, chwDelta: 5.3, supplyTemp: 14.8, returnTemp: 24.2, co2: 810 },
  { hour: '16:00', chillerKw: 302, chwDelta: 5.0, supplyTemp: 15.0, returnTemp: 23.8, co2: 710 },
  { hour: '18:00', chillerKw: 220, chwDelta: 4.5, supplyTemp: 15.6, returnTemp: 23.4, co2: 590 },
  { hour: '20:00', chillerKw: 140, chwDelta: 4.0, supplyTemp: 16.2, returnTemp: 23.0, co2: 480 },
  { hour: '22:00', chillerKw: 105, chwDelta: 3.8, supplyTemp: 16.4, returnTemp: 22.9, co2: 430 },
];

export const HVAC_WEEKLY_SCHEDULE = [
  { zone: 'Floors 1–3 (Lobby & Retail)', slots: ['Pre-Cool', 'Comfort', 'Comfort', 'Comfort', 'Comfort', 'Economy', 'Setback'] },
  { zone: 'Floors 4–9 (Operations)', slots: ['Pre-Cool', 'Comfort', 'Comfort', 'Comfort', 'Occupancy-Led', 'Setback', 'Setback'] },
  { zone: 'Floors 10–12 (Executive)', slots: ['Setback', 'Occupancy-Led', 'Comfort', 'Comfort', 'Occupancy-Led', 'Setback', 'Setback'] },
  { zone: 'Conference Wing (Floor 5)', slots: ['Setback', 'Occupancy-Led', 'Occupancy-Led', 'Occupancy-Led', 'Occupancy-Led', 'Setback', 'Setback'] },
];

export const SCHEDULE_TIME_LABELS = ['06:00', '08:00', '10:00', '13:00', '17:00', '20:00', '22:00'];

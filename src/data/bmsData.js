export const SIDEBAR_GROUPS = [
  {
    group: 'Operations',
    items: [
      {
        id: 'dashboard',
        label: 'Executive Dashboard',
        badge: '5 pages',
        badgeType: 'ai',
        ready: true,
        defaultSub: 'home',
        children: [
          { id: 'home', label: 'Home' },
          { id: 'energy-dashboard', label: 'Energy Dashboard' },
          { id: 'maintenance-dashboard', label: 'Maintenance Dashboard' },
          { id: 'alarms-overview', label: 'Alarms Overview' },
          { id: 'analytics-overview', label: 'Analytics Overview' },
        ],
      },
      { id: 'overview', label: 'Command Centre', badge: 'Live', badgeType: 'live', ready: true },
      {
        id: 'energy',
        label: 'Energy Intelligence',
        badge: '13 pages',
        badgeType: 'live',
        ready: true,
        defaultSub: 'load',
        children: [
          { id: 'load', label: 'Load & AI Insights' },
          { id: 'energy-consumption', label: 'Energy Consumption' },
          { id: 'consumption-trends', label: 'Consumption Trends' },
          { id: 'demand-forecast', label: 'Demand Forecasting' },
          { id: 'peak-demand', label: 'Peak Demand Analysis' },
          { id: 'phase-balance', label: 'Phase Balance Analysis' },
          { id: 'power-quality', label: 'Power Quality Analysis' },
          { id: 'meter-maintenance', label: 'Predictive Maintenance' },
          { id: 'vfd-savings', label: 'VFD / DrivePak Savings' },
          { id: 'anomaly', label: 'Anomaly Detection' },
          { id: 'metering', label: '3-Phase Sub-Metering' },
          { id: 'tariff', label: 'Tariff & Cost Centres' },
          { id: 'renewables', label: 'Solar, BESS & DG' },
        ],
      },
      {
        id: 'hvac',
        label: 'HVAC & Environment',
        badge: '14 pages',
        badgeType: 'live',
        ready: true,
        defaultSub: 'plant',
        children: [
          { id: 'plant', label: 'Chiller Plant & Loops' },
          { id: 'ahu', label: 'AHU & Ductwork Console' },
          { id: 'iaq', label: 'Humidity & IAQ Analysis' },
          { id: 'cycling', label: 'Cycling Analysis' },
          { id: 'hvac-energy', label: 'HVAC Energy Consumption' },
          { id: 'realtime-temp', label: 'Realtime Temp Monitoring' },
          { id: 'runtime-trends', label: 'Runtime Trends' },
          { id: 'refrigeration', label: 'Refrigeration & Cold Chain' },
          { id: 'failure', label: 'Equipment Failure Prediction' },
          { id: 'setpoint-dev', label: 'Setpoint Deviation' },
          { id: 'temp-diff', label: 'Temperature Differential' },
          { id: 'runtime-eff', label: 'Runtime Efficiency' },
          { id: 'multi-site', label: 'Multi-Site Comparison' },
          { id: 'optimisation', label: 'AI Simulator & Audit Log' },
        ],
      },
      {
        id: 'water',
        label: 'Water & Utilities',
        badge: '4 pages',
        badgeType: 'live',
        ready: true,
        defaultSub: 'overview',
        children: [
          { id: 'overview', label: 'Water & Leak Watch' },
          { id: 'air-steam', label: 'Compressed Air & Steam' },
          { id: 'equipment', label: 'Pump & Motor Health' },
          { id: 'workflows', label: 'Service & Asset/ESG 360' },
        ],
      },
    ],
  },
  {
    group: 'Intelligence',
    items: [
      {
        id: 'twin',
        label: 'AI & Digital Twin',
        badge: '3 pages',
        badgeType: 'live',
        ready: true,
        defaultSub: 'floorplan',
        children: [
          { id: 'floorplan', label: '2D / 3D Floor Plan Twin' },
          { id: 'forecast', label: 'Anomaly & Demand Forecast' },
          { id: 'assistant', label: 'Natural-Language Assistant' },
        ],
      },
      {
        id: 'lighting',
        label: 'Lighting, Space & Safety',
        badge: '3 pages',
        badgeType: 'live',
        ready: true,
        defaultSub: 'zones',
        children: [
          { id: 'zones', label: 'Smart Lighting & Dimming' },
          { id: 'space', label: 'Occupancy & Space' },
          { id: 'safety', label: 'Fire & Security (Read-Only)' },
        ],
      },
      {
        id: 'assistant',
        label: 'Enterprise Assistant',
        badge: '5 pages',
        badgeType: 'live',
        ready: true,
        defaultSub: 'alarm-assistant',
        children: [
          { id: 'alarm-assistant', label: 'Alarm Assistant' },
          { id: 'adr-assistant', label: 'ADR Assistant' },
          { id: 'demand-limiting', label: 'Demand Limiting Assistant' },
          { id: 'floor-plan', label: 'Floor Plan Assistant' },
          { id: 'bulk-action', label: 'Bulk Action & Jobs' },
        ],
      },
    ],
  },
  {
    group: 'Platform',
    items: [
      {
        id: 'fleet',
        label: 'Sites & Device Registry',
        badge: '6 pages',
        badgeType: 'live',
        ready: true,
        defaultSub: 'sites',
        children: [
          { id: 'portfolio', label: 'Portfolio Overview' },
          { id: 'sites', label: 'Sites List & Map' },
          { id: 'devices', label: 'Device Details & Add' },
          { id: 'sensors', label: 'Sensors Analytics' },
          { id: 'templates', label: 'Automation Templates' },
          { id: 'knowledge', label: 'Knowledge Base & SOPs' },
        ],
      },
      {
        id: 'admin',
        label: 'Platform Management',
        badge: '20 pages',
        badgeType: 'live',
        ready: true,
        defaultSub: 'customers',
        children: [
          { id: 'customers', label: 'Customers' },
          { id: 'organizations', label: 'Organizations' },
          { id: 'personas', label: 'Personas' },
          { id: 'sensor-types', label: 'Sensor Types' },
          { id: 'announcements', label: 'System Announcements' },
          { id: 'rma', label: 'RMA & Hardware Returns' },
          { id: 'fota', label: 'FOTA (Firmware OTA)' },
          { id: 'work-orders', label: 'Work Orders' },
          { id: 'support', label: 'Support & Tickets' },
          { id: 'payment-methods', label: 'Payment Methods' },
          { id: 'subscriptions', label: 'Active Subscriptions' },
          { id: 'cart', label: 'Cart & Subscriptions' },
          { id: 'orders', label: 'Orders' },
          { id: 'device-manager', label: 'Device Manager' },
          { id: 'device-audit', label: 'Device Audit Report' },
          { id: 'card-types', label: 'Card Types' },
          { id: 'device-types', label: 'Device Types' },
          { id: 'industries', label: 'Industries' },
          { id: 'sku-items', label: 'SKU Items' },
          { id: 'account-info', label: 'Account Information' },
        ],
      },
      {
        id: 'architecture',
        label: 'Retrofit & Architecture',
        badge: '3 pages',
        badgeType: 'live',
        ready: true,
        defaultSub: 'stack',
        children: [
          { id: 'stack', label: '4-Layer Retrofit Stack' },
          { id: 'deployment', label: 'On-Prem / Cloud & Validation' },
          { id: 'security', label: 'Security, RBAC & Audit' },
        ],
      },
    ],
  },
  {
    group: 'Business Case',
    items: [
      { id: 'roi', label: 'Business Value & ROI', badge: 'Live', badgeType: 'live', ready: true },
      { id: 'assessment', label: 'Request Assessment', badge: 'Live', badgeType: 'live', ready: true },
    ],
  },
];

export const TARGET_VERTICALS = [
  {
    id: 'it-park',
    orgId: 'ORG-101',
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
    orgId: 'ORG-102',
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
    orgId: 'ORG-101',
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
    orgId: 'ORG-103',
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
    orgId: 'ORG-103',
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
    orgId: 'ORG-101',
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
    orgId: 'ORG-102',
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
    orgId: 'ORG-101',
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
  {
    id: 'factory-2',
    orgId: 'ORG-102',
    label: 'Factories',
    siteName: 'Coimbatore Precision Foundry Unit 04',
    location: 'Coimbatore, India',
    area: '215,000 sq.ft • 2 Furnace & CNC Bays',
    connectedPoints: '1,790 pts',
    protocols: 'OPC UA • Modbus TCP • MQTT',
    kpis: {
      powerKw: 980,
      peakKw: 1150,
      todayKwh: 15100,
      baselineDiff: '-10.1% vs baseline',
      solarPct: 29,
      solarKw: 284,
      iaqCo2: 690,
      iaqTemp: 25.4,
      iaqRh: 47,
      waterFlow: 71.0,
      tankPct: 79,
    },
  },
  {
    id: 'hotel-2',
    orgId: 'ORG-103',
    label: 'Hotels',
    siteName: 'Grand Horizon Resort & Convention',
    location: 'Kochi, India',
    area: '195,000 sq.ft • 165 Keys',
    connectedPoints: '1,340 pts',
    protocols: 'KNX • BACnet/IP • Modbus',
    kpis: {
      powerKw: 445,
      peakKw: 560,
      todayKwh: 6890,
      baselineDiff: '-9.2% vs baseline',
      solarPct: 22,
      solarKw: 98,
      iaqCo2: 530,
      iaqTemp: 22.8,
      iaqRh: 56,
      waterFlow: 82.0,
      tankPct: 87,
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


export const WATER_TANKS = [
  { id: 'TANK-01', name: 'Overhead Domestic Tank', levelPct: 78, volumeKl: '156 / 200 kL', status: 'Normal' },
  { id: 'TANK-02', name: 'Underground Raw Sump', levelPct: 64, volumeKl: '320 / 500 kL', status: 'Normal' },
  { id: 'TANK-03', name: 'STP Treated Greywater', levelPct: 85, volumeKl: '85 / 100 kL', status: 'Recycling' },
  { id: 'TANK-04', name: 'Fire Reserve Tank (Authoritative)', levelPct: 98, volumeKl: '196 / 200 kL', status: 'Read-Only' },
];

export const WATER_24H_FLOW = [
  { hour: '00:00', flow: 4.2, baseline: 2.0 },
  { hour: '02:00', flow: 11.8, baseline: 1.8 },
  { hour: '04:00', flow: 12.1, baseline: 2.0 },
  { hour: '06:00', flow: 28.5, baseline: 26.0 },
  { hour: '09:00', flow: 54.0, baseline: 52.0 },
  { hour: '12:00', flow: 62.4, baseline: 60.0 },
  { hour: '15:00', flow: 48.0, baseline: 47.0 },
  { hour: '18:00', flow: 39.2, baseline: 38.0 },
  { hour: '21:00', flow: 18.4, baseline: 16.0 },
];

export const AIR_STEAM_METERS = [
  { id: 'AIR-01', name: 'Main Compressed Air Header', pressure: '7.1 bar', flow: '412 CFM', temp: '28.4 °C', protocol: 'OPC UA', status: 'Online' },
  { id: 'AIR-02', name: 'Shop Floor Pneumatic Loop B', pressure: '6.4 bar', flow: '188 CFM', temp: '29.1 °C', protocol: 'Modbus TCP', status: 'Leak Watch' },
  { id: 'STM-01', name: 'Boiler Steam Header 01', pressure: '115 psi', flow: '1,420 kg/hr', temp: '174.0 °C', protocol: 'OPC UA', status: 'Online' },
  { id: 'GAS-01', name: 'Natural Gas / PNG Incomer', pressure: '1.8 bar', flow: '64 Nm³/hr', temp: '26.0 °C', protocol: 'Modbus RTU', status: 'Online' },
];

export const UTILITY_EQUIPMENT = [
  { id: 'PMP-D1', name: 'Hydro-Pneumatic Booster Pump 01', hours: 3420, vibration: '1.4 mm/s', bearingTemp: '46 °C', health: 94, status: 'Running' },
  { id: 'PMP-D2', name: 'Hydro-Pneumatic Booster Pump 02', hours: 3390, vibration: '1.6 mm/s', bearingTemp: '48 °C', health: 92, status: 'Standby' },
  { id: 'PMP-S1', name: 'STP Transfer & Filter Pump', hours: 5180, vibration: '4.2 mm/s', bearingTemp: '63 °C', health: 71, status: 'Inspect' },
  { id: 'CMP-01', name: 'Screw Air Compressor 01 (75 kW)', hours: 6240, vibration: '2.1 mm/s', bearingTemp: '54 °C', health: 88, status: 'Running' },
  { id: 'BLR-01', name: 'Steam Boiler Feedwater Pump', hours: 2890, vibration: '1.8 mm/s', bearingTemp: '51 °C', health: 91, status: 'Running' },
];

export const INITIAL_SERVICE_TICKETS = [
  {
    id: 'WO-4091',
    asset: 'PMP-S1 • STP Transfer Pump',
    issue: 'Elevated vibration (4.2 mm/s) & bearing temp 63 °C',
    target: 'Asset 360',
    priority: 'High',
    status: 'Dispatched',
  },
  {
    id: 'WO-4092',
    asset: 'Restroom Wing B / Riser 02',
    issue: 'Suspected night-flow leak (12.1 L/min between 02:00–04:00)',
    target: 'Asset 360',
    priority: 'Medium',
    status: 'Open',
  },
];


export const TWIN_FLOOR_PINS = [
  {
    id: 'pin-ch02',
    floor: 'Roof & Plant',
    x: 190,
    y: 120,
    label: 'CH-02 Chiller',
    system: 'HVAC Plant',
    status: 'Warning',
    metrics: 'Load 86% • Condenser Approach 4.1 °C • 156 kW',
    note: 'Approach temp approaching upper limit; tube inspection recommended.',
  },
  {
    id: 'pin-sol01',
    floor: 'Roof & Plant',
    x: 520,
    y: 105,
    label: 'SOL-01 Solar Array',
    system: 'Renewable Energy',
    status: 'Normal',
    metrics: '154 kW Live • 1,180 kWh Today • 97.4% Eff.',
    note: 'Synchronised with BESS-01 for midday peak shaving.',
  },
  {
    id: 'pin-mdb03',
    floor: 'Floor 5 • Operations',
    x: 240,
    y: 185,
    label: 'MDB-03 Floor DB',
    system: 'Energy Metering',
    status: 'Anomaly',
    metrics: '118 kW Live • 34.2 kW Night Baseload (+14.2 kW)',
    note: 'Off-hours baseload anomaly flagged by AI; verify schedule interlock.',
  },
  {
    id: 'pin-ahu05',
    floor: 'Floor 5 • Operations',
    x: 470,
    y: 145,
    label: 'AHU-05 Conf Wing',
    system: 'HVAC & IAQ',
    status: 'Warning',
    metrics: 'CO₂ 940 ppm • Temp 24.2 °C • Occupancy 88%',
    note: 'Fresh-air damper boost recommended (40% → 65%) within safe limits.',
  },
  {
    id: 'pin-pmps1',
    floor: 'Floor 5 • Operations',
    x: 610,
    y: 230,
    label: 'PMP-S1 Riser Sensor',
    system: 'Water & Utilities',
    status: 'Normal',
    metrics: 'Flow 42.5 L/min • Pressure 4.6 bar • Tank 78%',
    note: 'Operating within normal daytime pressure band.',
  },
];

export const AI_FORECAST_7D = [
  { day: 'Mon', actual: 8420, forecast: 8480, optimised: 7700 },
  { day: 'Tue', actual: 8690, forecast: 8610, optimised: 7820 },
  { day: 'Wed', actual: 8150, forecast: 8290, optimised: 7540 },
  { day: 'Thu', actual: null, forecast: 8540, optimised: 7690 },
  { day: 'Fri', actual: null, forecast: 8410, optimised: 7580 },
  { day: 'Sat', actual: null, forecast: 5380, optimised: 4890 },
  { day: 'Sun', actual: null, forecast: 4120, optimised: 3790 },
];

export const ASSISTANT_PRESETS = [
  {
    q: 'Why is MDB-03 flagged overnight?',
    a: 'MDB-03 (Lighting & Floor DBs) drew 34.2 kW between 23:00–05:00 compared to its 20.0 kW configured baseline (+14.2 kW). Approved SOP-EN-04 recommends verifying the Floor 5–9 occupancy-led lighting and AHU schedule interlock.',
  },
  {
    q: 'Show Chiller-02 condenser approach SOP',
    a: 'CH-02 currently reports a 4.1 °C condenser approach (design threshold < 3.5 °C). Per Approved SOP-HV-12: (1) Inspect condenser water strainer ΔP, (2) Schedule tube brushing during off-peak window, (3) Do not bypass commissioned high-pressure interlocks.',
  },
  {
    q: 'How can we reduce Conference Wing CO₂?',
    a: 'Conference Wing (Floor 5) is at 940 ppm CO₂ with 88% occupancy. AI recommends increasing AHU-05 fresh-air damper from 40% to 65% within safe engineering limits, reducing CO₂ below 650 ppm.',
  },
  {
    q: 'What is today’s solar & BESS offset?',
    a: 'Rooftop Solar (SOL-01) is generating 154 kW (24% of current facility demand) with BESS-01 at 76% SoC discharging 42 kW for peak tariff shaving.',
  },
];


export const LIGHTING_ZONES = [
  { id: 'LTG-01', zone: 'Main Lobby & Atrium', protocol: 'KNX / DALI', mode: 'Daylight Harvest', dimPct: 65, kw: 14.2, on: true },
  { id: 'LTG-02', zone: 'Operations Floors 4–6', protocol: 'KNX / DALI', mode: 'Occupancy-Led', dimPct: 85, kw: 38.6, on: true },
  { id: 'LTG-03', zone: 'Engineering Floors 7–9', protocol: 'KNX / DALI', mode: 'Occupancy-Led', dimPct: 80, kw: 32.4, on: true },
  { id: 'LTG-04', zone: 'Conference Wing (Floor 5)', protocol: 'DALI-2', mode: 'Occupancy-Led', dimPct: 90, kw: 11.8, on: true },
  { id: 'LTG-05', zone: 'Basement Parking B1–B2', protocol: 'Modbus / PIR', mode: 'Motion Step-Dim', dimPct: 40, kw: 12.5, on: true },
  { id: 'LTG-06', zone: 'Perimeter & Facade', protocol: 'KNX', mode: 'Astronomical Clock', dimPct: 0, kw: 0.0, on: false },
];

export const SPACE_UTILISATION = [
  { floor: 'Floor 5 • Conference & Collaboration', desksUsed: '42 / 48', roomsUsed: '7 / 8', utilPct: 88, trend: '+12% vs avg' },
  { floor: 'Floor 4–6 • Operations Wing', desksUsed: '218 / 280', roomsUsed: '9 / 12', utilPct: 78, trend: 'Peak 11:00–16:00' },
  { floor: 'Floor 7–9 • Engineering Wing', desksUsed: '184 / 260', roomsUsed: '6 / 10', utilPct: 71, trend: 'Hybrid Tue–Thu' },
  { floor: 'Floor 10–12 • Executive Suites', desksUsed: '38 / 80', roomsUsed: '3 / 8', utilPct: 48, trend: 'Economy HVAC candidate' },
];

export const FIRE_SECURITY_EVENTS = [
  { time: '14:30', system: 'Fire Alarm Panel (FACP)', event: 'All 24 detection loops normal; smoke damper interlocks armed', level: 'Normal' },
  { time: '13:45', system: 'Fire Sprinkler & Jockey', event: 'Header pressure steady at 7.8 bar (Authoritative panel)', level: 'Normal' },
  { time: '12:15', system: 'Access Control Interface', event: 'Approved badge-count sync updated occupancy baseline (642 on-site)', level: 'Info' },
  { time: '09:00', system: 'CCTV / Perimeter NVR', event: 'Gateway heartbeat verified via segmented OT VLAN', level: 'Normal' },
];


export const ARCHITECTURE_LAYERS = [
  {
    id: 'layer-4',
    title: '4. Facility Dashboards & Enterprise Systems',
    summary: 'Command centre • mobile alerts • Asset 360 • ESG 360 • ERP APIs',
    details: [
      'Unified multi-site Command Centre & role-based mobile alerting',
      'Asset 360 bi-directional maintenance work orders & equipment histories',
      'ESG 360 automated energy, water & carbon disclosure feeds',
      'REST / Webhook ERP APIs for cost-centre & utility billing sync',
    ],
  },
  {
    id: 'layer-3',
    title: '3. Digisailor Smart BMS Platform',
    summary: 'Device registry • time-series data • alarms • AI analytics • workflows',
    details: [
      'Central Device Registry mapping physical assets to logical building zones',
      'High-frequency time-series telemetry store with baseline & tariff overlays',
      'Rule-based + AI anomaly detection & alarm escalation workflows',
      'Engineering-gated optimisation recommendations (never overrides life-safety)',
    ],
  },
  {
    id: 'layer-2',
    title: '2. Connectivity & Edge Integration',
    summary: 'BACnet / Modbus / KNX / OPC UA / MQTT via supported interfaces',
    details: [
      'BACnet/IP & MS/TP for Chillers, AHUs, VAVs and existing BMS controllers',
      'Modbus TCP/RTU for HT/LT power meters, solar inverters, BESS and DG sets',
      'KNX / DALI for smart lighting panels & room controllers',
      'OPC UA & MQTT for industrial utility meters (compressed air, steam, IAQ)',
    ],
  },
  {
    id: 'layer-1',
    title: '1. Existing Equipment & Sensors',
    summary: 'HVAC • meters • pumps • lighting • occupancy • existing BMS',
    details: [
      'Keep existing installed chillers, AHUs, pumps, meters and controllers',
      'Add retrofit IoT sensors only where telemetry gaps exist',
      'Existing life-safety & fire panels remain independent and authoritative',
    ],
  },
];

export const RBAC_ROLES = [
  { role: 'Chief Engineer', telemetry: 'Full Read', setpoints: 'Approve within Safe Limits', admin: 'Site Config', mfa: 'Enforced' },
  { role: 'Facility Operator', telemetry: 'Full Read', setpoints: 'Request / Ack Alarms', admin: 'None', mfa: 'Enforced' },
  { role: 'ESG / Finance Auditor', telemetry: 'Energy & Water Read', setpoints: 'Read-Only', admin: 'Export Reports', mfa: 'Enforced' },
  { role: 'Edge Gateway Service', telemetry: 'TLS 1.3 Write', setpoints: 'Interlock-Gated', admin: 'Cert-Pinned', mfa: 'mTLS' },
];


export const NEXREV_TEMPLATES = [
  {
    id: 'tpl-1',
    name: 'IT Park — Default Smart BMS Framework',
    category: 'Default • IT Parks',
    startDate: '01/15/2027',
    equipment: 'HVAC • Lighting • Energy • IAQ',
    schedules: 6,
    org: 'Digisailor Enterprise',
    status: 'Published',
  },
  {
    id: 'tpl-2',
    name: 'Factory — Chiller, Air & Steam Master Template',
    category: 'Industrial • Factories',
    startDate: '02/01/2027',
    equipment: 'Chillers • Compressed Air • Steam • Meters',
    schedules: 10,
    org: 'Digisailor Industrial',
    status: 'Published',
  },
  {
    id: 'tpl-3',
    name: 'Hospital — 24x7 Clinical IAQ & Life-Safety Template',
    category: 'Healthcare • Hospitals',
    startDate: '02/10/2027',
    equipment: 'AHUs • IAQ • Medical Chilled Loop • Read-Only Fire',
    schedules: 8,
    org: 'Digisailor Healthcare',
    status: 'Published',
  },
  {
    id: 'tpl-4',
    name: 'Hotel — Occupancy-Led Guest & Common Area Template',
    category: 'Hospitality • Hotels',
    startDate: '02/18/2027',
    equipment: 'HVAC • KNX Lighting • Water • Solar',
    schedules: 5,
    org: 'Digisailor Hospitality',
    status: 'Published',
  },
  {
    id: 'tpl-5',
    name: 'Campus — Academic Block & Holiday Setback',
    category: 'Education • Campuses',
    startDate: '03/01/2027',
    equipment: 'AHUs • Lighting • Occupancy • Solar + BESS',
    schedules: 9,
    org: 'Digisailor Campuses',
    status: 'Draft',
  },
];

export const KNOWLEDGE_ARTICLES = [
  {
    id: 'kb-1',
    tag: 'Getting Started',
    level: 'beginner',
    title: 'Digisailor Smart BMS Enterprise Guide',
    desc: 'Step-by-step instructions for navigating the Command Centre, switching facility profiles, acknowledging alarms, and reviewing AI insights.',
    views: 142,
  },
  {
    id: 'kb-2',
    tag: 'Edge & Retrofit',
    level: 'intermediate',
    title: 'Edge Gateway User Manual (BACnet / Modbus / KNX / OPC UA)',
    desc: 'Hardware setup, OT network segmentation, register mapping, and commissioning checks for connecting existing BMS and meters.',
    views: 98,
  },
  {
    id: 'kb-3',
    tag: 'Approved SOP',
    level: 'operator',
    title: 'SOP-HV-12: Chiller Condenser Approach & Interlock Safety',
    desc: 'Approved engineering procedure when condenser approach exceeds 3.5 °C. Existing life-safety and high-pressure interlocks remain authoritative.',
    views: 76,
  },
  {
    id: 'kb-4',
    tag: 'Approved SOP',
    level: 'operator',
    title: 'SOP-EN-04: Off-Hours Baseload Lockout & Schedule Audit',
    desc: 'Checklist for investigating overnight kW baseload anomalies on floor DBs and enforcing occupancy-led lighting & AHU schedules.',
    views: 64,
  },
  {
    id: 'kb-5',
    tag: 'Sustainability',
    level: 'beginner',
    title: 'Connecting Smart BMS Telemetry to Asset 360 & ESG 360',
    desc: 'How measured energy, water, steam, and equipment runtime histories flow automatically into maintenance and ESG reporting.',
    views: 53,
  },
];


export const NEXREV_CUSTOMERS = [
  { id: 'CUST-01', name: 'Digisailor Tech Park Ltd', sites: 4, devices: 148, plan: 'Enterprise', status: 'Active' },
  { id: 'CUST-02', name: 'Precision Auto Components', sites: 3, devices: 210, plan: 'Industrial', status: 'Active' },
  { id: 'CUST-03', name: 'MedCare Health Network', sites: 6, devices: 320, plan: 'Healthcare', status: 'Active' },
  { id: 'CUST-04', name: 'Grand Horizon Hospitality', sites: 5, devices: 185, plan: 'Enterprise', status: 'Active' },
];

export const NEXREV_ORGANIZATIONS = [
  { id: 'ORG-101', name: 'South & West Commercial Division', parent: 'Digisailor Enterprise', sites: 4, timezone: 'Asia/Kolkata', status: 'Active' },
  { id: 'ORG-102', name: 'Industrial Manufacturing Corridor', parent: 'Digisailor Industrial', sites: 3, timezone: 'Asia/Kolkata', status: 'Active' },
  { id: 'ORG-103', name: 'Hospitality & Transit Group', parent: 'Digisailor Hospitality', sites: 3, timezone: 'Asia/Kolkata', status: 'Active' },
];

export const NEXREV_PERSONAS = [
  { name: 'Platform Admin', users: 3, scope: 'Full Multi-Site & Hardware Config', mfa: 'Required' },
  { name: 'Chief Engineer', users: 8, scope: 'Approve Setpoints, Schedules & Interlocks', mfa: 'Required' },
  { name: 'Facility Operator', users: 24, scope: 'Monitor Telemetry & Acknowledge Alarms', mfa: 'Required' },
  { name: 'ESG & Finance Auditor', users: 6, scope: 'Read-Only Energy, Water & Cost Reports', mfa: 'Required' },
];

export const NEXREV_SENSOR_TYPES = [
  { id: 'SNS-01', name: '0-10V Humidity Sensor', category: 'rtu • hvac • mio', signal: '0–10 V DC', range: '0–100% RH', status: 'Active' },
  { id: 'SNS-02', name: 'NTC 10K Space Temp Sensor', category: 'hvac • ahu', signal: '10kΩ Type II', range: '-10 to 60 °C', status: 'Active' },
  { id: 'SNS-03', name: 'NDIR CO₂ Indoor Air Sensor', category: 'iaq • ahu', signal: 'Modbus / 0-10V', range: '0–5,000 ppm', status: 'Active' },
  { id: 'SNS-04', name: 'Split-Core CT Power Clamp', category: 'energy • meter', signal: 'Modbus TCP/RTU', range: '0–2,000 A', status: 'Active' },
  { id: 'SNS-05', name: 'Filter Differential Pressure (ΔP)', category: 'ahu • hvac', signal: '4–20 mA', range: '0–500 Pa', status: 'Active' },
];

export const NEXREV_ANNOUNCEMENTS = [
  { id: 'ANN-01', title: 'Scheduled Edge Gateway Firmware v4.2 Rollout', window: 'Sun 02:00–03:30 IST', impact: 'Zero control interruption; telemetry buffered locally', status: 'Published' },
  { id: 'ANN-02', title: 'ESG 360 Automated Monthly Water & Carbon Sync', window: '1st of every month', impact: 'Automated export enabled for all Enterprise sites', status: 'Published' },
];

export const ALARM_ASSISTANT_RULES = [
  { id: 'ALM-R1', name: 'Off-Hours Baseload Anomaly (> +25% vs 30d)', target: 'All Energy Meters', notify: 'Email + Mobile + Asset 360', active: true },
  { id: 'ALM-R2', name: 'Chiller Condenser Approach > 3.5 °C', target: 'Chiller Plant', notify: 'Chief Engineer + BMS', active: true },
  { id: 'ALM-R3', name: 'Zone CO₂ > 900 ppm for 15 mins', target: 'Conference & Operations', notify: 'Facility Operator', active: true },
  { id: 'ALM-R4', name: 'Night Water Flow > 8 L/min (01:00–05:00)', target: 'Domestic Water Risers', notify: 'Plumbing + Asset 360', active: true },
];


export const INITIAL_BULK_JOBS = [
  {
    id: 'JOB-901',
    name: 'Updating HVAC Comfort Schedule',
    org: 'South & West Commercial Division',
    siteCount: 4,
    created: '12/30/2026 09:45',
    execType: 'Immediate',
    scheduled: 'Permanent',
    status: 'Completed',
  },
  {
    id: 'JOB-902',
    name: 'Enable Occupancy-Led Lighting Setback',
    org: 'Hospitality & Transit Group',
    siteCount: 3,
    created: '12/30/2026 09:15',
    execType: 'Immediate',
    scheduled: 'Permanent',
    status: 'Completed',
  },
  {
    id: 'JOB-903',
    name: 'Peak Tariff BESS Discharge Sync',
    org: 'Industrial Manufacturing Corridor',
    siteCount: 3,
    created: '12/30/2026 08:30',
    execType: 'Scheduled',
    scheduled: '12/30/2026 18:00',
    status: 'Scheduled',
  },
  {
    id: 'JOB-904',
    name: 'Return Chiller Loops to Normal Mode',
    org: 'South & West Commercial Division',
    siteCount: 4,
    created: '12/29/2026 20:10',
    execType: 'Manual',
    scheduled: 'One-time',
    status: 'Completed',
  },
];

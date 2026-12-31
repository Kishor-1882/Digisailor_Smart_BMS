import React, { useState } from 'react';
import {
  Users,
  Building,
  Shield,
  Cpu,
  Megaphone,
  Search,
  Download,
  Eye,
  Pencil,
  Trash2,
  Wifi,
  WifiOff,
  Clock,
  RefreshCw,
  CheckCircle2,
  FolderOpen,
  UploadCloud,
} from 'lucide-react';
import {
  NEXREV_CUSTOMERS,
  NEXREV_ORGANIZATIONS,
  NEXREV_PERSONAS,
  NEXREV_SENSOR_TYPES,
  NEXREV_ANNOUNCEMENTS,
} from '../data/bmsData';

export default function PlatformAdminView({ activeSubPage: rawSubPage = 'org-access', onChangeSubPage }) {
  const HUB_DEFAULTS = {
    'org-access': 'customers',
    'hardware-hub': 'device-manager',
    'billing-hub': 'payment-methods',
    'support-hub': 'work-orders',
  };
  const HUB_GROUPS = [
    {
      id: 'org-access',
      title: 'Org & Access',
      tabs: [
        { id: 'customers', label: 'Customers' },
        { id: 'organizations', label: 'Organizations' },
        { id: 'personas', label: 'Personas' },
        { id: 'industries', label: 'Industries' },
        { id: 'account-info', label: 'Account Info' },
      ],
    },
    {
      id: 'hardware-hub',
      title: 'Hardware & Firmware',
      tabs: [
        { id: 'device-manager', label: 'Device Manager' },
        { id: 'device-audit', label: 'Device Audit' },
        { id: 'card-types', label: 'Card Types' },
        { id: 'device-types', label: 'Device Types' },
        { id: 'sensor-types', label: 'Sensor Types' },
        { id: 'fota', label: 'FOTA' },
        { id: 'rma', label: 'RMA' },
      ],
    },
    {
      id: 'billing-hub',
      title: 'Billing & Commerce',
      tabs: [
        { id: 'payment-methods', label: 'Payment Methods' },
        { id: 'subscriptions', label: 'Subscriptions' },
        { id: 'cart', label: 'Cart' },
        { id: 'orders', label: 'Orders' },
        { id: 'sku-items', label: 'SKU Items' },
      ],
    },
    {
      id: 'support-hub',
      title: 'Service & Support',
      tabs: [
        { id: 'work-orders', label: 'Work Orders' },
        { id: 'support', label: 'Support & Tickets' },
        { id: 'announcements', label: 'Announcements' },
      ],
    },
  ];
  const activeSubPage = HUB_DEFAULTS[rawSubPage] || rawSubPage;
  const activeHub = HUB_GROUPS.find((h) => h.id === rawSubPage || h.tabs.some((t) => t.id === activeSubPage));
  const [search, setSearch] = useState('');
  const [rmaSubTab, setRmaSubTab] = useState('rma');
  const [rmaColFilter, setRmaColFilter] = useState({
    id: '',
    user: '',
    customer: '',
    site: '',
    vendor: '',
    status: '',
    created: '',
  });
  const [selectedRma, setSelectedRma] = useState(null);
  const [hoveredWoIdx, setHoveredWoIdx] = useState(null);
  const [selectedWoIdx, setSelectedWoIdx] = useState(null);
  const [vendors, setVendors] = useState([
    {
      name: 'Schneider Electric',
      erpId: '907',
      shippingAccount: 'Digisailor Enterprise',
      active: true,
      internalUse: true,
      externalUse: false,
      address: '42 Industrial Estate, Guindy, Chennai 600032',
      shippingAddress: 'RMA Logistics Dock B, Sriperumbudur 602105',
      contact: 'rma-support@schneider-demo.in • +91 44 4012 8890',
      returnItems: 'BACnet IP Gateways, PowerLogic PM8000 Meters, Relay Modules',
      tasks: ['Verify Serial & Warranty Date', 'Issue Pre-paid Return Label', 'Log Firmware Rev', 'Run Bench Power-On Self Test'],
    },
    {
      name: 'Distech Controls',
      erpId: '914',
      shippingAccount: 'Digisailor Enterprise',
      active: true,
      internalUse: true,
      externalUse: true,
      address: '18 Tech Park Blvd, Whitefield, Bengaluru 560066',
      shippingAddress: 'Electronics Hub Bay 4, Bengaluru 560066',
      contact: 'hardware-rma@distech-demo.in • +91 80 4120 5544',
      returnItems: 'ECB VAV Controllers, Allure IAQ Room Sensors, Actuators',
      tasks: ['Confirm Fault Code', 'Cross-ship Replacement Unit', 'Update Asset Registry'],
    },
    {
      name: 'Honeywell BMS',
      erpId: '922',
      shippingAccount: 'Digisailor Logistics',
      active: true,
      internalUse: false,
      externalUse: true,
      address: '904 Cyber Hub, Gurugram 122002',
      shippingAddress: 'North Warehouse Gate 2, Gurugram 122002',
      contact: 'support@honeywell-demo.in • +91 124 498 3311',
      returnItems: 'NDIR CO₂ Sensors, Chilled Water Valve Actuators',
      tasks: ['Validate Calibration Certificate', 'Generate RMA Authorization #'],
    },
  ]);
  const [selectedVendorIdx, setSelectedVendorIdx] = useState(0);
  const [openVendorAcc, setOpenVendorAcc] = useState('address');
  const [vendorSavedMsg, setVendorSavedMsg] = useState('');
  const [returnTypes, setReturnTypes] = useState([
    'Repair Non-Warranty',
    'Repair - Warranty',
    'Warranty Exchange',
  ]);
  const [newReturnType, setNewReturnType] = useState('');
  const [showAddReturnType, setShowAddReturnType] = useState(false);
  const [editingRtIdx, setEditingRtIdx] = useState(null);
  const [techIssues, setTechIssues] = useState([
    'Does Not Power Up',
    'Display Blank',
    'Missing Pieces',
    'Broken/Chipped Part',
    'Inaccurate Readings',
    'Failed Internal Component',
    'Not accepting Program',
    'Not accepting License',
  ]);
  const [newTechIssue, setNewTechIssue] = useState('');
  const [showAddTechIssue, setShowAddTechIssue] = useState(false);
  const [editingTiIdx, setEditingTiIdx] = useState(null);
  const [fotaTab, setFotaTab] = useState('dashboard');
  const [fotaDeviceSearch, setFotaDeviceSearch] = useState('');
  const [fotaSelectedSerials, setFotaSelectedSerials] = useState([]);
  const [fotaMsg, setFotaMsg] = useState('');
  const [fotaGroups, setFotaGroups] = useState([
    { id: 'FG-1', name: 'BACnet Gateways Gen-3', customer: 'South & West Commercial', count: 8, created: 'Dec 21, 2026, 09:15 AM', category: 'Gateway', status: 'Active' },
    { id: 'FG-2', name: 'Energy Sub-Meters v2.4', customer: 'Industrial Manufacturing', count: 11, created: 'Dec 18, 2026, 02:30 PM', category: 'Metering', status: 'Active' },
    { id: 'FG-3', name: 'AHU & VAV Controllers', customer: 'Hospitality & Transit', count: 12, created: 'Dec 12, 2026, 11:05 AM', category: 'HVAC', status: 'Active' },
    { id: 'FG-4', name: 'DALI Lighting Gateways', customer: 'South & West Commercial', count: 6, created: 'Dec 05, 2026, 04:45 PM', category: 'Lighting', status: 'Active' },
  ]);
  const [fotaGroupSearch, setFotaGroupSearch] = useState('');
  const [showAddFotaGroup, setShowAddFotaGroup] = useState(false);
  const [newFotaGroup, setNewFotaGroup] = useState({ name: '', customer: 'South & West Commercial', category: 'Gateway', count: 4 });
  const [fotaInspectDevice, setFotaInspectDevice] = useState(null);
  const [selectedFotaUpdate, setSelectedFotaUpdate] = useState(null);
  const [fotaUpdateSearch, setFotaUpdateSearch] = useState('');
  const [fwVersionSearch, setFwVersionSearch] = useState('');
  const [fwVersions, setFwVersions] = useState([
    { id: 'FW-1', name: 'v2.4.1', mfg: 'Digisailor Edge', cardType: 'COMMS', devType: 'BACNET', version: '2.4.1', latest: true, type: 'Release', size: '493.97 KB', modified: '4d ago', active: true },
    { id: 'FW-2', name: 'v2.4.1', mfg: 'Digisailor Edge', cardType: 'COMMS', devType: 'MODBUS', version: '2.4.1', latest: true, type: 'Release', size: '455.53 KB', modified: '4d ago', active: true },
    { id: 'FW-3', name: 'v3.1.0', mfg: 'Digisailor Edge', cardType: 'TRICARD', devType: 'METER', version: '3.1.0', latest: true, type: 'Release', size: '465.49 KB', modified: '4d ago', active: true },
    { id: 'FW-4', name: 'v1.9.4', mfg: 'Digisailor Edge', cardType: 'COMMS', devType: 'DALI', version: '1.9.4', latest: true, type: 'Release', size: '436.36 KB', modified: '4d ago', active: true },
    { id: 'FW-5', name: 'v2.4.2-dev1', mfg: 'Digisailor Edge', cardType: 'COMMS', devType: 'BACNET', version: '2.4.2-dev1', latest: false, type: 'Test', size: '499.81 KB', modified: '2d ago', active: true },
    { id: 'FW-6', name: 'v2.2.6-dev2', mfg: 'Digisailor Edge', cardType: 'DRIVEPAK', devType: 'VFD', version: '2.2.6-dev2', latest: false, type: 'Test', size: '460.57 KB', modified: '2d ago', active: true },
  ]);
  const [workOrders, setWorkOrders] = useState([
    { id: 'WO-2026-VSI12', customer: 'South & West Commercial', custCode: '4ae400ce', mode: 'multi-site', details: '2 sites • 48,000 sqft', total: '₹8,45,000', date: 'Dec 28, 2026', status: 'Draft', assignee: 'Arjun Kumar' },
    { id: 'WO-2026-PNKTV', customer: 'Industrial Manufacturing', custCode: 'f3da0b84', mode: 'single-site', details: 'Single site • Chiller Plant', total: '₹4,92,000', date: 'Dec 24, 2026', status: 'In Progress', assignee: 'Priya Nair' },
    { id: 'WO-2026-KLM09', customer: 'Hospitality & Transit', custCode: '91bc22a1', mode: 'multi-site', details: '3 sites • 92,500 sqft', total: '₹11,20,000', date: 'Dec 18, 2026', status: 'Completed', assignee: 'Karthik R' },
  ]);
  const [woSearch, setWoSearch] = useState('');
  const [woStatusFilter, setWoStatusFilter] = useState('All');
  const [woModeFilter, setWoModeFilter] = useState('All');
  const [woAssigneeFilter, setWoAssigneeFilter] = useState('All');
  const [showNewWo, setShowNewWo] = useState(false);
  const [selectedWo, setSelectedWo] = useState(null);
  const [woStep, setWoStep] = useState(1);
  const [woPriceSiteIdx, setWoPriceSiteIdx] = useState(0);
  const [woLineItems, setWoLineItems] = useState([
    { item: '3-Phase Power Meter', qty: 2, unitCost: 24000, unitPrice: 38000 },
    { item: 'BACnet / Modbus Comms Gateway', qty: 1, unitCost: 19500, unitPrice: 36000 },
    { item: 'HVAC Zone Controller (AHU/RTU)', qty: 6, unitCost: 14000, unitPrice: 24500 },
  ]);
  const [woInstallItems, setWoInstallItems] = useState([
    { item: 'Installation Labor (hrs)', qty: 16, unitCost: 1200, unitPrice: 2400 },
    { item: 'Commissioning & BMS Point Mapping', qty: 1, unitCost: 18000, unitPrice: 35000 },
    { item: 'Project Engineering Support', qty: 1, unitCost: 8500, unitPrice: 18000 },
  ]);
  const [woSites, setWoSites] = useState([
    { code: 'BLR01', name: 'IT Park Tower A', city: 'Bengaluru', state: 'KA', sqft: 24000, units: 6, lcps: 2, controller: 'BACnet', features: ['BT Zone', 'Power', 'OSA'], install: true },
    { code: 'CHE02', name: 'Assembly Plant Bay', city: 'Chennai', state: 'TN', sqft: 24000, units: 4, lcps: 2, controller: 'Modbus', features: ['BT Zone', 'Supply', 'Power'], install: true },
  ]);
  const [newWo, setNewWo] = useState({ customer: 'South & West Commercial', mode: 'single-site', details: 'Single site • BMS Retrofit', total: '₹3,50,000', assignee: 'Arjun Kumar' });
  const [woViewMode, setWoViewMode] = useState('orders');
  const [pricingTab, setPricingTab] = useState('hardware');
  const [hwDefaults, setHwDefaults] = useState([
    { item: 'Digisailor BACnet Comms Gateway', cost: 19500, price: 36000, hrs: 5 },
    { item: 'Digisailor T8 HVAC Controller', cost: 22000, price: 42000, hrs: 1 },
    { item: 'Digisailor T2 Zone Controller', cost: 18500, price: 34000, hrs: 1 },
    { item: 'Hard-wired Temp/RH Combo Sensor', cost: 4500, price: 7500, hrs: 2 },
    { item: 'Hard-wired Space CO₂ Sensor', cost: 6800, price: 11500, hrs: 2 },
    { item: '3-Phase Smart Energy Meter', cost: 24000, price: 38000, hrs: 2 },
    { item: 'Lighting Contactor Panel (5 contactors)', cost: 38000, price: 68000, hrs: 1 },
  ]);
  const [laborDefaults, setLaborDefaults] = useState([
    { item: 'Digisailor BACnet Comms Gateway Labor', hrs: 5, cost: 6000, price: 12000 },
    { item: 'Digisailor T8 HVAC Controller Labor', hrs: 1, cost: 1200, price: 2400 },
    { item: 'Digisailor T2 Zone Controller Labor', hrs: 1, cost: 1200, price: 2400 },
    { item: 'Hard-wired Temp/RH Combo Sensor Labor', hrs: 2, cost: 2400, price: 4800 },
    { item: 'Hard-wired Space CO₂ Sensor Labor', hrs: 2, cost: 2400, price: 4800 },
    { item: '3-Phase Smart Energy Meter Labor', hrs: 2, cost: 2400, price: 4800 },
  ]);
  const [specialItems, setSpecialItems] = useState([
    { item: 'Trip Charge', cost: 4500, price: 6500 },
    { item: 'Per Diem (per day)', cost: 2500, price: 4500 },
    { item: 'Proj Support / Internal Labor', cost: 6000, price: 18000 },
  ]);
  const [liftRentals, setLiftRentals] = useState([
    { type: 'Lift Rental — 1 Day', cost: 8500, price: 13500 },
    { type: 'Lift Rental — 1 Week', cost: 28000, price: 44800 },
  ]);
  const [customers, setCustomers] = useState(
    NEXREV_CUSTOMERS.map((c, idx) => ({
      ...c,
      email: ['ops@southcommercial.in', 'plant@indmfg.in', 'facilities@hosptransit.in'][idx % 3],
      phone: ['+91 80 4120 9001', '+91 44 2815 4420', '+91 22 6640 7788'][idx % 3],
      address: ['Bengaluru, KA', 'Chennai, TN', 'Mumbai, MH'][idx % 3],
    }))
  );
  const [showNewCustomer, setShowNewCustomer] = useState(false);
  const [newCustomer, setNewCustomer] = useState({ name: '', email: '', phone: '', address: '', sites: 1, plan: 'Enterprise' });
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [acctTab, setAcctTab] = useState('general');
  const [editingAcct, setEditingAcct] = useState(false);
  const [acctProfile, setAcctProfile] = useState({
    company: 'Digisailor Technologies Pvt Ltd',
    domain: 'digisailor.com',
    website: 'https://www.digisailor.com',
    industry: 'Smart Building & Energy Management',
  });
  const [usersList, setUsersList] = useState([
    { email: 'arjun.kumar@digisailor.com', name: 'Arjun Kumar', persona: 'PA', customer: 'Digisailor Enterprise', phone: '+91 80 4120 9001', lang: 'EN' },
    { email: 'priya.nair@digisailor.com', name: 'Priya Nair', persona: 'NE', customer: 'Digisailor Enterprise', phone: '+91 44 2815 4420', lang: 'EN' },
    { email: 'karthik.r@digisailor.com', name: 'Karthik Rajan', persona: 'NE', customer: 'South & West Commercial', phone: '+91 80 4992 1180', lang: 'EN' },
    { email: 'vikram.s@digisailor.com', name: 'Vikram Singh', persona: 'NA', customer: 'Industrial Manufacturing', phone: '+91 20 6610 3400', lang: 'EN' },
    { email: 'meera.iyer@digisailor.com', name: 'Meera Iyer', persona: 'PA', customer: 'Hospitality & Transit', phone: '+91 22 6640 7788', lang: 'EN' },
  ]);
  const [userPersonaFilter, setUserPersonaFilter] = useState('All');
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUser, setNewUser] = useState({ email: '', name: '', persona: 'NE', customer: 'Digisailor Enterprise', phone: '', lang: 'EN' });
  const [supportTickets, setSupportTickets] = useState([
    { id: 'DS-1038', title: 'Chiller-2 Modbus Gateway Firmware Sync', category: 'Hardware / Gateway', priority: 'High', status: 'Open', date: 'Dec 29, 2026', site: 'Digisailor Tech Park' },
    { id: 'DS-1037', title: 'New monitoring device onboarding — Tower B', category: 'Onboarding', priority: 'Medium', status: 'Open', date: 'Dec 27, 2026', site: 'Chennai Innovation Hub' },
    { id: 'DS-1036', title: 'Alarm routing test — Critical Escalation', category: 'Alarms & Rules', priority: 'Low', status: 'Closed', date: 'Dec 24, 2026', site: 'Digisailor Tech Park' },
    { id: 'DS-1035', title: 'IAQ CO₂ sensor calibration request', category: 'Sensors', priority: 'Medium', status: 'Closed', date: 'Dec 21, 2026', site: 'Mumbai BKC Tower' },
    { id: 'DS-1034', title: 'BACnet/IP MSTP polling interval tuning', category: 'Controls', priority: 'Low', status: 'Closed', date: 'Dec 18, 2026', site: 'Pune Chakan Plant' },
  ]);
  const [supportView, setSupportView] = useState('overview');
  const [showNewTicket, setShowNewTicket] = useState(false);
  const [newTicket, setNewTicket] = useState({ title: '', category: 'Hardware / Gateway', priority: 'Medium', site: 'Digisailor Tech Park' });
  const [ticketFilter, setTicketFilter] = useState('All');
  const [paymentCards, setPaymentCards] = useState([]);
  const [showAddCard, setShowAddCard] = useState(false);
  const [newCard, setNewCard] = useState({ brand: 'Visa', last4: '', exp: '', holder: '' });
  const [bankAccounts, setBankAccounts] = useState([]);
  const [showAddBank, setShowAddBank] = useState(false);
  const [newBank, setNewBank] = useState({ bankName: '', acctLast4: '', ifsc: '' });
  const [purchaseOrders, setPurchaseOrders] = useState([
    { po: '764328912', status: 'Expired', validFrom: 'Apr 10, 2025', validTo: 'Apr 24, 2025', amount: 62500 },
    { po: '882910445', status: 'Approved', validFrom: 'Jan 01, 2026', validTo: 'Dec 31, 2026', amount: 420000 },
    { po: '904120118', status: 'Approved', validFrom: 'Jun 15, 2026', validTo: 'Jun 14, 2027', amount: 185000 },
  ]);
  const [showNewPo, setShowNewPo] = useState(false);
  const [newPo, setNewPo] = useState({ po: '', validFrom: 'Dec 30, 2026', validTo: 'Dec 30, 2027', amount: '' });
  const [cartStep, setCartStep] = useState(1);
  const [cartQtys, setCartQtys] = useState({ io2x2: 0, comms: 0, stdIo: 0 });
  const [promoCode, setPromoCode] = useState('');
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [cartOrderPlaced, setCartOrderPlaced] = useState(false);
  const [addedPlans, setAddedPlans] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState({
    id: 'OR10014',
    date: 'Jun 4, 2026, 10:05 AM',
    customer: 'Digisailor Enterprise',
    status: 'submitted',
    itemsCount: 32,
    subtotal: 1840000,
    discount: 368000,
    promo: 'SAVE20',
    tax: 264960,
    total: 1736960,
    tracking: '794879036363',
    address: 'Digisailor Tech Park, Tower A & B, Bengaluru, KA 560001, IN',
    createdBy: 'arjun.kumar@digisailor.com',
    items: [
      { name: 'Digisailor COMMS Gateway', qty: 7, unitPrice: 67000, method: 'credit card', total: 469000 },
      { name: 'Digisailor DrivePak VFD Connect', qty: 9, unitPrice: 41000, method: 'credit card', total: 369000 },
      { name: 'Digisailor Standard I/O Device', qty: 13, unitPrice: 67000, method: 'credit card', total: 871000 },
      { name: 'Digisailor 2×2 I/O Device', qty: 3, unitPrice: 43667, method: 'PO', total: 131000 },
    ],
    payments: [
      { method: 'credit card', amount: 482600 },
      { method: 'credit card', amount: 379700 },
      { method: 'credit card', amount: 896260 },
      { method: 'PO', amount: 131000 },
    ],
  });
  const [deviceCards, setDeviceCards] = useState([
    { imei: '350457791620253', type: 'T8', device: 'DS-0601 RTU-6', customer: 'Digisailor Enterprise', org: 'Digisailor Enterprise', conn: 'Connected', active: true, configured: true, provisioned: true },
    { imei: '351516173344276', type: 'T8', device: 'DS-0601 AHU-4', customer: 'Digisailor Enterprise', org: 'Digisailor Enterprise', conn: 'Connected', active: true, configured: true, provisioned: true },
    { imei: '350457791621376', type: 'T8', device: 'DS-0601 RTU-11', customer: 'Digisailor Enterprise', org: 'Digisailor Enterprise', conn: 'Connected', active: true, configured: true, provisioned: true },
    { imei: '350457791621210', type: 'T8', device: 'DS-0601 RTU-5', customer: 'Digisailor Enterprise', org: 'Digisailor Enterprise', conn: 'Connected', active: true, configured: true, provisioned: true },
    { imei: '351034922852383', type: 'T2', device: 'DS-0601 GEN-2', customer: 'Digisailor Enterprise', org: 'Digisailor Enterprise', conn: 'Connected', active: true, configured: true, provisioned: true },
    { imei: '350457791607466', type: 'T2', device: 'DS-0601 GEN-3', customer: 'Digisailor Enterprise', org: 'Digisailor Enterprise', conn: 'Connected', active: true, configured: true, provisioned: true },
    { imei: '351034922852375', type: 'T2', device: 'DS-0601 GEN-1', customer: 'Digisailor Enterprise', org: 'Digisailor Enterprise', conn: 'Connected', active: true, configured: true, provisioned: true },
    { imei: '351034922836295', type: 'COMMS', device: 'DS-0601 DrivePak-9', customer: 'Digisailor Enterprise', org: 'Digisailor Enterprise', conn: 'Connected', active: true, configured: true, provisioned: true },
    { imei: '351034922835180', type: 'COMMS', device: 'DS-0601 DrivePak-5', customer: 'Digisailor Enterprise', org: 'Digisailor Enterprise', conn: 'Connected', active: true, configured: true, provisioned: true },
    { imei: '351034922837848', type: 'COMMS', device: 'DS-0601 DrivePak-6', customer: 'Digisailor Enterprise', org: 'Digisailor Enterprise', conn: 'Connected', active: true, configured: true, provisioned: true },
    { imei: '351034922836725', type: 'COMMS', device: 'DS-0601 DrivePak-12', customer: 'Digisailor Enterprise', org: 'Digisailor Enterprise', conn: 'Connected', active: true, configured: true, provisioned: true },
    { imei: '351034922835479', type: 'COMMS', device: 'DS-0601 DrivePak-10', customer: 'Digisailor Enterprise', org: 'Digisailor Enterprise', conn: 'Disconnected', active: true, configured: true, provisioned: true },
    { imei: '351034922835792', type: 'COMMS', device: 'DS-0601 DrivePak-8', customer: 'Digisailor Enterprise', org: 'Digisailor Enterprise', conn: 'Connected', active: true, configured: true, provisioned: true },
  ]);
  const [dmSearch, setDmSearch] = useState('');
  const [dmTypeFilter, setDmTypeFilter] = useState('All');
  const [showUploadCard, setShowUploadCard] = useState(false);
  const [newCardDevice, setNewCardDevice] = useState({ imei: '', type: 'COMMS', device: '', customer: 'Digisailor Enterprise' });
  const [selectedDmCard, setSelectedDmCard] = useState(null);
  const [dmActionMsg, setDmActionMsg] = useState('');
  const [dmTempUnit, setDmTempUnit] = useState('C');
  const [auditSearch, setAuditSearch] = useState('');
  const [auditHealthFilter, setAuditHealthFilter] = useState('All');
  const [selectedCardType, setSelectedCardType] = useState(null);
  const [deviceTypesList, setDeviceTypesList] = useState([
    { id: 'dt-1', name: 'Novar Unit Ventilator Controller - Niagara', desc: 'Novar Unit Ventilator Controller', make: 'Novar', model: 'UVC-13', profile: '—', category: 'Rooftop Unit', cardCat: '—', active: true },
    { id: 'dt-2', name: 'Siemens Digital Energy Meter', desc: 'Siemens Digital Energy Meter', make: 'Siemens', model: 'SC1700EM', profile: '—', category: 'Meter', cardCat: '—', active: true },
    { id: 'dt-3', name: '3 Heat + 2 Cool', desc: '3 Heat + 2 Cool', make: '3Heat2Cool', model: '3Heat2Cool', profile: '3Heat2Cool', category: 'HVAC Unit', cardCat: 'T8', active: false },
    { id: 'dt-4', name: 'Analog Monitoring Input', desc: 'General I/O Monitor Only', make: 'Digisailor', model: '—', profile: 'MonitorOnly', category: 'General Device', cardCat: 'T8', active: true },
    { id: 'dt-5', name: 'BACnet RTU Controller', desc: 'BACnet RTU Controller', make: 'Distech', model: 'ECB-203', profile: 'distech_ecb_203', category: 'Rooftop Unit', cardCat: '—', active: false },
    { id: 'dt-6', name: 'BACnet VAV Controller', desc: 'BACnet VAV Controller', make: 'Distech', model: 'ECB-VAV', profile: '—', category: 'Rooftop Unit', cardCat: '—', active: true },
    { id: 'dt-7', name: 'Blue Ridge Dimming Panel', desc: 'Blue Ridge Dimming Panel', make: 'Blue Ridge', model: 'Dimming Panel', profile: '—', category: 'Lighting Controller', cardCat: '—', active: true },
    { id: 'dt-8', name: 'Captive Aire Paragon RTU - MSTP', desc: 'CaptiveAire Paragon RTU', make: 'CaptiveAire', model: 'Paragon', profile: 'captiveaire_doas_zone_return_mstp', category: 'Rooftop Unit', cardCat: 'COMMS Card', active: true },
    { id: 'dt-9', name: 'Carrier Open V2', desc: 'Carrier Open V2 Board', make: 'Carrier', model: 'Open V2', profile: 'carrier_open_v2', category: 'Rooftop Unit', cardCat: 'COMMS Card', active: true },
  ]);
  const [dtSearch, setDtSearch] = useState('');
  const [dtCatFilter, setDtCatFilter] = useState('All');
  const [showAddDt, setShowAddDt] = useState(false);
  const [newDt, setNewDt] = useState({ name: '', make: '', model: '', category: 'Rooftop Unit', cardCat: 'COMMS Card' });
  const [selectedDeviceType, setSelectedDeviceType] = useState(null);
  const [dtDetailTab, setDtDetailTab] = useState('templates');
  const [dtConfigFlags, setDtConfigFlags] = useState({ calcEnergy: false, trackLoc: false, isSensor: false });
  const [industriesList, setIndustriesList] = useState([
    { id: 'BC2E6407-CA2F-4C52-A67B-54B93B0E0BAE', desc: 'IT Parks & Commercial Campuses', active: true },
    { id: '819B2A1A-4929-4F7C-8C0E-F43EDAA7DA0C', desc: 'Healthcare & Hospitals', active: true },
    { id: 'FBCFAA73-0073-476C-A78E-7D439C74DD64', desc: 'Manufacturing', active: true },
    { id: 'F7924FB8-E3F9-473C-99F0-3F8F2FAA6CFF', desc: 'QSR-Limited', active: true },
    { id: 'A6A38BD8-FD3D-4A15-9000-37584C9EC9EC', desc: 'QSR24×7', active: true },
    { id: '397BCEAF-2988-4F15-9802-F5B01028E0BE', desc: 'Retail', active: true },
    { id: '661DB3F4-E49C-4532-A071-231F0C89229E', desc: 'Technology Service Provider', active: true },
    { id: 'C6B2E1B0-5CB8-40D5-8046-43BAD4EC2B36', desc: 'Hospitality & Transit', active: true },
    { id: 'F6AC9C18-5D7B-47E5-8915-CE32F38AB428', desc: 'Legacy Test Industry', active: false },
  ]);
  const [indSearch, setIndSearch] = useState('');
  const [indStatusFilter, setIndStatusFilter] = useState('All');
  const [showAddInd, setShowAddInd] = useState(false);
  const [newIndDesc, setNewIndDesc] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState(null);
  const [indDetailTab, setIndDetailTab] = useState('operations');
  const [orgsList, setOrgsList] = useState(() =>
    NEXREV_ORGANIZATIONS.map((o, idx) => ({
      ...o,
      domain: idx === 0 ? 'digisailor.com' : idx === 1 ? 'southwestcommercial.in' : 'industrialmfg.in',
      industry: idx === 0 ? 'Technology Service Provider' : idx === 1 ? 'Commercial Real Estate' : 'Manufacturing',
      active: o.status === 'Active',
    }))
  );
  const [orgSearch, setOrgSearch] = useState('');
  const [orgStatusFilter, setOrgStatusFilter] = useState('All');
  const [showAddOrg, setShowAddOrg] = useState(false);
  const [newOrg, setNewOrg] = useState({ name: '', domain: '', industry: 'Technology Service Provider' });
  const [selectedOrg, setSelectedOrg] = useState(null);
  const [showOrgDetails, setShowOrgDetails] = useState(true);
  const [orgPrimary, setOrgPrimary] = useState(false);
  const [personasMatrix, setPersonasMatrix] = useState([
    { code: 'CA', desc: 'Customer Admin', pa: false, po: false, cust: true, partner: false, admin: true },
    { code: 'CU', desc: 'Customer', pa: false, po: false, cust: true, partner: false, admin: false },
    { code: 'NA', desc: 'Digisailor Administrator', pa: false, po: true, cust: false, partner: false, admin: true },
    { code: 'NE', desc: 'Digisailor Employee', pa: false, po: true, cust: true, partner: false, admin: true },
    { code: 'NT', desc: 'Digisailor Technician', pa: false, po: true, cust: true, partner: false, admin: true },
    { code: 'OA', desc: 'Organization Administrator', pa: false, po: true, cust: false, partner: false, admin: true },
    { code: 'PA', desc: 'Platform Administrator', pa: true, po: true, cust: false, partner: false, admin: true },
    { code: 'PM', desc: 'Partner Manager', pa: false, po: false, cust: false, partner: true, admin: true },
    { code: 'PR', desc: 'Partner', pa: false, po: false, cust: false, partner: true, admin: false },
    { code: 'PS', desc: 'Prospect', pa: false, po: false, cust: false, partner: false, admin: false },
  ]);
  const [personaSearch, setPersonaSearch] = useState('');
  const [showAddPersona, setShowAddPersona] = useState(false);
  const [newPersona, setNewPersona] = useState({ code: '', desc: '' });
  const [sensorTypesList, setSensorTypesList] = useState([
    { id: 'st-1', desc: '0-10V CO2 Sensor', make: '—', model: '—', mfg: '—', info: 'CO2', ble: 'No', active: true },
    { id: 'st-2', desc: '0-10V Humidity Sensor', make: '—', model: '—', mfg: '—', info: 'Humidity', ble: 'No', active: true },
    { id: 'st-3', desc: '0-5V 120A CT', make: '—', model: '—', mfg: '—', info: 'Current', ble: 'No', active: true },
    { id: 'st-4', desc: '0-5V 50A CT', make: '—', model: '—', mfg: '—', info: 'Current', ble: 'No', active: true },
    { id: 'st-5', desc: '10K Type II Temperature Sensor', make: '—', model: '—', mfg: '—', info: 'Temperature', ble: 'No', active: true },
    { id: 'st-6', desc: '10K Type III Temperature Sensor', make: '—', model: '—', mfg: '—', info: 'Temperature', ble: 'No', active: true },
    { id: 'st-7', desc: '11K Type II Temperature Sensor', make: '—', model: '—', mfg: '—', info: 'Temperature', ble: 'No', active: true },
    { id: 'st-8', desc: '4-20mA CO2 Sensor', make: '—', model: '—', mfg: '—', info: 'CO2', ble: 'No', active: true },
    { id: 'st-9', desc: '4-20mA Humidity Sensor', make: '—', model: '—', mfg: '—', info: 'Humidity', ble: 'No', active: true },
    { id: 'st-10', desc: '4-20mA Light Sensor', make: '—', model: '—', mfg: '—', info: 'Light', ble: 'No', active: true },
    { id: 'st-11', desc: 'Dry Contact', make: '—', model: '—', mfg: '—', info: 'Contact', ble: 'No', active: true },
    { id: 'st-12', desc: 'Ruuvi Temperature Sensor', make: 'Ruuvi', model: 'RuuviTag', mfg: 'Ruuvi', info: 'Temperature', ble: 'Yes', active: true },
    { id: 'st-13', desc: 'Digisailor Bluetooth Space Sensor', make: 'Digisailor', model: 'BLE-TH-01', mfg: 'Digisailor', info: 'Temperature', ble: 'Yes', active: true },
  ]);
  const [stSearch, setStSearch] = useState('');
  const [stInfoFilter, setStInfoFilter] = useState('All');
  const [showAddSt, setShowAddSt] = useState(false);
  const [newSt, setNewSt] = useState({ desc: '', make: '—', model: '—', info: 'Temperature', ble: 'No' });
  const [selectedSensorType, setSelectedSensorType] = useState(null);
  const [skuItemsList, setSkuItemsList] = useState([
    { id: 'sku-1', name: 'Digisailor Enterprise Seat License', category: 'subscription', price: 21000, cart: true, active: true },
    { id: 'sku-2', name: 'Digisailor 2×2 I/O Device', category: 'device', price: 42000, cart: true, active: true },
    { id: 'sku-3', name: 'Digisailor 2×2 I/O Device - Monthly Connection Fee', category: 'subscription', price: 500, cart: false, active: false },
    { id: 'sku-4', name: 'Digisailor COMMS - Connected DrivePak Monthly Device Fee', category: 'subscription', price: 175, cart: true, active: true },
    { id: 'sku-5', name: 'Digisailor COMMS - HVAC Monthly Device Fee', category: 'subscription', price: 425, cart: true, active: true },
    { id: 'sku-6', name: 'Digisailor COMMS - Lighting Monthly Device Fee', category: 'subscription', price: 250, cart: true, active: true },
    { id: 'sku-7', name: 'Digisailor COMMS - Meter Monthly Device Fee', category: 'subscription', price: 425, cart: true, active: true },
    { id: 'sku-8', name: 'Digisailor COMMS Gateway', category: 'device', price: 67000, cart: true, active: true },
    { id: 'sku-9', name: 'Digisailor COMMS Gateway - Monthly Connection Fee', category: 'subscription', price: 750, cart: false, active: false },
    { id: 'sku-10', name: 'Digisailor DrivePak Connect Device', category: 'device', price: 41000, cart: false, active: false },
    { id: 'sku-11', name: 'Digisailor DrivePak Connect Device - Monthly Connection Fee', category: 'subscription', price: 425, cart: false, active: false },
  ]);
  const [skuSearch, setSkuSearch] = useState('');
  const [skuCatFilter, setSkuCatFilter] = useState('All');
  const [showAddSku, setShowAddSku] = useState(false);
  const [newSku, setNewSku] = useState({ name: '', category: 'device', price: '' });
  const [selectedSkuItem, setSelectedSkuItem] = useState(null);
  const [custDetailTab, setCustDetailTab] = useState('platform');
  const [custFlags, setCustFlags] = useState({
    enterprise: true,
    hosted: true,
    dataExchange: false,
    dataForwarding: false,
    wss: false,
    mqtt: false,
    internalMqtt: false,
    api: false,
    sso: false,
    cache: false,
    apiOpt: false,
    netsuiteSync: true,
    bulkUpdates: false,
    adr: false,
    taxExempt: false,
  });
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [ticketCommentText, setTicketCommentText] = useState('');
  const [ticketCommentInternal, setTicketCommentInternal] = useState(false);
  const [ticketCommentsMap, setTicketCommentsMap] = useState({
    'DS-1038': [{ author: 'Digisailor Cloud Support', time: 'Dec 29, 2026, 12:31 PM', text: 'Confirmed firmware sync queued for next maintenance window.', internal: false }],
    'DS-1037': [{ author: 'Priya Nair', time: 'Dec 27, 2026, 10:15 AM', text: 'Added BACnet/IP device profile for Tower B.', internal: false }],
  });
  const [selectedUser, setSelectedUser] = useState(null);
  const [userScopeStep, setUserScopeStep] = useState(1);
  const [editingUser, setEditingUser] = useState(false);
  const [userSyncMsg, setUserSyncMsg] = useState('');
  const [userScopeData, setUserScopeData] = useState({
    regions: ['South India', 'West India'],
    divisions: ['IT Parks & Campuses', 'Commercial Towers'],
    cities: ['Bengaluru', 'Chennai', 'Mumbai'],
    sites: ['Digisailor Tech Park — Tower A & B', 'Chennai Innovation Hub', 'Mumbai BKC Tower'],
  });
  const [monthlyFees, setMonthlyFees] = useState([
    { device: 'Comms Gateway Monthly Fees', cost: 60, price: 750 },
    { device: 'T8 Controller Monthly Fees', cost: 60, price: 750 },
    { device: 'T2 Zone Controller Monthly Fees', cost: 40, price: 450 },
  ]);
  const [fotaUpdates, setFotaUpdates] = useState([
    { id: 'FU-1', name: 'Gateway Update a70a1101', desc: 'BACnet gateway security & TLS 1.3 update', type: 'device', devices: 1, version: 'v2.4.1', status: 'Completed', created: '2d ago', updated: '2d ago' },
    { id: 'FU-2', name: 'Sub-Meter Rollout 5c04c50e', desc: 'Group firmware rollout for Energy Sub-Meters v2.4', type: 'group', devices: 11, version: 'v3.1.0', status: 'Completed', created: '2d ago', updated: '2d ago' },
    { id: 'FU-3', name: 'AHU Controller 0e61c3b4', desc: 'Individual controller firmware update to v2.4.1', type: 'device', devices: 1, version: 'v2.4.1', status: 'INITIATED', created: '1d ago', updated: '1d ago' },
    { id: 'FU-4', name: 'DrivePak VFD Batch 4a8a3dfb', desc: 'DrivePak VFD ramp-rate & efficiency patch', type: 'group', devices: 6, version: 'v2.2.6', status: 'applying', created: '6h ago', updated: '2h ago' },
    { id: 'FU-5', name: 'DALI Gateway 9b22f10a', desc: 'DALI daylight harvesting curve update', type: 'device', devices: 1, version: 'v1.9.4', status: 'Error', created: '1d ago', updated: '6h ago' },
  ]);
  const q = search.trim().toLowerCase();

  const RMA_ROWS = [
    { id: '20261228142707688', user: 'arjun.kumar@digisailor.com', customer: 'South & West Commercial', site: 'DS-BLR-01 • IT Park', vendor: 'Schneider Electric', status: 'Started', created: '2026-12-28', issue: 'BACnet gateway RS-485 port timeout' },
    { id: '20261221191108452', user: 'priya.nair@digisailor.com', customer: 'Industrial Manufacturing', site: 'DS-CHE-02 • Assembly', vendor: 'Distech Controls', status: 'Completed', created: '2026-12-21', issue: 'VAV damper actuator calibration fault' },
    { id: '20261218183135259', user: 'priya.nair@digisailor.com', customer: 'Hospitality & Transit', site: 'DS-MUM-03 • Hotel', vendor: 'Honeywell BMS', status: 'Completed', created: '2026-12-18', issue: 'IAQ CO₂ NDIR sensor drift' },
    { id: '20261214163459302', user: 'karthik.r@digisailor.com', customer: 'South & West Commercial', site: 'DS-HYD-04 • Healthcare', vendor: 'Siemens Building', status: 'Completed', created: '2026-12-14', issue: 'Chilled water flow meter transducer' },
    { id: '20261208052009680', user: 'vikram.s@digisailor.com', customer: 'Industrial Manufacturing', site: 'DS-PUN-05 • Logistics', vendor: 'ABB Metering', status: 'Started', created: '2026-12-08', issue: '3-Phase CT clamp loose terminal' },
    { id: '20261128051254009', user: 'raj.s@digisailor.com', customer: 'Hospitality & Transit', site: 'DS-DEL-06 • Transit', vendor: 'Delta Controls', status: 'Started', created: '2026-11-28', issue: 'DALI lighting gateway power supply' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <section className="section-card">
        <div className="section-header" style={{ marginBottom: 12 }}>
          <div>
            <div className="section-eyebrow">PLATFORM MANAGEMENT</div>
            <h1 className="section-title" style={{ fontSize: 24 }}>
              {activeSubPage === 'customers' && 'Customers'}
              {activeSubPage === 'organizations' && 'Organizations'}
              {activeSubPage === 'personas' && 'Personas & RBAC Scopes'}
              {activeSubPage === 'sensor-types' && 'Sensor Types Catalog'}
              {activeSubPage === 'announcements' && 'System Announcements'}
              {activeSubPage === 'rma' && 'Return Merchandise Authorization (RMA)'}
              {activeSubPage === 'fota' && 'FOTA — Firmware Over-The-Air Management'}
              {activeSubPage === 'work-orders' && 'All Work Orders'}
              {activeSubPage === 'support' && 'Support Overview'}
              {activeSubPage === 'payment-methods' && 'Payment Methods'}
              {activeSubPage === 'subscriptions' && 'Active Subscriptions'}
              {activeSubPage === 'cart' && 'Cart & Subscriptions'}
              {activeSubPage === 'orders' && 'Orders'}
              {activeSubPage === 'device-manager' && 'Device Manager'}
              {activeSubPage === 'device-audit' && 'Device Audit Report'}
              {activeSubPage === 'card-types' && 'Card Types'}
              {activeSubPage === 'device-types' && 'Device Types'}
              {activeSubPage === 'industries' && 'Industries'}
              {activeSubPage === 'sku-items' && 'SKU Items'}
              {activeSubPage === 'account-info' && 'Account Information'}
            </h1>
          </div>
          <div className="search-input-wrap">
            <Search size={14} className="search-icon" />
            <input
              type="text"
              className="search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search records..."
            />
          </div>
        </div>

        {activeHub && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, paddingBottom: 14, marginBottom: 16, borderBottom: '1px solid var(--border)' }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)' }}>
              {activeHub.title}
            </div>
            <div className="filter-tabs" style={{ flexWrap: 'wrap' }}>
              {activeHub.tabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`filter-tab ${activeSubPage === t.id ? 'active' : ''}`}
                  onClick={() => onChangeSubPage?.(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {activeSubPage === 'customers' && selectedCustomer && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              Customers &rsaquo; <strong style={{ color: 'var(--text-primary)' }}>{selectedCustomer.name}</strong>
            </div>

            <div className="phase-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, padding: '14px 18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <button
                  type="button"
                  className="btn"
                  onClick={() => setSelectedCustomer(null)}
                  style={{ padding: '6px 10px', fontWeight: 600 }}
                >
                  ← Back
                </button>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 18, fontWeight: 800 }}>{selectedCustomer.name}</span>
                    <span className={`status-badge ${selectedCustomer.status === 'Active' ? 'online' : 'alert'}`} style={{ fontSize: 11 }}>
                      • {selectedCustomer.status}
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                    Digisailor Enterprise • {selectedCustomer.email?.split('@')[1] || 'digisailor.com'}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <span className="mono" style={{ padding: '5px 10px', borderRadius: 7, background: '#f8fafc', border: '1px solid var(--border)', fontSize: 11, color: 'var(--text-muted)' }}>
                  ID Z6990185-1DA4-4E7Z-AE9D-{selectedCustomer.id}
                </span>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    const created = {
                      id: `WO-2026-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
                      customer: selectedCustomer.name,
                      custCode: selectedCustomer.id,
                      mode: 'multi-site',
                      details: `${selectedCustomer.sites} site(s) • BMS Retrofit`,
                      total: '₹4,50,000',
                      date: 'Dec 30, 2026',
                      status: 'Draft',
                      assignee: 'Arjun Kumar',
                    };
                    setWorkOrders((prev) => [created, ...prev]);
                    setSelectedWo(created);
                  }}
                >
                  + Start Work Order
                </button>
              </div>
            </div>

            {/* 5 Sub-Tabs */}
            <div className="filter-tabs">
              {[
                { id: 'financial', label: '₹ Financial' },
                { id: 'platform', label: 'Platform' },
                { id: 'crm', label: 'CRM & NetSuite' },
                { id: 'custom', label: 'Customization' },
                { id: 'metadata', label: 'Metadata' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`filter-tab ${custDetailTab === t.id ? 'active' : ''}`}
                  onClick={() => setCustDetailTab(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {custDetailTab === 'platform' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.15fr', gap: 16, alignItems: 'start' }}>
                {/* Left Column */}
                <div className="phase-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div>
                    <div className="section-eyebrow" style={{ marginBottom: 10 }}>DIGISAILOR PLATFORM</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>Digisailor Enterprise</span>
                        <button type="button" onClick={() => setCustFlags((p) => ({ ...p, enterprise: !p.enterprise }))} className={`status-badge ${custFlags.enterprise ? 'online' : ''}`} style={{ cursor: 'pointer' }}>
                          • {custFlags.enterprise ? 'On' : 'Off'}
                        </button>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>Cloud Hosted</span>
                        <button type="button" onClick={() => setCustFlags((p) => ({ ...p, hosted: !p.hosted }))} className={`status-badge ${custFlags.hosted ? 'online' : ''}`} style={{ cursor: 'pointer' }}>
                          • {custFlags.hosted ? 'On' : 'Off'}
                        </button>
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 12 }}>
                      <div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Platform Host Name</div>
                        <div className="mono" style={{ fontSize: 12, fontWeight: 600 }}>https://172.16.100.7:454</div>
                      </div>
                      <div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Platform Base URL</div>
                        <div className="mono" style={{ fontSize: 12, fontWeight: 600 }}>https://172.16.100.7:454</div>
                      </div>
                    </div>
                  </div>

                  <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                    <div className="section-eyebrow" style={{ marginBottom: 10 }}>DATA EXCHANGE</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13 }}>
                      {[
                        { key: 'dataExchange', label: 'Enable Data Exchange' },
                        { key: 'dataForwarding', label: 'Enable Data Exchange Forwarding' },
                      ].map((row) => (
                        <div key={row.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span>{row.label}</span>
                          <button type="button" onClick={() => setCustFlags((p) => ({ ...p, [row.key]: !p[row.key] }))} className={`status-badge ${custFlags[row.key] ? 'online' : ''}`} style={{ cursor: 'pointer' }}>
                            • {custFlags[row.key] ? 'On' : 'Off'}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                    <div className="section-eyebrow" style={{ marginBottom: 10 }}>CONNECTIVITY</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: 12.5 }}>
                      {[
                        { key: 'wss', label: 'WSS' },
                        { key: 'mqtt', label: 'MQTT' },
                        { key: 'internalMqtt', label: 'Internal MQTT' },
                        { key: 'api', label: 'Digisailor API' },
                        { key: 'sso', label: 'SSO' },
                        { key: 'cache', label: 'Cache' },
                        { key: 'apiOpt', label: 'API Optimized' },
                      ].map((row) => (
                        <div key={row.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span>{row.label}</span>
                          <button type="button" onClick={() => setCustFlags((p) => ({ ...p, [row.key]: !p[row.key] }))} className={`status-badge ${custFlags[row.key] ? 'online' : ''}`} style={{ cursor: 'pointer', fontSize: 11 }}>
                            • {custFlags[row.key] ? 'On' : 'Off'}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                    <div className="section-eyebrow" style={{ marginBottom: 10 }}>NETSUITE SYNC</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13 }}>
                      <span>Sync from NetSuite</span>
                      <button type="button" onClick={() => setCustFlags((p) => ({ ...p, netsuiteSync: !p.netsuiteSync }))} className={`status-badge ${custFlags.netsuiteSync ? 'online' : ''}`} style={{ cursor: 'pointer' }}>
                        • {custFlags.netsuiteSync ? 'On' : 'Off'}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right Column */}
                <div className="phase-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div>
                    <div className="section-eyebrow" style={{ marginBottom: 10 }}>CUSTOMER INFO</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 13 }}>
                      <div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Name</div>
                        <strong>{selectedCustomer.name}</strong>
                      </div>
                      <div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Company</div>
                        <strong>{selectedCustomer.name}</strong>
                      </div>
                      <div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Abbreviation</div>
                        <strong>{selectedCustomer.id}</strong>
                      </div>
                      <div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Organization</div>
                        <strong>Digisailor Enterprise</strong>
                      </div>
                      <div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Industry</div>
                        <strong>{selectedCustomer.plan || 'Enterprise'}</strong>
                      </div>
                      <div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Domain</div>
                        <span className="status-badge info mono" style={{ fontSize: 11.5 }}>{selectedCustomer.email?.split('@')[1] || 'digisailor.com'}</span>
                      </div>
                      <div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Customer Type</div>
                        <strong>C</strong>
                      </div>
                      <div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Time Zone</div>
                        <strong>Asia/Kolkata (IST)</strong>
                      </div>
                    </div>
                  </div>

                  <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                    <div className="section-eyebrow" style={{ marginBottom: 6 }}>COMPANY ADDRESS</div>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{selectedCustomer.address}</div>
                  </div>

                  <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                    <div className="section-eyebrow" style={{ marginBottom: 10 }}>STATUS &amp; FEATURES</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>Active</span>
                        <span className="status-badge online">• {selectedCustomer.status === 'Active' ? 'On' : 'Off'}</span>
                      </div>
                      {[
                        { key: 'bulkUpdates', label: 'Bulk Updates' },
                        { key: 'adr', label: 'ADR' },
                        { key: 'taxExempt', label: 'Tax Exempt' },
                      ].map((row) => (
                        <div key={row.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span>{row.label}</span>
                          <button type="button" onClick={() => setCustFlags((p) => ({ ...p, [row.key]: !p[row.key] }))} className={`status-badge ${custFlags[row.key] ? 'online' : ''}`} style={{ cursor: 'pointer' }}>
                            • {custFlags[row.key] ? 'On' : 'Off'}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                    <div className="section-eyebrow" style={{ marginBottom: 8 }}>CONTACTS (1)</div>
                    <div style={{ padding: 12, borderRadius: 8, background: '#f8fafc', border: '1px solid var(--border)', fontSize: 12.5 }}>
                      <div style={{ fontWeight: 700, marginBottom: 4 }}>Contact 1</div>
                      <div style={{ color: 'var(--text-muted)' }}>{selectedCustomer.email} • {selectedCustomer.phone}</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {custDetailTab !== 'platform' && (
              <>

            <div className="phase-card" style={{ background: '#ffffff', padding: 18 }}>
              <div style={{ fontSize: 14.5, fontWeight: 700, marginBottom: 12 }}>Contact Information</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 14, fontSize: 13 }}>
                <div>
                  <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>NAME</div>
                  <input
                    type="text"
                    value={selectedCustomer.name}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSelectedCustomer((prev) => ({ ...prev, name: val }));
                      setCustomers((prev) => prev.map((c) => (c.id === selectedCustomer.id ? { ...c, name: val } : c)));
                    }}
                    style={{ width: '100%', padding: '6px 8px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 13, marginTop: 3 }}
                  />
                </div>
                <div>
                  <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>EMAIL</div>
                  <input
                    type="email"
                    value={selectedCustomer.email}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSelectedCustomer((prev) => ({ ...prev, email: val }));
                      setCustomers((prev) => prev.map((c) => (c.id === selectedCustomer.id ? { ...c, email: val } : c)));
                    }}
                    style={{ width: '100%', padding: '6px 8px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 13, marginTop: 3 }}
                  />
                </div>
                <div>
                  <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>PHONE</div>
                  <input
                    type="text"
                    value={selectedCustomer.phone}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSelectedCustomer((prev) => ({ ...prev, phone: val }));
                      setCustomers((prev) => prev.map((c) => (c.id === selectedCustomer.id ? { ...c, phone: val } : c)));
                    }}
                    style={{ width: '100%', padding: '6px 8px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 13, marginTop: 3 }}
                  />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>ADDRESS</div>
                  <input
                    type="text"
                    value={selectedCustomer.address}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSelectedCustomer((prev) => ({ ...prev, address: val }));
                      setCustomers((prev) => prev.map((c) => (c.id === selectedCustomer.id ? { ...c, address: val } : c)));
                    }}
                    style={{ width: '100%', padding: '6px 8px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 13, marginTop: 3 }}
                  />
                </div>
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 8 }}>
                Edit any field inline — changes save automatically.
              </div>
            </div>

            <div className="phase-card" style={{ background: '#ffffff', padding: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <div style={{ fontSize: 14.5, fontWeight: 700 }}>Account &amp; Store Details</div>
                <span className="status-badge online">● {selectedCustomer.status}</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 14, fontSize: 13 }}>
                <div><div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>CUSTOMER ID</div><strong className="mono">{selectedCustomer.id}</strong></div>
                <div><div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>PLAN</div><strong>{selectedCustomer.plan}</strong></div>
                <div><div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>CLIMATE ZONE</div><strong>ASHRAE 1A / 3B</strong></div>
                <div><div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>ERP / NETSUITE ID</div><strong className="mono">9923</strong></div>
              </div>
            </div>

            <div className="phase-card" style={{ background: '#ffffff', padding: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <div>
                  <div style={{ fontSize: 14.5, fontWeight: 700 }}>Sites</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{selectedCustomer.sites} site(s) • {selectedCustomer.devices} connected devices</div>
                </div>
              </div>
            </div>
              </>
            )}
          </div>
        )}

        {activeSubPage === 'customers' && !selectedCustomer && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                Manage customers on the Digisailor Cloud platform ({customers.length} customers)
              </span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    const headers = ['Customer', 'Organization', 'Industry', 'Domain', 'Location', 'Status'];
                    const csv = [
                      headers.join(','),
                      ...customers.map((c) => [c.name, 'Digisailor Enterprise', c.plan || 'Enterprise', c.email?.split('@')[1] || 'digisailor.com', c.address, c.status].join(',')),
                    ].join('\n');
                    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'customers.csv';
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                >
                  <Download size={13} /> Export
                </button>
                <button type="button" className="btn btn-primary" onClick={() => setShowNewCustomer((v) => !v)}>
                  + Add Customer
                </button>
              </div>
            </div>

            {showNewCustomer && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newCustomer.name.trim()) return;
                  setCustomers((prev) => [
                    {
                      id: `CUST-0${prev.length + 1}`,
                      name: newCustomer.name,
                      email: newCustomer.email || 'facilities@customer.in',
                      phone: newCustomer.phone || '+91 80 4000 1000',
                      address: newCustomer.address || 'Bengaluru, KA',
                      sites: Number(newCustomer.sites) || 1,
                      devices: (Number(newCustomer.sites) || 1) * 12,
                      plan: newCustomer.plan,
                      status: 'Active',
                    },
                    ...prev,
                  ]);
                  setNewCustomer({ name: '', email: '', phone: '', address: '', sites: 1, plan: 'Enterprise' });
                  setShowNewCustomer(false);
                }}
                className="phase-card"
                style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10, alignItems: 'end' }}
              >
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Customer Name</label>
                  <input type="text" required placeholder="e.g. TechPark Holdings" value={newCustomer.name} onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })} style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }} />
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Email</label>
                  <input type="email" placeholder="ops@company.in" value={newCustomer.email} onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })} style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }} />
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Phone</label>
                  <input type="text" placeholder="+91 80 4120 0000" value={newCustomer.phone} onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })} style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }} />
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>City / Location</label>
                  <input type="text" placeholder="Bengaluru, KA" value={newCustomer.address} onChange={(e) => setNewCustomer({ ...newCustomer, address: e.target.value })} style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }} />
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Industry / Plan</label>
                  <select value={newCustomer.plan} onChange={(e) => setNewCustomer({ ...newCustomer, plan: e.target.value })} style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}>
                    <option>Enterprise</option>
                    <option>IT Parks &amp; Commercial</option>
                    <option>Industrial Manufacturing</option>
                    <option>Healthcare &amp; Hospitality</option>
                  </select>
                </div>
                <button type="submit" className="btn btn-primary" style={{ justifyContent: 'center' }}>
                  Save Customer
                </button>
              </form>
            )}

            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>CUSTOMER</th>
                    <th>ORGANIZATION</th>
                    <th>INDUSTRY</th>
                    <th>DOMAIN</th>
                    <th>LOCATION</th>
                    <th>STATUS</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {customers.filter((c) => !q || c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)).map((c) => {
                    const isActive = c.status === 'Active';
                    const domain = c.email?.includes('@') ? c.email.split('@')[1] : 'digisailor.com';
                    return (
                      <tr key={c.id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <span style={{ width: 28, height: 28, borderRadius: '50%', background: '#2563eb', color: '#fff', fontSize: 12, fontWeight: 800, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                              {c.name.charAt(0).toUpperCase()}
                            </span>
                            <div>
                              <div style={{ fontWeight: 700 }}>{c.name}</div>
                              <div className="mono" style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>{c.id}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ fontSize: 12.5 }}>Digisailor Enterprise</td>
                        <td style={{ fontSize: 12.5 }}>{c.plan || 'Enterprise'}</td>
                        <td className="mono" style={{ fontSize: 12 }}>{domain}</td>
                        <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{c.address || '—'}</td>
                        <td>
                          <button
                            type="button"
                            onClick={() =>
                              setCustomers((prev) =>
                                prev.map((x) => (x.id === c.id ? { ...x, status: isActive ? 'Inactive' : 'Active' } : x))
                              )
                            }
                            style={{
                              width: 38,
                              height: 20,
                              borderRadius: 999,
                              border: 'none',
                              background: isActive ? '#16a34a' : '#cbd5e1',
                              position: 'relative',
                              cursor: 'pointer',
                              transition: 'background 0.15s',
                            }}
                            title={`Status: ${c.status} (click to toggle)`}
                          >
                            <span
                              style={{
                                position: 'absolute',
                                top: 2,
                                left: isActive ? 20 : 2,
                                width: 16,
                                height: 16,
                                borderRadius: '50%',
                                background: '#fff',
                                transition: 'left 0.15s',
                              }}
                            />
                          </button>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button type="button" className="btn btn-outline" style={{ padding: '4px 8px' }} onClick={() => setSelectedCustomer(c)} title="View Customer">
                              <Eye size={13} />
                            </button>
                            <button type="button" className="btn btn-outline" style={{ padding: '4px 8px' }} onClick={() => setSelectedCustomer(c)} title="Edit Customer">
                              <Pencil size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {selectedCustomer && (
              <div className="phase-card" style={{ background: '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <div>
                  <div className="section-eyebrow">CUSTOMER PROFILE • {selectedCustomer.id}</div>
                  <div style={{ fontSize: 14.5, fontWeight: 700 }}>{selectedCustomer.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    {selectedCustomer.email} • {selectedCustomer.phone} • {selectedCustomer.sites} site(s) • {selectedCustomer.devices} devices
                  </div>
                </div>
                <button type="button" className="btn btn-outline" onClick={() => setSelectedCustomer(null)}>Close</button>
              </div>
            )}
          </div>
        )}

        {activeSubPage === 'organizations' && selectedOrg && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              Organizations &rsaquo; <strong style={{ color: 'var(--text-primary)' }}>{selectedOrg.name}</strong>
            </div>

            <div className="phase-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, padding: '14px 18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <button
                  type="button"
                  className="btn"
                  onClick={() => setSelectedOrg(null)}
                  style={{ padding: '6px 10px', fontWeight: 600 }}
                >
                  ← Back
                </button>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontWeight: 800, fontSize: 16 }}>{selectedOrg.name}</span>
                    <span className={`status-badge ${selectedOrg.active ? 'online' : 'alert'}`} style={{ fontSize: 11 }}>
                      • {selectedOrg.active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <div className="mono" style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{selectedOrg.domain}</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span className="mono" style={{ padding: '5px 10px', borderRadius: 7, background: '#f8fafc', border: '1px solid var(--border)', fontSize: 11, color: 'var(--text-muted)' }}>
                  ID 0F9DFAAD-5EFA-4E54-8B66-{selectedOrg.id}
                </span>
              </div>
            </div>

            <div className="phase-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 16 }}>
                <div>
                  <div className="section-eyebrow" style={{ marginBottom: 6 }}>ORG INFO</div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{selectedOrg.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{selectedOrg.industry}</div>
                  <span className="status-badge info mono" style={{ marginTop: 8, fontSize: 11.5 }}>{selectedOrg.domain}</span>
                </div>
                <div>
                  <div className="section-eyebrow" style={{ marginBottom: 6 }}>ADDRESS</div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-muted)', fontStyle: 'italic' }}>No address specified</div>
                </div>
                <div>
                  <div className="section-eyebrow" style={{ marginBottom: 8 }}>STATUS</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>Active</span>
                      <span className={`status-badge ${selectedOrg.active ? 'online' : 'alert'}`}>
                        • {selectedOrg.active ? 'On' : 'Off'}
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>Primary</span>
                      <button
                        type="button"
                        onClick={() => setOrgPrimary((v) => !v)}
                        className={`status-badge ${orgPrimary ? 'online' : ''}`}
                        style={{ cursor: 'pointer' }}
                      >
                        • {orgPrimary ? 'On' : 'Off'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowOrgDetails((v) => !v)}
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
                <span>{showOrgDetails ? '⌃ Hide Details' : '⌄ Show Details'}</span>
              </button>

              {showOrgDetails && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div>
                    <div className="section-eyebrow" style={{ marginBottom: 8 }}>IDS</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12 }}>
                      <div><span style={{ color: 'var(--text-muted)' }}>ID:</span> <strong className="mono">82ae39d7-4450-4b77-96bb-25e16d7942ff</strong></div>
                      <div><span style={{ color: 'var(--text-muted)' }}>Organization ID:</span> <strong className="mono">0F9DFAAD-5EFA-4E54-8B66-{selectedOrg.id}</strong></div>
                      <div><span style={{ color: 'var(--text-muted)' }}>Industry ID:</span> <strong className="mono">661DB3F4-E49C-4532-A071-231F0C89229E</strong></div>
                    </div>
                  </div>

                  <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
                    <div className="section-eyebrow" style={{ marginBottom: 8 }}>FLAGS</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 12.5 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>Active</span>
                        <span className={`status-badge ${selectedOrg.active ? 'online' : 'alert'}`}>• {selectedOrg.active ? 'On' : 'Off'}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>Primary</span>
                        <span className={`status-badge ${orgPrimary ? 'online' : ''}`}>• {orgPrimary ? 'On' : 'Off'}</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
                    <div className="section-eyebrow" style={{ marginBottom: 6 }}>AUDIT</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12 }}>
                      <div><span style={{ color: 'var(--text-muted)' }}>Created:</span> <strong>Feb 15, 2026 10:31 PM</strong> <span style={{ color: 'var(--text-muted)' }}>by arjun.kumar@digisailor.com</span></div>
                      <div><span style={{ color: 'var(--text-muted)' }}>Updated:</span> <strong>Feb 15, 2026 10:31 PM</strong> <span style={{ color: 'var(--text-muted)' }}>by arjun.kumar@digisailor.com</span></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeSubPage === 'organizations' && !selectedOrg && (() => {
          const oq = (orgSearch || q).trim().toLowerCase();
          const filteredOrgs = orgsList.filter((o) => {
            const matchSt = orgStatusFilter === 'All' || (orgStatusFilter === 'Active' ? o.active : !o.active);
            const matchQ = !oq || o.name.toLowerCase().includes(oq) || o.domain.toLowerCase().includes(oq) || o.industry.toLowerCase().includes(oq);
            return matchSt && matchQ;
          });
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                  Manage organizations on the Digisailor Cloud platform ({orgsList.length} organizations)
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => {
                      const csv = [
                        'Organization,Domain,Industry,Status',
                        ...filteredOrgs.map((o) => `"${o.name}",${o.domain},"${o.industry}",${o.active ? 'Active' : 'Inactive'}`),
                      ].join('\n');
                      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = 'organizations.csv';
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                  >
                    <Download size={13} /> Export
                  </button>
                  <button type="button" className="btn btn-primary" onClick={() => setShowAddOrg((v) => !v)}>
                    + Add Organization
                  </button>
                </div>
              </div>

              {showAddOrg && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newOrg.name.trim()) return;
                    setOrgsList((prev) => [
                      {
                        id: `ORG-0${prev.length + 1}`,
                        name: newOrg.name.trim(),
                        domain: newOrg.domain.trim() || 'organization.in',
                        industry: newOrg.industry,
                        parent: 'Digisailor Root',
                        sites: 1,
                        timezone: 'Asia/Kolkata',
                        status: 'Active',
                        active: true,
                      },
                      ...prev,
                    ]);
                    setNewOrg({ name: '', domain: '', industry: 'Technology Service Provider' });
                    setShowAddOrg(false);
                  }}
                  className="phase-card"
                  style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1.2fr auto', gap: 8, background: '#f8fafc' }}
                >
                  <input type="text" required placeholder="Organization name" value={newOrg.name} onChange={(e) => setNewOrg({ ...newOrg, name: e.target.value })} style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }} />
                  <input type="text" placeholder="Domain (e.g. company.in)" value={newOrg.domain} onChange={(e) => setNewOrg({ ...newOrg, domain: e.target.value })} style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }} />
                  <input type="text" placeholder="Industry" value={newOrg.industry} onChange={(e) => setNewOrg({ ...newOrg, industry: e.target.value })} style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }} />
                  <button type="submit" className="btn btn-primary">Save</button>
                </form>
              )}

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                <input
                  type="text"
                  placeholder="Search by organization name..."
                  value={orgSearch}
                  onChange={(e) => setOrgSearch(e.target.value)}
                  style={{ flex: 1, minWidth: 240, padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 12.5 }}
                />
                <div className="filter-tabs">
                  {['All', 'Active', 'Inactive'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      className={`filter-tab ${orgStatusFilter === st ? 'active' : ''}`}
                      onClick={() => setOrgStatusFilter(st)}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <table className="data-table">
                <thead>
                  <tr>
                    <th>ORGANIZATION</th>
                    <th>DOMAIN</th>
                    <th>INDUSTRY</th>
                    <th>STATUS</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {filteredOrgs.map((o) => (
                    <tr key={o.id}>
                      <td style={{ fontWeight: 700 }}>{o.name}</td>
                      <td className="mono" style={{ fontSize: 12 }}>{o.domain}</td>
                      <td>{o.industry}</td>
                      <td>
                        <button
                          type="button"
                          onClick={() =>
                            setOrgsList((prev) =>
                              prev.map((x) => (x.id === o.id ? { ...x, active: !x.active, status: !x.active ? 'Active' : 'Inactive' } : x))
                            )
                          }
                          style={{
                            width: 38,
                            height: 20,
                            borderRadius: 999,
                            border: 'none',
                            background: o.active ? '#16a34a' : '#dc2626',
                            position: 'relative',
                            cursor: 'pointer',
                          }}
                          title={o.active ? 'Active' : 'Inactive'}
                        >
                          <span
                            style={{
                              position: 'absolute',
                              top: 2,
                              left: o.active ? 20 : 2,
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
                          <button type="button" className="btn btn-outline" style={{ padding: '4px 8px' }} onClick={() => setSelectedOrg(o)} title="View Organization">
                            <Eye size={13} />
                          </button>
                          <button type="button" className="btn btn-outline" style={{ padding: '4px 8px' }} onClick={() => setSelectedOrg(o)} title="Edit Organization">
                            <Pencil size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })()}

        {activeSubPage === 'personas' && selectedUser && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, paddingBottom: 14, borderBottom: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    setSelectedUser(null);
                    setEditingUser(false);
                    setUserSyncMsg('');
                  }}
                  style={{ padding: '6px 12px', fontSize: 13, fontWeight: 600 }}
                >
                  ← Back
                </button>
                <div>
                  <h2 className="section-title" style={{ marginBottom: 2 }}>{selectedUser.name}</h2>
                  <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{selectedUser.email}</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                {userSyncMsg && (
                  <span className="status-badge online" style={{ fontSize: 11.5 }}>{userSyncMsg}</span>
                )}
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    const p = selectedUser.persona;
                    if (p === 'PA') {
                      setUserScopeData({
                        regions: ['South India', 'West India', 'North India', 'East India'],
                        divisions: ['IT Parks & Campuses', 'Commercial Towers', 'Industrial Manufacturing', 'Hospitality & Transit'],
                        cities: ['Bengaluru', 'Chennai', 'Mumbai', 'Pune', 'Hyderabad', 'Delhi NCR'],
                        sites: ['Digisailor Tech Park — Tower A & B', 'Chennai Innovation Hub', 'Mumbai BKC Tower', 'Pune Chakan Plant', 'Hyderabad Cyber Gateway'],
                      });
                    } else if (p === 'NE') {
                      setUserScopeData({
                        regions: ['South India', 'West India'],
                        divisions: ['IT Parks & Campuses', 'Commercial Towers'],
                        cities: ['Bengaluru', 'Chennai', 'Mumbai'],
                        sites: ['Digisailor Tech Park — Tower A & B', 'Chennai Innovation Hub', 'Mumbai BKC Tower'],
                      });
                    } else {
                      setUserScopeData({
                        regions: ['South India'],
                        divisions: ['IT Parks & Campuses'],
                        cities: ['Bengaluru'],
                        sites: ['Digisailor Tech Park — Tower A & B'],
                      });
                    }
                    setUserSyncMsg(`Synced with ${p} defaults`);
                  }}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <RefreshCw size={13} /> Sync with Persona Defaults
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    if (editingUser) {
                      setUsersList((prev) => prev.map((u) => (u.email === selectedUser.email ? selectedUser : u)));
                      setEditingUser(false);
                      setUserSyncMsg('Profile saved');
                    } else {
                      setEditingUser(true);
                      setUserSyncMsg('');
                    }
                  }}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <Pencil size={13} /> {editingUser ? 'Save' : 'Edit'}
                </button>
              </div>
            </div>

            {/* 5-Step Horizontal Stepper */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, padding: '12px 16px', background: 'var(--bg-subtle, #f8fafc)', borderRadius: 10, border: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                {[
                  { id: 1, label: '1. General *' },
                  { id: 2, label: '2. Regions *' },
                  { id: 3, label: '3. Divisions *' },
                  { id: 4, label: '4. Cities *' },
                  { id: 5, label: '5. Sites *' },
                ].map((step, idx) => {
                  const active = userScopeStep === step.id;
                  const completed = userScopeStep > step.id;
                  return (
                    <React.Fragment key={step.id}>
                      <button
                        type="button"
                        onClick={() => setUserScopeStep(step.id)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: 20,
                          border: active ? '1.5px solid #166534' : '1px solid var(--border)',
                          background: active ? '#166534' : completed ? '#dcfce7' : '#fff',
                          color: active ? '#fff' : completed ? '#166534' : 'var(--text-main)',
                          fontSize: 12.5,
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        {step.label}
                      </button>
                      {idx < 4 && <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>→</span>}
                    </React.Fragment>
                  );
                })}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {userScopeStep > 1 && (
                  <button type="button" className="btn" onClick={() => setUserScopeStep((s) => s - 1)}>
                    ← Back
                  </button>
                )}
                {userScopeStep < 5 ? (
                  <button type="button" className="btn btn-primary" onClick={() => setUserScopeStep((s) => s + 1)}>
                    Next →
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setUserSyncMsg('User scope configuration verified')}
                  >
                    Finish
                  </button>
                )}
              </div>
            </div>

            {userScopeStep === 1 && (() => {
              const nameParts = (selectedUser.name || '').trim().split(/\s+/);
              const firstName = nameParts[0] || '';
              const lastName = nameParts.slice(1).join(' ') || '';
              const inputStyle = {
                width: '100%',
                padding: '7px 10px',
                borderRadius: 6,
                border: '1px solid var(--border)',
                fontSize: 13,
                background: editingUser ? '#fff' : '#f8fafc',
              };
              return (
                <div className="phase-card" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>General Information</div>

                  <div>
                    <div className="section-eyebrow" style={{ marginBottom: 10 }}>IDENTITY</div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 14 }}>
                      <div>
                        <label style={{ fontSize: 11.5, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>First Name</label>
                        {editingUser ? (
                          <input
                            type="text"
                            value={firstName}
                            onChange={(e) => setSelectedUser({ ...selectedUser, name: `${e.target.value} ${lastName}`.trim() })}
                            style={inputStyle}
                          />
                        ) : (
                          <div style={{ fontWeight: 600, fontSize: 13.5 }}>{firstName || '—'}</div>
                        )}
                      </div>
                      <div>
                        <label style={{ fontSize: 11.5, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Last Name</label>
                        {editingUser ? (
                          <input
                            type="text"
                            value={lastName}
                            onChange={(e) => setSelectedUser({ ...selectedUser, name: `${firstName} ${e.target.value}`.trim() })}
                            style={inputStyle}
                          />
                        ) : (
                          <div style={{ fontWeight: 600, fontSize: 13.5 }}>{lastName || '—'}</div>
                        )}
                      </div>
                      <div>
                        <label style={{ fontSize: 11.5, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Email</label>
                        <div style={{ fontWeight: 600, fontSize: 13.5 }}>{selectedUser.email}</div>
                      </div>
                      <div>
                        <label style={{ fontSize: 11.5, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Persona</label>
                        {editingUser ? (
                          <select
                            value={selectedUser.persona}
                            onChange={(e) => setSelectedUser({ ...selectedUser, persona: e.target.value })}
                            style={inputStyle}
                          >
                            <option value="PA">PA (Platform Admin)</option>
                            <option value="NE">NE (Engineer)</option>
                            <option value="NA">NA (Analyst)</option>
                          </select>
                        ) : (
                          <span className="status-badge mono" style={{ background: '#eff6ff', color: '#1d4ed8', borderColor: '#bfdbfe' }}>
                            {selectedUser.persona}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16 }}>
                    <div className="section-eyebrow" style={{ marginBottom: 10 }}>CONTACT</div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 14 }}>
                      <div>
                        <label style={{ fontSize: 11.5, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Phone</label>
                        {editingUser ? (
                          <input
                            type="text"
                            value={selectedUser.phone || ''}
                            onChange={(e) => setSelectedUser({ ...selectedUser, phone: e.target.value })}
                            style={inputStyle}
                          />
                        ) : (
                          <div className="mono" style={{ fontWeight: 600, fontSize: 13 }}>{selectedUser.phone || '—'}</div>
                        )}
                      </div>
                      <div>
                        <label style={{ fontSize: 11.5, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Company</label>
                        {editingUser ? (
                          <input
                            type="text"
                            value={selectedUser.customer || ''}
                            onChange={(e) => setSelectedUser({ ...selectedUser, customer: e.target.value })}
                            style={inputStyle}
                          />
                        ) : (
                          <div style={{ fontWeight: 600, fontSize: 13.5 }}>{selectedUser.customer || '—'}</div>
                        )}
                      </div>
                      <div>
                        <label style={{ fontSize: 11.5, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Department</label>
                        {editingUser ? (
                          <input
                            type="text"
                            value={selectedUser.department || 'Energy & Building Operations'}
                            onChange={(e) => setSelectedUser({ ...selectedUser, department: e.target.value })}
                            style={inputStyle}
                          />
                        ) : (
                          <div style={{ fontWeight: 600, fontSize: 13.5 }}>{selectedUser.department || 'Energy & Building Operations'}</div>
                        )}
                      </div>
                      <div>
                        <label style={{ fontSize: 11.5, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Title</label>
                        {editingUser ? (
                          <input
                            type="text"
                            value={selectedUser.title || (selectedUser.persona === 'PA' ? 'Platform Administrator' : selectedUser.persona === 'NE' ? 'BMS Control Engineer' : 'Energy Analyst')}
                            onChange={(e) => setSelectedUser({ ...selectedUser, title: e.target.value })}
                            style={inputStyle}
                          />
                        ) : (
                          <div style={{ fontWeight: 600, fontSize: 13.5 }}>
                            {selectedUser.title || (selectedUser.persona === 'PA' ? 'Platform Administrator' : selectedUser.persona === 'NE' ? 'BMS Control Engineer' : 'Energy Analyst')}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16 }}>
                    <div className="section-eyebrow" style={{ marginBottom: 10 }}>LOCALE</div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 14 }}>
                      <div>
                        <label style={{ fontSize: 11.5, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Country Code</label>
                        {editingUser ? (
                          <input
                            type="text"
                            value={selectedUser.countryCode || 'IN'}
                            onChange={(e) => setSelectedUser({ ...selectedUser, countryCode: e.target.value })}
                            style={inputStyle}
                          />
                        ) : (
                          <div className="mono" style={{ fontWeight: 600, fontSize: 13 }}>{selectedUser.countryCode || 'IN'}</div>
                        )}
                      </div>
                      <div>
                        <label style={{ fontSize: 11.5, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Zip Code</label>
                        {editingUser ? (
                          <input
                            type="text"
                            value={selectedUser.zipCode || '560001'}
                            onChange={(e) => setSelectedUser({ ...selectedUser, zipCode: e.target.value })}
                            style={inputStyle}
                          />
                        ) : (
                          <div className="mono" style={{ fontWeight: 600, fontSize: 13 }}>{selectedUser.zipCode || '560001'}</div>
                        )}
                      </div>
                      <div>
                        <label style={{ fontSize: 11.5, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Time Zone</label>
                        {editingUser ? (
                          <input
                            type="text"
                            value={selectedUser.timeZone || 'Asia/Kolkata (IST)'}
                            onChange={(e) => setSelectedUser({ ...selectedUser, timeZone: e.target.value })}
                            style={inputStyle}
                          />
                        ) : (
                          <div style={{ fontWeight: 600, fontSize: 13 }}>{selectedUser.timeZone || 'Asia/Kolkata (IST)'}</div>
                        )}
                      </div>
                      <div>
                        <label style={{ fontSize: 11.5, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Language</label>
                        {editingUser ? (
                          <select
                            value={selectedUser.lang || 'EN'}
                            onChange={(e) => setSelectedUser({ ...selectedUser, lang: e.target.value })}
                            style={inputStyle}
                          >
                            <option value="EN">EN</option>
                            <option value="HI">HI</option>
                            <option value="TA">TA</option>
                          </select>
                        ) : (
                          <div className="mono" style={{ fontWeight: 600, fontSize: 13 }}>{selectedUser.lang || 'EN'}</div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {userScopeStep >= 2 && (() => {
              const scopeConfigs = {
                2: { key: 'regions', title: 'Assigned Regions', options: ['South India', 'West India', 'North India', 'East India'] },
                3: { key: 'divisions', title: 'Assigned Divisions', options: ['IT Parks & Campuses', 'Commercial Towers', 'Industrial Manufacturing', 'Hospitality & Transit', 'Retail & Warehousing'] },
                4: { key: 'cities', title: 'Assigned Cities', options: ['Bengaluru', 'Chennai', 'Mumbai', 'Pune', 'Hyderabad', 'Delhi NCR', 'Kochi'] },
                5: { key: 'sites', title: 'Assigned Sites', options: ['Digisailor Tech Park — Tower A & B', 'Chennai Innovation Hub', 'Mumbai BKC Tower', 'Pune Chakan Plant', 'Hyderabad Cyber Gateway', 'Kochi Smart Campus'] },
              };
              const cfg = scopeConfigs[userScopeStep];
              const selectedItems = userScopeData[cfg.key] || [];
              return (
                <div className="phase-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>{cfg.title}</div>
                      <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                        Select the {cfg.key} this user can access under the {selectedUser.persona} persona.
                      </div>
                    </div>
                    <span className="status-badge online">{selectedItems.length} Selected</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10 }}>
                    {cfg.options.map((opt) => {
                      const checked = selectedItems.includes(opt);
                      return (
                        <label
                          key={opt}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 10,
                            padding: '10px 12px',
                            borderRadius: 8,
                            border: checked ? '1.5px solid #166534' : '1px solid var(--border)',
                            background: checked ? '#f0fdf4' : '#fff',
                            cursor: 'pointer',
                            fontSize: 13,
                            fontWeight: checked ? 600 : 500,
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {
                              setUserScopeData((prev) => {
                                const list = prev[cfg.key] || [];
                                const next = list.includes(opt) ? list.filter((i) => i !== opt) : [...list, opt];
                                return { ...prev, [cfg.key]: next };
                              });
                            }}
                          />
                          <span>{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {activeSubPage === 'personas' && !selectedUser && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                Manage persona types and permissions ({personasMatrix.length} personas)
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    const csv = [
                      'Persona,Description,Platform Admin,Platform Owner,Customer,Partner,Admin',
                      ...personasMatrix.map((p) => `${p.code},"${p.desc}",${p.pa},${p.po},${p.cust},${p.partner},${p.admin}`),
                    ].join('\n');
                    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'personas.csv';
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                >
                  <Download size={13} /> Export
                </button>
                <button type="button" className="btn btn-primary" onClick={() => setShowAddPersona((v) => !v)}>
                  + Add Persona
                </button>
              </div>
            </div>

            {showAddPersona && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newPersona.code.trim() || !newPersona.desc.trim()) return;
                  setPersonasMatrix((prev) => [
                    ...prev,
                    { code: newPersona.code.trim().toUpperCase(), desc: newPersona.desc.trim(), pa: false, po: false, cust: false, partner: false, admin: false },
                  ]);
                  setNewPersona({ code: '', desc: '' });
                  setShowAddPersona(false);
                }}
                className="phase-card"
                style={{ display: 'grid', gridTemplateColumns: '0.7fr 1.8fr auto', gap: 8, background: '#f8fafc' }}
              >
                <input type="text" maxLength={4} required placeholder="Code (e.g. FM)" value={newPersona.code} onChange={(e) => setNewPersona({ ...newPersona, code: e.target.value })} style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }} />
                <input type="text" required placeholder="Description (e.g. Facility Manager)" value={newPersona.desc} onChange={(e) => setNewPersona({ ...newPersona, desc: e.target.value })} style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }} />
                <button type="submit" className="btn btn-primary">Save</button>
              </form>
            )}

            <input
              type="text"
              placeholder="Search by persona type..."
              value={personaSearch}
              onChange={(e) => setPersonaSearch(e.target.value)}
              style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 12.5 }}
            />

            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>PERSONA TYPE</th>
                    <th>DESCRIPTION</th>
                    <th style={{ textAlign: 'center' }}>PLATFORM ADMIN</th>
                    <th style={{ textAlign: 'center' }}>PLATFORM OWNER</th>
                    <th style={{ textAlign: 'center' }}>CUSTOMER</th>
                    <th style={{ textAlign: 'center' }}>PARTNER</th>
                    <th style={{ textAlign: 'center' }}>ADMIN</th>
                  </tr>
                </thead>
                <tbody>
                  {personasMatrix
                    .filter((p) => {
                      const pq = (personaSearch || q).trim().toLowerCase();
                      return !pq || p.code.toLowerCase().includes(pq) || p.desc.toLowerCase().includes(pq);
                    })
                    .map((p) => (
                      <tr key={p.code}>
                        <td className="mono" style={{ fontWeight: 800 }}>{p.code}</td>
                        <td style={{ fontWeight: 600 }}>{p.desc}</td>
                        {['pa', 'po', 'cust', 'partner', 'admin'].map((col) => (
                          <td key={col} style={{ textAlign: 'center' }}>
                            <button
                              type="button"
                              onClick={() =>
                                setPersonasMatrix((prev) =>
                                  prev.map((x) => (x.code === p.code ? { ...x, [col]: !x[col] } : x))
                                )
                              }
                              style={{
                                width: 22,
                                height: 22,
                                borderRadius: '50%',
                                border: `1.5px solid ${p[col] ? '#16a34a' : '#dc2626'}`,
                                background: p[col] ? '#f0fdf4' : '#fef2f2',
                                color: p[col] ? '#16a34a' : '#dc2626',
                                fontWeight: 800,
                                fontSize: 11,
                                cursor: 'pointer',
                              }}
                              title="Click to toggle permission"
                            >
                              {p[col] ? '✓' : '✕'}
                            </button>
                          </td>
                        ))}
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>

            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
                <div>
                  <div className="section-eyebrow">USER ACCOUNTS</div>
                  <h2 className="section-title" style={{ marginBottom: 0 }}>Users ({usersList.length})</h2>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <select
                    value={userPersonaFilter}
                    onChange={(e) => setUserPersonaFilter(e.target.value)}
                    style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 12.5 }}
                  >
                    <option value="All">All Personas</option>
                    <option value="PA">PA (Platform Admin)</option>
                    <option value="NE">NE (Engineer)</option>
                    <option value="NA">NA (Analyst)</option>
                  </select>
                  <button type="button" className="btn btn-primary" onClick={() => setShowAddUser((v) => !v)}>
                    + Add User
                  </button>
                </div>
              </div>

              {showAddUser && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newUser.email.trim() || !newUser.name.trim()) return;
                    setUsersList((prev) => [newUser, ...prev]);
                    setNewUser({ email: '', name: '', persona: 'NE', customer: 'Digisailor Enterprise', phone: '', lang: 'EN' });
                    setShowAddUser(false);
                  }}
                  className="phase-card"
                  style={{ marginBottom: 12, display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10, alignItems: 'end' }}
                >
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 600 }}>Email</label>
                    <input type="email" required placeholder="user@digisailor.com" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }} />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 600 }}>Full Name</label>
                    <input type="text" required placeholder="Full name" value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }} />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 600 }}>Persona</label>
                    <select value={newUser.persona} onChange={(e) => setNewUser({ ...newUser, persona: e.target.value })} style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}>
                      <option value="PA">PA</option>
                      <option value="NE">NE</option>
                      <option value="NA">NA</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 600 }}>Customer</label>
                    <input type="text" value={newUser.customer} onChange={(e) => setNewUser({ ...newUser, customer: e.target.value })} style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }} />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 600 }}>Phone</label>
                    <input type="text" placeholder="+91 ..." value={newUser.phone} onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })} style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }} />
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ justifyContent: 'center' }}>
                    Save User
                  </button>
                </form>
              )}

              <table className="data-table">
                <thead>
                  <tr><th>EMAIL</th><th>NAME</th><th>PERSONA</th><th>CUSTOMER</th><th>PHONE</th><th>LANGUAGE</th></tr>
                </thead>
                <tbody>
                  {usersList
                    .filter((u) => {
                      const matchP = userPersonaFilter === 'All' || u.persona === userPersonaFilter;
                      const matchQ = !q || u.email.toLowerCase().includes(q) || u.name.toLowerCase().includes(q);
                      return matchP && matchQ;
                    })
                    .map((u) => (
                      <tr
                        key={u.email}
                        className="meter-row-clickable"
                        onClick={() => {
                          setSelectedUser(u);
                          setUserScopeStep(1);
                          setEditingUser(false);
                          setUserSyncMsg('');
                        }}
                      >
                        <td style={{ fontWeight: 600, color: '#166534' }}>{u.email}</td>
                        <td>{u.name}</td>
                        <td>
                          <span className="status-badge mono" style={{ background: '#eff6ff', color: '#1d4ed8', borderColor: '#bfdbfe' }}>
                            {u.persona}
                          </span>
                        </td>
                        <td>{u.customer}</td>
                        <td className="mono" style={{ fontSize: 12 }}>{u.phone || '—'}</td>
                        <td className="mono">{u.lang}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeSubPage === 'sensor-types' && selectedSensorType && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              Sensor Types &rsaquo; <strong style={{ color: 'var(--text-primary)' }}>{selectedSensorType.desc}</strong>
            </div>

            <div className="phase-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, padding: '14px 18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <button
                  type="button"
                  className="btn"
                  onClick={() => setSelectedSensorType(null)}
                  style={{ padding: '6px 10px', fontWeight: 600 }}
                >
                  ← Back
                </button>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontWeight: 800, fontSize: 16 }}>{selectedSensorType.desc}</span>
                  <span className={`status-badge ${selectedSensorType.active ? 'online' : 'alert'}`} style={{ fontSize: 11 }}>
                    • {selectedSensorType.active ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
              <div className="mono" style={{ padding: '5px 10px', borderRadius: 7, background: '#f8fafc', border: '1px solid var(--border)', fontSize: 11, color: 'var(--text-muted)' }}>
                ID 70AD63F0-FB7D-11EF-AC77-{selectedSensorType.id.toUpperCase()}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '0.9fr 1.3fr', gap: 16, alignItems: 'start' }}>
              {/* Left Column: Capabilities */}
              <div className="phase-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ fontWeight: 700, fontSize: 14.5 }}>Capabilities</div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>
                    SENSOR TYPES ({selectedSensorType.ble === 'Yes' ? 7 : 1})
                  </div>
                  {selectedSensorType.ble === 'Yes' ? (
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {['space', 'outdoor', 'supply', 'return', 'freezer', 'cooler', 'misc'].map((t) => (
                        <span key={t} className="status-badge info mono" style={{ fontSize: 11.5 }}>{t}</span>
                      ))}
                    </div>
                  ) : (
                    <span className="status-badge info mono" style={{ fontSize: 11.5 }}>
                      {selectedSensorType.info === 'CO2' ? 'spaceCo2' : selectedSensorType.info === 'Humidity' ? 'spaceHumidity' : selectedSensorType.info === 'Current' ? 'phaseCurrent' : selectedSensorType.info === 'Light' ? 'outdoorLight' : selectedSensorType.info === 'Contact' ? 'dryContact' : 'spaceTemp'}
                    </span>
                  )}
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>
                    DEVICE CATEGORIES ({selectedSensorType.ble === 'Yes' ? 6 : 4})
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {(selectedSensorType.ble === 'Yes' ? ['rtu', 'hvac', 'gen', 'mio', 'light', '*'] : ['rtu', 'hvac', 'gen', 'mio']).map((c) => (
                      <span key={c} className="status-badge info mono" style={{ fontSize: 11.5 }}>{c}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>
                    SENSOR INFORMATION ({selectedSensorType.ble === 'Yes' ? 5 : 1})
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {(selectedSensorType.ble === 'Yes' ? ['Temperature', 'Humidity', 'Pressure', 'Acceleration', 'Battery Voltage'] : [selectedSensorType.info]).map((inf) => (
                      <span key={inf} className="status-badge info" style={{ fontSize: 11.5 }}>{inf}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>
                    ALARM OBJECTS ({selectedSensorType.ble === 'Yes' ? 3 : 1})
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {(selectedSensorType.ble === 'Yes' ? ['Temperature', 'Humidity', 'Voltage'] : [selectedSensorType.info]).map((al) => (
                      <span key={al} className="status-badge info" style={{ fontSize: 11.5 }}>{al}</span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Identity, Manufacturer, Hardware, IDs & Audit */}
              <div className="phase-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 16 }}>
                  <div>
                    <div className="section-eyebrow" style={{ marginBottom: 10 }}>Sensor Identity</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: 12.5 }}>
                      <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Description</div><strong>{selectedSensorType.desc}</strong></div>
                      <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Make</div><strong>{selectedSensorType.make}</strong></div>
                      <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Model</div><strong className="mono">{selectedSensorType.model}</strong></div>
                      <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Data Format</div><strong>—</strong></div>
                    </div>
                  </div>
                  <div>
                    <div className="section-eyebrow" style={{ marginBottom: 10 }}>Manufacturer</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: 12.5 }}>
                      <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Manufacturer Name</div><strong>{selectedSensorType.mfg}</strong></div>
                      <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Manufacturer ID</div><strong>—</strong></div>
                    </div>
                  </div>
                </div>

                <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                  <div className="section-eyebrow" style={{ marginBottom: 10 }}>Hardware</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10, marginBottom: 12, fontSize: 12.5 }}>
                    <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Firmware Type</div><strong className="mono">{selectedSensorType.ble === 'Yes' ? '0' : '13'}</strong></div>
                    <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Min Voltage</div><strong className="mono">{selectedSensorType.ble === 'Yes' ? '2.2' : '—'}</strong></div>
                    <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Max Voltage</div><strong className="mono">{selectedSensorType.ble === 'Yes' ? '3' : '—'}</strong></div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12.5 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>Bluetooth</span>
                      <span className={`status-badge ${selectedSensorType.ble === 'Yes' ? 'online' : ''}`} style={{ fontSize: 11 }}>
                        • {selectedSensorType.ble === 'Yes' ? 'On' : 'Off'}
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>Active</span>
                      <span className={`status-badge ${selectedSensorType.active ? 'online' : 'alert'}`} style={{ fontSize: 11 }}>
                        • {selectedSensorType.active ? 'On' : 'Off'}
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <span className="status-badge mono" style={{ fontSize: 10.5 }}>ID Z09324e7-0d37-4444-bf10-e45dde0d8197</span>
                  <span className="status-badge mono" style={{ fontSize: 10.5 }}>SENSOR TYPE ID 70AD63F0-FB7D-11EF-AC77</span>
                </div>

                <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                  <div className="section-eyebrow" style={{ marginBottom: 6 }}>Audit</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>No audit history recorded for this sensor type.</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeSubPage === 'sensor-types' && !selectedSensorType && (() => {
          const stq = (stSearch || q).trim().toLowerCase();
          const filteredSt = sensorTypesList.filter((s) => {
            const matchInfo = stInfoFilter === 'All' || s.info === stInfoFilter;
            const matchQ = !stq || s.desc.toLowerCase().includes(stq) || s.info.toLowerCase().includes(stq);
            return matchInfo && matchQ;
          });
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                  Manage sensor type configurations ({sensorTypesList.length} sensor types)
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => {
                      const csv = [
                        'Description,Make,Model,Manufacturer,Sensor Info,Bluetooth,Status',
                        ...filteredSt.map((s) => `"${s.desc}",${s.make},${s.model},${s.mfg},${s.info},${s.ble},${s.active ? 'Active' : 'Inactive'}`),
                      ].join('\n');
                      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = 'sensor-types.csv';
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                  >
                    <Download size={13} /> Export
                  </button>
                  <button type="button" className="btn btn-primary" onClick={() => setShowAddSt((v) => !v)}>
                    + Add Sensor Type
                  </button>
                </div>
              </div>

              {showAddSt && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newSt.desc.trim()) return;
                    setSensorTypesList((prev) => [
                      {
                        id: `st-${Date.now()}`,
                        desc: newSt.desc.trim(),
                        make: newSt.make || '—',
                        model: newSt.model || '—',
                        mfg: newSt.make || '—',
                        info: newSt.info,
                        ble: newSt.ble,
                        active: true,
                      },
                      ...prev,
                    ]);
                    setNewSt({ desc: '', make: '—', model: '—', info: 'Temperature', ble: 'No' });
                    setShowAddSt(false);
                  }}
                  className="phase-card"
                  style={{ display: 'grid', gridTemplateColumns: '1.6fr 0.8fr 0.8fr 0.8fr auto', gap: 8, background: '#f8fafc' }}
                >
                  <input type="text" required placeholder="Sensor description (e.g. 0-10V Pressure Sensor)" value={newSt.desc} onChange={(e) => setNewSt({ ...newSt, desc: e.target.value })} style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }} />
                  <select value={newSt.info} onChange={(e) => setNewSt({ ...newSt, info: e.target.value })} style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}>
                    <option>CO2</option>
                    <option>Humidity</option>
                    <option>Current</option>
                    <option>Temperature</option>
                  </select>
                  <select value={newSt.ble} onChange={(e) => setNewSt({ ...newSt, ble: e.target.value })} style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}>
                    <option value="No">Bluetooth: No</option>
                    <option value="Yes">Bluetooth: Yes</option>
                  </select>
                  <input type="text" placeholder="Make" value={newSt.make} onChange={(e) => setNewSt({ ...newSt, make: e.target.value })} style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }} />
                  <button type="submit" className="btn btn-primary">Save</button>
                </form>
              )}

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                <input
                  type="text"
                  placeholder="Search by sensor description..."
                  value={stSearch}
                  onChange={(e) => setStSearch(e.target.value)}
                  style={{ flex: 1, minWidth: 240, padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 12.5 }}
                />
                <div className="filter-tabs">
                  {['All', 'CO2', 'Humidity', 'Current', 'Temperature', 'Light', 'Contact'].map((inf) => (
                    <button
                      key={inf}
                      type="button"
                      className={`filter-tab ${stInfoFilter === inf ? 'active' : ''}`}
                      onClick={() => setStInfoFilter(inf)}
                    >
                      {inf}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>SENSOR DESCRIPTION</th>
                      <th>MAKE</th>
                      <th>MODEL</th>
                      <th>MANUFACTURER</th>
                      <th>SENSOR INFORMATION</th>
                      <th>BLUETOOTH</th>
                      <th>STATUS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSt.map((s) => (
                      <tr
                        key={s.id}
                        className="meter-row-clickable"
                        onClick={() => setSelectedSensorType(s)}
                      >
                        <td style={{ fontWeight: 700, color: '#2563eb' }}>{s.desc}</td>
                        <td>{s.make}</td>
                        <td className="mono" style={{ fontSize: 12 }}>{s.model}</td>
                        <td>{s.mfg}</td>
                        <td><span className="status-badge info" style={{ fontSize: 11 }}>{s.info}</span></td>
                        <td style={{ fontSize: 12, color: s.ble === 'Yes' ? '#2563eb' : 'var(--text-muted)', fontWeight: s.ble === 'Yes' ? 700 : 400 }}>{s.ble}</td>
                        <td>
                          <button
                            type="button"
                            onClick={() =>
                              setSensorTypesList((prev) =>
                                prev.map((x) => (x.id === s.id ? { ...x, active: !x.active } : x))
                              )
                            }
                            style={{
                              width: 38,
                              height: 20,
                              borderRadius: 999,
                              border: 'none',
                              background: s.active ? '#16a34a' : '#dc2626',
                              position: 'relative',
                              cursor: 'pointer',
                            }}
                            title={s.active ? 'Active' : 'Inactive'}
                          >
                            <span
                              style={{
                                position: 'absolute',
                                top: 2,
                                left: s.active ? 20 : 2,
                                width: 16,
                                height: 16,
                                borderRadius: '50%',
                                background: '#fff',
                              }}
                            />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })()}

        {activeSubPage === 'sku-items' && selectedSkuItem && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="phase-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, padding: '14px 18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <button
                  type="button"
                  className="btn"
                  onClick={() => setSelectedSkuItem(null)}
                  style={{ padding: '6px 10px', fontWeight: 600 }}
                >
                  ← Back
                </button>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontWeight: 800, fontSize: 16 }}>{selectedSkuItem.name}</span>
                    <span className={`status-badge ${selectedSkuItem.active ? 'online' : 'alert'}`} style={{ fontSize: 11 }}>
                      • {selectedSkuItem.active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                    {selectedSkuItem.category} • ₹{selectedSkuItem.price.toLocaleString('en-IN')} INR
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-outline"
                style={{ color: '#dc2626', borderColor: '#fecaca' }}
                onClick={() => {
                  setSkuItemsList((prev) => prev.filter((x) => x.id !== selectedSkuItem.id));
                  setSelectedSkuItem(null);
                }}
              >
                <Trash2 size={13} /> Delete
              </button>
            </div>

            {/* Top 3-Column Card */}
            <div className="phase-card" style={{ padding: 18, display: 'grid', gridTemplateColumns: '1.3fr 1fr 0.7fr', gap: 16, alignItems: 'center' }}>
              <div>
                <div className="section-eyebrow" style={{ marginBottom: 6 }}>BASIC INFO</div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>{selectedSkuItem.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>{selectedSkuItem.name}</div>
                <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
                  <span className="status-badge info">{selectedSkuItem.category}</span>
                  <span className="status-badge">Fusion</span>
                </div>
              </div>
              <div>
                <div className="section-eyebrow" style={{ marginBottom: 6 }}>PRICING</div>
                <div className="mono" style={{ fontSize: 22, fontWeight: 800 }}>₹{selectedSkuItem.price.toLocaleString('en-IN')} <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-muted)' }}>INR</span></div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 8 }}>NetSuite ID</div>
                <div className="mono" style={{ fontWeight: 600, fontSize: 12.5 }}>t2hvac</div>
              </div>
              <div>
                <div className="section-eyebrow" style={{ marginBottom: 6 }}>IMAGE</div>
                <div style={{ width: 72, height: 72, borderRadius: 12, background: '#eff6ff', border: '1px solid #bfdbfe', display: 'grid', placeItems: 'center', color: '#1d4ed8' }}>
                  <Cpu size={32} />
                </div>
              </div>
            </div>

            {/* 2x2 Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div className="phase-card" style={{ padding: 16 }}>
                <div className="section-eyebrow" style={{ marginBottom: 10 }}>CART SETTINGS</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: 12.5, marginBottom: 12 }}>
                  <span style={{ color: selectedSkuItem.cart ? '#16a34a' : 'var(--text-muted)', fontWeight: 600 }}>• {selectedSkuItem.cart ? 'Cart Available' : 'Not in Cart'}</span>
                  <span style={{ color: '#16a34a', fontWeight: 600 }}>• User Can Change Qty</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: 12.5 }}>
                  <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Min Quantity</div><strong className="mono">0</strong></div>
                  <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Max Quantity</div><strong className="mono">10</strong></div>
                </div>
              </div>

              <div className="phase-card" style={{ padding: 16 }}>
                <div className="section-eyebrow" style={{ marginBottom: 10 }}>SUBSCRIPTION</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: 12.5, marginBottom: 12 }}>
                  <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Type</div><strong>{selectedSkuItem.category === 'subscription' ? 'recurring' : 'one-time'}</strong></div>
                  <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Frequency</div><strong>{selectedSkuItem.category === 'subscription' ? 'monthly / yearly' : '—'}</strong></div>
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>DURATION OPTIONS (MONTHS)</div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {['1 mo', '2 mo', '3 mo', '4 mo', '5 mo', '12 mo', '24 mo', '36 mo'].map((m) => (
                    <span key={m} className="status-badge mono" style={{ fontSize: 11 }}>{m}</span>
                  ))}
                </div>
              </div>

              <div className="phase-card" style={{ padding: 16 }}>
                <div className="section-eyebrow" style={{ marginBottom: 10 }}>TAX INFORMATION</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: 12.5 }}>
                  <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Tax Schedule</div><strong>GST India</strong></div>
                  <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Tax Code</div><strong className="mono">SW053003</strong></div>
                  <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Tax Rate</div><strong className="mono">18 %</strong></div>
                </div>
              </div>

              <div className="phase-card" style={{ padding: 16 }}>
                <div className="section-eyebrow" style={{ marginBottom: 10 }}>AVAILABILITY</div>
                <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
                  {['IN', 'US', 'CA'].map((c) => (
                    <span key={c} className="status-badge info mono" style={{ fontSize: 11 }}>{c}</span>
                  ))}
                </div>
                <div style={{ color: '#16a34a', fontWeight: 600, fontSize: 12.5 }}>• Fusion Compatible</div>
              </div>
            </div>

            <div className="phase-card" style={{ padding: 16 }}>
              <div className="section-eyebrow" style={{ marginBottom: 8 }}>PRICE HISTORY</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                <span style={{ color: 'var(--text-muted)' }}>Mar 6, 2025, 10:17 PM</span>
                <strong className="mono">₹{selectedSkuItem.price.toLocaleString('en-IN')}</strong>
              </div>
            </div>
          </div>
        )}

        {activeSubPage === 'sku-items' && !selectedSkuItem && (() => {
          const sq = (skuSearch || q).trim().toLowerCase();
          const filteredSkus = skuItemsList.filter((s) => {
            const matchCat = skuCatFilter === 'All' || s.category === skuCatFilter;
            const matchQ = !sq || s.name.toLowerCase().includes(sq);
            return matchCat && matchQ;
          });
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                  Manage devices and subscription SKU items ({skuItemsList.length} items)
                </div>
                <button type="button" className="btn btn-primary" onClick={() => setShowAddSku((v) => !v)}>
                  + Add SKU Item
                </button>
              </div>

              {showAddSku && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newSku.name.trim() || !newSku.price) return;
                    setSkuItemsList((prev) => [
                      {
                        id: `sku-${Date.now()}`,
                        name: newSku.name.trim(),
                        category: newSku.category,
                        price: Number(newSku.price),
                        cart: true,
                        active: true,
                      },
                      ...prev,
                    ]);
                    setNewSku({ name: '', category: 'device', price: '' });
                    setShowAddSku(false);
                  }}
                  className="phase-card"
                  style={{ display: 'grid', gridTemplateColumns: '1.8fr 1fr 0.8fr auto', gap: 8, background: '#f8fafc' }}
                >
                  <input type="text" required placeholder="SKU name" value={newSku.name} onChange={(e) => setNewSku({ ...newSku, name: e.target.value })} style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }} />
                  <select value={newSku.category} onChange={(e) => setNewSku({ ...newSku, category: e.target.value })} style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}>
                    <option value="device">device</option>
                    <option value="subscription">subscription</option>
                  </select>
                  <input type="number" required placeholder="Price (₹)" value={newSku.price} onChange={(e) => setNewSku({ ...newSku, price: e.target.value })} style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }} />
                  <button type="submit" className="btn btn-primary">Save</button>
                </form>
              )}

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                <input
                  type="text"
                  placeholder="Search by name..."
                  value={skuSearch}
                  onChange={(e) => setSkuSearch(e.target.value)}
                  style={{ flex: 1, minWidth: 240, padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 12.5 }}
                />
                <div className="filter-tabs">
                  {['All', 'subscription', 'device'].map((c) => (
                    <button
                      key={c}
                      type="button"
                      className={`filter-tab ${skuCatFilter === c ? 'active' : ''}`}
                      onClick={() => setSkuCatFilter(c)}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>NAME</th>
                      <th>CATEGORY</th>
                      <th>PRICE</th>
                      <th>CART</th>
                      <th>STATUS</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSkus.map((s) => (
                      <tr
                        key={s.id}
                        className="meter-row-clickable"
                        onClick={() => setSelectedSkuItem(s)}
                      >
                        <td style={{ fontWeight: 700, color: '#2563eb' }}>{s.name}</td>
                        <td>
                          <span
                            className="status-badge"
                            style={{
                              background: s.category === 'subscription' ? '#f5f3ff' : '#eff6ff',
                              color: s.category === 'subscription' ? '#6d28d9' : '#1d4ed8',
                              borderColor: s.category === 'subscription' ? '#ddd6fe' : '#bfdbfe',
                              fontSize: 11,
                            }}
                          >
                            {s.category}
                          </span>
                        </td>
                        <td className="mono" style={{ fontWeight: 700 }}>₹{s.price.toLocaleString('en-IN')}</td>
                        <td>
                          {s.cart ? (
                            <span className="status-badge online" style={{ fontSize: 11 }}>🛒 Available</span>
                          ) : (
                            <span style={{ color: 'var(--text-muted)' }}>—</span>
                          )}
                        </td>
                        <td>
                          <button
                            type="button"
                            onClick={() =>
                              setSkuItemsList((prev) =>
                                prev.map((x) => (x.id === s.id ? { ...x, active: !x.active } : x))
                              )
                            }
                            style={{
                              width: 38,
                              height: 20,
                              borderRadius: 999,
                              border: 'none',
                              background: s.active ? '#16a34a' : '#dc2626',
                              position: 'relative',
                              cursor: 'pointer',
                            }}
                            title={s.active ? 'Active' : 'Inactive'}
                          >
                            <span
                              style={{
                                position: 'absolute',
                                top: 2,
                                left: s.active ? 20 : 2,
                                width: 16,
                                height: 16,
                                borderRadius: '50%',
                                background: '#fff',
                              }}
                            />
                          </button>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{ padding: '4px 8px' }}
                            onClick={() => setSkuItemsList((prev) => prev.filter((x) => x.id !== s.id))}
                            title="Delete SKU Item"
                          >
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })()}

        {activeSubPage === 'announcements' && (
          <div className="event-list">
            {NEXREV_ANNOUNCEMENTS.map((a) => (
              <div key={a.id} className="event-row info">
                <div>
                  <div className="event-title"><Megaphone size={14} style={{ marginRight: 6 }} />{a.title}</div>
                  <div className="event-meta">Window: <strong>{a.window}</strong> • {a.impact}</div>
                </div>
                <span className="status-badge online">{a.status}</span>
              </div>
            ))}
          </div>
        )}

        {activeSubPage === 'rma' && (() => {
          const filteredRma = RMA_ROWS.filter((r) => {
            const matchGlobal =
              !q ||
              r.id.toLowerCase().includes(q) ||
              r.user.toLowerCase().includes(q) ||
              r.customer.toLowerCase().includes(q) ||
              r.site.toLowerCase().includes(q) ||
              r.vendor.toLowerCase().includes(q);
            return (
              matchGlobal &&
              r.id.toLowerCase().includes(rmaColFilter.id.toLowerCase()) &&
              r.user.toLowerCase().includes(rmaColFilter.user.toLowerCase()) &&
              r.customer.toLowerCase().includes(rmaColFilter.customer.toLowerCase()) &&
              r.site.toLowerCase().includes(rmaColFilter.site.toLowerCase()) &&
              r.vendor.toLowerCase().includes(rmaColFilter.vendor.toLowerCase()) &&
              r.status.toLowerCase().includes(rmaColFilter.status.toLowerCase()) &&
              r.created.toLowerCase().includes(rmaColFilter.created.toLowerCase())
            );
          });

          const exportRmaCsv = () => {
            const headers = ['RMA Id', 'User Id', 'Customer Name', 'Site Name', 'Vendor', 'Status', 'Created At', 'Technical Issue'];
            const csv = [
              headers.join(','),
              ...filteredRma.map((r) =>
                [r.id, r.user, r.customer, r.site, r.vendor, r.status, r.created, r.issue].join(',')
              ),
            ].join('\n');
            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'rma-returns.csv';
            a.click();
            URL.revokeObjectURL(url);
          };

          return (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
                <div className="filter-tabs">
                  {[
                    { id: 'rma', label: 'RMA Requests' },
                    { id: 'vendors', label: 'Vendors' },
                    { id: 'types', label: 'Return Types' },
                    { id: 'issues', label: 'Technical Issues' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      className={`filter-tab ${rmaSubTab === t.id ? 'active' : ''}`}
                      onClick={() => setRmaSubTab(t.id)}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <button type="button" className="btn btn-outline" onClick={exportRmaCsv}>
                  <Download size={14} /> Export As CSV
                </button>
              </div>

              {rmaSubTab === 'rma' && (
                <>
                  <div style={{ overflowX: 'auto' }}>
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>RMA Id</th>
                          <th>User Id</th>
                          <th>Customer Name</th>
                          <th>Site Name</th>
                          <th>Vendor</th>
                          <th>Status</th>
                          <th>Created At</th>
                          <th>Action</th>
                        </tr>
                        <tr style={{ background: '#f8fafc' }}>
                          {[
                            { key: 'id', placeholder: 'Filter ID...' },
                            { key: 'user', placeholder: 'Filter user...' },
                            { key: 'customer', placeholder: 'Filter customer...' },
                            { key: 'site', placeholder: 'Filter site...' },
                            { key: 'vendor', placeholder: 'Filter vendor...' },
                            { key: 'status', placeholder: 'Filter status...' },
                            { key: 'created', placeholder: 'YYYY-MM-DD' },
                          ].map((col) => (
                            <th key={col.key} style={{ padding: '6px 8px' }}>
                              <input
                                type="text"
                                value={rmaColFilter[col.key]}
                                onChange={(e) => setRmaColFilter((prev) => ({ ...prev, [col.key]: e.target.value }))}
                                placeholder={col.placeholder}
                                style={{ width: '100%', padding: '4px 7px', borderRadius: 5, border: '1px solid var(--border)', fontSize: 11, fontWeight: 400 }}
                              />
                            </th>
                          ))}
                          <th />
                        </tr>
                      </thead>
                      <tbody>
                        {filteredRma.map((r) => (
                          <tr key={r.id}>
                            <td className="mono" style={{ fontWeight: 600 }}>{r.id}</td>
                            <td style={{ fontSize: 12 }}>{r.user}</td>
                            <td>{r.customer}</td>
                            <td>{r.site}</td>
                            <td>{r.vendor}</td>
                            <td>
                              <span className={`status-badge ${r.status === 'Completed' ? 'online' : 'warn'}`}>
                                {r.status}
                              </span>
                            </td>
                            <td className="mono">{r.created}</td>
                            <td>
                              <div style={{ display: 'flex', gap: 6 }}>
                                <button
                                  type="button"
                                  className="btn btn-outline"
                                  style={{ padding: '4px 7px' }}
                                  title="Inspect RMA"
                                  onClick={() => setSelectedRma(r)}
                                >
                                  <Eye size={13} />
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-outline"
                                  style={{ padding: '4px 7px' }}
                                  title="Edit RMA"
                                  onClick={() => setSelectedRma(r)}
                                >
                                  <Pencil size={13} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {selectedRma && (
                    <div className="phase-card" style={{ marginTop: 14, background: '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                      <div>
                        <div className="section-eyebrow">RMA DETAIL • {selectedRma.id}</div>
                        <div style={{ fontSize: 13.5, fontWeight: 700 }}>{selectedRma.site} — {selectedRma.vendor}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                          Issue: <strong>{selectedRma.issue}</strong> • Submitted by {selectedRma.user}
                        </div>
                      </div>
                      <button type="button" className="btn btn-outline" onClick={() => setSelectedRma(null)}>
                        Close
                      </button>
                    </div>
                  )}
                </>
              )}

              {rmaSubTab === 'vendors' && (() => {
                const v = vendors[selectedVendorIdx] || vendors[0];
                const updateV = (patch) => {
                  setVendors((prev) => prev.map((item, idx) => (idx === selectedVendorIdx ? { ...item, ...patch } : item)));
                };
                return (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12 }}>
                      <div style={{ minWidth: 280 }}>
                        <label style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>
                          Select a vendor to proceed
                        </label>
                        <select
                          value={selectedVendorIdx}
                          onChange={(e) => { setSelectedVendorIdx(Number(e.target.value)); setVendorSavedMsg(''); }}
                          style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #2563eb', fontSize: 13, background: '#fff' }}
                        >
                          {vendors.map((item, idx) => (
                            <option key={item.name + idx} value={idx}>{item.name}</option>
                          ))}
                        </select>
                      </div>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => {
                          setVendors((prev) => [
                            ...prev,
                            {
                              name: `New Vendor ${prev.length + 1}`,
                              erpId: String(930 + prev.length),
                              shippingAccount: 'Digisailor Enterprise',
                              active: true,
                              internalUse: true,
                              externalUse: false,
                              address: 'Enter vendor address...',
                              shippingAddress: 'Enter shipping address...',
                              contact: 'support@vendor.in',
                              returnItems: 'BMS Controllers, Sensors',
                              tasks: ['Verify Serial & Warranty Date'],
                            },
                          ]);
                          setSelectedVendorIdx(vendors.length);
                        }}
                      >
                        + Add New
                      </button>
                    </div>

                    <div className="phase-card" style={{ background: '#ffffff', padding: 18 }}>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 14, marginBottom: 14 }}>
                        <div>
                          <label style={{ fontSize: 11.5, fontWeight: 600 }}>Vendor Name</label>
                          <input
                            type="text"
                            value={v.name}
                            onChange={(e) => updateV({ name: e.target.value })}
                            style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 13, marginTop: 4 }}
                          />
                        </div>
                        <div>
                          <label style={{ fontSize: 11.5, fontWeight: 600 }}>ERP / NetSuite ID</label>
                          <input
                            type="text"
                            value={v.erpId}
                            onChange={(e) => updateV({ erpId: e.target.value })}
                            style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 13, marginTop: 4 }}
                          />
                        </div>
                        <div>
                          <label style={{ fontSize: 11.5, fontWeight: 600 }}>Shipping Account</label>
                          <select
                            value={v.shippingAccount}
                            onChange={(e) => updateV({ shippingAccount: e.target.value })}
                            style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 13, marginTop: 4 }}
                          >
                            <option>Digisailor Enterprise</option>
                            <option>Digisailor Logistics</option>
                            <option>OEM Direct Return</option>
                          </select>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: 28, flexWrap: 'wrap', marginBottom: 16 }}>
                        {[
                          { key: 'active', label: 'Active' },
                          { key: 'internalUse', label: 'Internal Use' },
                          { key: 'externalUse', label: 'External Use' },
                        ].map((tgl) => (
                          <label key={tgl.key} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                            <input
                              type="checkbox"
                              checked={!!v[tgl.key]}
                              onChange={(e) => updateV({ [tgl.key]: e.target.checked })}
                              style={{ accentColor: '#15803d', width: 16, height: 16 }}
                            />
                            {tgl.label}
                          </label>
                        ))}
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {[
                          { id: 'address', label: 'Address *', value: v.address, field: 'address' },
                          { id: 'shippingAddress', label: 'Shipping Address *', value: v.shippingAddress, field: 'shippingAddress' },
                          { id: 'contact', label: 'Contact Information *', value: v.contact, field: 'contact' },
                          { id: 'returnItems', label: 'Return Items', value: v.returnItems, field: 'returnItems' },
                          { id: 'tasks', label: `Task List (${v.tasks.length})`, value: v.tasks.join(' • '), field: null },
                        ].map((acc) => {
                          const isOpen = openVendorAcc === acc.id;
                          return (
                            <div key={acc.id} style={{ border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden' }}>
                              <button
                                type="button"
                                onClick={() => setOpenVendorAcc(isOpen ? null : acc.id)}
                                style={{
                                  width: '100%',
                                  padding: '10px 14px',
                                  background: '#f8fafc',
                                  border: 'none',
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  cursor: 'pointer',
                                  fontSize: 13,
                                  fontWeight: 600,
                                  color: 'var(--text-primary)',
                                }}
                              >
                                <span>{acc.label}</span>
                                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{isOpen ? '▲' : '▼'}</span>
                              </button>
                              {isOpen && (
                                <div style={{ padding: 12, background: '#ffffff', borderTop: '1px solid var(--border)' }}>
                                  {acc.field ? (
                                    <input
                                      type="text"
                                      value={acc.value}
                                      onChange={(e) => updateV({ [acc.field]: e.target.value })}
                                      style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                                    />
                  ) : (
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                                      {v.tasks.map((tk) => (
                                        <span key={tk} className="status-badge online">{tk}</span>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 }}>
                        <span style={{ fontSize: 12, color: '#16a34a', fontWeight: 600 }}>{vendorSavedMsg}</span>
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={() => {
                            setVendorSavedMsg(`Saved changes for ${v.name}.`);
                            setTimeout(() => setVendorSavedMsg(''), 3000);
                          }}
                        >
                          Update
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {rmaSubTab === 'types' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => {
                        setEditingRtIdx(null);
                        setNewReturnType('');
                        setShowAddReturnType((v) => !v);
                      }}
                    >
                      + Add New
                    </button>
                  </div>

                  {showAddReturnType && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!newReturnType.trim()) return;
                        if (editingRtIdx !== null) {
                          setReturnTypes((prev) => prev.map((rt, i) => (i === editingRtIdx ? newReturnType.trim() : rt)));
                        } else {
                          setReturnTypes((prev) => [...prev, newReturnType.trim()]);
                        }
                        setNewReturnType('');
                        setEditingRtIdx(null);
                        setShowAddReturnType(false);
                      }}
                      className="phase-card"
                      style={{ marginBottom: 12, display: 'flex', gap: 10, alignItems: 'center' }}
                    >
                      <input
                        type="text"
                        required
                        placeholder="e.g. Advance Hardware Swap"
                        value={newReturnType}
                        onChange={(e) => setNewReturnType(e.target.value)}
                        style={{ flex: 1, padding: '8px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 13 }}
                      />
                      <button type="submit" className="btn btn-primary">
                        {editingRtIdx !== null ? 'Update' : 'Save'}
                      </button>
                      <button type="button" className="btn btn-outline" onClick={() => setShowAddReturnType(false)}>
                        Cancel
                      </button>
                    </form>
                  )}

                  <table className="data-table">
                    <thead>
                      <tr>
                        <th style={{ width: 60 }}>#</th>
                        <th>Return Type</th>
                        <th style={{ width: 140 }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {returnTypes.map((rt, idx) => (
                        <tr key={rt + idx}>
                          <td className="mono" style={{ fontWeight: 700 }}>{idx + 1}</td>
                          <td style={{ fontWeight: 600 }}>{rt}</td>
                          <td>
                            <div style={{ display: 'flex', gap: 8 }}>
                              <button
                                type="button"
                                className="btn btn-outline"
                                style={{ padding: '4px 7px', color: '#2563eb', borderColor: '#bfdbfe', background: '#eff6ff' }}
                                title="Edit Return Type"
                                onClick={() => {
                                  setEditingRtIdx(idx);
                                  setNewReturnType(rt);
                                  setShowAddReturnType(true);
                                }}
                              >
                                <Pencil size={13} />
                              </button>
                              <button
                                type="button"
                                className="btn btn-outline"
                                style={{ padding: '4px 7px', color: '#dc2626', borderColor: '#fecaca', background: '#fef2f2' }}
                                title="Delete Return Type"
                                onClick={() => setReturnTypes((prev) => prev.filter((_, i) => i !== idx))}
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {rmaSubTab === 'issues' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => {
                        setEditingTiIdx(null);
                        setNewTechIssue('');
                        setShowAddTechIssue((v) => !v);
                      }}
                    >
                      + Add New
                    </button>
                  </div>

                  {showAddTechIssue && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!newTechIssue.trim()) return;
                        if (editingTiIdx !== null) {
                          setTechIssues((prev) => prev.map((ti, i) => (i === editingTiIdx ? newTechIssue.trim() : ti)));
                        } else {
                          setTechIssues((prev) => [...prev, newTechIssue.trim()]);
                        }
                        setNewTechIssue('');
                        setEditingTiIdx(null);
                        setShowAddTechIssue(false);
                      }}
                      className="phase-card"
                      style={{ marginBottom: 12, display: 'flex', gap: 10, alignItems: 'center' }}
                    >
                      <input
                        type="text"
                        required
                        placeholder="e.g. RS-485 Communication Failure"
                        value={newTechIssue}
                        onChange={(e) => setNewTechIssue(e.target.value)}
                        style={{ flex: 1, padding: '8px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 13 }}
                      />
                      <button type="submit" className="btn btn-primary">
                        {editingTiIdx !== null ? 'Update' : 'Save'}
                      </button>
                      <button type="button" className="btn btn-outline" onClick={() => setShowAddTechIssue(false)}>
                        Cancel
                      </button>
                    </form>
                  )}

                  <table className="data-table">
                    <thead>
                      <tr>
                        <th style={{ width: 60 }}>#</th>
                        <th>Technical Issue</th>
                        <th style={{ width: 140 }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {techIssues.map((ti, idx) => (
                        <tr key={ti + idx}>
                          <td className="mono" style={{ fontWeight: 700 }}>{idx + 1}</td>
                          <td style={{ fontWeight: 600 }}>{ti}</td>
                          <td>
                            <div style={{ display: 'flex', gap: 8 }}>
                              <button
                                type="button"
                                className="btn btn-outline"
                                style={{ padding: '4px 7px', color: '#2563eb', borderColor: '#bfdbfe', background: '#eff6ff' }}
                                title="Edit Technical Issue"
                                onClick={() => {
                                  setEditingTiIdx(idx);
                                  setNewTechIssue(ti);
                                  setShowAddTechIssue(true);
                                }}
                              >
                                <Pencil size={13} />
                              </button>
                              <button
                                type="button"
                                className="btn btn-outline"
                                style={{ padding: '4px 7px', color: '#dc2626', borderColor: '#fecaca', background: '#fef2f2' }}
                                title="Delete Technical Issue"
                                onClick={() => setTechIssues((prev) => prev.filter((_, i) => i !== idx))}
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })()}

        {activeSubPage === 'fota' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div className="filter-tabs">
                {[
                  { id: 'dashboard', label: 'Dashboard' },
                  { id: 'devices', label: 'Device Management' },
                  { id: 'groups', label: 'Groups' },
                  { id: 'firmware', label: 'Firmware Management' },
                  { id: 'versions', label: 'Firmware Versions' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className={`filter-tab ${fotaTab === t.id ? 'active' : ''}`}
                    onClick={() => setFotaTab(t.id)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              {fotaMsg && <span className="status-badge online">{fotaMsg}</span>}
            </div>

            {fotaTab === 'dashboard' && (
              <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: 12 }}>
              {[
                { title: 'TOTAL DEVICES', val: '37', sub: 'Active in system', pct: '100%', color: '#0f172a', bg: '#f1f5f9', icon: <Cpu size={14} color="#475569" /> },
                { title: 'CONNECTED', val: '33', sub: 'Online now', pct: '89%', color: '#16a34a', bg: '#dcfce7', icon: <Wifi size={14} color="#16a34a" /> },
                { title: 'DISCONNECTED', val: '4', sub: 'Offline', pct: '11%', color: '#dc2626', bg: '#fee2e2', icon: <WifiOff size={14} color="#dc2626" /> },
                { title: 'PENDING UPDATES', val: '5', sub: 'Awaiting deploy', pct: '14%', color: '#d97706', bg: '#fef3c7', icon: <Clock size={14} color="#d97706" /> },
                { title: 'IN PROGRESS', val: '3', sub: 'Updates running', pct: '8%', color: '#2563eb', bg: '#dbeafe', icon: <RefreshCw size={14} color="#2563eb" /> },
                { title: 'COMPLETED', val: '29', sub: 'This period', pct: '78%', color: '#16a34a', bg: '#dcfce7', icon: <CheckCircle2 size={14} color="#16a34a" /> },
              ].map((k) => (
                <div key={k.title} className="phase-card" style={{ background: '#ffffff', padding: '13px 14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <span style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--text-muted)' }}>{k.title}</span>
                    <span style={{ width: 24, height: 24, borderRadius: '50%', background: k.bg, display: 'grid', placeItems: 'center' }}>{k.icon}</span>
                  </div>
                  <div className="mono" style={{ fontSize: 22, fontWeight: 800, color: k.color }}>{k.val}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6, fontSize: 11 }}>
                    <span style={{ color: 'var(--text-muted)' }}>{k.sub}</span>
                    <span className="mono" style={{ padding: '1px 6px', borderRadius: 6, background: k.bg, color: k.color, fontWeight: 700 }}>{k.pct}</span>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 16 }}>
              <div className="phase-card" style={{ background: '#ffffff', padding: 18 }}>
                <div style={{ fontSize: 14.5, fontWeight: 700, marginBottom: 12 }}>FOTA Statistics Overview</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10, marginBottom: 14 }}>
                  <div className="phase-card" style={{ padding: '10px 12px' }}>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 700 }}>TOTAL UPDATES</div>
                    <div className="mono" style={{ fontSize: 20, fontWeight: 800, color: '#4f46e5' }}>37</div>
                  </div>
                  <div className="phase-card" style={{ padding: '10px 12px' }}>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 700 }}>DEVICES AFFECTED</div>
                    <div className="mono" style={{ fontSize: 20, fontWeight: 800, color: '#0284c7' }}>33</div>
                  </div>
                  <div className="phase-card" style={{ padding: '10px 12px' }}>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 700 }}>SUCCESS RATE</div>
                    <div className="mono" style={{ fontSize: 20, fontWeight: 800, color: '#16a34a' }}>89.2%</div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10 }}>
                  {[
                    { title: 'Group Updates', total: 4, pct: 75, completed: 3, progress: 1, failed: 0, error: 0 },
                    { title: 'Device Updates', total: 37, pct: 78, completed: 29, progress: 3, failed: 0, error: 1 },
                    { title: 'Devices in Groups', total: 33, pct: 88, completed: 29, progress: 2, failed: 0, error: 0 },
                  ].map((card) => {
                    const r = 24;
                    const circ = 2 * Math.PI * r;
                    const dash = (card.pct / 100) * circ;
                    return (
                      <div key={card.title} style={{ border: '1px solid var(--border)', borderRadius: 10, padding: 12 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700, marginBottom: 10 }}>
                          <span>{card.title}</span>
                          <span className="mono" style={{ color: 'var(--text-muted)' }}>{card.total}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>
                          <div style={{ position: 'relative', width: 64, height: 64 }}>
                            <svg width="64" height="64" viewBox="0 0 64 64">
                              <circle cx="32" cy="32" r={r} fill="none" stroke="#e2e8f0" strokeWidth="6" />
                              <circle cx="32" cy="32" r={r} fill="none" stroke="#0284c7" strokeWidth="6" strokeDasharray={`${dash} ${circ - dash}`} strokeDashoffset={circ * 0.25} strokeLinecap="round" />
                            </svg>
                            <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontSize: 12, fontWeight: 800 }}>
                              {card.pct}%
                            </div>
                          </div>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 11 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#16a34a' }}>● Completed</span><strong className="mono">{card.completed}</strong></div>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#d97706' }}>● In Progress</span><strong className="mono">{card.progress}</strong></div>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#dc2626' }}>● Failed</span><strong className="mono">{card.failed}</strong></div>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#ef4444' }}>● Error</span><strong className="mono">{card.error}</strong></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="phase-card" style={{ background: '#ffffff', padding: 18 }}>
                <div style={{ fontSize: 14.5, fontWeight: 700, marginBottom: 12 }}>Device Groups</div>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>GROUP NAME</th>
                      <th>DEVICES</th>
                      <th>STATUS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { name: 'BACnet Gateways Gen-3', count: 8 },
                      { name: 'Energy Sub-Meters v2.4', count: 11 },
                      { name: 'AHU & VAV Controllers', count: 12 },
                      { name: 'DALI Lighting Gateways', count: 6 },
                    ].map((g) => (
                      <tr key={g.name}>
                        <td style={{ fontWeight: 600 }}><FolderOpen size={13} style={{ marginRight: 6, verticalAlign: 'text-bottom' }} />{g.name}</td>
                        <td className="mono" style={{ fontWeight: 700 }}>{g.count}</td>
                        <td><span className="status-badge online">● Active</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="phase-card" style={{ background: '#ffffff', padding: 18 }}>
              <div style={{ fontSize: 14.5, fontWeight: 700, marginBottom: 12 }}>Recent Firmware Updates</div>
              <div className="event-list">
                {[
                  { title: 'BACnet Gateway Firmware v2.4.1', desc: 'Security patch & TLS 1.3 telemetry handshake optimization', status: 'Completed' },
                  { title: 'Energy Sub-Meter Firmware v3.1.0', desc: 'Harmonic THD sampling & NEMA phase balance reporting', status: 'In Progress' },
                  { title: 'DALI Lighting Controller v1.9.4', desc: 'Daylight harvesting smooth dimming curve update', status: 'Pending' },
                ].map((fw) => (
                  <div key={fw.title} className="event-row info">
                    <div>
                      <div className="event-title"><UploadCloud size={14} style={{ marginRight: 6, verticalAlign: 'text-bottom' }} />{fw.title}</div>
                      <div className="event-meta">{fw.desc}</div>
                    </div>
                    <span className={`status-badge ${fw.status === 'Completed' ? 'online' : 'warn'}`}>{fw.status}</span>
                  </div>
                ))}
              </div>
            </div>
              </>
            )}

            {fotaTab === 'devices' && (() => {
              const fotaDevices = [
                { serial: '350457791598855', model: 'Connected DrivePak VFD', site: 'DS-BLR-01 • IT Park', status: 'Disconnected', fw: 'v2.4.0' },
                { serial: '359746162467778', model: 'Tri-Loop HVAC Controller', site: 'DS-CHE-02 • Assembly', status: 'Connected', fw: 'v2.4.1' },
                { serial: '350457791044538', model: 'BACnet/Modbus COMMS Gateway', site: 'DS-MUM-03 • Hotel', status: 'Connected', fw: 'v3.1.0' },
                { serial: '350457791386459', model: 'Connected DrivePak VFD', site: 'DS-HYD-04 • Healthcare', status: 'Disconnected', fw: 'v2.3.8' },
                { serial: '350457791417924', model: 'PowerLogic Sub-Meter', site: 'DS-PUN-05 • Logistics', status: 'Connected', fw: 'v3.1.0' },
                { serial: '350457791366758', model: 'DALI Lighting Gateway', site: 'DS-DEL-06 • Transit', status: 'Connected', fw: 'v1.9.4' },
              ].filter((d) => {
                const fq = fotaDeviceSearch.trim().toLowerCase();
                return !fq || d.serial.includes(fq) || d.model.toLowerCase().includes(fq) || d.site.toLowerCase().includes(fq);
              });

              return (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 12 }}>
                    {[
                      { title: 'TOTAL DEVICES', val: '37', color: '#0f172a', bg: '#f1f5f9', icon: <Cpu size={15} color="#475569" /> },
                      { title: 'CONNECTED', val: '33', color: '#16a34a', bg: '#dcfce7', icon: <Wifi size={15} color="#16a34a" /> },
                      { title: 'DISCONNECTED', val: '4', color: '#dc2626', bg: '#fee2e2', icon: <WifiOff size={15} color="#dc2626" /> },
                      { title: 'UNKNOWN', val: '0', color: '#d97706', bg: '#fef3c7', icon: <Clock size={15} color="#d97706" /> },
                    ].map((k) => (
                      <div key={k.title} className="phase-card" style={{ background: '#ffffff', padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ width: 36, height: 36, borderRadius: '50%', background: k.bg, display: 'grid', placeItems: 'center' }}>{k.icon}</div>
                        <div>
                          <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--text-muted)' }}>{k.title}</div>
                          <div className="mono" style={{ fontSize: 22, fontWeight: 800, color: k.color }}>{k.val}</div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="phase-card" style={{ background: '#ffffff', padding: 18 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
                      <div className="search-input-wrap" style={{ minWidth: 260 }}>
                        <Search size={14} className="search-icon" />
                        <input
                          type="text"
                          className="search-input"
                          value={fotaDeviceSearch}
                          onChange={(e) => setFotaDeviceSearch(e.target.value)}
                          placeholder="Search devices..."
                        />
                      </div>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <button type="button" className="btn btn-outline" onClick={() => setFotaMsg('Refreshed device inventory.')}>
                          <RefreshCw size={13} /> Refresh
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline"
                          disabled={fotaSelectedSerials.length === 0}
                          onClick={() => setFotaMsg(`Added ${fotaSelectedSerials.length} device(s) to FOTA Group.`)}
                        >
                          Add To Group ({fotaSelectedSerials.length})
                        </button>
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={() => setFotaMsg(`Queued FOTA firmware update for ${fotaSelectedSerials.length || fotaDevices.length} device(s).`)}
                        >
                          <UploadCloud size={13} /> + Create FOTA Update
                        </button>
                      </div>
                    </div>

                    <table className="data-table">
                      <thead>
                        <tr>
                          <th style={{ width: 36 }}>
                            <input
                              type="checkbox"
                              checked={fotaSelectedSerials.length === fotaDevices.length && fotaDevices.length > 0}
                              onChange={(e) =>
                                setFotaSelectedSerials(e.target.checked ? fotaDevices.map((d) => d.serial) : [])
                              }
                            />
                          </th>
                          <th>SERIAL NUMBER</th>
                          <th>CUSTOMER / SITE</th>
                          <th>FIRMWARE</th>
                          <th>STATUS</th>
                          <th>ACTIONS</th>
                        </tr>
                      </thead>
                      <tbody>
                        {fotaDevices.map((d) => {
                          const checked = fotaSelectedSerials.includes(d.serial);
                          return (
                            <tr key={d.serial}>
                              <td>
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() =>
                                    setFotaSelectedSerials((prev) =>
                                      checked ? prev.filter((x) => x !== d.serial) : [...prev, d.serial]
                                    )
                                  }
                                />
                              </td>
                              <td>
                                <div className="mono" style={{ fontWeight: 700 }}>{d.serial}</div>
                                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{d.model}</div>
                              </td>
                              <td>{d.site}</td>
                              <td className="mono">{d.fw}</td>
                              <td>
                                <span className={`status-badge ${d.status === 'Connected' ? 'online' : 'warn'}`}>
                                  ● {d.status}
                                </span>
                              </td>
                              <td>
                                <button
                                  type="button"
                                  className="btn btn-outline"
                                  style={{ padding: '4px 8px' }}
                                  onClick={() => setFotaInspectDevice(d)}
                                >
                                  <Eye size={13} />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              );
            })()}

            {fotaTab === 'groups' && (() => {
              const filteredGroups = fotaGroups.filter((g) => {
                const gq = fotaGroupSearch.trim().toLowerCase();
                return !gq || g.name.toLowerCase().includes(gq) || g.customer.toLowerCase().includes(gq) || g.category.toLowerCase().includes(gq);
              });
              const totalGroupDevices = fotaGroups.reduce((s, g) => s + g.count, 0);
              return (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12 }}>
                    {[
                      { title: 'TOTAL GROUPS', val: String(fotaGroups.length), color: '#1e3a8a', bg: '#eff6ff', icon: <FolderOpen size={16} color="#1e3a8a" /> },
                      { title: 'TOTAL DEVICES', val: String(totalGroupDevices), color: '#16a34a', bg: '#dcfce7', icon: <Cpu size={16} color="#16a34a" /> },
                      { title: 'ACTIVE CUSTOMERS', val: '3', color: '#2563eb', bg: '#dbeafe', icon: <Users size={16} color="#2563eb" /> },
                    ].map((k) => (
                      <div key={k.title} className="phase-card" style={{ background: '#ffffff', padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ width: 38, height: 38, borderRadius: '50%', background: k.bg, display: 'grid', placeItems: 'center' }}>{k.icon}</div>
                        <div>
                          <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--text-muted)' }}>{k.title}</div>
                          <div className="mono" style={{ fontSize: 22, fontWeight: 800, color: k.color }}>{k.val}</div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="phase-card" style={{ background: '#ffffff', padding: 18 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
                      <div>
                        <div style={{ fontSize: 15, fontWeight: 700 }}>Groups List</div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Showing {filteredGroups.length} of {fotaGroups.length} groups</div>
                      </div>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                        <div className="search-input-wrap">
                          <Search size={14} className="search-icon" />
                          <input
                            type="text"
                            className="search-input"
                            value={fotaGroupSearch}
                            onChange={(e) => setFotaGroupSearch(e.target.value)}
                            placeholder="Search groups..."
                          />
                        </div>
                        <button type="button" className="btn btn-outline" onClick={() => setFotaMsg('Refreshed FOTA groups.')}>
                          <RefreshCw size={13} /> Refresh
                        </button>
                        <button type="button" className="btn btn-primary" onClick={() => setShowAddFotaGroup((v) => !v)}>
                          + Create Group
                        </button>
                        <button type="button" className="btn btn-outline" onClick={() => setFotaMsg('Queued group FOTA firmware rollout.')}>
                          <UploadCloud size={13} /> Create FOTA Update
                        </button>
                      </div>
                    </div>

                    {showAddFotaGroup && (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!newFotaGroup.name.trim()) return;
                          setFotaGroups((prev) => [
                            {
                              id: `FG-${prev.length + 1}`,
                              ...newFotaGroup,
                              created: 'Dec 30, 2026, 04:55 PM',
                              status: 'Active',
                            },
                            ...prev,
                          ]);
                          setNewFotaGroup({ name: '', customer: 'South & West Commercial', category: 'Gateway', count: 4 });
                          setShowAddFotaGroup(false);
                        }}
                        className="phase-card"
                        style={{ marginBottom: 14, display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 10, alignItems: 'end' }}
                      >
                        <div>
                          <label style={{ fontSize: 11, fontWeight: 600 }}>Group Name</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Chiller Gateways Lab"
                            value={newFotaGroup.name}
                            onChange={(e) => setNewFotaGroup({ ...newFotaGroup, name: e.target.value })}
                            style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                          />
                        </div>
                        <div>
                          <label style={{ fontSize: 11, fontWeight: 600 }}>Customer Name</label>
                          <select
                            value={newFotaGroup.customer}
                            onChange={(e) => setNewFotaGroup({ ...newFotaGroup, customer: e.target.value })}
                            style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                          >
                            <option>South &amp; West Commercial</option>
                            <option>Industrial Manufacturing</option>
                            <option>Hospitality &amp; Transit</option>
                          </select>
                        </div>
                        <div>
                          <label style={{ fontSize: 11, fontWeight: 600 }}>Category</label>
                          <select
                            value={newFotaGroup.category}
                            onChange={(e) => setNewFotaGroup({ ...newFotaGroup, category: e.target.value })}
                            style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                          >
                            <option>Gateway</option>
                            <option>Metering</option>
                            <option>HVAC</option>
                            <option>Lighting</option>
                          </select>
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ justifyContent: 'center' }}>
                          Save Group
                        </button>
                      </form>
                    )}

                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Group Name</th>
                          <th>Customer Name</th>
                          <th>Device Count</th>
                          <th>Created</th>
                          <th>Category</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredGroups.map((g) => (
                          <tr key={g.id}>
                            <td style={{ fontWeight: 700, color: '#1d4ed8' }}>{g.name}</td>
                            <td>{g.customer}</td>
                            <td>
                              <span className="status-badge" style={{ background: '#eff6ff', color: '#1d4ed8', borderColor: '#bfdbfe' }}>
                                {g.count} Devices
                              </span>
                            </td>
                            <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{g.created}</td>
                            <td>
                              <span className="status-badge" style={{ background: '#faf5ff', color: '#7c3aed', borderColor: '#e9d5ff' }}>
                                {g.category}
                              </span>
                            </td>
                            <td><span className="status-badge online">● {g.status}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              );
            })()}

            {fotaTab === 'firmware' && selectedFotaUpdate && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="phase-card" style={{ background: '#ffffff', padding: 18 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <button type="button" className="btn btn-outline" onClick={() => setSelectedFotaUpdate(null)}>
                        ← Back
                      </button>
                      <div>
                        <div style={{ fontSize: 16, fontWeight: 700 }}>{selectedFotaUpdate.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{selectedFotaUpdate.desc}</div>
                      </div>
                    </div>
                    <span className={`status-badge ${selectedFotaUpdate.status === 'Completed' ? 'online' : 'warn'}`}>
                      ● {selectedFotaUpdate.status}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 12 }}>
                  <div className="phase-card" style={{ background: '#ffffff', padding: 14 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 10 }}>Update Information</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Type</span><span className="status-badge" style={{ background: '#e0f2fe', color: '#0369a1' }}>{selectedFotaUpdate.type}</span></div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Total Devices</span><strong className="mono">{selectedFotaUpdate.devices}</strong></div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Created By</span><strong>System</strong></div>
                    </div>
                  </div>
                  <div className="phase-card" style={{ background: '#ffffff', padding: 14 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 10 }}>Rollout Configuration</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Batch Size</span><span className="status-badge" style={{ background: '#e0f2fe', color: '#0369a1' }}>devices</span></div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Strategy</span><strong>Staged</strong></div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Execution</span><span className="status-badge" style={{ background: '#ede9fe', color: '#6d28d9' }}>Scheduled</span></div>
                    </div>
                  </div>
                  <div className="phase-card" style={{ background: '#ffffff', padding: 14 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 10 }}>Timeline</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Created</span><strong>{selectedFotaUpdate.created}</strong></div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Started</span><strong style={{ color: '#16a34a' }}>{selectedFotaUpdate.created}</strong></div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Last Updated</span><strong>{selectedFotaUpdate.updated}</strong></div>
                    </div>
                  </div>
                  <div className="phase-card" style={{ background: '#ffffff', padding: 14 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 10 }}>References</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Group</span><strong>BACnet Gateways</strong></div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Firmware</span><strong className="mono" style={{ color: '#1d4ed8' }}>{selectedFotaUpdate.version}</strong></div>
                    </div>
                  </div>
                </div>

                <div className="phase-card" style={{ background: '#ffffff', padding: 18 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 10 }}>Devices List ({selectedFotaUpdate.devices} of {selectedFotaUpdate.devices})</div>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Card IMEI / Serial</th>
                        <th>Device ID</th>
                        <th>Status</th>
                        <th>Progress</th>
                        <th>Created</th>
                        <th>Last Updated</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="mono" style={{ fontWeight: 700 }}>351034922854355</td>
                        <td className="mono">351034922854355</td>
                        <td><span className={`status-badge ${selectedFotaUpdate.status === 'Completed' ? 'online' : 'warn'}`}>● {selectedFotaUpdate.status}</span></td>
                        <td className="mono" style={{ fontWeight: 700, color: '#16a34a' }}>{selectedFotaUpdate.status === 'Completed' ? '100%' : '62%'}</td>
                        <td style={{ color: '#2563eb' }}>{selectedFotaUpdate.created}</td>
                        <td style={{ color: '#2563eb' }}>{selectedFotaUpdate.updated}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {fotaTab === 'firmware' && !selectedFotaUpdate && (() => {
              const filteredUpdates = fotaUpdates.filter((u) => {
                const uq = fotaUpdateSearch.trim().toLowerCase();
                return !uq || u.name.toLowerCase().includes(uq) || u.version.toLowerCase().includes(uq) || u.status.toLowerCase().includes(uq);
              });
              return (
                <div className="phase-card" style={{ background: '#ffffff', padding: 18 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <strong style={{ fontSize: 15 }}>Firmware Updates</strong>
                      <span className="status-badge" style={{ background: '#f1f5f9', color: '#475569' }}>
                        {filteredUpdates.length} total
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                      <div className="search-input-wrap">
                        <Search size={14} className="search-icon" />
                        <input
                          type="text"
                          className="search-input"
                          value={fotaUpdateSearch}
                          onChange={(e) => setFotaUpdateSearch(e.target.value)}
                          placeholder="Search updates..."
                        />
                      </div>
                      <button type="button" className="btn btn-outline" onClick={() => setFotaMsg('Refreshed firmware updates.')}>
                        <RefreshCw size={13} /> Refresh
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => {
                          setFotaUpdates((prev) => [
                            {
                              id: `FU-${prev.length + 1}`,
                              name: `Fleet Update ${Math.random().toString(16).slice(2, 8)}`,
                              desc: 'Triggered firmware rollout to latest signed release',
                              type: 'group',
                              devices: 8,
                              version: 'v2.4.1',
                              status: 'INITIATED',
                              created: 'Just now',
                              updated: 'Just now',
                            },
                            ...prev,
                          ]);
                          setFotaMsg('Created new FOTA update job.');
                        }}
                      >
                        <UploadCloud size={13} /> + Create FOTA Update
                      </button>
                    </div>
                  </div>

                  <div style={{ overflowX: 'auto' }}>
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Update Name</th>
                          <th>Type</th>
                          <th>Devices</th>
                          <th>Target Version</th>
                          <th>Status</th>
                          <th>Created</th>
                          <th>Last Updated</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredUpdates.map((u) => (
                          <tr
                            key={u.id}
                            className="meter-row-clickable"
                            onClick={() => setSelectedFotaUpdate(u)}
                          >
                            <td>
                              <div style={{ fontWeight: 700 }}>{u.name}</div>
                              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{u.desc}</div>
                            </td>
                            <td>
                              <span className="status-badge" style={{ background: '#e0f2fe', color: '#0369a1' }}>
                                {u.type}
                              </span>
                            </td>
                            <td className="mono" style={{ fontWeight: 700 }}>{u.devices}</td>
                            <td>
                              <span className="status-badge mono" style={{ background: '#f0f9ff', color: '#0284c7' }}>
                                {u.version}
                              </span>
                            </td>
                            <td>
                              <span className={`status-badge ${u.status === 'Completed' ? 'online' : 'warn'}`}>
                                ● {u.status}
                              </span>
                            </td>
                            <td style={{ fontSize: 12, color: '#2563eb' }}>{u.created}</td>
                            <td style={{ fontSize: 12, color: '#2563eb' }}>{u.updated}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })()}

            {fotaTab === 'versions' && (() => {
              const filteredFw = fwVersions.filter((f) => {
                const fq = fwVersionSearch.trim().toLowerCase();
                return !fq || f.name.toLowerCase().includes(fq) || f.cardType.toLowerCase().includes(fq) || f.devType.toLowerCase().includes(fq) || f.type.toLowerCase().includes(fq);
              });
              return (
                <div className="phase-card" style={{ background: '#ffffff', padding: 18 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
                    <div style={{ fontSize: 15, fontWeight: 700 }}>Firmware Version List</div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                      <div className="search-input-wrap">
                        <Search size={14} className="search-icon" />
                        <input
                          type="text"
                          className="search-input"
                          value={fwVersionSearch}
                          onChange={(e) => setFwVersionSearch(e.target.value)}
                          placeholder="Search firmware versions..."
                        />
                      </div>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => {
                          setFwVersions((prev) => [
                            {
                              id: `FW-${prev.length + 1}`,
                              name: `v2.4.${prev.length}`,
                              mfg: 'Digisailor Edge',
                              cardType: 'COMMS',
                              devType: 'BACNET',
                              version: `2.4.${prev.length}`,
                              latest: false,
                              type: 'Test',
                              size: '472.10 KB',
                              modified: 'Just now',
                              active: true,
                            },
                            ...prev,
                          ]);
                          setFotaMsg('Uploaded new firmware version package.');
                        }}
                      >
                        <UploadCloud size={13} /> Upload Firmware Version
                      </button>
                      <button type="button" className="btn btn-outline" onClick={() => setFotaMsg('Refreshed firmware versions.')}>
                        <RefreshCw size={13} /> Refresh
                      </button>
                    </div>
                  </div>

                  <div style={{ overflowX: 'auto' }}>
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Manufacturer</th>
                          <th>Card Type</th>
                          <th>Device Type</th>
                          <th>Version</th>
                          <th>Latest</th>
                          <th>Type</th>
                          <th>Size</th>
                          <th>Last Modified</th>
                          <th>Active</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredFw.map((f) => (
                          <tr key={f.id}>
                            <td style={{ fontWeight: 700 }}>{f.name}</td>
                            <td>{f.mfg}</td>
                            <td>
                              <span className="status-badge" style={{ background: '#e0f2fe', color: '#0369a1' }}>
                                {f.cardType}
                              </span>
                            </td>
                            <td>
                              <span className="status-badge" style={{ background: '#f3e8ff', color: '#7e22ce' }}>
                                {f.devType}
                              </span>
                            </td>
                            <td className="mono">{f.version}</td>
                            <td style={{ textAlign: 'center', color: '#eab308', fontSize: 15 }}>
                              {f.latest ? '★' : ''}
                            </td>
                            <td>
                              <span className={`status-badge ${f.type === 'Release' ? 'online' : 'warn'}`}>
                                ● {f.type}
                              </span>
                            </td>
                            <td className="mono">{f.size}</td>
                            <td style={{ fontSize: 12, color: '#2563eb' }}>{f.modified}</td>
                            <td>
                              <input
                                type="checkbox"
                                checked={f.active}
                                onChange={() =>
                                  setFwVersions((prev) =>
                                    prev.map((item) => (item.id === f.id ? { ...item, active: !item.active } : item))
                                  )
                                }
                                style={{ accentColor: '#15803d', width: 16, height: 16, cursor: 'pointer' }}
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })()}

            {fotaInspectDevice && (
              <div
                onClick={() => setFotaInspectDevice(null)}
                style={{
                  position: 'fixed',
                  inset: 0,
                  background: 'rgba(15, 23, 42, 0.5)',
                  zIndex: 1300,
                  display: 'grid',
                  placeItems: 'center',
                  padding: 16,
                }}
              >
                <div
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    width: 620,
                    maxWidth: '95vw',
                    maxHeight: '90vh',
                    overflowY: 'auto',
                    background: '#f8fafc',
                    borderRadius: 14,
                    border: '1px solid var(--border)',
                    boxShadow: '0 20px 50px rgba(15, 23, 42, 0.25)',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <div style={{ padding: '14px 18px', background: '#ffffff', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ fontSize: 15 }}>Device Details</strong>
                    <button
                      type="button"
                      onClick={() => setFotaInspectDevice(null)}
                      style={{ border: 'none', background: 'transparent', fontSize: 18, cursor: 'pointer', color: 'var(--text-muted)' }}
                    >
                      ×
                    </button>
                  </div>

                  <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div className="phase-card" style={{ background: '#ffffff', display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#eff6ff', color: '#1d4ed8', display: 'grid', placeItems: 'center' }}>
                        <Cpu size={18} />
                      </div>
                      <div>
                        <div className="mono" style={{ fontSize: 15, fontWeight: 800 }}>{fotaInspectDevice.serial}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Last Updated: Dec 30, 2026, 04:45 PM IST</div>
                      </div>
                    </div>

                    <div className="phase-card" style={{ background: '#ffffff', padding: 16 }}>
                      <div style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 12 }}>Device Information</div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 12.5 }}>
                        <div>
                          <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>SITE NAME</div>
                          <strong>{fotaInspectDevice.site}</strong>
                        </div>
                        <div>
                          <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>CUSTOMER NAME</div>
                          <strong>Digisailor Enterprise</strong>
                        </div>
                        <div>
                          <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>DEVICE TYPE</div>
                          <span className="status-badge" style={{ background: '#f1f5f9', marginTop: 2 }}>{fotaInspectDevice.model}</span>
                        </div>
                        <div>
                          <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>STATUS</div>
                          <span className={`status-badge ${fotaInspectDevice.status === 'Connected' ? 'online' : 'warn'}`} style={{ marginTop: 2 }}>
                            ● {fotaInspectDevice.status}
                          </span>
                        </div>
                        <div>
                          <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>GROUPS ASSIGNED</div>
                          <strong>BACnet Gateways Gen-3</strong>
                        </div>
                        <div>
                          <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>FIRMWARE UPDATE STATUS</div>
                          <span className="status-badge" style={{ background: '#f1f5f9', marginTop: 2 }}>Idle</span>
                        </div>
                      </div>
                    </div>

                    <div className="phase-card" style={{ background: '#ffffff', padding: 16 }}>
                      <div style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 12 }}>Device Metadata</div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 12.5 }}>
                        <div>
                          <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>APP NAME</div>
                          <strong>Digisailor Edge Agent</strong>
                        </div>
                        <div>
                          <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>APP VERSION</div>
                          <span className="status-badge" style={{ background: '#e0f2fe', color: '#0369a1' }}>{fotaInspectDevice.fw}</span>
                        </div>
                        <div>
                          <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>BOARD / HARDWARE VERSION</div>
                          <span className="status-badge" style={{ background: '#f3e8ff', color: '#7e22ce' }}>Rev 3.0</span>
                        </div>
                        <div>
                          <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>IMEI / SERIAL</div>
                          <strong className="mono">{fotaInspectDevice.serial}</strong>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div style={{ padding: '12px 18px', background: '#ffffff', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                    <button type="button" className="btn btn-outline" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setFotaInspectDevice(null)}>
                      Close
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ flex: 1, justifyContent: 'center' }}
                      onClick={() => {
                        setFotaMsg(`Queued FOTA firmware update for ${fotaInspectDevice.serial}.`);
                        setFotaInspectDevice(null);
                      }}
                    >
                      <UploadCloud size={14} /> Create FOTA Update
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeSubPage === 'work-orders' && selectedWo && (() => {
          const totalSqft = woSites.reduce((s, x) => s + (Number(x.sqft) || 0), 0);
          const totalUnits = woSites.reduce((s, x) => s + (Number(x.units) || 0), 0);
          const totalCost = woSites.reduce((s, x) => s + (Number(x.units) || 0) * 32000 + (x.install ? 45000 : 0), 0);
          const minPrice = Math.round(totalCost * 1.54);
          const marginPct = minPrice > 0 ? (((minPrice - totalCost) / minPrice) * 100).toFixed(2) : '0.00';

          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="phase-card" style={{ background: '#ffffff', padding: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-outline" onClick={() => setSelectedWo(null)}>
                    ← Back
                  </button>
                  <div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 700 }}>WORK ORDER</div>
                    <div className="mono" style={{ fontSize: 14.5, fontWeight: 800, color: '#2563eb' }}>{selectedWo.id}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 700 }}>CREATED ON</div>
                    <div style={{ fontSize: 12.5, fontWeight: 600 }}>{selectedWo.date}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 700 }}>ASSIGNED TO</div>
                    <div style={{ fontSize: 12.5, fontWeight: 600 }}>{selectedWo.assignee}</div>
                  </div>
                </div>
                <span className={`status-badge ${selectedWo.status === 'Completed' ? 'online' : 'warn'}`}>
                  ● {selectedWo.status}
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 310px', gap: 16, alignItems: 'start' }}>
                <div className="phase-card" style={{ background: '#ffffff', padding: 18 }}>
                  <div style={{ display: 'flex', gap: 10, marginBottom: 16, borderBottom: '1px solid var(--border)', paddingBottom: 12 }}>
                    {[
                      { id: 1, label: '1. Site List' },
                      { id: 2, label: '2. Device & Price Details' },
                      { id: 3, label: '3. Work Order' },
                    ].map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setWoStep(st.id)}
                        style={{
                          padding: '6px 14px',
                          borderRadius: 999,
                          border: woStep === st.id ? '1px solid #15803d' : '1px solid var(--border)',
                          background: woStep === st.id ? '#ecfdf5' : '#f8fafc',
                          color: woStep === st.id ? '#15803d' : 'var(--text-secondary)',
                          fontSize: 12.5,
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>

                  {woStep === 1 && (
                    <>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                        <div>
                          <div style={{ fontSize: 15, fontWeight: 700 }}>Site List</div>
                          <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Add &amp; configure each site — click feature badges to toggle on/off.</div>
                        </div>
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={() =>
                            setWoSites((prev) => [
                              ...prev,
                              {
                                code: `SITE0${prev.length + 1}`,
                                name: `New Facility ${prev.length + 1}`,
                                city: 'Bengaluru',
                                state: 'KA',
                                sqft: 15000,
                                units: 4,
                                lcps: 1,
                                controller: 'BACnet',
                                features: ['BT Zone', 'Power'],
                                install: true,
                              },
                            ])
                          }
                        >
                          + Add Site
                        </button>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
                        {woSites.map((s, idx) => (
                          <div key={idx} style={{ border: '1px solid var(--border)', borderRadius: 10, padding: 14, background: '#f8fafc' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                              <span className="status-badge" style={{ background: '#e0f2fe', color: '#0369a1' }}>{idx + 1}</span>
                              <button
                                type="button"
                                onClick={() => setWoSites((prev) => prev.filter((_, i) => i !== idx))}
                                style={{ border: 'none', background: '#fee2e2', color: '#dc2626', borderRadius: 6, width: 22, height: 22, cursor: 'pointer', fontWeight: 800 }}
                              >
                                ×
                              </button>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '85px 1fr', gap: 8, marginBottom: 8 }}>
                              <input
                                type="text"
                                value={s.code}
                                onChange={(e) => setWoSites((prev) => prev.map((x, i) => (i === idx ? { ...x, code: e.target.value } : x)))}
                                style={{ padding: '6px 8px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12 }}
                              />
                              <input
                                type="text"
                                value={s.name}
                                onChange={(e) => setWoSites((prev) => prev.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)))}
                                style={{ padding: '6px 8px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12 }}
                              />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 10 }}>
                              <div>
                                <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>SQFT</div>
                                <input
                                  type="number"
                                  value={s.sqft}
                                  onChange={(e) => setWoSites((prev) => prev.map((x, i) => (i === idx ? { ...x, sqft: Number(e.target.value) } : x)))}
                                  style={{ width: '100%', padding: '5px 7px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12 }}
                                />
                              </div>
                              <div>
                                <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>UNITS</div>
                                <input
                                  type="number"
                                  value={s.units}
                                  onChange={(e) => setWoSites((prev) => prev.map((x, i) => (i === idx ? { ...x, units: Number(e.target.value) } : x)))}
                                  style={{ width: '100%', padding: '5px 7px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12 }}
                                />
                              </div>
                              <div>
                                <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>CONTROLLER</div>
                                <select
                                  value={s.controller}
                                  onChange={(e) => setWoSites((prev) => prev.map((x, i) => (i === idx ? { ...x, controller: e.target.value } : x)))}
                                  style={{ width: '100%', padding: '5px 7px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12 }}
                                >
                                  <option>BACnet</option>
                                  <option>Modbus</option>
                                </select>
                              </div>
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 8 }}>
                              {['BT Zone', 'Supply', 'Return', 'Power', 'OSA', '8-Btn'].map((feat) => {
                                const on = s.features.includes(feat);
                                return (
                                  <button
                                    key={feat}
                                    type="button"
                                    onClick={() =>
                                      setWoSites((prev) =>
                                        prev.map((x, i) =>
                                          i === idx
                                            ? { ...x, features: on ? x.features.filter((f) => f !== feat) : [...x.features, feat] }
                                            : x
                                        )
                                      )
                                    }
                                    style={{
                                      padding: '3px 8px',
                                      borderRadius: 999,
                                      border: on ? '1px solid #2563eb' : '1px solid var(--border)',
                                      background: on ? '#eff6ff' : '#ffffff',
                                      color: on ? '#1d4ed8' : 'var(--text-muted)',
                                      fontSize: 10.5,
                                      fontWeight: 600,
                                      cursor: 'pointer',
                                    }}
                                  >
                                    ● {feat}
                                  </button>
                                );
                              })}
                            </div>
                            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                              <input
                                type="checkbox"
                                checked={s.install}
                                onChange={(e) => setWoSites((prev) => prev.map((x, i) => (i === idx ? { ...x, install: e.target.checked } : x)))}
                                style={{ accentColor: '#15803d' }}
                              />
                              Include Installation
                            </label>
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  {woStep === 2 && (() => {
                    const activeSite = woSites[woPriceSiteIdx] || woSites[0];
                    const eqTotalCost = woLineItems.reduce((s, r) => s + r.qty * r.unitCost, 0);
                    const eqTotalPrice = woLineItems.reduce((s, r) => s + r.qty * r.unitPrice, 0);
                    const instTotalCost = woInstallItems.reduce((s, r) => s + r.qty * r.unitCost, 0);
                    const instTotalPrice = woInstallItems.reduce((s, r) => s + r.qty * r.unitPrice, 0);
                    return (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                          <div>
                            <div style={{ fontSize: 15, fontWeight: 700 }}>Device &amp; Price Details</div>
                            <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Select a site to view and edit its device counts and pricing.</div>
                          </div>
                          <span className="status-badge online">{woSites.length} sites</span>
                        </div>

                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          {woSites.map((s, idx) => (
                            <button
                              key={s.code + idx}
                              type="button"
                              onClick={() => setWoPriceSiteIdx(idx)}
                              style={{
                                padding: '6px 12px',
                                borderRadius: 999,
                                border: woPriceSiteIdx === idx ? '1px solid #1d4ed8' : '1px solid var(--border)',
                                background: woPriceSiteIdx === idx ? '#eff6ff' : '#f8fafc',
                                color: woPriceSiteIdx === idx ? '#1d4ed8' : 'var(--text-secondary)',
                                fontSize: 12,
                                fontWeight: 700,
                                cursor: 'pointer',
                              }}
                            >
                              #{s.code} • {s.name}
                            </button>
                          ))}
                        </div>

                        <div style={{ border: '1px solid var(--border)', borderRadius: 10, padding: 14, background: '#f8fafc' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                            <strong style={{ fontSize: 13 }}>PRICES — {activeSite?.name}</strong>
                            <button
                              type="button"
                              className="btn btn-outline"
                              style={{ padding: '4px 10px', fontSize: 11.5 }}
                              onClick={() =>
                                setWoLineItems((prev) => [
                                  ...prev,
                                  { item: 'IAQ CO₂ / Temp Sensor', qty: 2, unitCost: 6500, unitPrice: 12000 },
                                ])
                              }
                            >
                              + Add Equipment Row
                            </button>
                          </div>
                          <div style={{ overflowX: 'auto' }}>
                            <table className="data-table">
                              <thead>
                                <tr>
                                  <th>ITEM</th>
                                  <th style={{ width: 70 }}>QTY</th>
                                  <th style={{ width: 105 }}>UNIT COST (₹)</th>
                                  <th>TOTAL COST</th>
                                  <th style={{ width: 105 }}>UNIT PRICE (₹)</th>
                                  <th>MIN PRICE</th>
                                  <th>MARGIN</th>
                                </tr>
                              </thead>
                              <tbody>
                                {woLineItems.map((row, idx) => {
                                  const tCost = row.qty * row.unitCost;
                                  const tPrice = row.qty * row.unitPrice;
                                  const margin = tPrice > 0 ? (((tPrice - tCost) / tPrice) * 100).toFixed(1) : '0.0';
                                  return (
                                    <tr key={row.item + idx}>
                                      <td style={{ fontWeight: 600 }}>{row.item}</td>
                                      <td>
                                        <input
                                          type="number"
                                          min="0"
                                          value={row.qty}
                                          onChange={(e) => setWoLineItems((prev) => prev.map((x, i) => (i === idx ? { ...x, qty: Number(e.target.value) || 0 } : x)))}
                                          style={{ width: 58, padding: '4px 6px', borderRadius: 5, border: '1px solid var(--border)', fontSize: 12 }}
                                        />
                                      </td>
                                      <td>
                                        <input
                                          type="number"
                                          min="0"
                                          value={row.unitCost}
                                          onChange={(e) => setWoLineItems((prev) => prev.map((x, i) => (i === idx ? { ...x, unitCost: Number(e.target.value) || 0 } : x)))}
                                          style={{ width: 88, padding: '4px 6px', borderRadius: 5, border: '1px solid var(--border)', fontSize: 12 }}
                                        />
                                      </td>
                                      <td className="mono">₹{tCost.toLocaleString('en-IN')}</td>
                                      <td>
                                        <input
                                          type="number"
                                          min="0"
                                          value={row.unitPrice}
                                          onChange={(e) => setWoLineItems((prev) => prev.map((x, i) => (i === idx ? { ...x, unitPrice: Number(e.target.value) || 0 } : x)))}
                                          style={{ width: 88, padding: '4px 6px', borderRadius: 5, border: '1px solid var(--border)', fontSize: 12 }}
                                        />
                                      </td>
                                      <td className="mono" style={{ fontWeight: 700, color: '#16a34a' }}>₹{tPrice.toLocaleString('en-IN')}</td>
                                      <td className="mono">{margin}%</td>
                                    </tr>
                                  );
                                })}
                                <tr style={{ background: '#eff6ff', fontWeight: 700 }}>
                                  <td colSpan={3}>EQUIPMENT SUBTOTAL</td>
                                  <td className="mono">₹{eqTotalCost.toLocaleString('en-IN')}</td>
                                  <td />
                                  <td className="mono" style={{ color: '#16a34a' }}>₹{eqTotalPrice.toLocaleString('en-IN')}</td>
                                  <td className="mono">{eqTotalPrice > 0 ? (((eqTotalPrice - eqTotalCost) / eqTotalPrice) * 100).toFixed(1) : '0.0'}%</td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </div>

                        <div style={{ border: '1px solid var(--border)', borderRadius: 10, padding: 14, background: '#f8fafc' }}>
                          <strong style={{ fontSize: 13, display: 'block', marginBottom: 10 }}>INSTALLATION COSTS</strong>
                          <div style={{ overflowX: 'auto' }}>
                            <table className="data-table">
                              <thead>
                                <tr>
                                  <th>ITEM</th>
                                  <th>QTY</th>
                                  <th>UNIT COST</th>
                                  <th>TOTAL COST</th>
                                  <th>MIN PRICE</th>
                                  <th>MARGIN</th>
                                </tr>
                              </thead>
                              <tbody>
                                {woInstallItems.map((row, idx) => {
                                  const tCost = row.qty * row.unitCost;
                                  const tPrice = row.qty * row.unitPrice;
                                  const margin = tPrice > 0 ? (((tPrice - tCost) / tPrice) * 100).toFixed(1) : '0.0';
                                  return (
                                    <tr key={row.item + idx}>
                                      <td style={{ fontWeight: 600 }}>{row.item}</td>
                                      <td className="mono">{row.qty}</td>
                                      <td className="mono">₹{row.unitCost.toLocaleString('en-IN')}</td>
                                      <td className="mono">₹{tCost.toLocaleString('en-IN')}</td>
                                      <td className="mono" style={{ fontWeight: 700, color: '#16a34a' }}>₹{tPrice.toLocaleString('en-IN')}</td>
                                      <td className="mono">{margin}%</td>
                                    </tr>
                                  );
                                })}
                                <tr style={{ background: '#f0fdf4', fontWeight: 700 }}>
                                  <td colSpan={3}>INSTALLATION SUBTOTAL</td>
                                  <td className="mono">₹{instTotalCost.toLocaleString('en-IN')}</td>
                                  <td className="mono" style={{ color: '#16a34a' }}>₹{instTotalPrice.toLocaleString('en-IN')}</td>
                                  <td className="mono">{instTotalPrice > 0 ? (((instTotalPrice - instTotalCost) / instTotalPrice) * 100).toFixed(1) : '0.0'}%</td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {woStep === 3 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                      <div
                        style={{
                          background: 'linear-gradient(135deg, #0d1e17 0%, #153528 100%)',
                          color: '#ffffff',
                          borderRadius: 12,
                          padding: 20,
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                          flexWrap: 'wrap',
                          gap: 16,
                        }}
                      >
                        <div>
                          <div style={{ fontSize: 18, fontWeight: 800, letterSpacing: '0.03em' }}>DIGISAILOR</div>
                          <div style={{ fontSize: 11.5, color: '#9eb5a9', marginBottom: 14 }}>
                            Building Controls &amp; Energy Management
                          </div>
                          <div style={{ fontSize: 11, color: '#9eb5a9' }}>Prepared for:</div>
                          <div style={{ fontSize: 15, fontWeight: 700, borderBottom: '1px dashed rgba(255,255,255,0.25)', paddingBottom: 4, marginBottom: 4 }}>
                            {selectedWo.customer}
                          </div>
                          <div style={{ fontSize: 11.5, color: '#cbd5e1' }}>Attn: Facilities &amp; Engineering Lead</div>
                        </div>

                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: 17, fontWeight: 800, lineHeight: 1.2 }}>
                            MULTI-SITE<br />BUILDING CONTROLS<br />PROPOSAL
                          </div>
                          <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 3, fontSize: 11.5 }}>
                            <div><span style={{ color: '#9eb5a9' }}>Work Order #</span> <strong className="mono">{selectedWo.id}</strong></div>
                            <div><span style={{ color: '#9eb5a9' }}>Sites</span> <strong>{woSites.length} locations</strong></div>
                            <div><span style={{ color: '#9eb5a9' }}>Date</span> <strong>{selectedWo.date}</strong></div>
                            <div><span style={{ color: '#9eb5a9' }}>Prepared by</span> <strong>Digisailor Solutions</strong></div>
                          </div>
                        </div>
                      </div>

                      <div>
                        <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.05em', marginBottom: 8 }}>
                          CONSOLIDATED SUMMARY
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 10, marginBottom: 10 }}>
                          {[
                            { label: 'TOTAL SITES', val: String(woSites.length) },
                            { label: 'TOTAL SQ FT', val: totalSqft.toLocaleString() },
                            { label: 'TOTAL UNITS', val: String(totalUnits) },
                            { label: 'AVG MARGIN', val: `${marginPct}%` },
                          ].map((c) => (
                            <div key={c.label} className="phase-card" style={{ padding: 12 }}>
                              <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 700 }}>{c.label}</div>
                              <div className="mono" style={{ fontSize: 18, fontWeight: 800, marginTop: 4 }}>{c.val}</div>
                            </div>
                          ))}
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 10 }}>
                          {[
                            { label: 'TOTAL COST', val: `₹${totalCost.toLocaleString('en-IN')}`, sub: 'Internal' },
                            { label: 'MIN PRICE', val: `₹${minPrice.toLocaleString('en-IN')}`, sub: 'Proposal total' },
                            { label: 'PRICE / SITE', val: `₹${Math.round(minPrice / Math.max(1, woSites.length)).toLocaleString('en-IN')}` },
                            { label: 'PRICE / SQ FT', val: `₹${totalSqft > 0 ? (minPrice / totalSqft).toFixed(2) : '0.00'}` },
                            { label: 'PRICE / UNIT', val: `₹${totalUnits > 0 ? Math.round(minPrice / totalUnits).toLocaleString('en-IN') : '0'}` },
                          ].map((c) => (
                            <div key={c.label} className="phase-card" style={{ padding: 12 }}>
                              <div style={{ fontSize: 9.5, color: 'var(--text-muted)', fontWeight: 700 }}>{c.label}</div>
                              <div className="mono" style={{ fontSize: 15, fontWeight: 800, marginTop: 4 }}>{c.val}</div>
                              {c.sub && <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>{c.sub}</div>}
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.05em', marginBottom: 8 }}>
                          SITES OVERVIEW
                        </div>
                        <div style={{ overflowX: 'auto', border: '1px solid var(--border)', borderRadius: 10 }}>
                          <table className="data-table">
                            <thead>
                              <tr>
                                <th>SITE #</th>
                                <th>NAME</th>
                                <th>CITY</th>
                                <th>STATE</th>
                                <th>SQ FT</th>
                                <th>UNITS</th>
                                <th>CONTROLLER</th>
                                <th>TOTAL COST</th>
                                <th>MIN PRICE</th>
                                <th>MARGIN</th>
                              </tr>
                            </thead>
                            <tbody>
                              {woSites.map((s, idx) => {
                                const sCost = (Number(s.units) || 0) * 32000 + (s.install ? 45000 : 0);
                                const sPrice = Math.round(sCost * 1.54);
                                const sMargin = sPrice > 0 ? (((sPrice - sCost) / sPrice) * 100).toFixed(1) : '0.0';
                                return (
                                  <tr key={s.code + idx}>
                                    <td className="mono">{s.code}</td>
                                    <td style={{ fontWeight: 700 }}>{s.name}</td>
                                    <td>{s.city}</td>
                                    <td>{s.state}</td>
                                    <td className="mono">{Number(s.sqft).toLocaleString()}</td>
                                    <td className="mono">{s.units}</td>
                                    <td><span className="status-badge" style={{ background: '#eff6ff', color: '#1d4ed8' }}>{s.controller}</span></td>
                                    <td className="mono">₹{sCost.toLocaleString('en-IN')}</td>
                                    <td className="mono" style={{ fontWeight: 700 }}>₹{sPrice.toLocaleString('en-IN')}</td>
                                    <td><span className="status-badge online mono">{sMargin}%</span></td>
                                  </tr>
                                );
                              })}
                              <tr style={{ background: '#f8fafc', fontWeight: 800 }}>
                                <td colSpan={4}>TOTALS</td>
                                <td className="mono">{totalSqft.toLocaleString()}</td>
                                <td className="mono">{totalUnits}</td>
                                <td />
                                <td className="mono">₹{totalCost.toLocaleString('en-IN')}</td>
                                <td className="mono">₹{minPrice.toLocaleString('en-IN')}</td>
                                <td className="mono">{marginPct}%</td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>

                      <div>
                        <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.05em', marginBottom: 8 }}>
                          PER-SITE HARDWARE &amp; PRICING BREAKDOWN
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                          {woSites.map((s, idx) => {
                            const eqCost = woLineItems.reduce((sum, r) => sum + r.qty * r.unitCost, 0);
                            const eqPrice = woLineItems.reduce((sum, r) => sum + r.qty * r.unitPrice, 0);
                            const instCost = s.install ? woInstallItems.reduce((sum, r) => sum + r.qty * r.unitCost, 0) : 0;
                            const instPrice = s.install ? woInstallItems.reduce((sum, r) => sum + r.qty * r.unitPrice, 0) : 0;
                            const siteTotalCost = eqCost + instCost;
                            const siteTotalPrice = eqPrice + instPrice;
                            return (
                              <div key={s.code + idx} style={{ border: '1px solid var(--border)', borderRadius: 10, overflow: 'hidden', background: '#ffffff' }}>
                                <div style={{ padding: '10px 14px', background: '#0d1e17', color: '#ffffff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <span style={{ fontWeight: 700, fontSize: 13 }}>{s.name} — Site #{s.code}</span>
                                  <span className="status-badge" style={{ background: '#1e3a8a', color: '#fff', borderColor: '#1e3a8a' }}>{s.controller}</span>
                                </div>
                                <table className="data-table">
                                  <thead>
                                    <tr><th>ITEM</th><th>QTY</th><th>TOTAL COST</th><th>MIN PRICE</th><th>MARGIN</th></tr>
                                  </thead>
                                  <tbody>
                                    {woLineItems.map((r, rIdx) => {
                                      const rc = r.qty * r.unitCost;
                                      const rp = r.qty * r.unitPrice;
                                      return (
                                        <tr key={r.item + rIdx}>
                                          <td style={{ color: '#1d4ed8', fontWeight: 600 }}>{r.item}</td>
                                          <td className="mono">{r.qty}</td>
                                          <td className="mono">₹{rc.toLocaleString('en-IN')}</td>
                                          <td className="mono" style={{ color: '#16a34a', fontWeight: 700 }}>₹{rp.toLocaleString('en-IN')}</td>
                                          <td className="mono">{rp > 0 ? (((rp - rc) / rp) * 100).toFixed(1) : '0.0'}%</td>
                                        </tr>
                                      );
                                    })}
                                    <tr style={{ background: '#eff6ff', fontWeight: 700 }}>
                                      <td colSpan={2}>EQUIPMENT SUBTOTAL</td>
                                      <td className="mono">₹{eqCost.toLocaleString('en-IN')}</td>
                                      <td className="mono" style={{ color: '#16a34a' }}>₹{eqPrice.toLocaleString('en-IN')}</td>
                                      <td className="mono">{eqPrice > 0 ? (((eqPrice - eqCost) / eqPrice) * 100).toFixed(1) : '0.0'}%</td>
                                    </tr>
                                    {s.install && woInstallItems.map((r, rIdx) => {
                                      const rc = r.qty * r.unitCost;
                                      const rp = r.qty * r.unitPrice;
                                      return (
                                        <tr key={r.item + rIdx}>
                                          <td style={{ color: '#1d4ed8', fontWeight: 600 }}>{r.item}</td>
                                          <td className="mono">{r.qty}</td>
                                          <td className="mono">₹{rc.toLocaleString('en-IN')}</td>
                                          <td className="mono" style={{ color: '#16a34a', fontWeight: 700 }}>₹{rp.toLocaleString('en-IN')}</td>
                                          <td className="mono">{rp > 0 ? (((rp - rc) / rp) * 100).toFixed(1) : '0.0'}%</td>
                                        </tr>
                                      );
                                    })}
                                    <tr style={{ background: '#f8fafc', fontWeight: 800 }}>
                                      <td colSpan={2}>SITE TOTAL</td>
                                      <td className="mono">₹{siteTotalCost.toLocaleString('en-IN')}</td>
                                      <td className="mono" style={{ color: '#16a34a' }}>₹{siteTotalPrice.toLocaleString('en-IN')}</td>
                                      <td className="mono">{siteTotalPrice > 0 ? (((siteTotalPrice - siteTotalCost) / siteTotalPrice) * 100).toFixed(1) : '0.0'}%</td>
                                    </tr>
                                  </tbody>
                                </table>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                        <button type="button" className="btn btn-outline" onClick={() => window.print()}>
                          Print / Save Proposal PDF
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="phase-card" style={{ background: '#ffffff', padding: 18, borderTop: '4px solid #1d4ed8' }}>
                  <div style={{ fontSize: 10.5, fontWeight: 700, color: '#1d4ed8', letterSpacing: '0.04em' }}>CONSOLIDATED WORK ORDER SUMMARY</div>
                  <div style={{ fontSize: 18, fontWeight: 800, marginTop: 4 }}>Multi-Site Totals</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 14 }}>{selectedWo.customer}</div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
                    <div className="phase-card" style={{ padding: 10 }}>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>SITE COUNT</div>
                      <div className="mono" style={{ fontSize: 18, fontWeight: 800 }}>{woSites.length}</div>
                    </div>
                    <div className="phase-card" style={{ padding: 10 }}>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>UNIT COUNT</div>
                      <div className="mono" style={{ fontSize: 18, fontWeight: 800 }}>{totalUnits}</div>
                    </div>
                    <div className="phase-card" style={{ padding: 10 }}>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>TOTAL SQFT</div>
                      <div className="mono" style={{ fontSize: 16, fontWeight: 800 }}>{totalSqft.toLocaleString()}</div>
                    </div>
                    <div className="phase-card" style={{ padding: 10 }}>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>AVG MARGIN</div>
                      <div className="mono" style={{ fontSize: 16, fontWeight: 800, color: '#16a34a' }}>{marginPct}%</div>
                    </div>
                  </div>

                  <div style={{ borderTop: '1px solid var(--border)', paddingTop: 10, display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12.5 }}>
                    <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--text-muted)' }}>PRICE BREAKDOWN</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Total Cost</span><strong className="mono">₹{totalCost.toLocaleString('en-IN')}</strong></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>MIN Price</span><strong className="mono">₹{minPrice.toLocaleString('en-IN')}</strong></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Price / Site</span><strong className="mono">₹{Math.round(minPrice / Math.max(1, woSites.length)).toLocaleString('en-IN')}</strong></div>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {activeSubPage === 'work-orders' && !selectedWo && (() => {
          const filteredWo = workOrders.filter((w) => {
            const wq = woSearch.trim().toLowerCase();
            const matchQ = !wq || w.id.toLowerCase().includes(wq) || w.customer.toLowerCase().includes(wq);
            const matchSt = woStatusFilter === 'All' || w.status === woStatusFilter;
            const matchMd = woModeFilter === 'All' || w.mode === woModeFilter;
            const matchAs = woAssigneeFilter === 'All' || w.assignee === woAssigneeFilter;
            return matchQ && matchSt && matchMd && matchAs;
          });
          const assignees = ['Arjun Kumar', 'Priya Nair', 'Karthik R', 'Vikram S'];
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div className="filter-tabs">
                    <button
                      type="button"
                      className={`filter-tab ${woViewMode === 'orders' ? 'active' : ''}`}
                      onClick={() => setWoViewMode('orders')}
                    >
                      All Work Orders ({workOrders.length})
                    </button>
                    <button
                      type="button"
                      className={`filter-tab ${woViewMode === 'services' ? 'active' : ''}`}
                      onClick={() => setWoViewMode('services')}
                    >
                      Services Overview
                    </button>
                    <button
                      type="button"
                      className={`filter-tab ${woViewMode === 'pricing' ? 'active' : ''}`}
                      onClick={() => setWoViewMode('pricing')}
                    >
                      Pricing Configuration
                    </button>
                  </div>
                </div>
                {woViewMode === 'orders' && (
                  <button type="button" className="btn btn-primary" onClick={() => setShowNewWo((v) => !v)}>
                    + New Work Order
                  </button>
                )}
              </div>

              {woViewMode === 'services' && (() => {
                const serviceCategories = [
                  { name: 'HVAC', pct: '32.5%', count: 142, color: '#2563eb' },
                  { name: 'Refrigeration', pct: '22.4%', count: 98, color: '#0d9488' },
                  { name: 'Lighting', pct: '15.3%', count: 67, color: '#f59e0b' },
                  { name: 'Electrical', pct: '12.1%', count: 53, color: '#7c3aed' },
                  { name: 'Controls / BMS', pct: '10.3%', count: 45, color: '#16a34a' },
                  { name: 'Plumbing / Other', pct: '7.3%', count: 32, color: '#ec4899' },
                ];
                const totalSvc = 437;
                const r = 64;
                const circ = 2 * Math.PI * r;
                let offsetAcc = 0;
                const perfMonths = [
                  { m: 'Sep', completed: 310, sla: 290, overdue: 12 },
                  { m: 'Oct', completed: 348, sla: 318, overdue: 16 },
                  { m: 'Nov', completed: 285, sla: 250, overdue: 24 },
                  { m: 'Dec', completed: 395, sla: 372, overdue: 14 },
                  { m: 'Jan', completed: 422, sla: 398, overdue: 13 },
                  { m: 'Feb', completed: 437, sla: 412, overdue: 12 },
                ];

                return (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                    <div>
                      <h2 className="section-title" style={{ marginBottom: 2 }}>Services Overview</h2>
                      <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                        Monitor service operations, work orders, and field team performance
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12 }}>
                      {[
                        { title: 'Active Work Orders', val: '284', delta: '+12', sub: 'Across all clients', deltaColor: '#16a34a' },
                        { title: 'Completed This Month', val: '437', delta: '+18%', sub: 'vs. last month', deltaColor: '#16a34a' },
                        { title: 'Avg Response Time', val: '2.4h', delta: '-0.8h', sub: 'First response', deltaColor: '#16a34a' },
                        { title: 'Overdue Orders', val: '9', delta: '-3', sub: 'Past SLA deadline', deltaColor: '#16a34a' },
                        { title: 'First-Time Fix Rate', val: '87.3%', delta: '+2.1%', sub: 'Rolling 30 days', deltaColor: '#16a34a' },
                        { title: 'Active Technicians', val: '64', delta: '+5', sub: 'In the field today', deltaColor: '#16a34a' },
                      ].map((k) => (
                        <div key={k.title} className="phase-card" style={{ padding: '14px 16px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                            <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>{k.title}</span>
                            <span className="mono" style={{ fontSize: 11.5, fontWeight: 700, color: k.deltaColor }}>{k.delta}</span>
                          </div>
                          <div className="mono" style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)' }}>{k.val}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{k.sub}</div>
                        </div>
                      ))}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.15fr', gap: 16 }}>
                      <div className="phase-card" style={{ padding: 18 }}>
                        <div style={{ fontWeight: 700, fontSize: 15 }}>Services by Type</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 14 }}>
                          Work order distribution across service categories
                        </div>
                        <div style={{ padding: '12px 16px', borderRadius: 10, background: '#f8fafc', border: '1px solid var(--border)', marginBottom: 16 }}>
                          <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Total Active Work Orders</div>
                          <div className="mono" style={{ fontSize: 24, fontWeight: 800 }}>{totalSvc}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Across 6 service categories</div>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: 16, alignItems: 'center' }}>
                          <svg width="160" height="160" viewBox="0 0 160 160">
                            {serviceCategories.map((cat) => {
                              const segLen = (cat.count / totalSvc) * circ;
                              const dashOffset = -offsetAcc;
                              offsetAcc += segLen;
                              return (
                                <circle
                                  key={cat.name}
                                  cx="80"
                                  cy="80"
                                  r={r}
                                  fill="none"
                                  stroke={cat.color}
                                  strokeWidth="22"
                                  strokeDasharray={`${segLen} ${circ - segLen}`}
                                  strokeDashoffset={dashOffset}
                                  transform="rotate(-90 80 80)"
                                />
                              );
                            })}
                            <text x="80" y="74" textAnchor="middle" fontSize="11" fill="#64748b">Total</text>
                            <text x="80" y="94" textAnchor="middle" fontSize="20" fontWeight="800" fill="#0f172a">{totalSvc}</text>
                          </svg>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                            {serviceCategories.map((cat) => (
                              <div
                                key={cat.name}
                                style={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  padding: '8px 10px',
                                  borderRadius: 8,
                                  border: '1px solid var(--border)',
                                  background: '#f8fafc',
                                  fontSize: 12,
                                }}
                              >
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: cat.color }} />
                                  <div>
                                    <div style={{ fontWeight: 700 }}>{cat.name}</div>
                                    <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>{cat.pct} of total</div>
                                  </div>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                  <div className="mono" style={{ fontWeight: 700 }}>{cat.count}</div>
                                  <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>orders</div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="phase-card" style={{ padding: 18 }}>
                        <div style={{ fontWeight: 700, fontSize: 15 }}>Service Performance</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 14 }}>
                          Monthly work order completion and SLA compliance
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10, marginBottom: 16 }}>
                          <div style={{ padding: '10px 12px', borderRadius: 8, background: '#eff6ff', border: '1px solid #bfdbfe' }}>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Avg Completed/Month</div>
                            <div className="mono" style={{ fontSize: 18, fontWeight: 800, color: '#2563eb' }}>367</div>
                          </div>
                          <div style={{ padding: '10px 12px', borderRadius: 8, background: '#f0fdf4', border: '1px solid #bbf7d0' }}>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>SLA Compliance</div>
                            <div className="mono" style={{ fontSize: 18, fontWeight: 800, color: '#16a34a' }}>92.6%</div>
                          </div>
                          <div style={{ padding: '10px 12px', borderRadius: 8, background: '#fef2f2', border: '1px solid #fecaca' }}>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Total Overdue (6mo)</div>
                            <div className="mono" style={{ fontSize: 18, fontWeight: 800, color: '#dc2626' }}>91</div>
                          </div>
                        </div>

                        <div style={{ position: 'relative' }} onMouseLeave={() => setHoveredWoIdx(null)}>
                          {(() => {
                            const woIdx = hoveredWoIdx != null ? hoveredWoIdx : selectedWoIdx;
                            const woItem = woIdx != null ? perfMonths[woIdx] : null;
                            if (!woItem) return null;
                            return (
                              <div
                                style={{
                                  position: 'absolute',
                                  top: 4,
                                  right: 8,
                                  zIndex: 4,
                                  background: '#0f172a',
                                  color: '#f8fafc',
                                  padding: '5px 10px',
                                  borderRadius: 8,
                                  fontSize: 11,
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 10,
                                  boxShadow: '0 4px 12px rgba(15,23,42,0.18)',
                                  pointerEvents: 'none',
                                }}
                              >
                                <span style={{ color: '#94a3b8', fontWeight: 600 }}>{woItem.m}</span>
                                <span className="mono" style={{ color: '#60a5fa', fontWeight: 700 }}>Done {woItem.completed}</span>
                                <span className="mono" style={{ color: '#34d399', fontWeight: 700 }}>SLA {woItem.sla}</span>
                                <span className="mono" style={{ color: '#f87171', fontWeight: 700 }}>Overdue {woItem.overdue}</span>
                              </div>
                            );
                          })()}
                          <svg viewBox="0 0 460 220" style={{ width: '100%', height: 'auto', display: 'block', cursor: 'pointer' }}>
                            {[0, 100, 200, 300, 400, 450].map((t) => {
                              const y = 185 - (t / 450) * 165;
                              return (
                                <g key={t}>
                                  <line x1="36" y1={y} x2="450" y2={y} stroke="#e2e8f0" strokeDasharray="3 3" />
                                  <text x="30" y={y + 4} textAnchor="end" fontSize="9.5" fill="#64748b">{t}</text>
                                </g>
                              );
                            })}
                            {perfMonths.map((pm, idx) => {
                              const xBase = 54 + idx * 66;
                              const hComp = (pm.completed / 450) * 165;
                              const hSla = (pm.sla / 450) * 165;
                              const hOver = (pm.overdue / 450) * 165;
                              const isActive = (hoveredWoIdx != null ? hoveredWoIdx : selectedWoIdx) === idx;
                              return (
                                <g
                                  key={pm.m}
                                  onMouseEnter={() => setHoveredWoIdx(idx)}
                                  onClick={() => setSelectedWoIdx((prev) => (prev === idx ? null : idx))}
                                >
                                  <rect x={xBase - 6} y="16" width="58" height="172" rx="6" fill={isActive ? 'rgba(37,99,235,0.07)' : 'transparent'} />
                                  <rect x={xBase} y={185 - hComp} width="14" height={hComp} rx="3" fill="#2563eb" />
                                  <rect x={xBase + 16} y={185 - hSla} width="14" height={hSla} rx="3" fill="#10b981" />
                                  <rect x={xBase + 32} y={185 - hOver} width="14" height={hOver} rx="3" fill="#dc2626" />
                                  <text x={xBase + 23} y="205" textAnchor="middle" fontSize="10.5" fill={isActive ? '#0f172a' : '#64748b'} fontWeight={isActive ? 700 : 400}>{pm.m}</text>
                                </g>
                              );
                            })}
                          </svg>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'center', gap: 18, fontSize: 12, marginTop: 8 }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#2563eb' }} /> Completed
                          </span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#10b981' }} /> Within SLA
                          </span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#dc2626' }} /> Overdue
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {woViewMode === 'pricing' && (
                <div className="phase-card" style={{ background: '#ffffff', padding: 18 }}>
                  <div style={{ marginBottom: 14 }}>
                    <div style={{ fontSize: 16, fontWeight: 700 }}>Pricing Configuration</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      Manage default pricing values for single-site and multi-site work orders.
                    </div>
                  </div>

                  <div className="filter-tabs" style={{ marginBottom: 14 }}>
                    {[
                      { id: 'global', label: 'Global Rates' },
                      { id: 'hardware', label: 'Hardware Defaults' },
                      { id: 'labor', label: 'Labor Defaults' },
                      { id: 'special', label: 'Special Items' },
                      { id: 'monthly', label: 'Monthly Fees' },
                      { id: 'multisite', label: 'Multi-site Defaults' },
                    ].map((pt) => (
                      <button
                        key={pt.id}
                        type="button"
                        className={`filter-tab ${pricingTab === pt.id ? 'active' : ''}`}
                        onClick={() => setPricingTab(pt.id)}
                      >
                        {pt.label}
                      </button>
                    ))}
                  </div>

                  {pricingTab === 'hardware' ? (
                    <div style={{ overflowX: 'auto' }}>
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>ITEM</th>
                            <th>UNIT COST (₹)</th>
                            <th>UNIT PRICE (₹)</th>
                            <th>LABOR HRS</th>
                            <th>MARGIN</th>
                            <th />
                          </tr>
                        </thead>
                        <tbody>
                          {hwDefaults.map((hw, idx) => {
                            const margin = hw.price > 0 ? (((hw.price - hw.cost) / hw.price) * 100).toFixed(1) : '0.0';
                            const mNum = Number(margin);
                            return (
                              <tr key={hw.item + idx}>
                                <td style={{ fontWeight: 600 }}>{hw.item}</td>
                                <td>
                                  <input
                                    type="number"
                                    value={hw.cost}
                                    onChange={(e) => setHwDefaults((prev) => prev.map((x, i) => (i === idx ? { ...x, cost: Number(e.target.value) || 0 } : x)))}
                                    style={{ width: 110, padding: '5px 8px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                                  />
                                </td>
                                <td>
                                  <input
                                    type="number"
                                    value={hw.price}
                                    onChange={(e) => setHwDefaults((prev) => prev.map((x, i) => (i === idx ? { ...x, price: Number(e.target.value) || 0 } : x)))}
                                    style={{ width: 110, padding: '5px 8px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                                  />
                                </td>
                                <td>
                                  <input
                                    type="number"
                                    step="0.25"
                                    value={hw.hrs}
                                    onChange={(e) => setHwDefaults((prev) => prev.map((x, i) => (i === idx ? { ...x, hrs: Number(e.target.value) || 0 } : x)))}
                                    style={{ width: 80, padding: '5px 8px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                                  />
                                </td>
                                <td>
                                  <span
                                    className={`status-badge mono ${mNum >= 45 ? 'online' : 'warn'}`}
                                  >
                                    {margin}%
                                  </span>
                                </td>
                                <td>
                                  <button
                                    type="button"
                                    onClick={() => setHwDefaults((prev) => prev.filter((_, i) => i !== idx))}
                                    style={{ border: 'none', background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer', fontWeight: 700 }}
                                  >
                                    ×
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : pricingTab === 'labor' ? (
                    <div style={{ overflowX: 'auto' }}>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginBottom: 10 }}>
                        Unit Labor Cost and Price default to Global Rates × Labor Hours. Override per item as needed.
                      </div>
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>ITEM</th>
                            <th>LABOR HRS</th>
                            <th>UNIT LABOR COST (₹)</th>
                            <th>UNIT LABOR PRICE (₹)</th>
                            <th>MARGIN (%)</th>
                            <th />
                          </tr>
                        </thead>
                        <tbody>
                          {laborDefaults.map((lb, idx) => {
                            const margin = lb.price > 0 ? (((lb.price - lb.cost) / lb.price) * 100).toFixed(1) : '0.0';
                            return (
                              <tr key={lb.item + idx}>
                                <td style={{ fontWeight: 600 }}>{lb.item}</td>
                                <td>
                                  <input
                                    type="number"
                                    step="0.25"
                                    value={lb.hrs}
                                    onChange={(e) => setLaborDefaults((prev) => prev.map((x, i) => (i === idx ? { ...x, hrs: Number(e.target.value) || 0 } : x)))}
                                    style={{ width: 85, padding: '5px 8px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                                  />
                                </td>
                                <td>
                                  <input
                                    type="number"
                                    value={lb.cost}
                                    onChange={(e) => setLaborDefaults((prev) => prev.map((x, i) => (i === idx ? { ...x, cost: Number(e.target.value) || 0 } : x)))}
                                    style={{ width: 110, padding: '5px 8px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                                  />
                                </td>
                                <td>
                                  <input
                                    type="number"
                                    value={lb.price}
                                    onChange={(e) => setLaborDefaults((prev) => prev.map((x, i) => (i === idx ? { ...x, price: Number(e.target.value) || 0 } : x)))}
                                    style={{ width: 110, padding: '5px 8px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                                  />
                                </td>
                                <td>
                                  <span className="status-badge online mono">{margin}%</span>
                                </td>
                                <td>
                                  <button
                                    type="button"
                                    onClick={() => setLaborDefaults((prev) => prev.filter((_, i) => i !== idx))}
                                    style={{ border: 'none', background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer', fontWeight: 700 }}
                                  >
                                    ×
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ marginTop: 10 }}
                        onClick={() =>
                          setLaborDefaults((prev) => [
                            ...prev,
                            { item: 'Custom Commissioning Labor', hrs: 2, cost: 2400, price: 4800 },
                          ])
                        }
                      >
                        + Add Item
                      </button>
                    </div>
                  ) : pricingTab === 'special' ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                      <div style={{ border: '1px solid var(--border)', borderRadius: 10, padding: 14, background: '#f8fafc' }}>
                        <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 10 }}>BASE COSTS &amp; PRICES</div>
                        <table className="data-table">
                          <thead>
                            <tr><th>ITEM</th><th>COST (₹)</th><th>PRICE (₹)</th><th>MARGIN</th><th /></tr>
                          </thead>
                          <tbody>
                            {specialItems.map((sp, idx) => {
                              const margin = sp.price > 0 ? (((sp.price - sp.cost) / sp.price) * 100).toFixed(1) : '0.0';
                              return (
                                <tr key={sp.item + idx}>
                                  <td style={{ fontWeight: 600 }}>{sp.item}</td>
                                  <td>
                                    <input
                                      type="number"
                                      value={sp.cost}
                                      onChange={(e) => setSpecialItems((prev) => prev.map((x, i) => (i === idx ? { ...x, cost: Number(e.target.value) || 0 } : x)))}
                                      style={{ width: 110, padding: '5px 8px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                                    />
                                  </td>
                                  <td>
                                    <input
                                      type="number"
                                      value={sp.price}
                                      onChange={(e) => setSpecialItems((prev) => prev.map((x, i) => (i === idx ? { ...x, price: Number(e.target.value) || 0 } : x)))}
                                      style={{ width: 110, padding: '5px 8px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                                    />
                                  </td>
                                  <td><span className={`status-badge mono ${Number(margin) >= 45 ? 'online' : 'warn'}`}>{margin}%</span></td>
                                  <td>
                                    <button type="button" onClick={() => setSpecialItems((prev) => prev.filter((_, i) => i !== idx))} style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-muted)' }}>×</button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                        <button type="button" className="btn btn-outline" style={{ marginTop: 10 }} onClick={() => setSpecialItems((prev) => [...prev, { item: 'Site Survey Fee', cost: 3000, price: 6000 }])}>
                          + Add Item
                        </button>
                      </div>

                      <div style={{ border: '1px solid var(--border)', borderRadius: 10, padding: 14, background: '#f8fafc' }}>
                        <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 10 }}>LIFT RENTAL</div>
                        <table className="data-table">
                          <thead>
                            <tr><th>TYPE</th><th>COST (₹)</th><th>PRICE (₹)</th><th>MARGIN</th><th /></tr>
                          </thead>
                          <tbody>
                            {liftRentals.map((lf, idx) => {
                              const margin = lf.price > 0 ? (((lf.price - lf.cost) / lf.price) * 100).toFixed(1) : '0.0';
                              return (
                                <tr key={lf.type + idx}>
                                  <td style={{ fontWeight: 600 }}>{lf.type}</td>
                                  <td>
                                    <input
                                      type="number"
                                      value={lf.cost}
                                      onChange={(e) => setLiftRentals((prev) => prev.map((x, i) => (i === idx ? { ...x, cost: Number(e.target.value) || 0 } : x)))}
                                      style={{ width: 110, padding: '5px 8px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                                    />
                                  </td>
                                  <td>
                                    <input
                                      type="number"
                                      value={lf.price}
                                      onChange={(e) => setLiftRentals((prev) => prev.map((x, i) => (i === idx ? { ...x, price: Number(e.target.value) || 0 } : x)))}
                                      style={{ width: 110, padding: '5px 8px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                                    />
                                  </td>
                                  <td><span className={`status-badge mono ${Number(margin) >= 45 ? 'online' : 'warn'}`}>{margin}%</span></td>
                                  <td>
                                    <button type="button" onClick={() => setLiftRentals((prev) => prev.filter((_, i) => i !== idx))} style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-muted)' }}>×</button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                        <button type="button" className="btn btn-outline" style={{ marginTop: 10 }} onClick={() => setLiftRentals((prev) => [...prev, { type: 'Scissor Lift — 1 Month', cost: 75000, price: 115000 }])}>
                          + Add Lift Type
                        </button>
                      </div>

                      <div style={{ border: '1px solid var(--border)', borderRadius: 10, padding: 14, background: '#f8fafc' }}>
                        <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 4 }}>TRIP CHARGE TIER STRUCTURE (INFORMATIONAL)</div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginBottom: 10 }}>
                          Tiers apply the Trip Charge base cost as a percentage of hours worked.
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 10 }}>
                          {[
                            { hrs: '>7.5 hrs', pct: '100%', label: 'Full charge' },
                            { hrs: '>5 hrs', pct: '75%', label: '¾ charge' },
                            { hrs: '>2.5 hrs', pct: '50%', label: '½ charge' },
                            { hrs: '>0 hrs', pct: '25%', label: '¼ charge' },
                          ].map((tier) => (
                            <div key={tier.hrs} className="phase-card" style={{ textAlign: 'center', background: '#ffffff', padding: 12 }}>
                              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{tier.hrs}</div>
                              <div className="mono" style={{ fontSize: 18, fontWeight: 800, color: '#2563eb', marginTop: 2 }}>{tier.pct}</div>
                              <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{tier.label}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : pricingTab === 'monthly' ? (
                    <div style={{ overflowX: 'auto' }}>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 10 }}>
                        Contract duration: <strong>60 months</strong>. Contract totals shown below are per device × contract months.
                      </div>
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>DEVICE</th>
                            <th>COST/MONTH (₹)</th>
                            <th>PRICE/MONTH (₹)</th>
                            <th>MARGIN</th>
                            <th>CONTRACT COST</th>
                            <th>CONTRACT PRICE</th>
                            <th />
                          </tr>
                        </thead>
                        <tbody>
                          {monthlyFees.map((mf, idx) => {
                            const margin = mf.price > 0 ? (((mf.price - mf.cost) / mf.price) * 100).toFixed(1) : '0.0';
                            return (
                              <tr key={mf.device + idx}>
                                <td style={{ fontWeight: 600 }}>{mf.device}</td>
                                <td>
                                  <input
                                    type="number"
                                    value={mf.cost}
                                    onChange={(e) => setMonthlyFees((prev) => prev.map((x, i) => (i === idx ? { ...x, cost: Number(e.target.value) || 0 } : x)))}
                                    style={{ width: 105, padding: '5px 8px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                                  />
                                </td>
                                <td>
                                  <input
                                    type="number"
                                    value={mf.price}
                                    onChange={(e) => setMonthlyFees((prev) => prev.map((x, i) => (i === idx ? { ...x, price: Number(e.target.value) || 0 } : x)))}
                                    style={{ width: 105, padding: '5px 8px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                                  />
                                </td>
                                <td><span className="status-badge online mono">{margin}%</span></td>
                                <td className="mono">₹{(mf.cost * 60).toLocaleString('en-IN')}</td>
                                <td className="mono" style={{ fontWeight: 700 }}>₹{(mf.price * 60).toLocaleString('en-IN')}</td>
                                <td>
                                  <button type="button" onClick={() => setMonthlyFees((prev) => prev.filter((_, i) => i !== idx))} style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-muted)' }}>×</button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ marginTop: 10 }}
                        onClick={() => setMonthlyFees((prev) => [...prev, { device: 'Smart Meter SaaS Fee', cost: 50, price: 600 }])}
                      >
                        + Add Device
                      </button>
                    </div>
                  ) : pricingTab === 'multisite' ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                      <div style={{ border: '1px solid var(--border)', borderRadius: 10, padding: 14, background: '#f8fafc' }}>
                        <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 10 }}>DEVICE DEFAULTS</div>
                        <table className="data-table">
                          <thead>
                            <tr><th>DEVICE</th><th>UNIT COST (₹)</th><th>MIN PRICE (₹)</th><th>MARGIN (%)</th></tr>
                          </thead>
                          <tbody>
                            {hwDefaults.map((d, idx) => {
                              const margin = d.price > 0 ? (((d.price - d.cost) / d.price) * 100).toFixed(1) : '0.0';
                              return (
                                <tr key={d.item + idx}>
                                  <td style={{ fontWeight: 600 }}>{d.item}</td>
                                  <td className="mono">₹{d.cost.toLocaleString('en-IN')}</td>
                                  <td className="mono" style={{ fontWeight: 700 }}>₹{d.price.toLocaleString('en-IN')}</td>
                                  <td><span className={`status-badge mono ${Number(margin) >= 45 ? 'online' : 'warn'}`}>{margin}%</span></td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      <div style={{ border: '1px solid var(--border)', borderRadius: 10, padding: 14, background: '#f8fafc' }}>
                        <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 10 }}>EXTRA DEFAULTS (PER DIEM, PROJECT SUPPORTING, TRIP CHARGE)</div>
                        <table className="data-table">
                          <thead>
                            <tr><th>ITEM</th><th>COST (₹)</th><th>MIN PRICE (₹)</th><th>MARGIN (%)</th></tr>
                          </thead>
                          <tbody>
                            {specialItems.map((sp, idx) => {
                              const margin = sp.price > 0 ? (((sp.price - sp.cost) / sp.price) * 100).toFixed(1) : '0.0';
                              return (
                                <tr key={sp.item + idx}>
                                  <td style={{ fontWeight: 600 }}>{sp.item}</td>
                                  <td className="mono">₹{sp.cost.toLocaleString('en-IN')}</td>
                                  <td className="mono" style={{ fontWeight: 700 }}>₹{sp.price.toLocaleString('en-IN')}</td>
                                  <td><span className={`status-badge mono ${Number(margin) >= 45 ? 'online' : 'warn'}`}>{margin}%</span></td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ) : (
                    <div className="insights-grid">
                      <div className="insight-card Low">
                        <div style={{ fontWeight: 700, fontSize: 14 }}>Default Rate Configuration ({pricingTab})</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          Standard Labor: ₹1,200/hr cost • ₹2,400/hr billable • Target Margin ≥ 45%
                        </div>
                        <span className="status-badge online">● Active Defaults</span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {woViewMode === 'orders' && (
                <>

              {showNewWo && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setWorkOrders((prev) => [
                      {
                        id: `WO-2026-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
                        customer: newWo.customer,
                        custCode: Math.random().toString(16).slice(2, 10),
                        mode: newWo.mode,
                        details: newWo.details,
                        total: newWo.total,
                        date: 'Dec 30, 2026',
                        status: 'Draft',
                        assignee: newWo.assignee,
                      },
                      ...prev,
                    ]);
                    setShowNewWo(false);
                  }}
                  className="phase-card"
                  style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10, alignItems: 'end' }}
                >
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 600 }}>Customer</label>
                    <select
                      value={newWo.customer}
                      onChange={(e) => setNewWo({ ...newWo, customer: e.target.value })}
                      style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                    >
                      <option>South &amp; West Commercial</option>
                      <option>Industrial Manufacturing</option>
                      <option>Hospitality &amp; Transit</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 600 }}>Mode</label>
                    <select
                      value={newWo.mode}
                      onChange={(e) => setNewWo({ ...newWo, mode: e.target.value })}
                      style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                    >
                      <option value="single-site">single-site</option>
                      <option value="multi-site">multi-site</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 600 }}>Details</label>
                    <input
                      type="text"
                      value={newWo.details}
                      onChange={(e) => setNewWo({ ...newWo, details: e.target.value })}
                      style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 600 }}>Est. Total</label>
                    <input
                      type="text"
                      value={newWo.total}
                      onChange={(e) => setNewWo({ ...newWo, total: e.target.value })}
                      style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 600 }}>Assign To</label>
                    <select
                      value={newWo.assignee}
                      onChange={(e) => setNewWo({ ...newWo, assignee: e.target.value })}
                      style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                    >
                      {assignees.map((a) => <option key={a}>{a}</option>)}
                    </select>
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ justifyContent: 'center' }}>
                    Create Work Order
                  </button>
                </form>
              )}

              <div className="phase-card" style={{ padding: 10, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                <div className="search-input-wrap" style={{ flex: 1, minWidth: 200 }}>
                  <Search size={14} className="search-icon" />
                  <input
                    type="text"
                    className="search-input"
                    style={{ width: '100%' }}
                    value={woSearch}
                    onChange={(e) => setWoSearch(e.target.value)}
                    placeholder="Search customer or WO#..."
                  />
                </div>
                <select value={woStatusFilter} onChange={(e) => setWoStatusFilter(e.target.value)} style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 12.5 }}>
                  <option value="All">All Statuses</option>
                  <option value="Draft">Draft</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
                <select value={woModeFilter} onChange={(e) => setWoModeFilter(e.target.value)} style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 12.5 }}>
                  <option value="All">All Modes</option>
                  <option value="multi-site">multi-site</option>
                  <option value="single-site">single-site</option>
                </select>
                <select value={woAssigneeFilter} onChange={(e) => setWoAssigneeFilter(e.target.value)} style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 12.5 }}>
                  <option value="All">All Assignees</option>
                  {assignees.map((a) => <option key={a} value={a}>{a}</option>)}
                </select>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>WO #</th>
                      <th>CUSTOMER</th>
                      <th>MODE</th>
                      <th>DETAILS</th>
                      <th>TOTAL (EST. PRICE)</th>
                      <th>DATE</th>
                      <th>STATUS</th>
                      <th>ASSIGNED TO</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {filteredWo.map((w) => {
                      const initials = w.assignee.split(' ').map((n) => n[0]).join('');
                      return (
                        <tr
                          key={w.id}
                          className="meter-row-clickable"
                          onClick={() => { setSelectedWo(w); setWoStep(1); }}
                        >
                          <td className="mono" style={{ fontWeight: 700, color: '#2563eb' }}>{w.id}</td>
                          <td>
                            <div style={{ fontWeight: 700 }}>{w.customer}</div>
                            <div className="mono" style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>{w.custCode}</div>
                          </td>
                          <td>
                            <span
                              className="status-badge"
                              style={{
                                background: w.mode === 'multi-site' ? '#eff6ff' : '#ecfdf5',
                                color: w.mode === 'multi-site' ? '#1d4ed8' : '#15803d',
                              }}
                            >
                              {w.mode}
                            </span>
                          </td>
                          <td style={{ fontSize: 12 }}>{w.details}</td>
                          <td className="mono" style={{ fontWeight: 700 }}>{w.total}</td>
                          <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{w.date}</td>
                          <td>
                            <select
                              value={w.status}
                              onChange={(e) =>
                                setWorkOrders((prev) =>
                                  prev.map((item) => (item.id === w.id ? { ...item, status: e.target.value } : item))
                                )
                              }
                              style={{ padding: '4px 8px', borderRadius: 999, border: '1px solid var(--border)', fontSize: 11.5, fontWeight: 700, background: w.status === 'Completed' ? '#dcfce7' : w.status === 'In Progress' ? '#fef3c7' : '#f1f5f9' }}
                            >
                              <option value="Draft">● Draft</option>
                              <option value="In Progress">● In Progress</option>
                              <option value="Completed">● Completed</option>
                            </select>
                          </td>
                          <td>
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                              <span style={{ width: 24, height: 24, borderRadius: '50%', background: '#2563eb', color: '#fff', fontSize: 10, fontWeight: 800, display: 'grid', placeItems: 'center' }}>
                                {initials}
                              </span>
                              <select
                                value={w.assignee}
                                onChange={(e) =>
                                  setWorkOrders((prev) =>
                                    prev.map((item) => (item.id === w.id ? { ...item, assignee: e.target.value } : item))
                                  )
                                }
                                style={{ border: 'none', background: 'transparent', fontSize: 12.5, fontWeight: 600, cursor: 'pointer' }}
                              >
                                {assignees.map((a) => <option key={a} value={a}>{a}</option>)}
                              </select>
                            </div>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn btn-outline"
                              style={{ padding: '4px 7px', color: '#dc2626', borderColor: '#fecaca' }}
                              onClick={() => setWorkOrders((prev) => prev.filter((item) => item.id !== w.id))}
                            >
                              <Trash2 size={13} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
                </>
              )}
            </div>
          );
        })()}
        {activeSubPage === 'account-info' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
              Manage your organization&apos;s account details, addresses, and contacts.
            </div>
            <div className="filter-tabs">
              {[
                { id: 'general', label: 'General' },
                { id: 'addresses', label: 'Addresses' },
                { id: 'contacts', label: 'Contacts (2)' },
                { id: 'settings', label: 'Settings' },
                { id: 'stats', label: 'Account Statistics' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`filter-tab ${acctTab === t.id ? 'active' : ''}`}
                  onClick={() => setAcctTab(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {acctTab === 'general' && (
              <div className="phase-card" style={{ background: '#ffffff', padding: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <div style={{ fontSize: 14.5, fontWeight: 700 }}>Company Profile</div>
                  <button type="button" className="btn btn-primary" onClick={() => setEditingAcct((v) => !v)}>
                    <Pencil size={13} /> {editingAcct ? 'Save' : 'Edit'}
                  </button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 14, fontSize: 13 }}>
                  {[
                    { label: 'Company Name', key: 'company' },
                    { label: 'Domain', key: 'domain' },
                    { label: 'Website', key: 'website' },
                    { label: 'Industry', key: 'industry' },
                  ].map((f) => (
                    <div key={f.key}>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{f.label}</div>
                      {editingAcct ? (
                        <input
                          type="text"
                          value={acctProfile[f.key]}
                          onChange={(e) => setAcctProfile((prev) => ({ ...prev, [f.key]: e.target.value }))}
                          style={{ width: '100%', padding: '6px 8px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                        />
                      ) : (
                        <strong style={{ color: f.key === 'website' ? '#2563eb' : 'var(--text-primary)' }}>
                          {acctProfile[f.key]}
                        </strong>
                      )}
                    </div>
                  ))}
                </div>
                <div style={{ borderTop: '1px solid var(--border)', marginTop: 14, paddingTop: 10, display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)' }}>
                  <span className="mono"># Customer ID: DS-463521AB-5147-4FE3-81A7</span>
                  <span className="mono"># Industry ID: IND-397BCEAF-2988-4F15</span>
                </div>
              </div>
            )}

            {acctTab === 'addresses' && (
              <div className="insights-grid">
                <div className="insight-card Low">
                  <div style={{ fontWeight: 700, fontSize: 14 }}>Headquarters — Chennai</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Tidel Park, 4th Floor, Tharamani, Chennai 600113</div>
                  <span className="status-badge online">Primary Billing</span>
                </div>
                <div className="insight-card Low">
                  <div style={{ fontWeight: 700, fontSize: 14 }}>R&amp;D &amp; Logistics Hub — Thoothukudi</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>VOC Nagar, Thoothukudi, TN 628008</div>
                  <span className="status-badge online">Operations</span>
                </div>
              </div>
            )}

            {acctTab === 'contacts' && (
              <div className="insights-grid">
                <div className="insight-card Low">
                  <div style={{ fontWeight: 700, fontSize: 14 }}>Arjun Kumar — Platform Admin</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>arjun.kumar@digisailor.com • +91 80 4120 9001</div>
                  <span className="status-badge online">Primary Contact</span>
                </div>
                <div className="insight-card Low">
                  <div style={{ fontWeight: 700, fontSize: 14 }}>Priya Nair — Energy &amp; BMS Lead</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>priya.nair@digisailor.com • +91 44 2815 4420</div>
                  <span className="status-badge online">Technical Contact</span>
                </div>
              </div>
            )}

            {acctTab === 'settings' && (
              <div className="phase-card" style={{ background: '#ffffff', padding: 18 }}>
                <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 8 }}>Account Preferences</div>
                <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                  Default Currency: <strong>INR (₹)</strong> • Default Temperature Unit: <strong>°C</strong> • Timezone: <strong>Asia/Kolkata (IST)</strong>
                </div>
              </div>
            )}

            {acctTab === 'stats' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 12 }}>
                {[
                  { label: 'Organizations', val: '3' },
                  { label: 'Active Sites', val: '10' },
                  { label: 'Registered Devices', val: '37' },
                  { label: 'Active Users', val: '96' },
                ].map((st) => (
                  <div key={st.label} className="phase-card" style={{ background: '#ffffff', padding: 14 }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{st.label}</div>
                    <div className="mono" style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>{st.val}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeSubPage === 'industries' && selectedIndustry && (() => {
          const slug = selectedIndustry.desc.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Industries &rsaquo; <strong style={{ color: 'var(--text-primary)' }}>{selectedIndustry.desc}</strong>
              </div>

              <div className="phase-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, padding: '14px 18px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => setSelectedIndustry(null)}
                    style={{ padding: '6px 10px', fontWeight: 600 }}
                  >
                    ← Back
                  </button>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontWeight: 800, fontSize: 16 }}>{selectedIndustry.desc}</span>
                      <span className={`status-badge ${selectedIndustry.active ? 'online' : 'alert'}`} style={{ fontSize: 11 }}>
                        • {selectedIndustry.active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                      Commercial Buildings • Smart BMS Profile
                    </div>
                  </div>
                </div>
                <div className="mono" style={{ padding: '5px 10px', borderRadius: 7, background: '#f8fafc', border: '1px solid var(--border)', fontSize: 11, color: 'var(--text-muted)' }}>
                  ID {selectedIndustry.id}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '0.95fr 1.25fr', gap: 16, alignItems: 'start' }}>
                {/* Left Column */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div className="filter-tabs" style={{ flexWrap: 'wrap' }}>
                    {[
                      { id: 'operations', label: 'Operations' },
                      { id: 'hvac', label: 'HVAC & Energy' },
                      { id: 'equipment', label: 'Equipment' },
                      { id: 'analytics', label: 'Analytics & Monitoring' },
                      { id: 'compliance', label: 'Service & Compliance' },
                    ].map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        className={`filter-tab ${indDetailTab === t.id ? 'active' : ''}`}
                        onClick={() => setIndDetailTab(t.id)}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  {indDetailTab === 'operations' && (
                    <div className="phase-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 16 }}>
                      <div>
                        <div className="section-eyebrow" style={{ marginBottom: 8 }}>OPERATING HOURS</div>
                        <div style={{ marginBottom: 10 }}>
                          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Pattern: </span>
                          <span className="status-badge info">extended</span>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 13 }}>
                          <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Weekday</div><strong className="mono">08:00 – 22:00</strong></div>
                          <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Weekend</div><strong className="mono">09:00 – 20:00</strong></div>
                        </div>
                        <div style={{ marginTop: 10 }}>
                          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Seasonality: </span>
                          <span className="status-badge warn">moderate</span>
                        </div>
                      </div>

                      <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                        <div className="section-eyebrow" style={{ marginBottom: 8 }}>OCCUPANCY</div>
                        <div style={{ marginBottom: 8 }}>
                          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Pattern: </span>
                          <span className="status-badge info">variable-peak</span>
                        </div>
                        <div style={{ fontSize: 13, marginBottom: 8 }}>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Avg Density</div>
                          <strong className="mono">20 sqft/person</strong>
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>PEAK PERIODS</div>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <span className="status-badge">weekday afternoon</span>
                          <span className="status-badge">evening</span>
                        </div>
                      </div>

                      <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                        <div className="section-eyebrow" style={{ marginBottom: 8 }}>FACILITY SIZE</div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10, fontSize: 13 }}>
                          <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Min</div><strong className="mono">15,000 sqft</strong></div>
                          <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Avg</div><strong className="mono">40,000 sqft</strong></div>
                          <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Max</div><strong className="mono">120,000 sqft</strong></div>
                        </div>
                      </div>
                    </div>
                  )}

                  {indDetailTab === 'hvac' && (
                    <div className="phase-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 16 }}>
                      <div>
                        <div className="section-eyebrow" style={{ marginBottom: 8 }}>HVAC PROFILE</div>
                        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: 10 }}>
                          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Intensity: <span className="status-badge warn">high</span></span>
                          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Ventilation: <span className="status-badge warn">high</span></span>
                        </div>
                        <div style={{ fontSize: 13 }}>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Typical Ton/sqft</div>
                          <strong className="mono">0.003</strong>
                        </div>
                      </div>

                      <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                        <div className="section-eyebrow" style={{ marginBottom: 8 }}>SETPOINT RANGES</div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 10, fontSize: 12.5 }}>
                          <div><div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Cooling — Occupied</div><strong className="mono">22.2 °C</strong></div>
                          <div><div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Cooling — Unoccupied</div><strong className="mono">29.4 °C</strong></div>
                          <div><div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Heating — Occupied</div><strong className="mono">21.1 °C</strong></div>
                          <div><div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Heating — Unoccupied</div><strong className="mono">12.8 °C</strong></div>
                        </div>
                      </div>

                      <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                        <div className="section-eyebrow" style={{ marginBottom: 8 }}>TYPICAL SYSTEM TYPES</div>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          {['RTU', 'AHU', 'Split System'].map((sys) => (
                            <span key={sys} className="status-badge info">{sys}</span>
                          ))}
                        </div>
                      </div>

                      <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                        <div className="section-eyebrow" style={{ marginBottom: 8 }}>ENERGY PROFILE</div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10, fontSize: 12.5 }}>
                          <div><div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Baseline EUI</div><strong className="mono">28 kWh/sqft</strong></div>
                          <div><div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Efficient EUI</div><strong className="mono">18 kWh/sqft</strong></div>
                          <div><div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Poor EUI</div><strong className="mono">40 kWh/sqft</strong></div>
                          <div><div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Peak Demand</div><strong>evening</strong></div>
                          <div><div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Energy Star</div><strong>Commercial</strong></div>
                          <div><div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Utility Rate</div><strong>commercial-general</strong></div>
                        </div>
                      </div>

                      <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                        <div className="section-eyebrow" style={{ marginBottom: 8 }}>PRIMARY LOADS</div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                          {[
                            { name: 'HVAC', pct: 45 },
                            { name: 'Lighting', pct: 25 },
                            { name: 'IT / Process Equipment', pct: 15 },
                            { name: 'Plug Loads', pct: 10 },
                          ].map((l) => (
                            <div key={l.name} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                                <span>{l.name}</span>
                                <strong className="mono">{l.pct}%</strong>
                              </div>
                              <div style={{ height: 6, borderRadius: 999, background: '#e2e8f0', overflow: 'hidden' }}>
                                <div style={{ width: `${l.pct}%`, height: '100%', background: '#d97706', borderRadius: 999 }} />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {indDetailTab === 'equipment' && (
                    <div className="phase-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 16 }}>
                      <div>
                        <div className="section-eyebrow" style={{ marginBottom: 8 }}>EQUIPMENT PROFILE</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>TYPICAL EQUIPMENT TYPES</div>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
                          {['RTU', 'AHU', 'Exhaust Fan', 'Lighting Control', 'BAS Controller'].map((eq) => (
                            <span key={eq} className="status-badge info">{eq}</span>
                          ))}
                        </div>
                        <div style={{ fontSize: 13 }}>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Typical Count</div>
                          <strong className="mono">8–30</strong>
                        </div>
                      </div>
                      <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: 12.5 }}>
                        {[
                          { label: 'Refrigeration Required', val: 'Off' },
                          { label: 'Cooking Equipment', val: 'Off' },
                          { label: 'Critical Temp Zones', val: 'Off' },
                          { label: 'NAFEM Relevant', val: 'Off' },
                        ].map((f) => (
                          <div key={f.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span>{f.label}</span>
                            <span className="status-badge" style={{ fontSize: 11 }}>• {f.val}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {indDetailTab === 'analytics' && (
                    <div className="phase-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 16 }}>
                      <div>
                        <div className="section-eyebrow" style={{ marginBottom: 8 }}>ANALYTICS PROFILE</div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10, fontSize: 13 }}>
                          <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Runtime Variance</div><strong className="mono">20%</strong></div>
                          <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Energy Spike</div><strong className="mono">30%</strong></div>
                          <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Temp Deviation</div><strong className="mono">2.8 °C</strong></div>
                        </div>
                      </div>

                      <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                        <div className="section-eyebrow" style={{ marginBottom: 8 }}>ML MODEL HINTS</div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10, fontSize: 12 }}>
                          <div><div style={{ color: 'var(--text-muted)', marginBottom: 4 }}>Occupancy</div><span className="status-badge warn">high</span></div>
                          <div><div style={{ color: 'var(--text-muted)', marginBottom: 4 }}>Weather</div><span className="status-badge warn">high</span></div>
                          <div><div style={{ color: 'var(--text-muted)', marginBottom: 4 }}>Schedule</div><span className="status-badge info">moderate</span></div>
                        </div>
                      </div>

                      <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                        <div className="section-eyebrow" style={{ marginBottom: 8 }}>COMMON FAULTS</div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12 }}>
                          {[
                            { code: 'AFTER_HOURS_RUNTIME', desc: 'HVAC running outside operating hours', sev: 'high', cls: 'alert' },
                            { code: 'SIMULTANEOUS_HEAT_COOL', desc: 'Simultaneous heating and cooling', sev: 'medium', cls: 'warn' },
                            { code: 'EXCESSIVE_VENTILATION', desc: 'Over-ventilation during low occupancy', sev: 'low', cls: 'online' },
                          ].map((f) => (
                            <div key={f.code} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                              <div>
                                <span className="mono" style={{ fontWeight: 700, marginRight: 8 }}>{f.code}</span>
                                <span style={{ color: 'var(--text-muted)' }}>{f.desc}</span>
                              </div>
                              <span className={`status-badge ${f.cls}`} style={{ fontSize: 10.5 }}>{f.sev}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                        <div className="section-eyebrow" style={{ marginBottom: 8 }}>MONITORING DEFAULTS</div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, fontSize: 13 }}>
                          <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Polling Interval</div><strong className="mono">300 sec</strong></div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span>Auto Provision Dashboard</span>
                            <span className="status-badge online">• On</span>
                          </div>
                        </div>
                        <div style={{ marginBottom: 10 }}>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>CRITICAL ALARMS</div>
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                            <span className="status-badge alert mono" style={{ fontSize: 11 }}>HVAC_FAILURE</span>
                            <span className="status-badge alert mono" style={{ fontSize: 11 }}>TEMP_OUT_OF_RANGE</span>
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>WARNING ALARMS</div>
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                            <span className="status-badge warn mono" style={{ fontSize: 11 }}>AFTER_HOURS_RUNTIME</span>
                            <span className="status-badge warn mono" style={{ fontSize: 11 }}>FILTER_MAINTENANCE</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {indDetailTab === 'compliance' && (
                    <div className="phase-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 16 }}>
                      <div>
                        <div className="section-eyebrow" style={{ marginBottom: 8 }}>SERVICE PROFILE</div>
                        <div style={{ fontSize: 13, marginBottom: 10 }}>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Service Channel</div>
                          <strong>Commercial Facility</strong>
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>TRADE CATEGORIES</div>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          {['HVAC', 'Electrical', 'General Maintenance'].map((tc) => (
                            <span key={tc} className="status-badge info">{tc}</span>
                          ))}
                        </div>
                      </div>

                      <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                        <div className="section-eyebrow" style={{ marginBottom: 8 }}>RESPONSE PRIORITY</div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: 12.5 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>HvacFailure</span><strong className="mono">P1</strong></div>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>RefrigerationFailure</span><strong className="mono">—</strong></div>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>LightingFailure</span><strong className="mono">P3</strong></div>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>ControllerOffline</span><strong className="mono">P2</strong></div>
                        </div>
                      </div>

                      <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                        <div className="section-eyebrow" style={{ marginBottom: 8 }}>PM SCHEDULE</div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: 12.5 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>HvacFilterChange Days</span><strong className="mono">90 days</strong></div>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>BeltInspection Days</span><strong className="mono">180 days</strong></div>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>CoilCleaning Days</span><strong className="mono">365 days</strong></div>
                        </div>
                      </div>

                      <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                        <div className="section-eyebrow" style={{ marginBottom: 8 }}>COMPLIANCE</div>
                        <div style={{ fontSize: 13, marginBottom: 10 }}>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>ASHRAE Standard</div>
                          <strong className="mono">90.1</strong>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: 12.5 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span>IECC Climate Zone Relevant</span>
                            <span className="status-badge online" style={{ fontSize: 11 }}>• On</span>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span>Health Dept Inspection</span>
                            <span className="status-badge" style={{ fontSize: 11 }}>• Off</span>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span>Fire Suppression</span>
                            <span className="status-badge online" style={{ fontSize: 11 }}>• On</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Column */}
                <div className="phase-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div>
                    <div className="section-eyebrow" style={{ marginBottom: 10 }}>INDUSTRY INFO</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 13 }}>
                      <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Description</div><strong>{selectedIndustry.desc}</strong></div>
                      <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Slug</div><span className="status-badge info mono">{slug}</span></div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, fontSize: 13 }}>
                      <span>Active</span>
                      <span className={`status-badge ${selectedIndustry.active ? 'online' : 'alert'}`}>
                        • {selectedIndustry.active ? 'On' : 'Off'}
                      </span>
                    </div>
                  </div>

                  <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                    <div className="section-eyebrow" style={{ marginBottom: 10 }}>CLASSIFICATION</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: 12.5 }}>
                      <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Category</div><strong>Commercial &amp; Enterprise</strong></div>
                      <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Sub-Category</div><strong>{selectedIndustry.desc}</strong></div>
                      <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>NAICS Primary</div><strong className="mono">541</strong></div>
                      <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>NAICS Description</div><strong>{selectedIndustry.desc}</strong></div>
                    </div>
                    <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
                      <span className="status-badge mono" style={{ fontSize: 11 }}>NAICS 541512</span>
                      <span className="status-badge mono" style={{ fontSize: 11 }}>SIC 7373</span>
                    </div>
                  </div>

                  <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                    <div className="section-eyebrow" style={{ marginBottom: 8 }}>TAGS</div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {['high-ceiling', 'large-open-space', 'variable-occupancy', 'high-ventilation', 'evening-peak'].map((tag) => (
                        <span key={tag} className="status-badge info" style={{ fontSize: 11 }}>{tag}</span>
                      ))}
                    </div>
                  </div>

                  <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                    <div className="section-eyebrow" style={{ marginBottom: 8 }}>IDS</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12 }}>
                      <div><span style={{ color: 'var(--text-muted)' }}>ID:</span> <strong className="mono">73091667-a9a4-400a-b9cd-a6027293b40e</strong></div>
                      <div><span style={{ color: 'var(--text-muted)' }}>Industry ID:</span> <strong className="mono">{selectedIndustry.id}</strong></div>
                      <div><span style={{ color: 'var(--text-muted)' }}>Slug:</span> <strong className="mono">{slug}</strong></div>
                    </div>
                  </div>

                  <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                    <div className="section-eyebrow" style={{ marginBottom: 6 }}>AUDIT</div>
                    <div style={{ fontSize: 12 }}>
                      <span style={{ color: 'var(--text-muted)' }}>Created:</span> <strong>Mar 07, 2025 2:31 AM</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {activeSubPage === 'industries' && !selectedIndustry && (() => {
          const iq = indSearch.trim().toLowerCase();
          const filteredInd = industriesList.filter((i) => {
            const matchSt = indStatusFilter === 'All' || (indStatusFilter === 'Active' ? i.active : !i.active);
            const matchQ = !iq || i.desc.toLowerCase().includes(iq) || i.id.toLowerCase().includes(iq);
            return matchSt && matchQ;
          });
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                  Manage industry types ({industriesList.length} industries)
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => {
                      const csv = [
                        'Industry ID,Description,Status',
                        ...filteredInd.map((i) => `${i.id},"${i.desc}",${i.active ? 'Active' : 'Inactive'}`),
                      ].join('\n');
                      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = 'industries.csv';
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                  >
                    <Download size={13} /> Export
                  </button>
                  <button type="button" className="btn btn-primary" onClick={() => setShowAddInd((v) => !v)}>
                    + Add Industry
                  </button>
                </div>
              </div>

              {showAddInd && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newIndDesc.trim()) return;
                    const randHex = () => Math.random().toString(16).slice(2, 10).toUpperCase();
                    setIndustriesList((prev) => [
                      { id: `${randHex()}-4A15-9000-${randHex()}`, desc: newIndDesc.trim(), active: true },
                      ...prev,
                    ]);
                    setNewIndDesc('');
                    setShowAddInd(false);
                  }}
                  className="phase-card"
                  style={{ display: 'flex', gap: 10, background: '#f8fafc' }}
                >
                  <input
                    type="text"
                    required
                    placeholder="Industry description (e.g. Data Centres)"
                    value={newIndDesc}
                    onChange={(e) => setNewIndDesc(e.target.value)}
                    style={{ flex: 1, padding: '8px 12px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                  />
                  <button type="submit" className="btn btn-primary">Save Industry</button>
                </form>
              )}

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                <input
                  type="text"
                  placeholder="Search by description..."
                  value={indSearch}
                  onChange={(e) => setIndSearch(e.target.value)}
                  style={{ flex: 1, minWidth: 240, padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 12.5 }}
                />
                <div className="filter-tabs">
                  {['All', 'Active', 'Inactive'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      className={`filter-tab ${indStatusFilter === st ? 'active' : ''}`}
                      onClick={() => setIndStatusFilter(st)}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <table className="data-table">
                <thead>
                  <tr>
                    <th>INDUSTRY ID</th>
                    <th>DESCRIPTION</th>
                    <th>STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInd.map((ind) => (
                    <tr
                      key={ind.id}
                      className="meter-row-clickable"
                      onClick={() => { setSelectedIndustry(ind); setIndDetailTab('operations'); }}
                    >
                      <td className="mono" style={{ fontSize: 12, color: '#2563eb' }}>{ind.id}</td>
                      <td style={{ fontWeight: 600 }}>{ind.desc}</td>
                      <td>
                        <button
                          type="button"
                          onClick={() =>
                            setIndustriesList((prev) =>
                              prev.map((x) => (x.id === ind.id ? { ...x, active: !x.active } : x))
                            )
                          }
                          style={{
                            width: 38,
                            height: 20,
                            borderRadius: 999,
                            border: 'none',
                            background: ind.active ? '#16a34a' : '#dc2626',
                            position: 'relative',
                            cursor: 'pointer',
                          }}
                          title={ind.active ? 'Active' : 'Inactive'}
                        >
                          <span
                            style={{
                              position: 'absolute',
                              top: 2,
                              left: ind.active ? 20 : 2,
                              width: 16,
                              height: 16,
                              borderRadius: '50%',
                              background: '#fff',
                            }}
                          />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })()}

        {activeSubPage === 'device-types' && selectedDeviceType && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              Device Types &rsaquo; <strong style={{ color: 'var(--text-primary)' }}>{selectedDeviceType.name}</strong>
            </div>

            <div className="phase-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, padding: '14px 18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <button
                  type="button"
                  className="btn"
                  onClick={() => setSelectedDeviceType(null)}
                  style={{ padding: '6px 10px', fontWeight: 600 }}
                >
                  ← Back
                </button>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontWeight: 800, fontSize: 16 }}>{selectedDeviceType.name}</span>
                    <span className={`status-badge ${selectedDeviceType.active ? 'online' : 'alert'}`} style={{ fontSize: 11 }}>
                      • {selectedDeviceType.active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                    {selectedDeviceType.make} {selectedDeviceType.model}
                  </div>
                </div>
              </div>
              <div className="mono" style={{ padding: '5px 10px', borderRadius: 7, background: '#f8fafc', border: '1px solid var(--border)', fontSize: 11, color: 'var(--text-muted)' }}>
                ID 90315917-5DDA-4308-AD54-{selectedDeviceType.id.toUpperCase()}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '0.95fr 1.25fr', gap: 16, alignItems: 'start' }}>
              {/* Left Column: Templates & Alias Keys */}
              <div className="phase-card" style={{ padding: 16 }}>
                <div className="filter-tabs" style={{ marginBottom: 14 }}>
                  <button type="button" className={`filter-tab ${dtDetailTab === 'templates' ? 'active' : ''}`} onClick={() => setDtDetailTab('templates')}>
                    Templates
                  </button>
                  <button type="button" className={`filter-tab ${dtDetailTab === 'alias' ? 'active' : ''}`} onClick={() => setDtDetailTab('alias')}>
                    Alias Keys
                  </button>
                </div>
                <div style={{ padding: '44px 18px', borderRadius: 10, border: '1px dashed var(--border)', background: '#f8fafc', textAlign: 'center', color: 'var(--text-muted)' }}>
                  <div style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--text-main)', marginBottom: 4 }}>
                    {dtDetailTab === 'templates' ? 'No templates configured' : 'No alias keys mapped'}
                  </div>
                  <div style={{ fontSize: 12 }}>
                    {dtDetailTab === 'templates'
                      ? 'JSON templates will appear here once they are populated'
                      : 'Register alias keys will appear here once configured'}
                  </div>
                </div>
              </div>

              {/* Right Column: Identity, Network, Configuration, IDs & Audit */}
              <div className="phase-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 16 }}>
                  <div>
                    <div className="section-eyebrow" style={{ marginBottom: 10 }}>Device Identity</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: 12.5 }}>
                      <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Display Name</div><strong>{selectedDeviceType.name}</strong></div>
                      <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Description</div><strong>{selectedDeviceType.desc}</strong></div>
                      <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Make</div><strong>{selectedDeviceType.make}</strong></div>
                      <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Model</div><strong className="mono">{selectedDeviceType.model}</strong></div>
                      <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Profile</div><strong className="mono">{selectedDeviceType.profile}</strong></div>
                      <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Device Driver</div><strong>—</strong></div>
                      <div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>Device Category</div>
                        <span className="status-badge info">{selectedDeviceType.category}</span>
                      </div>
                      <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Card Category</div><strong>{selectedDeviceType.cardCat}</strong></div>
                    </div>
                  </div>
                  <div>
                    <div className="section-eyebrow" style={{ marginBottom: 10 }}>Network &amp; Firmware</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: 12.5 }}>
                      <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Network Name</div><strong>—</strong></div>
                      <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Firmware Tag</div><strong>—</strong></div>
                    </div>
                  </div>
                </div>

                <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                  <div className="section-eyebrow" style={{ marginBottom: 10 }}>Configuration</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12, fontSize: 12.5 }}>
                    <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Cooling Devices</div><strong className="mono">0</strong></div>
                    <div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Heating Devices</div><strong className="mono">0</strong></div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12.5 }}>
                    {[
                      { key: 'calcEnergy', label: 'Calculate Energy' },
                      { key: 'trackLoc', label: 'Track Location' },
                      { key: 'isSensor', label: 'Is Sensor' },
                    ].map((row) => (
                      <div key={row.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>{row.label}</span>
                        <button
                          type="button"
                          onClick={() => setDtConfigFlags((p) => ({ ...p, [row.key]: !p[row.key] }))}
                          className={`status-badge ${dtConfigFlags[row.key] ? 'online' : ''}`}
                          style={{ cursor: 'pointer', fontSize: 11 }}
                        >
                          • {dtConfigFlags[row.key] ? 'On' : 'Off'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <span className="status-badge mono" style={{ fontSize: 10.5 }}>ID 78c768cf-1917-4d8a-9e41-71634014ce7b</span>
                  <span className="status-badge mono" style={{ fontSize: 10.5 }}>DEVICE TYPE ID 90315917-5DDA-4308-AD54</span>
                  <span className="status-badge mono" style={{ fontSize: 10.5 }}>NETWORK ID 5702CEF2-68C4-4B8D-800C</span>
                </div>

                <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                  <div className="section-eyebrow" style={{ marginBottom: 8 }}>Audit</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12 }}>
                    <div><span style={{ color: 'var(--text-muted)' }}>Created:</span> <strong>Mar 07, 2025 2:31 AM</strong></div>
                    <div><span style={{ color: 'var(--text-muted)' }}>Updated:</span> <strong>May 25, 2026 2:45 PM</strong></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeSubPage === 'device-types' && !selectedDeviceType && (() => {
          const dtq = dtSearch.trim().toLowerCase();
          const filteredDt = deviceTypesList.filter((d) => {
            const matchCat = dtCatFilter === 'All' || d.category === dtCatFilter;
            const matchQ = !dtq || d.name.toLowerCase().includes(dtq) || d.make.toLowerCase().includes(dtq) || d.model.toLowerCase().includes(dtq);
            return matchCat && matchQ;
          });

          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                  Manage device type configurations ({deviceTypesList.length} types)
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => {
                      const headers = ['Device Name', 'Description', 'Make', 'Model', 'Profile', 'Category', 'Card Category', 'Status'];
                      const csv = [
                        headers.join(','),
                        ...filteredDt.map((d) => [d.name, d.desc, d.make, d.model, d.profile, d.category, d.cardCat, d.active ? 'Active' : 'Inactive'].join(',')),
                      ].join('\n');
                      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = 'device-types.csv';
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                  >
                    <Download size={13} /> Export
                  </button>
                  <button type="button" className="btn btn-primary" onClick={() => setShowAddDt((v) => !v)}>
                    + Add Device Type
                  </button>
                </div>
              </div>

              {showAddDt && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newDt.name.trim()) return;
                    setDeviceTypesList((prev) => [
                      {
                        id: `dt-${Date.now()}`,
                        name: newDt.name.trim(),
                        desc: newDt.name.trim(),
                        make: newDt.make || 'Digisailor',
                        model: newDt.model || 'Generic',
                        profile: '—',
                        category: newDt.category,
                        cardCat: newDt.cardCat,
                        active: true,
                      },
                      ...prev,
                    ]);
                    setNewDt({ name: '', make: '', model: '', category: 'Rooftop Unit', cardCat: 'COMMS Card' });
                    setShowAddDt(false);
                  }}
                  className="phase-card"
                  style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr 1fr 1fr auto', gap: 8, background: '#f8fafc' }}
                >
                  <input type="text" required placeholder="Device type name" value={newDt.name} onChange={(e) => setNewDt({ ...newDt, name: e.target.value })} style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }} />
                  <input type="text" placeholder="Make" value={newDt.make} onChange={(e) => setNewDt({ ...newDt, make: e.target.value })} style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }} />
                  <input type="text" placeholder="Model" value={newDt.model} onChange={(e) => setNewDt({ ...newDt, model: e.target.value })} style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }} />
                  <select value={newDt.category} onChange={(e) => setNewDt({ ...newDt, category: e.target.value })} style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}>
                    <option>Rooftop Unit</option>
                    <option>Meter</option>
                    <option>HVAC Unit</option>
                    <option>Lighting Controller</option>
                    <option>General Device</option>
                  </select>
                  <button type="submit" className="btn btn-primary">Save</button>
                </form>
              )}

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                <input
                  type="text"
                  placeholder="Search by device name..."
                  value={dtSearch}
                  onChange={(e) => setDtSearch(e.target.value)}
                  style={{ flex: 1, minWidth: 240, padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 12.5 }}
                />
                <div className="filter-tabs">
                  {['All', 'Rooftop Unit', 'Meter', 'HVAC Unit', 'Lighting Controller'].map((c) => (
                    <button
                      key={c}
                      type="button"
                      className={`filter-tab ${dtCatFilter === c ? 'active' : ''}`}
                      onClick={() => setDtCatFilter(c)}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>DEVICE NAME</th>
                      <th>DESCRIPTION</th>
                      <th>MAKE</th>
                      <th>MODEL</th>
                      <th>PROFILE</th>
                      <th>DEVICE CATEGORY</th>
                      <th>CARD CATEGORY</th>
                      <th>STATUS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredDt.map((d) => (
                      <tr
                        key={d.id}
                        className="meter-row-clickable"
                        onClick={() => { setSelectedDeviceType(d); setDtDetailTab('templates'); }}
                      >
                        <td style={{ fontWeight: 700, color: '#2563eb' }}>{d.name}</td>
                        <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{d.desc}</td>
                        <td>{d.make}</td>
                        <td className="mono" style={{ fontSize: 12 }}>{d.model}</td>
                        <td className="mono" style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{d.profile}</td>
                        <td>{d.category}</td>
                        <td style={{ fontSize: 12 }}>{d.cardCat}</td>
                        <td>
                          <button
                            type="button"
                            onClick={() =>
                              setDeviceTypesList((prev) =>
                                prev.map((x) => (x.id === d.id ? { ...x, active: !x.active } : x))
                              )
                            }
                            style={{
                              width: 38,
                              height: 20,
                              borderRadius: 999,
                              border: 'none',
                              background: d.active ? '#16a34a' : '#dc2626',
                              position: 'relative',
                              cursor: 'pointer',
                            }}
                            title={d.active ? 'Active' : 'Inactive'}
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
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })()}

        {activeSubPage === 'card-types' && selectedCardType && (() => {
          const cmds =
            selectedCardType.abbr === 'CDC'
              ? [
                  { cmd: 'send_status', desc: 'Send Status', engine: 'iothub', details: '{"cmd":"send_status"}' },
                  { cmd: 'vfd_reset', desc: 'Vfd Reset', engine: 'iothub', details: '{"cmd":"vfd_reset"}' },
                  { cmd: 'reboot', desc: 'Card Reboot', engine: 'iothub', details: '{"cmd":"reboot"}' },
                  { cmd: 'clear_settings', desc: 'Clear Settings', engine: 'iothub', details: '{"cmd":"clear_settings"}' },
                  { cmd: 'invalidate_certificate', desc: 'Invalidate Certificate', engine: 'iothub', details: '{"cmd":"invalidate_certificate"}' },
                ]
              : [
                  { cmd: 'send_status', desc: 'Send Status', engine: 'iothub', details: '{"cmd":"send_status"}' },
                  { cmd: 'reboot', desc: 'Card Reboot', engine: 'iothub', details: '{"cmd":"reboot"}' },
                  { cmd: 'send_clp', desc: 'Send CLP', engine: 'iothub', details: '{"cmd":"send_clp"}' },
                  { cmd: 'clear_settings', desc: 'Clear Settings', engine: 'iothub', details: '{"cmd":"clear_settings"}' },
                  { cmd: 'invalidate_certificate', desc: 'Invalidate Certificate', engine: 'iothub', details: '{"cmd":"invalidate_certificate"}' },
                ];

          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Card Types &rsaquo; <strong style={{ color: 'var(--text-primary)' }}>{selectedCardType.abbr}</strong>
              </div>

              <div
                className="phase-card"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 12,
                  padding: '14px 18px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => setSelectedCardType(null)}
                    style={{ padding: '6px 10px', fontWeight: 600 }}
                  >
                    ← Back
                  </button>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontWeight: 800, fontSize: 16 }}>{selectedCardType.abbr}</span>
                      <span className="status-badge online" style={{ fontSize: 11 }}>• {selectedCardType.status}</span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{selectedCardType.desc}</div>
                  </div>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Last updated {selectedCardType.updated}
                </div>
              </div>

              <div className="phase-card" style={{ padding: 16 }}>
                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 2 }}>Commands</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 14 }}>
                  Dispatchable actions exposed by the device manager for this card type.
                </div>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>COMMAND</th>
                      <th>DESCRIPTION</th>
                      <th>ENGINE</th>
                      <th>DETAILS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cmds.map((c) => (
                      <tr key={c.cmd}>
                        <td className="mono" style={{ fontWeight: 700 }}>{c.cmd}</td>
                        <td>{c.desc}</td>
                        <td>
                          <span className="status-badge info mono" style={{ fontSize: 11 }}>{c.engine}</span>
                        </td>
                        <td className="mono" style={{ fontSize: 12, color: 'var(--text-muted)' }}>{c.details}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })()}

        {activeSubPage === 'card-types' && !selectedCardType && (() => {
          const cardTypes = [
            { desc: 'Connected DrivePak', abbr: 'CDC', alias: '—', fwId: '2435663', cmds: 5, status: 'Active', updated: '02 May 2026, 00:10' },
            { desc: 'COMMS Card', abbr: 'COMMS', alias: '—', fwId: '998876', cmds: 5, status: 'Active', updated: '02 May 2026, 00:10' },
            { desc: 'Tri Card', abbr: 'TRICARD', alias: 'T8', fwId: '986344353', cmds: 5, status: 'Active', updated: '02 May 2026, 00:09' },
            { desc: 'Tri Card Mini', abbr: 'TRICARDM', alias: 'T2', fwId: '99887765123', cmds: 5, status: 'Active', updated: '02 May 2026, 00:08' },
          ];
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                Manage Digisailor Card hardware variants and their commands
              </div>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>DESCRIPTION</th>
                    <th>ABBREVIATION</th>
                    <th>ALIAS</th>
                    <th>FIRMWARE ID</th>
                    <th>COMMAND COUNT</th>
                    <th>STATUS</th>
                    <th>LAST UPDATED</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {cardTypes.map((ct) => (
                    <tr
                      key={ct.abbr}
                      className="meter-row-clickable"
                      onClick={() => setSelectedCardType(selectedCardType?.abbr === ct.abbr ? null : ct)}
                    >
                      <td style={{ fontWeight: 700 }}>{ct.desc}</td>
                      <td className="mono" style={{ fontWeight: 600 }}>{ct.abbr}</td>
                      <td className="mono">{ct.alias}</td>
                      <td>
                        <span className="status-badge mono" style={{ background: '#eff6ff', color: '#1d4ed8', borderColor: '#bfdbfe' }}>
                          {ct.fwId}
                        </span>
                      </td>
                      <td className="mono">{ct.cmds}</td>
                      <td><span className="status-badge online">• {ct.status}</span></td>
                      <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{ct.updated}</td>
                      <td><Eye size={15} color="var(--text-muted)" /></td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {selectedCardType && (
                <div className="phase-card" style={{ padding: 16, background: '#f8fafc' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14.5 }}>
                        {selectedCardType.desc} ({selectedCardType.abbr}) — Supported Commands
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                        Firmware ID: {selectedCardType.fwId} • {selectedCardType.cmds} commands
                      </div>
                    </div>
                    <button type="button" className="btn btn-outline" style={{ padding: '4px 10px', fontSize: 12 }} onClick={() => setSelectedCardType(null)}>
                      Close
                    </button>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {['Send Status', 'Card Reboot', 'Send CLP', 'Clear Settings', 'Invalidate Certificate'].map((cmd) => (
                      <span key={cmd} className="status-badge info" style={{ fontSize: 12 }}>{cmd}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {activeSubPage === 'device-audit' && (() => {
          const auditRows = [
            { customer: 'Digisailor Tech Park', org: 'Digisailor Enterprise', total: 291, active: 291, idle: 0, inactive: 0, comms: 121, tricard: 0, tricardm: 0, cdc: 170, health: '' },
            { customer: 'Chennai Innovation Hub', org: 'Digisailor Enterprise', total: 45, active: 45, idle: 0, inactive: 0, comms: 2, tricard: 40, tricardm: 3, cdc: 0, health: '' },
            { customer: 'Mumbai BKC Tower', org: 'South & West Commercial', total: 20, active: 19, idle: 1, inactive: 0, comms: 0, tricard: 0, tricardm: 0, cdc: 20, health: 'Missing ERP · 4', healthType: 'warn' },
            { customer: 'Pune Chakan Plant', org: 'Industrial Manufacturing', total: 138, active: 136, idle: 2, inactive: 0, comms: 0, tricard: 0, tricardm: 1, cdc: 137, health: 'Missing ERP · 2', healthType: 'warn' },
            { customer: 'Hyderabad Cyber Gateway', org: 'South & West Commercial', total: 204, active: 172, idle: 32, inactive: 0, comms: 2, tricard: 2, tricardm: 0, cdc: 199, health: 'Multiple Issues · 3', healthType: 'alert' },
            { customer: 'Delhi Aerocity Transit', org: 'Hospitality & Transit', total: 1157, active: 1156, idle: 0, inactive: 1, comms: 13, tricard: 0, tricardm: 0, cdc: 1144, health: 'Missing ERP · 22', healthType: 'warn' },
            { customer: 'Kochi Smart Campus', org: 'Digisailor Enterprise', total: 110, active: 110, idle: 0, inactive: 0, comms: 9, tricard: 0, tricardm: 0, cdc: 101, health: '' },
            { customer: 'Coimbatore Textile Park', org: 'Industrial Manufacturing', total: 51, active: 51, idle: 0, inactive: 0, comms: 15, tricard: 0, tricardm: 0, cdc: 36, health: '' },
            { customer: 'Bengaluru Whitefield DC', org: 'Digisailor Enterprise', total: 28, active: 28, idle: 0, inactive: 0, comms: 10, tricard: 18, tricardm: 0, cdc: 0, health: '' },
          ];
          const aq = auditSearch.trim().toLowerCase();
          const filteredAudit = auditRows.filter((r) => {
            const matchQ = !aq || r.customer.toLowerCase().includes(aq) || r.org.toLowerCase().includes(aq);
            const matchH =
              auditHealthFilter === 'All' ||
              (auditHealthFilter === 'Flagged' && Boolean(r.health)) ||
              (auditHealthFilter === 'Healthy' && !r.health);
            return matchQ && matchH;
          });
          const exportAuditCsv = () => {
            const headers = ['Customer', 'Organization', 'Total', 'Active', 'Idle', 'Inactive', 'COMMS', 'TriCard', 'TriCardM', 'CDC', 'Health'];
            const csv = [
              headers.join(','),
              ...filteredAudit.map((r) => [r.customer, r.org, r.total, r.active, r.idle, r.inactive, r.comms, r.tricard, r.tricardm, r.cdc, r.health || 'OK'].join(',')),
            ].join('\n');
            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'device-audit-report.csv';
            a.click();
            URL.revokeObjectURL(url);
          };

          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                  Browse deployed devices and generate auditing reports
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <span className="status-badge info mono">TOTAL CARDS 6961</span>
                  <span className="status-badge online mono">• ACTIVE 2666</span>
                  <span className="status-badge alert mono">• INACTIVE 7</span>
                  <span className="status-badge mono" style={{ background: '#f1f5f9', color: '#475569', borderColor: '#cbd5e1' }}>• IDLE 4288</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                <input
                  type="text"
                  placeholder="Search by customer name..."
                  value={auditSearch}
                  onChange={(e) => setAuditSearch(e.target.value)}
                  style={{ flex: 1, minWidth: 240, padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 12.5 }}
                />
                <div className="filter-tabs">
                  {['All', 'Flagged', 'Healthy'].map((h) => (
                    <button
                      key={h}
                      type="button"
                      className={`filter-tab ${auditHealthFilter === h ? 'active' : ''}`}
                      onClick={() => setAuditHealthFilter(h)}
                    >
                      {h}
                    </button>
                  ))}
                </div>
                <button type="button" className="btn btn-outline" onClick={exportAuditCsv}>
                  <Download size={13} /> Export
                </button>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>CUSTOMER</th>
                      <th>ORGANIZATION</th>
                      <th style={{ textAlign: 'right' }}>TOTAL</th>
                      <th style={{ textAlign: 'right' }}>ACTIVE</th>
                      <th style={{ textAlign: 'right' }}>IDLE</th>
                      <th style={{ textAlign: 'right' }}>INACTIVE</th>
                      <th style={{ textAlign: 'right' }}>COMMS</th>
                      <th style={{ textAlign: 'right' }}>TRICARD</th>
                      <th style={{ textAlign: 'right' }}>TRICARDM</th>
                      <th style={{ textAlign: 'right' }}>CDC</th>
                      <th>HEALTH</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAudit.map((r) => (
                      <tr key={r.customer}>
                        <td style={{ fontWeight: 700 }}>{r.customer}</td>
                        <td>{r.org}</td>
                        <td className="mono" style={{ textAlign: 'right', fontWeight: 700 }}>{r.total}</td>
                        <td className="mono" style={{ textAlign: 'right', color: '#16a34a', fontWeight: 600 }}>{r.active}</td>
                        <td className="mono" style={{ textAlign: 'right' }}>{r.idle}</td>
                        <td className="mono" style={{ textAlign: 'right', color: r.inactive ? '#dc2626' : 'inherit' }}>{r.inactive}</td>
                        <td className="mono" style={{ textAlign: 'right' }}>{r.comms}</td>
                        <td className="mono" style={{ textAlign: 'right' }}>{r.tricard}</td>
                        <td className="mono" style={{ textAlign: 'right' }}>{r.tricardm}</td>
                        <td className="mono" style={{ textAlign: 'right' }}>{r.cdc}</td>
                        <td>
                          {r.health ? (
                            <span className={`status-badge ${r.healthType === 'alert' ? 'alert' : 'warn'}`} style={{ fontSize: 11 }}>
                              {r.healthType === 'alert' ? '⊘' : '⚠'} {r.health}
                            </span>
                          ) : (
                            <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })()}

        {activeSubPage === 'device-manager' && selectedDmCard && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              Device Manager &rsaquo; <strong style={{ color: 'var(--text-primary)' }}>{selectedDmCard.device}</strong>
            </div>

            <div
              className="phase-card"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 12,
                padding: '14px 18px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <button
                  type="button"
                  className="btn"
                  onClick={() => { setSelectedDmCard(null); setDmActionMsg(''); }}
                  style={{ padding: '6px 10px', fontWeight: 600 }}
                >
                  ← Back
                </button>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontWeight: 800, fontSize: 16 }}>{selectedDmCard.device}</span>
                    <span className="mono" style={{ fontSize: 12, color: 'var(--text-muted)' }}>{selectedDmCard.imei}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{selectedDmCard.type} Card</span>
                    <span className={`status-badge ${selectedDmCard.conn === 'Connected' ? 'online' : 'alert'}`} style={{ fontSize: 11 }}>
                      ● {selectedDmCard.conn}
                    </span>
                  </div>
                </div>
              </div>
              <div className="mono" style={{ padding: '6px 12px', borderRadius: 8, background: '#f8fafc', border: '1px solid var(--border)', fontSize: 11.5, color: 'var(--text-muted)' }}>
                ID BEEC8983-{selectedDmCard.imei.slice(-4)}-B610-635A2201266F
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '0.95fr 1.25fr', gap: 16, alignItems: 'start' }}>
              {/* Left Column: Connection, Firmware, Actions */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="phase-card" style={{ padding: 16 }}>
                  <div className="section-eyebrow" style={{ marginBottom: 10 }}>CONNECTION</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>CELL SIGNAL</div>
                      <div className="mono" style={{ fontWeight: 700, fontSize: 14, color: '#16a34a', marginTop: 3 }}>▂▄▆█ -94 dBm</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>last reported 1m ago</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>ICCID</div>
                      <div className="mono" style={{ fontWeight: 700, fontSize: 13, marginTop: 3 }}>8988308600306277025</div>
                    </div>
                  </div>
                </div>

                <div className="phase-card" style={{ padding: 16 }}>
                  <div className="section-eyebrow" style={{ marginBottom: 10 }}>FIRMWARE</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>VERSION</div>
                      <div className="mono" style={{ fontWeight: 700, fontSize: 15, marginTop: 2 }}>2.2.0</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>HW VERSION</div>
                      <div className="mono" style={{ fontWeight: 700, fontSize: 15, marginTop: 2 }}>1.1.0</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 11.5 }}>
                    <span style={{ color: 'var(--text-muted)' }}>LAST UPDATE</span>
                    <span className="status-badge online" style={{ fontSize: 10.5 }}>✓ Last update succeeded</span>
                    <span style={{ color: 'var(--text-muted)' }}>30 Apr 2026, 01:40 • Firmware update successful</span>
                  </div>
                </div>

                <div className="phase-card" style={{ padding: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <div className="section-eyebrow" style={{ marginBottom: 0 }}>● ACTIONS</div>
                    <span style={{ fontSize: 11.5, color: selectedDmCard.conn === 'Connected' ? '#16a34a' : '#dc2626', fontWeight: 600 }}>
                      Card is {selectedDmCard.conn === 'Connected' ? 'online' : 'offline'}
                    </span>
                  </div>
                  {dmActionMsg && (
                    <div className="status-badge online" style={{ marginBottom: 10, display: 'block' }}>
                      ✓ {dmActionMsg}
                    </div>
                  )}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {['Send Status', 'Card Reboot', 'Send CLP', 'Clear Settings', 'Invalidate Certificate'].map((act) => (
                      <button
                        key={act}
                        type="button"
                        onClick={() => setDmActionMsg(`Command "${act}" dispatched to ${selectedDmCard.device}`)}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '10px 14px',
                          borderRadius: 8,
                          border: '1px solid var(--border)',
                          background: '#f8fafc',
                          fontWeight: 600,
                          fontSize: 13,
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                      >
                        <span>{act}</span>
                        <span style={{ color: 'var(--text-muted)' }}>›</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Card Details + Device Details */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="phase-card" style={{ padding: 16 }}>
                  <div className="section-eyebrow" style={{ marginBottom: 12 }}>CARD DETAILS</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12, marginBottom: 12 }}>
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>CARD NAME</div>
                      <div style={{ fontWeight: 700, fontSize: 13 }}>{selectedDmCard.device}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>CARD TYPE</div>
                      <div style={{ fontWeight: 700, fontSize: 13 }}>{selectedDmCard.type} Card</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>SERIAL / IMEI</div>
                      <div className="mono" style={{ fontWeight: 700, fontSize: 12.5 }}>{selectedDmCard.imei}</div>
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>CARD ID</div>
                      <div className="mono" style={{ fontWeight: 600, fontSize: 12 }}>BEEC8983-A339-463A-B610</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>ICCID</div>
                      <div className="mono" style={{ fontWeight: 600, fontSize: 12 }}>8988308600306277025</div>
                    </div>
                  </div>
                  <div style={{ marginBottom: 12 }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>LIFECYCLE</div>
                    <span className="status-badge online">• Active</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12, paddingTop: 10, borderTop: '1px solid var(--border)' }}>
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>CUSTOMER</div>
                      <div style={{ fontWeight: 600, fontSize: 12.5 }}>{selectedDmCard.customer}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>ORGANIZATION</div>
                      <div style={{ fontWeight: 600, fontSize: 12.5 }}>{selectedDmCard.org}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>SITE</div>
                      <div style={{ fontWeight: 600, fontSize: 12.5 }}>Digisailor Tech Park</div>
                    </div>
                  </div>
                </div>

                <div className="phase-card" style={{ padding: 16 }}>
                  <div className="section-eyebrow" style={{ marginBottom: 12 }}>DEVICE DETAILS</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12, marginBottom: 12 }}>
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>NAME</div>
                      <div style={{ fontWeight: 700, fontSize: 13 }}>{selectedDmCard.device}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>DEVICE ID</div>
                      <div className="mono" style={{ fontWeight: 600, fontSize: 12 }}>446AFA24-4D7A-48F2</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>MAKE · MODEL</div>
                      <div style={{ fontWeight: 600, fontSize: 12.5 }}>Gas/Electric Heat</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>CATEGORY</div>
                      <div style={{ fontWeight: 600, fontSize: 12.5 }}>HVAC</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>NETWORK</div>
                      <div style={{ fontWeight: 600, fontSize: 12.5 }}>Fusion</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>AREA SERVED</div>
                      <div style={{ fontWeight: 600, fontSize: 12.5 }}>Operations Wing</div>
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>AREA OF OPERATIONS</div>
                      <div style={{ fontWeight: 600, fontSize: 12.5 }}>Operations Offices</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>DEVICE STATUS</div>
                      <span className="status-badge online" style={{ marginTop: 2 }}>• Device online</span>
                    </div>
                  </div>
                  <div style={{ marginBottom: 12 }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>LIFECYCLE</div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <span className="status-badge online">• Active</span>
                      <span className="status-badge online">• Configured</span>
                      <span className="status-badge online">• Provisioned</span>
                    </div>
                  </div>
                  <div style={{ paddingTop: 10, borderTop: '1px solid var(--border)' }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>LOCATION</div>
                    <div style={{ fontWeight: 600, fontSize: 12.5, marginTop: 2 }}>
                      📍 Digisailor Tech Park, Tower A &amp; B, Bengaluru, KA 560001 IN
                    </div>
                  </div>
                </div>

                {/* Sensor Readings */}
                <div className="phase-card" style={{ padding: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <div className="section-eyebrow" style={{ marginBottom: 0 }}>SENSOR READINGS</div>
                    <div style={{ display: 'inline-flex', border: '1px solid var(--border)', borderRadius: 6, overflow: 'hidden' }}>
                      {['F', 'C'].map((u) => (
                        <button
                          key={u}
                          type="button"
                          onClick={() => setDmTempUnit(u)}
                          style={{
                            padding: '2px 8px',
                            border: 'none',
                            background: dmTempUnit === u ? '#166534' : '#fff',
                            color: dmTempUnit === u ? '#fff' : 'var(--text-muted)',
                            fontSize: 11,
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          °{u}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {[
                      { zone: 'Supply', c: 23.8, f: 74.9, hum: '52.0 %', batt: 52, seen: '1m ago' },
                      { zone: 'Return', c: 22.7, f: 72.9, hum: '54.2 %', batt: 51, seen: '1m ago' },
                      { zone: 'Space', c: 25.2, f: 77.3, hum: '48.0 %', batt: 50, seen: '1m ago' },
                    ].map((sr) => (
                      <div
                        key={sr.zone}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '9px 12px',
                          borderRadius: 8,
                          border: '1px solid var(--border)',
                          background: '#f8fafc',
                          fontSize: 12.5,
                        }}
                      >
                        <strong style={{ minWidth: 64 }}>{sr.zone}</strong>
                        <span className="mono">🌡 {dmTempUnit === 'C' ? `${sr.c} °C` : `${sr.f} °F`}</span>
                        <span className="mono">💧 {sr.hum}</span>
                        <span className="mono" style={{ color: '#16a34a', fontWeight: 600 }}>🔋 {sr.batt}%</span>
                        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{sr.seen}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Health */}
                <div className="phase-card" style={{ padding: 16 }}>
                  <div className="section-eyebrow" style={{ marginBottom: 8 }}>HEALTH</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>ERRORS</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <span className="status-badge warn">⚠ 99 active</span>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>last 13 Mar 2026</span>
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 6 }}>1 lifetime</div>
                </div>

                {/* Current Settings */}
                <div className="phase-card" style={{ padding: 16 }}>
                  <div className="section-eyebrow" style={{ marginBottom: 12 }}>CURRENT SETTINGS</div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>OCCUPIED</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 10, marginBottom: 12 }}>
                    <div>
                      <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>COOL</div>
                      <div className="mono" style={{ fontWeight: 700, fontSize: 13 }}>{dmTempUnit === 'C' ? '23.9 °C' : '75 °F'}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>HEAT</div>
                      <div className="mono" style={{ fontWeight: 700, fontSize: 13 }}>{dmTempUnit === 'C' ? '18.3 °C' : '65 °F'}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>HUMIDITY</div>
                      <div className="mono" style={{ fontWeight: 700, fontSize: 13 }}>55 %</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>FAN MODE</div>
                      <div style={{ fontWeight: 700, fontSize: 13 }}>Auto</div>
                    </div>
                  </div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>UNOCCUPIED</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10, marginBottom: 12 }}>
                    <div>
                      <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>COOL</div>
                      <div className="mono" style={{ fontWeight: 700, fontSize: 13 }}>{dmTempUnit === 'C' ? '26.7 °C' : '80 °F'}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>HEAT</div>
                      <div className="mono" style={{ fontWeight: 700, fontSize: 13 }}>{dmTempUnit === 'C' ? '15.6 °C' : '60 °F'}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>HUMIDITY</div>
                      <div className="mono" style={{ fontWeight: 700, fontSize: 13 }}>65 %</div>
                    </div>
                  </div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>DAMPER</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
                    <div>
                      <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>MIN</div>
                      <div className="mono" style={{ fontWeight: 700, fontSize: 13 }}>0 %</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>MAX</div>
                      <div className="mono" style={{ fontWeight: 700, fontSize: 13 }}>100 %</div>
                    </div>
                  </div>
                </div>

                {/* Activation History */}
                <div className="phase-card" style={{ padding: 16 }}>
                  <div className="section-eyebrow" style={{ marginBottom: 8 }}>ACTIVATION HISTORY</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12.5 }}>
                    <span className="status-badge online">• Activated</span>
                    <span className="mono" style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>18 Feb 2026, 09:15</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeSubPage === 'device-manager' && !selectedDmCard && (() => {
          const dmq = dmSearch.trim().toLowerCase();
          const filteredCards = deviceCards.filter((c) => {
            const matchType = dmTypeFilter === 'All' || c.type === dmTypeFilter;
            const matchQ =
              !dmq ||
              c.imei.toLowerCase().includes(dmq) ||
              c.type.toLowerCase().includes(dmq) ||
              c.device.toLowerCase().includes(dmq);
            return matchType && matchQ;
          });

          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                  Manage Digisailor Card hardware and devices ({deviceCards.length} registered)
                </div>
                <button type="button" className="btn btn-primary" onClick={() => setShowUploadCard((v) => !v)}>
                  <UploadCloud size={14} /> Upload Cards
                </button>
              </div>

              {showUploadCard && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newCardDevice.imei.trim() || !newCardDevice.device.trim()) return;
                    setDeviceCards((prev) => [
                      {
                        imei: newCardDevice.imei.trim(),
                        type: newCardDevice.type,
                        device: newCardDevice.device.trim(),
                        customer: newCardDevice.customer,
                        org: newCardDevice.customer,
                        conn: 'Connected',
                        active: true,
                        configured: true,
                        provisioned: true,
                      },
                      ...prev,
                    ]);
                    setNewCardDevice({ imei: '', type: 'COMMS', device: '', customer: 'Digisailor Enterprise' });
                    setShowUploadCard(false);
                  }}
                  className="phase-card"
                  style={{ display: 'grid', gridTemplateColumns: '1.3fr 0.8fr 1.3fr 1.3fr auto', gap: 8, background: '#f8fafc' }}
                >
                  <input type="text" required placeholder="Serial / IMEI" value={newCardDevice.imei} onChange={(e) => setNewCardDevice({ ...newCardDevice, imei: e.target.value })} style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }} />
                  <select value={newCardDevice.type} onChange={(e) => setNewCardDevice({ ...newCardDevice, type: e.target.value })} style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}>
                    <option value="COMMS">COMMS</option>
                    <option value="T8">T8</option>
                    <option value="T2">T2</option>
                    <option value="CDC">CDC</option>
                  </select>
                  <input type="text" required placeholder="Device name (e.g. DS-0601 RTU-12)" value={newCardDevice.device} onChange={(e) => setNewCardDevice({ ...newCardDevice, device: e.target.value })} style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }} />
                  <input type="text" placeholder="Customer" value={newCardDevice.customer} onChange={(e) => setNewCardDevice({ ...newCardDevice, customer: e.target.value })} style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }} />
                  <button type="submit" className="btn btn-primary">Register Card</button>
                </form>
              )}

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                <input
                  type="text"
                  placeholder="Search by IMEI, card type, or device..."
                  value={dmSearch}
                  onChange={(e) => setDmSearch(e.target.value)}
                  style={{ flex: 1, minWidth: 240, padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 12.5 }}
                />
                <div className="filter-tabs">
                  {['All', 'T8', 'T2', 'COMMS'].map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={`filter-tab ${dmTypeFilter === t ? 'active' : ''}`}
                      onClick={() => setDmTypeFilter(t)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>SERIAL / IMEI</th>
                      <th>CARD TYPE</th>
                      <th>DEVICE</th>
                      <th>CUSTOMER</th>
                      <th>ORGANIZATION</th>
                      <th>CONNECTION</th>
                      <th>ACTIVE</th>
                      <th>CONFIGURED</th>
                      <th>PROVISIONED</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCards.map((c) => (
                      <tr
                        key={c.imei}
                        className="meter-row-clickable"
                        onClick={() => { setSelectedDmCard(c); setDmActionMsg(''); }}
                      >
                        <td className="mono" style={{ fontSize: 12, color: '#2563eb', fontWeight: 600 }}>{c.imei}</td>
                        <td style={{ fontWeight: 700 }}>{c.type}</td>
                        <td style={{ fontWeight: 600 }}>{c.device}</td>
                        <td>{c.customer}</td>
                        <td>{c.org}</td>
                        <td>
                          <span className={`status-badge ${c.conn === 'Connected' ? 'online' : 'alert'}`}>
                            {c.conn}
                          </span>
                        </td>
                        <td><span className="status-badge online">Yes</span></td>
                        <td><span className="status-badge online">Yes</span></td>
                        <td><span className="status-badge online">Yes</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })()}

        {activeSubPage === 'orders' && (() => {
          const ordersList = [
            {
              id: 'OR10014',
              date: 'Jun 4, 2026, 10:05 AM',
              customer: 'Digisailor Enterprise',
              status: 'submitted',
              itemsCount: 32,
              subtotal: 1840000,
              discount: 368000,
              promo: 'SAVE20',
              tax: 264960,
              total: 1736960,
              tracking: '794879036363',
              address: 'Digisailor Tech Park, Tower A & B, Bengaluru, KA 560001, IN',
              createdBy: 'arjun.kumar@digisailor.com',
              items: [
                { name: 'Digisailor COMMS Gateway', qty: 7, unitPrice: 67000, method: 'credit card', total: 469000 },
                { name: 'Digisailor DrivePak VFD Connect', qty: 9, unitPrice: 41000, method: 'credit card', total: 369000 },
                { name: 'Digisailor Standard I/O Device', qty: 13, unitPrice: 67000, method: 'credit card', total: 871000 },
                { name: 'Digisailor 2×2 I/O Device', qty: 3, unitPrice: 43667, method: 'PO', total: 131000 },
              ],
              payments: [
                { method: 'credit card', amount: 482600 },
                { method: 'credit card', amount: 379700 },
                { method: 'credit card', amount: 896260 },
                { method: 'PO', amount: 131000 },
              ],
            },
            {
              id: 'OR10013',
              date: 'May 19, 2026, 3:40 PM',
              customer: 'South & West Commercial',
              status: 'delivered',
              itemsCount: 12,
              subtotal: 540000,
              discount: 0,
              promo: '—',
              tax: 97200,
              total: 637200,
              tracking: '794879019842',
              address: 'Chennai Innovation Hub, Guindy, Chennai, TN 600032, IN',
              createdBy: 'priya.nair@digisailor.com',
              items: [
                { name: 'Digisailor COMMS Gateway', qty: 6, unitPrice: 67000, method: 'PO', total: 402000 },
                { name: 'Digisailor 2×2 I/O Device', qty: 6, unitPrice: 23000, method: 'PO', total: 138000 },
              ],
              payments: [{ method: 'PO', amount: 637200 }],
            },
          ];

          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ORDER ID</th>
                    <th>CUSTOMER</th>
                    <th>ITEMS</th>
                    <th>TRACKING</th>
                    <th>DATE</th>
                    <th>STATUS</th>
                    <th style={{ textAlign: 'right' }}>TOTAL</th>
                  </tr>
                </thead>
                <tbody>
                  {ordersList.map((ord) => (
                    <tr
                      key={ord.id}
                      className="meter-row-clickable"
                      onClick={() => setSelectedOrder(ord)}
                    >
                      <td className="mono" style={{ fontWeight: 700, color: '#2563eb' }}>{ord.id}</td>
                      <td style={{ fontWeight: 600 }}>{ord.customer}</td>
                      <td className="mono">{ord.itemsCount} items</td>
                      <td className="mono" style={{ fontSize: 12 }}>{ord.tracking}</td>
                      <td style={{ fontSize: 12 }}>{ord.date}</td>
                      <td>
                        <span className={`status-badge ${ord.status === 'delivered' ? 'online' : 'info'}`}>
                          {ord.status}
                        </span>
                      </td>
                      <td className="mono" style={{ textAlign: 'right', fontWeight: 700 }}>
                        ₹{ord.total.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {selectedOrder && (
                <div className="phase-card" style={{ padding: 20, border: '1.5px solid #bfdbfe', background: '#f8fafc' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 14, borderBottom: '1px solid var(--border)', marginBottom: 16 }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span className="mono" style={{ fontSize: 18, fontWeight: 800 }}>{selectedOrder.id}</span>
                        <span className={`status-badge ${selectedOrder.status === 'delivered' ? 'online' : 'info'}`}>
                          {selectedOrder.status}
                        </span>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                        {selectedOrder.date} • {selectedOrder.customer}
                      </div>
                    </div>
                    <button type="button" className="btn btn-outline" onClick={() => setSelectedOrder(null)}>
                      ✕ Close
                    </button>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1.35fr 1fr', gap: 16, alignItems: 'start' }}>
                    {/* Left Column: Items + Shipping */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                      <div className="phase-card" style={{ padding: 16, background: '#fff' }}>
                        <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>
                          Items ({selectedOrder.itemsCount})
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                          {selectedOrder.items.map((it, idx) => (
                            <div
                              key={idx}
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                paddingBottom: 10,
                                borderBottom: idx < selectedOrder.items.length - 1 ? '1px solid var(--border)' : 'none',
                              }}
                            >
                              <div>
                                <div style={{ fontWeight: 700, fontSize: 13 }}>{it.name}</div>
                                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                                  Qty: {it.qty} &nbsp; ₹{it.unitPrice.toLocaleString('en-IN')} each &nbsp; {it.method}
                                </div>
                              </div>
                              <div className="mono" style={{ fontWeight: 700, fontSize: 13.5 }}>
                                ₹{it.total.toLocaleString('en-IN')}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="phase-card" style={{ padding: 16, background: '#fff' }}>
                        <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 10 }}>Shipping</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
                          <strong>FedEx / BlueDart</strong>
                          <span className="status-badge" style={{ fontSize: 10.5 }}>ground</span>
                          <span className="status-badge info" style={{ fontSize: 10.5 }}>Shipping label created</span>
                        </div>
                        <div style={{ padding: '10px 12px', borderRadius: 8, background: '#f8fafc', border: '1px solid var(--border)', marginBottom: 10 }}>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Tracking Number</div>
                          <div className="mono" style={{ fontWeight: 700, fontSize: 14 }}>{selectedOrder.tracking}</div>
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                          📍 {selectedOrder.address}
                        </div>
                      </div>
                    </div>

                    {/* Right Column: Order Summary + Payment + Order History */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                      <div className="phase-card" style={{ padding: 16, background: '#fff', display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>Order Summary</div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                          <span style={{ color: 'var(--text-muted)' }}>Subtotal ({selectedOrder.itemsCount} items)</span>
                          <strong className="mono">₹{selectedOrder.subtotal.toLocaleString('en-IN')}</strong>
                        </div>
                        {selectedOrder.discount > 0 && (
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: '#16a34a' }}>
                            <span>Discount (20%)</span>
                            <strong className="mono">-₹{selectedOrder.discount.toLocaleString('en-IN')}</strong>
                          </div>
                        )}
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                          <span style={{ color: 'var(--text-muted)' }}>Promo</span>
                          <span className="status-badge online" style={{ fontSize: 10.5 }}>{selectedOrder.promo}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                          <span style={{ color: 'var(--text-muted)' }}>Shipping</span>
                          <strong style={{ color: '#16a34a' }}>FREE</strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                          <span style={{ color: 'var(--text-muted)' }}>Estimated Tax</span>
                          <strong className="mono">₹{selectedOrder.tax.toLocaleString('en-IN')}</strong>
                        </div>
                        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 10, marginTop: 4, display: 'flex', justifyContent: 'space-between', fontSize: 15 }}>
                          <strong>Order Total</strong>
                          <strong className="mono" style={{ color: '#2563eb' }}>₹{selectedOrder.total.toLocaleString('en-IN')}</strong>
                        </div>
                      </div>

                      <div className="phase-card" style={{ padding: 16, background: '#fff', display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>Payment</div>
                        {selectedOrder.payments.map((p, idx) => (
                          <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                            <span style={{ color: 'var(--text-muted)' }}>{p.method}</span>
                            <strong className="mono">₹{p.amount.toLocaleString('en-IN')}</strong>
                          </div>
                        ))}
                      </div>

                      <div className="phase-card" style={{ padding: 16, background: '#fff' }}>
                        <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8 }}>Order History</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                          <span className="status-badge info" style={{ fontSize: 10.5 }}>created</span>
                          <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{selectedOrder.date}</span>
                        </div>
                        <div style={{ fontWeight: 600, fontSize: 12.5 }}>Cart Created</div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>by {selectedOrder.createdBy}</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {activeSubPage === 'cart' && (() => {
          const catalog = [
            { id: 'io2x2', name: 'Digisailor 2×2 I/O Device', desc: 'Digisailor 2×2 I/O Device per unit pricing. This is a once-off fee when a device is purchased', price: 14500 },
            { id: 'comms', name: 'Digisailor COMMS Gateway', desc: 'Digisailor COMMS Gateway per unit pricing. This is a once-off fee when a device is purchased', price: 22000 },
            { id: 'stdIo', name: 'Digisailor Standard I/O Device', desc: 'Digisailor Standard I/O Device per unit pricing. This is a once-off fee when a device is purchased', price: 18000 },
          ];
          const totalItems = Object.values(cartQtys).reduce((s, q) => s + q, 0);
          const subtotal = catalog.reduce((s, item) => s + (cartQtys[item.id] || 0) * item.price, 0);
          const discounted = Math.max(0, subtotal - promoDiscount);
          const tax = Math.round(discounted * 0.18);
          const total = discounted + tax;
          const steps = [
            { id: 1, label: 'Cart' },
            { id: 2, label: 'Subscriptions' },
            { id: 3, label: 'Shipping' },
            { id: 4, label: 'Payment' },
            { id: 5, label: 'Review' },
          ];

          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                Review items, manage subscriptions, and complete your purchase
              </div>

              {/* 5-Step Checkout Stepper */}
              <div className="phase-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, padding: '12px 16px', background: '#f8fafc' }}>
                {steps.map((st, idx) => {
                  const active = cartStep === st.id;
                  const done = cartStep > st.id;
                  return (
                    <React.Fragment key={st.id}>
                      <button
                        type="button"
                        onClick={() => { setCartStep(st.id); setCartOrderPlaced(false); }}
                        style={{
                          padding: '6px 14px',
                          borderRadius: 8,
                          border: active ? '1.5px solid #166534' : '1px solid var(--border)',
                          background: active ? '#166534' : done ? '#dcfce7' : '#fff',
                          color: active ? '#fff' : done ? '#166534' : 'var(--text-muted)',
                          fontSize: 12.5,
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        {st.id}. {st.label}
                      </button>
                      {idx < 4 && <div style={{ flex: 1, minWidth: 16, height: 1, background: 'var(--border)' }} />}
                    </React.Fragment>
                  );
                })}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1.55fr 0.95fr', gap: 18, alignItems: 'start' }}>
                {/* Left Column */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {cartStep === 1 && (
                    <>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>Cart Items ({totalItems})</div>
                      {catalog.map((item) => {
                        const qty = cartQtys[item.id] || 0;
                        return (
                          <div
                            key={item.id}
                            className="phase-card"
                            style={{
                              padding: '14px 16px',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              flexWrap: 'wrap',
                              gap: 12,
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 220 }}>
                              <div
                                style={{
                                  width: 42,
                                  height: 42,
                                  borderRadius: 10,
                                  background: '#eff6ff',
                                  color: '#1d4ed8',
                                  display: 'grid',
                                  placeItems: 'center',
                                  flexShrink: 0,
                                }}
                              >
                                <Cpu size={20} />
                              </div>
                              <div>
                                <div style={{ fontWeight: 700, fontSize: 14 }}>{item.name}</div>
                                <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>{item.desc}</div>
                                <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                                  <span className="status-badge info" style={{ fontSize: 10.5 }}>device</span>
                                  <span className="status-badge online" style={{ fontSize: 10.5 }}>✓ In Stock</span>
                                  <span className="mono" style={{ fontSize: 11, color: 'var(--text-muted)' }}>₹{item.price.toLocaleString('en-IN')} / unit</span>
                                </div>
                              </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                              <div style={{ display: 'inline-flex', alignItems: 'center', border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden' }}>
                                <button
                                  type="button"
                                  onClick={() => setCartQtys((prev) => ({ ...prev, [item.id]: Math.max(0, qty - 1) }))}
                                  style={{ padding: '5px 10px', border: 'none', background: '#f8fafc', cursor: 'pointer', fontWeight: 700 }}
                                >
                                  −
                                </button>
                                <span className="mono" style={{ padding: '5px 12px', fontWeight: 700, fontSize: 13 }}>{qty}</span>
                                <button
                                  type="button"
                                  onClick={() => setCartQtys((prev) => ({ ...prev, [item.id]: qty + 1 }))}
                                  style={{ padding: '5px 10px', border: 'none', background: '#f8fafc', cursor: 'pointer', fontWeight: 700 }}
                                >
                                  +
                                </button>
                              </div>
                              <div className="mono" style={{ minWidth: 82, textAlign: 'right', fontWeight: 800, fontSize: 14 }}>
                                ₹{(qty * item.price).toLocaleString('en-IN')}
                              </div>
                              <button
                                type="button"
                                className="btn btn-outline"
                                style={{ padding: '5px 8px' }}
                                onClick={() => setCartQtys((prev) => ({ ...prev, [item.id]: 0 }))}
                                title="Reset quantity"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>
                        );
                      })}

                      <div className="phase-card" style={{ padding: 14 }}>
                        <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8 }}>Promo Code</div>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <input
                            type="text"
                            placeholder="Enter promo code (e.g. DIGI10)"
                            value={promoCode}
                            onChange={(e) => setPromoCode(e.target.value)}
                            style={{ flex: 1, padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 12.5 }}
                          />
                          <button
                            type="button"
                            className="btn btn-outline"
                            onClick={() => setPromoDiscount(promoCode.trim() ? Math.round(subtotal * 0.1) : 0)}
                          >
                            Apply
                          </button>
                        </div>
                      </div>
                    </>
                  )}

                  {cartStep === 2 && (
                    <div className="phase-card" style={{ padding: 18 }}>
                      <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 8 }}>2. Hardware Connectivity Subscriptions</div>
                      <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginBottom: 12 }}>
                        Each COMMS Gateway includes a ₹750/month cloud telemetry &amp; FOTA plan.
                      </div>
                      <div className="status-badge online">✓ Auto-matched to {totalItems} selected device(s)</div>
                    </div>
                  )}

                  {cartStep === 3 && (
                    <div className="phase-card" style={{ padding: 18 }}>
                      <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 8 }}>3. Shipping Address</div>
                      <div style={{ fontSize: 13 }}>Digisailor Tech Park — Tower A &amp; B, Bengaluru, Karnataka 560001, India</div>
                    </div>
                  )}

                  {cartStep === 4 && (
                    <div className="phase-card" style={{ padding: 18 }}>
                      <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 8 }}>4. Payment Method</div>
                      <div style={{ fontSize: 13 }}>Corporate Purchase Order / Stripe Secure Checkout</div>
                    </div>
                  )}

                  {cartStep === 5 && (
                    <div className="phase-card" style={{ padding: 18 }}>
                      <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 8 }}>5. Review &amp; Confirm</div>
                      {cartOrderPlaced ? (
                        <div className="status-badge online">✓ Order submitted successfully!</div>
                      ) : (
                        <div style={{ fontSize: 13 }}>
                          Reviewing {totalItems} hardware unit(s) for total <strong>₹{total.toLocaleString('en-IN')}</strong> (incl. 18% GST).
                        </div>
                      )}
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                    {cartStep > 1 && (
                      <button type="button" className="btn" onClick={() => setCartStep((s) => s - 1)}>
                        ← Back
                      </button>
                    )}
                    {cartStep < 5 ? (
                      <button type="button" className="btn btn-primary" onClick={() => setCartStep((s) => s + 1)}>
                        Continue to {steps[cartStep].label} →
                      </button>
                    ) : (
                      <button type="button" className="btn btn-primary" onClick={() => setCartOrderPlaced(true)}>
                        Place Order
                      </button>
                    )}
                  </div>
                </div>

                {/* Right Column: Order Summary */}
                <div className="phase-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>Order Summary</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                    <span style={{ color: 'var(--text-muted)' }}>Subtotal ({totalItems} items)</span>
                    <strong className="mono">₹{subtotal.toLocaleString('en-IN')}</strong>
                  </div>
                  {promoDiscount > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#16a34a' }}>
                      <span>Promo Discount</span>
                      <strong className="mono">-₹{promoDiscount.toLocaleString('en-IN')}</strong>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                    <span style={{ color: 'var(--text-muted)' }}>Shipping (Standard)</span>
                    <strong className="mono">{totalItems > 0 ? 'Free' : '--'}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                    <span style={{ color: 'var(--text-muted)' }}>Estimated Tax (18% GST)</span>
                    <strong className="mono">₹{tax.toLocaleString('en-IN')}</strong>
                  </div>
                  <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12, display: 'flex', justifyContent: 'space-between', fontSize: 15 }}>
                    <strong>Order Total</strong>
                    <strong className="mono" style={{ color: '#166534' }}>₹{total.toLocaleString('en-IN')}</strong>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ justifyContent: 'center' }}
                    onClick={() => (cartStep < 5 ? setCartStep((s) => s + 1) : setCartOrderPlaced(true))}
                  >
                    {cartStep < 5 ? `Continue to ${steps[cartStep].label}` : 'Place Order'}
                  </button>
                  <div style={{ textAlign: 'center', fontSize: 11, color: 'var(--text-muted)' }}>
                    🔒 Secure checkout with Stripe
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {activeSubPage === 'subscriptions' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
              Manage your active subscriptions and service plans
            </div>

            {/* Active (2) */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 13.5, color: '#16a34a', marginBottom: 10 }}>
                <CheckCircle2 size={15} /> Active (2)
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  {
                    name: 'Digisailor COMMS Gateway - Monthly Connection Fee',
                    started: 'Started Mar 6, 2026',
                    endLabel: 'Renews Mar 6, 2027',
                    remaining: '66 days remaining',
                  },
                  {
                    name: 'Digisailor DrivePak VFD Connect Device - Monthly Connection',
                    started: 'Started Mar 6, 2026',
                    endLabel: 'Renews Dec 6, 2027',
                    remaining: '196 days remaining',
                  },
                ].map((sub) => (
                  <div
                    key={sub.name}
                    className="phase-card"
                    style={{
                      padding: '14px 18px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div
                          style={{
                            width: 34,
                            height: 34,
                            borderRadius: 9,
                            background: '#dcfce7',
                            color: '#15803d',
                            display: 'grid',
                            placeItems: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <RefreshCw size={16} />
                        </div>
                        <div style={{ fontWeight: 700, fontSize: 14 }}>{sub.name}</div>
                      </div>
                      <span className="status-badge online">✓ Active</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, fontSize: 12, color: 'var(--text-muted)' }}>
                      <div style={{ display: 'flex', gap: 18 }}>
                        <span>📅 {sub.started}</span>
                        <span>📅 {sub.endLabel}</span>
                      </div>
                      <span className="mono" style={{ fontWeight: 600 }}>{sub.remaining}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Inactive (1) */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 13.5, color: 'var(--text-muted)', marginBottom: 10 }}>
                ⊗ Inactive (1)
              </div>
              <div
                className="phase-card"
                style={{
                  padding: '14px 18px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  background: '#f8fafc',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 9,
                        background: '#e2e8f0',
                        color: '#475569',
                        display: 'grid',
                        placeItems: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <RefreshCw size={16} />
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>Digisailor Enterprise Seat License - Yearly Fee</div>
                  </div>
                  <span className="status-badge" style={{ background: '#f1f5f9', color: '#475569', borderColor: '#cbd5e1' }}>
                    ⊗ Inactive
                  </span>
                </div>
                <div style={{ display: 'flex', gap: 18, fontSize: 12, color: 'var(--text-muted)' }}>
                  <span>📅 Started Mar 6, 2024</span>
                  <span>📅 Ended Mar 6, 2025</span>
                </div>
              </div>
            </div>

            {/* Available Plans */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <div style={{ fontWeight: 700, fontSize: 15 }}>★ Available Plans</div>
                {addedPlans.length > 0 && (
                  <span className="status-badge online">✓ {addedPlans.length} plan(s) added</span>
                )}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 14 }}>
                {[
                  {
                    id: 'seat-yr',
                    title: 'Digisailor Enterprise Seat License — Yearly Fee',
                    desc: 'Digisailor Enterprise Seat License - Yearly Fee.',
                    price: '₹21,000',
                    unit: '/yr',
                    bg: '#2563eb',
                  },
                  {
                    id: 'vfd-mo',
                    title: 'Digisailor COMMS - Connected DrivePak Monthly Device Fee',
                    desc: 'Digisailor COMMS - Connected DrivePak Monthly Device Fee',
                    price: '₹175',
                    unit: '/mo',
                    bg: '#7c3aed',
                  },
                  {
                    id: 'hvac-mo',
                    title: 'Digisailor COMMS - HVAC Monthly Device Fee',
                    desc: 'Digisailor COMMS - HVAC Monthly Device Fee',
                    price: '₹425',
                    unit: '/mo',
                    bg: '#16a34a',
                  },
                  {
                    id: 'light-mo',
                    title: 'Digisailor COMMS - Lighting Monthly Device Fee',
                    desc: 'Digisailor COMMS - Lighting Monthly Device Fee',
                    price: '₹250',
                    unit: '/mo',
                    bg: '#ea580c',
                  },
                  {
                    id: 'comms-meter-mo',
                    title: 'Digisailor COMMS - Meter Monthly Device Fee',
                    desc: 'Digisailor COMMS - Meter Monthly Device Fee',
                    price: '₹425',
                    unit: '/mo',
                    bg: '#dc2626',
                  },
                  {
                    id: 't2-hvac-mo',
                    title: 'Digisailor T2 - HVAC Monthly Device Fee',
                    desc: 'Digisailor T2 - HVAC Monthly Device Fee',
                    price: '₹250',
                    unit: '/mo',
                    bg: '#0d9488',
                  },
                  {
                    id: 't2-light-mo',
                    title: 'Digisailor T2 - Lighting Monthly Device Fee',
                    desc: 'Digisailor T2 - Lighting Monthly Device Fee',
                    price: '₹175',
                    unit: '/mo',
                    bg: '#2563eb',
                  },
                  {
                    id: 't2-meter-mo',
                    title: 'Digisailor T2 - Meter Monthly Device Fee',
                    desc: 'Digisailor T2 - Meter Monthly Device Fee',
                    price: '₹175',
                    unit: '/mo',
                    bg: '#7c3aed',
                  },
                  {
                    id: 't8-hvac-mo',
                    title: 'Digisailor T8 - HVAC Monthly Device Fee',
                    desc: 'Digisailor T8 - HVAC Monthly Device Fee',
                    price: '₹250',
                    unit: '/mo',
                    bg: '#16a34a',
                  },
                  {
                    id: 't8-light-mo',
                    title: 'Digisailor T8 - Lighting Monthly Device Fee',
                    desc: 'Digisailor T8 - Lighting Monthly Device Fee',
                    price: '₹250',
                    unit: '/mo',
                    bg: '#ea580c',
                  },
                  {
                    id: 't8-meter-mo',
                    title: 'Digisailor T8 - Meter Monthly Device Fee',
                    desc: 'Digisailor T8 - Meter Monthly Device Fee',
                    price: '₹250',
                    unit: '/mo',
                    bg: '#dc2626',
                  },
                ].map((plan) => {
                  const isAdded = addedPlans.includes(plan.id);
                  return (
                    <div
                      key={plan.id}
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
                        <div
                          style={{
                            width: 34,
                            height: 34,
                            borderRadius: 9,
                            background: plan.bg,
                            color: '#fff',
                            display: 'grid',
                            placeItems: 'center',
                            fontWeight: 800,
                            marginBottom: 10,
                          }}
                        >
                          ★
                        </div>
                        <div style={{ fontWeight: 700, fontSize: 14 }}>{plan.title}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 3 }}>{plan.desc}</div>
                        <div style={{ marginTop: 10 }}>
                          <span className="mono" style={{ fontSize: 22, fontWeight: 800 }}>{plan.price}</span>
                          <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 3 }}>{plan.unit}</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        className={`btn ${isAdded ? 'btn-primary' : 'btn-outline'}`}
                        style={{ justifyContent: 'center' }}
                        onClick={() =>
                          setAddedPlans((prev) =>
                            prev.includes(plan.id) ? prev.filter((x) => x !== plan.id) : [...prev, plan.id]
                          )
                        }
                      >
                        {isAdded ? '✓ Added to Subscription' : 'Add to Subscription'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeSubPage === 'payment-methods' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
              Manage your payment cards, bank accounts, and purchase orders
            </div>

            {/* Security Trust Banner */}
            <div
              className="phase-card"
              style={{
                padding: '16px 18px',
                background: '#eff6ff',
                borderColor: '#bfdbfe',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <Shield size={20} color="#1d4ed8" style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14.5, color: '#1e3a8a' }}>
                    Your payment information is secure
                  </div>
                  <div style={{ fontSize: 12.5, color: '#1e40af', marginTop: 3, lineHeight: 1.45 }}>
                    All payments are securely processed through <strong>Stripe</strong>, a PCI DSS Level 1 certified payment provider — the highest level of security certification in the payments industry. Your card details are encrypted end-to-end and never stored on our servers.
                  </div>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10 }}>
                {[
                  { title: '256-bit Encryption', sub: 'TLS/SSL secured' },
                  { title: 'PCI DSS Level 1', sub: 'Highest compliance' },
                  { title: 'Tokenized Storage', sub: 'No raw card data' },
                ].map((b) => (
                  <div
                    key={b.title}
                    style={{
                      padding: '10px 12px',
                      borderRadius: 8,
                      background: '#ffffff',
                      border: '1px solid #bfdbfe',
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: 12.5, color: '#1e3a8a' }}>{b.title}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{b.sub}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Payment Cards */}
            <div className="phase-card" style={{ padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <div style={{ fontWeight: 700, fontSize: 15 }}>Payment Cards</div>
                <button type="button" className="btn btn-primary" onClick={() => setShowAddCard((v) => !v)}>
                  + Add Card
                </button>
              </div>
              {showAddCard && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newCard.last4.trim()) return;
                    setPaymentCards((prev) => [...prev, { ...newCard, id: Date.now() }]);
                    setNewCard({ brand: 'Visa', last4: '', exp: '', holder: '' });
                    setShowAddCard(false);
                  }}
                  style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1.5fr auto', gap: 8, marginBottom: 12 }}
                >
                  <select value={newCard.brand} onChange={(e) => setNewCard({ ...newCard, brand: e.target.value })} style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}>
                    <option>Visa</option>
                    <option>Mastercard</option>
                    <option>RuPay</option>
                  </select>
                  <input type="text" maxLength={4} required placeholder="Last 4 digits" value={newCard.last4} onChange={(e) => setNewCard({ ...newCard, last4: e.target.value })} style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }} />
                  <input type="text" required placeholder="MM/YY" value={newCard.exp} onChange={(e) => setNewCard({ ...newCard, exp: e.target.value })} style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }} />
                  <input type="text" required placeholder="Cardholder name" value={newCard.holder} onChange={(e) => setNewCard({ ...newCard, holder: e.target.value })} style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }} />
                  <button type="submit" className="btn btn-primary">Save</button>
                </form>
              )}
              {paymentCards.length === 0 ? (
                <div style={{ padding: 20, borderRadius: 8, background: '#f8fafc', border: '1px dashed var(--border)', textAlign: 'center', fontSize: 12.5, color: 'var(--text-muted)' }}>
                  No payment cards on file. Add a card to get started.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {paymentCards.map((c) => (
                    <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border)', background: '#f8fafc' }}>
                      <div>
                        <strong>{c.brand} •••• {c.last4}</strong>
                        <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 10 }}>Exp {c.exp} • {c.holder}</span>
                      </div>
                      <button type="button" className="btn btn-outline" style={{ padding: '3px 8px', fontSize: 11 }} onClick={() => setPaymentCards((prev) => prev.filter((x) => x.id !== c.id))}>Remove</button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Bank Accounts */}
            <div className="phase-card" style={{ padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <div style={{ fontWeight: 700, fontSize: 15 }}>Bank Accounts</div>
                <button type="button" className="btn btn-primary" onClick={() => setShowAddBank((v) => !v)}>
                  + Link Bank Account
                </button>
              </div>
              {showAddBank && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newBank.bankName.trim()) return;
                    setBankAccounts((prev) => [...prev, { ...newBank, id: Date.now() }]);
                    setNewBank({ bankName: '', acctLast4: '', ifsc: '' });
                    setShowAddBank(false);
                  }}
                  style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr auto', gap: 8, marginBottom: 12 }}
                >
                  <input type="text" required placeholder="Bank name (e.g., HDFC Bank)" value={newBank.bankName} onChange={(e) => setNewBank({ ...newBank, bankName: e.target.value })} style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }} />
                  <input type="text" maxLength={4} required placeholder="Acct last 4" value={newBank.acctLast4} onChange={(e) => setNewBank({ ...newBank, acctLast4: e.target.value })} style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }} />
                  <input type="text" required placeholder="IFSC / Routing" value={newBank.ifsc} onChange={(e) => setNewBank({ ...newBank, ifsc: e.target.value })} style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }} />
                  <button type="submit" className="btn btn-primary">Link</button>
                </form>
              )}
              {bankAccounts.length === 0 ? (
                <div style={{ padding: 20, borderRadius: 8, background: '#f8fafc', border: '1px dashed var(--border)', textAlign: 'center', fontSize: 12.5, color: 'var(--text-muted)' }}>
                  No bank accounts linked. Link a bank account to enable ACH / NEFT payments.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {bankAccounts.map((b) => (
                    <div key={b.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border)', background: '#f8fafc' }}>
                      <div>
                        <strong>{b.bankName} •••• {b.acctLast4}</strong>
                        <span className="mono" style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 10 }}>{b.ifsc}</span>
                      </div>
                      <button type="button" className="btn btn-outline" style={{ padding: '3px 8px', fontSize: 11 }} onClick={() => setBankAccounts((prev) => prev.filter((x) => x.id !== b.id))}>Unlink</button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Purchase Orders */}

            <div className="phase-card" style={{ padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>Purchase Orders</div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                    {purchaseOrders.filter((p) => p.status === 'Approved').length + 9} approved, {purchaseOrders.length + 15} submitted
                  </div>
                </div>
                <button type="button" className="btn btn-primary" onClick={() => setShowNewPo((v) => !v)}>
                  + New Purchase Order
                </button>
              </div>
              {showNewPo && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newPo.po.trim() || !newPo.amount) return;
                    setPurchaseOrders((prev) => [{ ...newPo, status: 'Approved', amount: Number(newPo.amount) }, ...prev]);
                    setNewPo({ po: '', validFrom: 'Dec 30, 2026', validTo: 'Dec 30, 2027', amount: '' });
                    setShowNewPo(false);
                  }}
                  style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr auto', gap: 8, marginBottom: 12 }}
                >
                  <input type="text" required placeholder="PO Number" value={newPo.po} onChange={(e) => setNewPo({ ...newPo, po: e.target.value })} style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }} />
                  <input type="text" required placeholder="Valid From" value={newPo.validFrom} onChange={(e) => setNewPo({ ...newPo, validFrom: e.target.value })} style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }} />
                  <input type="text" required placeholder="Valid To" value={newPo.validTo} onChange={(e) => setNewPo({ ...newPo, validTo: e.target.value })} style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }} />
                  <input type="number" required placeholder="Amount (₹)" value={newPo.amount} onChange={(e) => setNewPo({ ...newPo, amount: e.target.value })} style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }} />
                  <button type="submit" className="btn btn-primary">Submit PO</button>
                </form>
              )}
              <table className="data-table">
                <thead>
                  <tr>
                    <th>PO NUMBER</th>
                    <th>STATUS</th>
                    <th>VALID FROM</th>
                    <th>VALID TO</th>
                    <th style={{ textAlign: 'right' }}>AMOUNT</th>
                  </tr>
                </thead>
                <tbody>
                  {purchaseOrders.map((p) => (
                    <tr key={p.po}>
                      <td className="mono" style={{ fontWeight: 700 }}>{p.po}</td>
                      <td>
                        <span className={`status-badge ${p.status === 'Approved' ? 'online' : 'alert'}`}>
                          • {p.status}
                        </span>
                      </td>
                      <td style={{ fontSize: 12 }}>{p.validFrom}</td>
                      <td style={{ fontSize: 12, color: p.status === 'Expired' ? '#dc2626' : 'var(--text-main)' }}>{p.validTo}</td>
                      <td className="mono" style={{ textAlign: 'right', fontWeight: 700 }}>
                        ₹{p.amount.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeSubPage === 'support' && selectedTicket && (() => {
          const tComments = ticketCommentsMap[selectedTicket.id] || [
            { author: 'Digisailor Cloud Support', time: selectedTicket.date, text: `Ticket logged for ${selectedTicket.site}.`, internal: false },
          ];
          const isClosed = selectedTicket.status === 'Closed';
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Support &rsaquo; Tickets &rsaquo; <strong style={{ color: 'var(--text-primary)' }}>{selectedTicket.id}</strong>
              </div>

              <div
                className="phase-card"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 12,
                  padding: '14px 18px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => setSelectedTicket(null)}
                    style={{ padding: '6px 10px', fontWeight: 600 }}
                  >
                    ← Back
                  </button>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span className="mono" style={{ fontWeight: 800, fontSize: 16 }}>{selectedTicket.id}</span>
                      <span className={`status-badge ${isClosed ? 'online' : 'info'}`} style={{ fontSize: 11 }}>
                        • {selectedTicket.status}
                      </span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                      {selectedTicket.category} • {selectedTicket.site}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ color: isClosed ? '#16a34a' : '#dc2626', borderColor: isClosed ? '#bbf7d0' : '#fecaca' }}
                  onClick={() => {
                    const nextStatus = isClosed ? 'Open' : 'Closed';
                    setSupportTickets((prev) => prev.map((x) => (x.id === selectedTicket.id ? { ...x, status: nextStatus } : x)));
                    setSelectedTicket((prev) => ({ ...prev, status: nextStatus }));
                  }}
                >
                  <RefreshCw size={13} /> {isClosed ? 'Reopen Ticket' : 'Close Ticket'}
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '0.95fr 1.35fr', gap: 16, alignItems: 'start' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div className="phase-card" style={{ padding: 16 }}>
                    <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>Details</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 12.5 }}>
                      {[
                        { label: 'Ticket ID', val: `9A6D6836-${selectedTicket.id}-53503ACAABC8`, mono: true },
                        { label: 'Organization', val: 'Digisailor Enterprise' },
                        { label: 'Customer', val: selectedTicket.site },
                        { label: 'Site', val: selectedTicket.site },
                        { label: 'Resource', val: 'BMS Gateway / Controller' },
                        { label: 'Created By', val: 'arjun.kumar@digisailor.com' },
                        { label: 'Created Date', val: `${selectedTicket.date}, 2:58 PM` },
                        { label: 'Updated Date', val: `${selectedTicket.date}, 5:31 PM` },
                      ].map((row) => (
                        <div
                          key={row.label}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            gap: 10,
                            paddingBottom: 8,
                            borderBottom: '1px solid var(--border)',
                          }}
                        >
                          <span style={{ color: 'var(--text-muted)' }}>{row.label}</span>
                          <strong className={row.mono ? 'mono' : ''} style={{ textAlign: 'right', fontSize: 12 }}>
                            {row.val}
                          </strong>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="phase-card" style={{ padding: 16 }}>
                    <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>Fields</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 12.5 }}>
                      {[
                        { label: 'Subject', val: selectedTicket.title },
                        { label: 'Affected Product', val: `Smart BMS › ${selectedTicket.category}` },
                        { label: 'Subject details', val: `${selectedTicket.title} (${selectedTicket.priority} Priority)` },
                      ].map((row) => (
                        <div
                          key={row.label}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            gap: 10,
                            paddingBottom: 8,
                            borderBottom: '1px solid var(--border)',
                          }}
                        >
                          <span style={{ color: 'var(--text-muted)' }}>{row.label}</span>
                          <strong style={{ textAlign: 'right', fontSize: 12 }}>{row.val}</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="phase-card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14, minHeight: 360 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>Comments</div>
                    <span className="status-badge mono" style={{ fontSize: 11 }}>{tComments.length}</span>
                  </div>

                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {tComments.map((c, i) => (
                      <div
                        key={i}
                        style={{
                          padding: '10px 12px',
                          borderRadius: 10,
                          background: c.internal ? '#fffbeb' : '#f8fafc',
                          border: `1px solid ${c.internal ? '#fde68a' : 'var(--border)'}`,
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginBottom: 4 }}>
                          <strong>{c.author} {c.internal && <span style={{ color: '#b45309' }}>(Internal)</span>}</strong>
                          <span style={{ color: 'var(--text-muted)' }}>{c.time}</span>
                        </div>
                        <div style={{ fontSize: 13 }}>{c.text}</div>
                      </div>
                    ))}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!ticketCommentText.trim()) return;
                      setTicketCommentsMap((prev) => ({
                        ...prev,
                        [selectedTicket.id]: [
                          ...tComments,
                          {
                            author: 'Raj Sankaravadivel',
                            time: 'Just now',
                            text: ticketCommentText.trim(),
                            internal: ticketCommentInternal,
                          },
                        ],
                      }));
                      setTicketCommentText('');
                    }}
                    style={{
                      border: '1px solid var(--border)',
                      borderRadius: 10,
                      padding: 10,
                      background: '#f8fafc',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                    }}
                  >
                    <textarea
                      rows={2}
                      placeholder="Add a comment..."
                      value={ticketCommentText}
                      onChange={(e) => setTicketCommentText(e.target.value)}
                      style={{ width: '100%', border: 'none', background: 'transparent', resize: 'vertical', fontSize: 13, outline: 'none' }}
                    />
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer', color: 'var(--text-muted)' }}>
                        <input
                          type="checkbox"
                          checked={ticketCommentInternal}
                          onChange={(e) => setTicketCommentInternal(e.target.checked)}
                        />
                        Internal
                      </label>
                      <button type="submit" className="btn btn-primary" style={{ padding: '5px 14px', fontSize: 12 }}>
                        Send
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          );
        })()}

        {activeSubPage === 'support' && !selectedTicket && (() => {
          const openTickets = supportTickets.filter((t) => t.status === 'Open').length;
          const inProgTickets = supportTickets.filter((t) => t.status === 'In Progress').length;
          const closedTickets = supportTickets.filter((t) => t.status === 'Closed').length + 16;
          const visibleTickets = supportTickets.filter((t) => {
            const matchSt = ticketFilter === 'All' || t.status === ticketFilter;
            const matchQ = !q || t.id.toLowerCase().includes(q) || t.title.toLowerCase().includes(q) || t.site.toLowerCase().includes(q);
            return matchSt && matchQ;
          });

          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                  Get help, submit tickets, and track your support requests
                </div>
                <div className="filter-tabs">
                  <button type="button" className={`filter-tab ${supportView === 'overview' ? 'active' : ''}`} onClick={() => setSupportView('overview')}>
                    Overview
                  </button>
                  <button type="button" className={`filter-tab ${supportView === 'tickets' ? 'active' : ''}`} onClick={() => setSupportView('tickets')}>
                    Tickets ({supportTickets.length})
                  </button>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 14 }}>
                <div className="phase-card" style={{ padding: '16px 18px', background: '#eff6ff', borderColor: '#bfdbfe' }}>
                  <div style={{ fontSize: 12, color: '#1d4ed8', fontWeight: 600, marginBottom: 6 }}>Open Tickets</div>
                  <div className="mono" style={{ fontSize: 26, fontWeight: 800, color: '#1d4ed8' }}>{openTickets}</div>
                </div>
                <div className="phase-card" style={{ padding: '16px 18px', background: '#fffbeb', borderColor: '#fde68a' }}>
                  <div style={{ fontSize: 12, color: '#b45309', fontWeight: 600, marginBottom: 6 }}>In Progress</div>
                  <div className="mono" style={{ fontSize: 26, fontWeight: 800, color: '#d97706' }}>{inProgTickets}</div>
                </div>
                <div className="phase-card" style={{ padding: '16px 18px', background: '#f0fdf4', borderColor: '#bbf7d0' }}>
                  <div style={{ fontSize: 12, color: '#166534', fontWeight: 600, marginBottom: 6 }}>Closed</div>
                  <div className="mono" style={{ fontSize: 26, fontWeight: 800, color: '#16a34a' }}>{closedTickets}</div>
                </div>
              </div>

              {supportView === 'overview' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div className="phase-card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>Quick Actions</div>
                    <button
                      type="button"
                      onClick={() => setShowNewTicket((v) => !v)}
                      style={{
                        textAlign: 'left',
                        padding: '12px 14px',
                        borderRadius: 10,
                        border: '1px solid #bfdbfe',
                        background: '#eff6ff',
                        cursor: 'pointer',
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: 13.5, color: '#1d4ed8' }}>+ New Ticket</div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Submit a new support request</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSupportView('tickets')}
                      style={{
                        textAlign: 'left',
                        padding: '12px 14px',
                        borderRadius: 10,
                        border: '1px solid var(--border)',
                        background: '#f8fafc',
                        cursor: 'pointer',
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: 13.5 }}>View All Tickets</div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Browse and manage your tickets</div>
                    </button>
                  </div>

                  <div className="phase-card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>Help &amp; Resources</div>
                    <div
                      style={{
                        padding: '12px 14px',
                        borderRadius: 10,
                        border: '1px solid #bbf7d0',
                        background: '#f0fdf4',
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: 13.5, color: '#166534' }}>Knowledge Base</div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                        Search articles, BMS wiring guides, BACnet SOPs &amp; documentation under Sites &amp; Device Registry → Knowledge Base.
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {showNewTicket && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newTicket.title.trim()) return;
                    const nextNum = 1039 + supportTickets.length;
                    setSupportTickets((prev) => [
                      {
                        id: `DS-${nextNum}`,
                        title: newTicket.title.trim(),
                        category: newTicket.category,
                        priority: newTicket.priority,
                        status: 'Open',
                        date: 'Dec 30, 2026',
                        site: newTicket.site,
                      },
                      ...prev,
                    ]);
                    setNewTicket({ title: '', category: 'Hardware / Gateway', priority: 'Medium', site: 'Digisailor Tech Park' });
                    setShowNewTicket(false);
                  }}
                  className="phase-card"
                  style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: 10, alignItems: 'end', background: '#f8fafc' }}
                >
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 600 }}>Subject</label>
                    <input
                      type="text"
                      required
                      placeholder="Describe the issue..."
                      value={newTicket.title}
                      onChange={(e) => setNewTicket({ ...newTicket, title: e.target.value })}
                      style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 600 }}>Category</label>
                    <select
                      value={newTicket.category}
                      onChange={(e) => setNewTicket({ ...newTicket, category: e.target.value })}
                      style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                    >
                      <option>Hardware / Gateway</option>
                      <option>Onboarding</option>
                      <option>Alarms &amp; Rules</option>
                      <option>Sensors</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 600 }}>Priority</label>
                    <select
                      value={newTicket.priority}
                      onChange={(e) => setNewTicket({ ...newTicket, priority: e.target.value })}
                      style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}
                    >
                      <option>High</option>
                      <option>Medium</option>
                      <option>Low</option>
                    </select>
                  </div>
                  <button type="submit" className="btn btn-primary">Submit Ticket</button>
                </form>
              )}

              <div className="phase-card" style={{ padding: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
                  <div style={{ fontWeight: 700, fontSize: 14.5 }}>
                    {supportView === 'overview' ? 'Recent Tickets' : 'All Support Tickets'}
                  </div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    {supportView === 'tickets' && (
                      <div className="filter-tabs">
                        {['All', 'Open', 'In Progress', 'Closed'].map((st) => (
                          <button
                            key={st}
                            type="button"
                            className={`filter-tab ${ticketFilter === st ? 'active' : ''}`}
                            onClick={() => setTicketFilter(st)}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    )}
                    {supportView === 'overview' && (
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ padding: '4px 10px', fontSize: 12 }}
                        onClick={() => setSupportView('tickets')}
                      >
                        View All →
                      </button>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {visibleTickets.map((t) => (
                    <div
                      key={t.id}
                      onClick={() => setSelectedTicket(t)}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 10,
                        padding: '10px 12px',
                        borderRadius: 8,
                        border: '1px solid var(--border)',
                        background: '#f8fafc',
                        cursor: 'pointer',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <span className="mono" style={{ fontWeight: 700, color: '#2563eb', fontSize: 12.5 }}>{t.id}</span>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 13 }}>{t.title}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t.category} • {t.site}</div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <span
                          className={`status-badge ${t.status === 'Open' ? 'info' : t.status === 'In Progress' ? 'warn' : 'online'}`}
                          style={{ fontSize: 11 }}
                        >
                          • {t.status}
                        </span>
                        <span className="mono" style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{t.date}</span>
                        {t.status !== 'Closed' && (
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{ padding: '3px 8px', fontSize: 11 }}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSupportTickets((prev) =>
                                prev.map((x) => (x.id === t.id ? { ...x, status: 'Closed' } : x))
                              );
                            }}
                          >
                            Close
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })()}
      </section>
    </div>
  );
}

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

export default function PlatformAdminView({ activeSubPage = 'customers' }) {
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

        {activeSubPage === 'customers' && selectedCustomer && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <button
                  type="button"
                  onClick={() => setSelectedCustomer(null)}
                  style={{ border: 'none', background: 'transparent', color: '#2563eb', fontWeight: 600, fontSize: 12.5, cursor: 'pointer', padding: 0, marginBottom: 4 }}
                >
                  ← All Customers
                </button>
                <div style={{ fontSize: 22, fontWeight: 800 }}>{selectedCustomer.name}</div>
              </div>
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
          </div>
        )}

        {activeSubPage === 'customers' && !selectedCustomer && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                {customers.length} customers total
              </span>
              <button type="button" className="btn btn-primary" onClick={() => setShowNewCustomer((v) => !v)}>
                + New Customer
              </button>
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
                  <label style={{ fontSize: 11, fontWeight: 600 }}>City / Address</label>
                  <input type="text" placeholder="Bengaluru, KA" value={newCustomer.address} onChange={(e) => setNewCustomer({ ...newCustomer, address: e.target.value })} style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }} />
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Plan</label>
                  <select value={newCustomer.plan} onChange={(e) => setNewCustomer({ ...newCustomer, plan: e.target.value })} style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12.5 }}>
                    <option>Enterprise</option>
                    <option>Multi-Site Pro</option>
                    <option>Standard</option>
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
                  <tr><th>CUSTOMER</th><th>EMAIL</th><th>PHONE</th><th>ADDRESS</th><th>SITES</th><th>PLAN</th><th>STATUS</th><th /></tr>
                </thead>
                <tbody>
                  {customers.filter((c) => !q || c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)).map((c) => (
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
                      <td style={{ fontSize: 12 }}>{c.email}</td>
                      <td className="mono" style={{ fontSize: 12 }}>{c.phone}</td>
                      <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{c.address}</td>
                      <td className="mono" style={{ fontWeight: 700 }}>{c.sites}</td>
                      <td>{c.plan}</td>
                      <td><span className="status-badge online">● {c.status}</span></td>
                      <td>
                        <button type="button" className="btn btn-outline" style={{ padding: '4px 10px', fontSize: 11.5 }} onClick={() => setSelectedCustomer(c)}>
                          View →
                        </button>
                      </td>
                    </tr>
                  ))}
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

        {activeSubPage === 'organizations' && (
          <table className="data-table">
            <thead>
              <tr><th>Org ID</th><th>Organization</th><th>Parent</th><th>Sites</th><th>Timezone</th><th>Status</th></tr>
            </thead>
            <tbody>
              {NEXREV_ORGANIZATIONS.filter((o) => !q || o.name.toLowerCase().includes(q)).map((o) => (
                <tr key={o.id}>
                  <td className="mono" style={{ fontWeight: 700 }}>{o.id}</td>
                  <td style={{ fontWeight: 600 }}>{o.name}</td>
                  <td>{o.parent}</td>
                  <td className="mono">{o.sites}</td>
                  <td className="mono">{o.timezone}</td>
                  <td><span className="status-badge online">● {o.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {activeSubPage === 'personas' && (
          <table className="data-table">
            <thead>
              <tr><th>Persona</th><th>Assigned Users</th><th>Permission Scope</th><th>MFA</th></tr>
            </thead>
            <tbody>
              {NEXREV_PERSONAS.filter((p) => !q || p.name.toLowerCase().includes(q)).map((p) => (
                <tr key={p.name}>
                  <td style={{ fontWeight: 700 }}><Shield size={13} style={{ marginRight: 6 }} />{p.name}</td>
                  <td className="mono">{p.users}</td>
                  <td>{p.scope}</td>
                  <td><span className="status-badge online">{p.mfa}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {activeSubPage === 'sensor-types' && (
          <table className="data-table">
            <thead>
              <tr><th>ID</th><th>Sensor Type</th><th>Device Categories</th><th>Signal</th><th>Range</th><th>Status</th></tr>
            </thead>
            <tbody>
              {NEXREV_SENSOR_TYPES.filter((s) => !q || s.name.toLowerCase().includes(q)).map((s) => (
                <tr key={s.id}>
                  <td className="mono" style={{ fontWeight: 700 }}>{s.id}</td>
                  <td style={{ fontWeight: 600 }}><Cpu size={13} style={{ marginRight: 6 }} />{s.name}</td>
                  <td className="mono">{s.category}</td>
                  <td className="mono">{s.signal}</td>
                  <td className="mono">{s.range}</td>
                  <td><span className="status-badge online">● {s.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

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
      </section>
    </div>
  );
}

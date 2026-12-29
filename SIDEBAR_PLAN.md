# Digisailor Smart BMS — Sidebar-by-Sidebar Demo Application Plan

**Goal:** Build an interactive, enterprise-grade **Smart BMS Command Centre & Product Showcase** with simulated facility telemetry, using 100% of the content, structure, and compliance guardrails from `Digisailor_Smart_BMS_Brochure_v2.pdf`.

---

## Global App Shell (Persistent Across All Views)
- **Left Sidebar:** Collapsible navigation grouped into *Operations*, *Intelligence*, *Platform*, and *Business Case*, with live badge counters (e.g., active alarms, pending AI recommendations).
- **Top Header Bar:**
  - Active Facility Switcher (switch between the **8 brochure verticals**: Factories, Hospitals, IT Parks, Hotels, Airports, Campuses, Warehouses, Data Centres — dynamically updates simulated telemetry).
  - Simulated Live Status (`Demo Mode • Simulated Telemetry`), last-updated ticker, and **Inject Anomaly** toggle for live client demos.
  - Quick CTA button: **Request Smart BMS Assessment**.

---

## Sidebar Modules (9 Views — Built One by One)

### 1. Command Centre & Overview *(Cover + Section 01)*
- **Brochure Content:** Brand positioning (*"AI-Powered Smart BMS — Intelligent buildings. Efficient operations."* / *"Monitor. Optimise. Connect."*), 10 Product Capability cards (clickable to jump to each module), and Target Verticals overview.
- **Simulated Data:** Site-wide KPI strip (`Total Load kW`, `Today's kWh`, `Solar Offset %`, `IAQ Score`, `Water Flow`, `Active Alarms`), live multi-system event feed, and quick-triage alarm table.

### 2. Energy Intelligence *(Section 02)*
- **Brochure Content:** Real-time energy monitoring (`kWh`, `kW`, demand, voltage, current, power factor), Cost & tariff analytics (by site/cost centre & tariff period), AI consumption insights (abnormal baseload, demand spikes, recurring patterns), Renewable integration (solar, grid import/export, battery), and *"Make energy visible and actionable."*
- **Simulated Data:** 24-hour load vs. baseline vs. solar generation chart, 3-phase meter telemetry table, cost-centre breakdown (`HVAC`, `Production`, `Lighting`, `IT/Data`, `Utilities`), peak-tariff comparison, and AI baseload anomaly cards with **Assign Action** workflow.

### 3. HVAC & Environment *(Section 03)*
- **Brochure Content:** HVAC plant monitoring (chillers, AHUs, fans, pumps, temp/pressure, alarms), Occupancy-led schedules, Indoor environmental quality (`Temp`, `Humidity`, `CO₂`), AI-assisted optimisation (setpoint/schedule recommendations), and **Engineering & Life-Safety Disclaimer**.
- **Simulated Data:** Chiller & AHU status matrix (supply/return temp, ΔT, pressure, VFD %, alarms), floor-by-floor IAQ & occupancy cards, occupancy-vs-schedule timeline, and AI Setpoint Recommendation queue with safe-limit validation.

### 4. Water & Utilities *(Section 04)*
- **Brochure Content:** Water intelligence (tank levels, flow, consumption trends, suspected leaks), Compressed air & steam (pressure, flow, industrial meters), Equipment health (pump/motor status, operating hours, condition signals), Alert & service workflows, and **Asset 360 & ESG 360** integration banners.
- **Simulated Data:** Tank level gauges (`%`, `kL`), night-flow leak detection alert, Compressed Air (`bar`, `CFM`) & Steam (`kg/hr`, `psi`) telemetry, Pump/Motor runtime & health table, and one-click Maintenance Work Order creation (Asset 360 / ESG 360 sync preview).

### 5. AI & Digital Twin *(Section 05)*
- **Brochure Content:** Digital twin visualisation (2D floor plan / optional 3D view), Anomaly detection, Forecasting & recommendations, Natural-language assistant (query authorised data & approved SOPs), plus **AI & Conceptual Visual Disclaimers**.
- **Simulated Data:** Interactive SVG floor plan with clickable zones and live equipment/alarm pins, 7-day demand forecast chart, and an interactive **Natural-Language Assistant** chat panel answering facility queries & retrieving approved SOPs.

### 6. Lighting, Space & Life-Safety *(Section 01 Modules)*
- **Brochure Content:** Smart lighting (schedules, occupancy-based control, lighting energy analytics), Occupancy & space (room/desk utilisation, occupancy trends, space insights), Fire & security integration (consolidated status & event visibility from approved interfaces; existing life-safety systems remain authoritative).
- **Simulated Data:** Zone lighting schedule & dimming matrix, room/desk utilisation breakdown, and read-only Fire & Security consolidated event log.

### 7. Retrofit & Architecture *(Section 06)*
- **Brochure Content:** *"Keep your infrastructure. Add intelligence."* 4-layer stack (Existing equipment → `BACnet`/`Modbus`/`KNX`/`OPC UA`/`MQTT` edge → Smart BMS platform → Dashboards & `Asset 360` / `ESG 360` / `ERP APIs`), On-prem/edge vs. Cloud/hybrid, Security & governance (RBAC, audit trails, network segmentation, secure APIs), and Retrofit validation.
- **Simulated Data:** Interactive 4-layer architecture diagram (click layers/protocols to inspect simulated device registry, register mappings, RBAC audit log, and API endpoints).

### 8. Business Value & Roadmap *(Section 07)*
- **Brochure Content:** *"Build a measurable energy-saving case."* Exact brochure baseline (`50,000 → 45,000 kWh/month`, `10%` reduction, `5,000 kWh/mo`, `60,000 kWh/yr`, `₹8/kWh` → `₹40,000/month`) + **Scenario Disclaimer**, and 4-step Implementation Roadmap (`01 Assess → 02 Connect → 03 Validate → 04 Expand`).
- **Simulated Data:** Interactive ROI & Baseline Calculator (defaulting to brochure numbers, adjustable for client's own facility) + interactive 4-phase rollout tracker.

### 9. Request Assessment & Demo Controls *(Closing CTA)*
- **Brochure Content:** *"Request a Smart BMS assessment — Discuss your facility, existing systems and improvement targets"* (`www.digisailor.com`, Product Overview / 2027).
- **Simulated Data:** Multi-step assessment scoping form (vertical, protocols, modules, baseline) + presentation controls.

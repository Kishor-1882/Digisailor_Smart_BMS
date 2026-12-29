# Digisailor Smart BMS — Website Content & Structure Specification

**Source Document:** `Digisailor_Smart_BMS_Brochure_v2.pdf` (Product Overview / 2027)  
**Purpose:** Complete inventory of all messaging, sections, feature points, technical specifications, illustrative metrics, CTAs, and compliance disclaimers to be represented on the Smart BMS website.

---

## 1. Brand & Visual Direction
- **Brand Name:** Digisailor (`digisAilor`)
- **Product Name:** AI-Powered Smart BMS (Smart Building Management System)
- **Website / Contact Reference:** `www.digisailor.com`
- **Core Taglines:**
  - *Intelligent buildings. Efficient operations.*
  - *Monitor. Optimise. Connect.*
- **Visual Theme (from brochure):**
  - Primary dark surface: Deep forest/charcoal green (used on cover & high-impact banners)
  - Accent green: Bright emerald/lime green (used for "AI-Powered", icons, progress bars, highlights)
  - Light surfaces: Clean white backgrounds with soft sage-green tinted cards
  - Imagery note: Any conceptual screens or AI-generated facility visuals must carry a clear caption/disclaimer (not presented as live customer screenshots unless replaced with real product UI).

---

## 2. Hero Section
- **Eyebrow:** `SMART BUILDING MANAGEMENT SYSTEM`
- **Headline:** `AI-Powered Smart BMS`
- **Subheadline:** `Intelligent buildings. Efficient operations.`
- **Value Statement:** `One platform for energy, HVAC, utilities, occupancy and facility operations.`
- **Pillar Strip:** `AI analytics | IoT retrofit | Digital twins | Central command centre`
- **Primary CTA:** `Request a Smart BMS assessment`
- **Secondary CTA (optional navigation):** `Explore Capabilities` / `View Architecture`

---

## 3. Target Verticals Strip / Audience
Show who the platform is designed for:
- Factories
- Hospitals
- IT Parks
- Hotels
- Airports
- Campuses
- Warehouses
- Data Centres

*(Note: Module availability depends on deployment scope.)*

---

## 4. Section 01 — Product Capabilities Overview
- **Section Eyebrow:** `01 / PRODUCT CAPABILITIES`
- **Headline:** `One platform. Connected facilities.`
- **Intro:** `Connect existing building infrastructure, monitor operational conditions and manage improvement opportunities from a unified dashboard.`
- **10 Capability Cards (Grid / Interactive Filterable Cards):**
  1. **Energy management** — Metering, demand, power factor, cost allocation and abnormal usage.
  2. **HVAC management** — Chillers, AHUs, ventilation, setpoints and operating schedules.
  3. **Water & utilities** — Water, steam, compressed air, gas and fuel consumption.
  4. **Smart lighting** — Schedules, occupancy-based control and lighting energy analytics.
  5. **Occupancy & space** — Room and desk utilisation, occupancy trends and space insights.
  6. **Indoor air quality** — Temperature, humidity, CO₂ and supported air-quality sensors.
  7. **Equipment monitoring** — Pumps, motors, generators, lifts and equipment alarms.
  8. **Renewable energy** — Solar generation, storage and grid import/export visibility.
  9. **Fire & security integration** — Consolidated status and event visibility from approved interfaces.
  10. **Digital twin & AI** — Visualise facility conditions, detect anomalies and prioritise actions.

---

## 5. Section 02 — Energy Intelligence
- **Section Eyebrow:** `02 / ENERGY INTELLIGENCE`
- **Headline:** `See where every unit of energy goes.`
- **Subheadline:** `Capture consumption at building, department and equipment level. Turn metering data into operational and financial decisions.`
- **4 Feature Points:**
  1. **Real-time energy monitoring** — Track kWh, kW, demand, voltage, current and power factor where meters expose these values.
  2. **Cost & tariff analytics** — Compare tariff periods, peak demand and cost by site or cost centre.
  3. **AI consumption insights** — Detect abnormal baseload, demand spikes and recurring consumption patterns.
  4. **Renewable integration** — Compare solar generation, grid consumption and battery performance where available.
- **Highlight Callout:** `Make energy visible and actionable.` — *Set baselines, monitor trends, assign actions and verify the impact of improvements.*

---

## 6. Section 03 — HVAC & Environment
- **Section Eyebrow:** `03 / HVAC & ENVIRONMENT`
- **Headline:** `Comfort with smarter control.`
- **Subheadline:** `Monitor HVAC equipment, indoor air quality and occupancy. Optimise operating schedules within approved engineering and comfort limits.`
- **4 Feature Points:**
  1. **HVAC plant monitoring** — Chiller, AHU, fan and pump status; temperature and pressure signals; alarms.
  2. **Occupancy-led schedules** — Match approved HVAC and lighting schedules to usage patterns.
  3. **Indoor environmental quality** — Monitor temperature, humidity, CO₂ and other supported measurements.
  4. **AI-assisted optimisation** — Recommend setpoint or schedule changes; validate comfort, safety and energy effects.
- **Required Engineering & Safety Note:**  
  *Control commands require compatible controllers, engineering approval, safe limits and commissioned interlocks. Existing life-safety systems remain authoritative.*

---

## 7. Section 04 — Water & Utility Management
- **Section Eyebrow:** `04 / WATER & UTILITY MANAGEMENT`
- **Headline:** `Manage resources. Reduce avoidable losses.`
- **Subheadline:** `Connect utility meters, flow sensors, tank levels and equipment signals to improve visibility across industrial and commercial facilities.`
- **4 Feature Points:**
  1. **Water intelligence** — Tank levels, flow, consumption trends and suspected leaks.
  2. **Compressed air & steam** — Track pressure, flow and consumption using suitable industrial meters.
  3. **Equipment health** — Monitor pump and motor status, operating hours and available condition signals.
  4. **Alert & service workflows** — Detect exceptions, notify teams and create maintenance tasks through integrations.
- **Ecosystem Integration Banner:** `Connect to Asset 360 and ESG 360.` — *Use equipment histories and measured resource data for maintenance and sustainability reporting.*

---

## 8. Section 05 — AI & Digital Twin
- **Section Eyebrow:** `05 / AI & DIGITAL TWIN`
- **Headline:** `A command centre for every facility.`
- **Subheadline:** `Bring building systems, IoT data, floor plans and AI-assisted analytics together in a shared operational view.`
- **4 Feature Points:**
  1. **Digital twin visualisation** — View floor plans, equipment, live signals and alarm locations in 2D or optional 3D.
  2. **Anomaly detection** — Identify unusual consumption, equipment behaviour or environmental trends.
  3. **Forecasting & recommendations** — Estimate demand trends and suggest energy-saving opportunities for review.
  4. **Natural-language assistant** — Query authorised building data and retrieve approved operating procedures.
- **Required AI & Visual Disclaimer:**  
  *AI requires suitable historical data, configured baselines and site validation. Recommendations do not independently override engineering or life-safety controls.*  
  *(If showing conceptual command-centre visuals, label as conceptual / not a live product screenshot.)*

---

## 9. Section 06 — Retrofit & Architecture
- **Section Eyebrow:** `06 / RETROFIT & ARCHITECTURE`
- **Headline:** `Keep your infrastructure. Add intelligence.`
- **Subheadline:** `Integrate compatible installed BMS, meters, sensors and automation controllers; add new hardware only where needed.`
- **4-Layer Architecture Stack Diagram:**
  1. **Existing equipment & sensors** — HVAC • meters • pumps • lighting • occupancy • existing BMS
  2. **Connectivity & edge integration** — `BACnet` / `Modbus` / `KNX` / `OPC UA` / `MQTT` via supported interfaces
  3. **Digisailor Smart BMS platform** — Device registry • time-series data • alarms • AI analytics • workflows
  4. **Facility dashboards & enterprise systems** — Command centre • mobile alerts • `Asset 360` • `ESG 360` • `ERP APIs`
- **4 Deployment & Governance Cards:**
  1. **On-premises / edge** — Local data processing and approved control interfaces.
  2. **Cloud / hybrid** — Multi-site analytics, dashboards and remote support.
  3. **Security & governance** — Role-based access, audit trails, network segmentation and secure APIs.
  4. **Retrofit validation** — Survey existing protocols, data points, network and commissioning requirements.
- **Compatibility Note:** *Protocol support and device compatibility are confirmed during site assessment.*

---

## 10. Section 07 — Business Value & Implementation Roadmap
- **Section Eyebrow:** `07 / BUSINESS VALUE & IMPLEMENTATION`
- **Headline:** `Build a measurable energy-saving case.`
- **Subheadline:** `Start with a baseline, validate one building or utility system, then expand using measured performance.`
- **Illustrative Energy Baseline & Scenario Widget / Visual:**
  - **10%** Illustrative reduction (`50,000 → 45,000 kWh/month`)
  - **5,000** kWh saved monthly (Baseline minus scenario)
  - **60,000** kWh saved annually (12 equal months assumed)
  - Comparison Bar: Baseline (`50,000`) vs. Optimised scenario (`45,000`)
  - **Required Scenario Disclaimer:** *Scenario only: 10% reduction from an assumed 50,000 kWh monthly baseline. At an illustrative ₹8/kWh variable energy charge, this equals ₹40,000/month before implementation and operating costs; actual tariffs, weather, occupancy and production affect results. Not a verified customer outcome or guaranteed saving.*
- **4-Step Implementation Roadmap:**
  - **01 Assess** — Survey infrastructure, data points and operating objectives.
  - **02 Connect** — Integrate selected meters, sensors and existing controllers.
  - **03 Validate** — Establish baseline, test alerts and review control safeguards.
  - **04 Expand** — Scale validated modules, track benefits and improve continuously.

---

## 11. Closing CTA & Footer
- **CTA Block:**
  - Headline: `Request a Smart BMS assessment`
  - Subtext: `Discuss your facility, existing systems and improvement targets.`
  - Link / Action: Form or contact trigger (`www.digisailor.com`)
- **Footer Elements:**
  - Brand: `DIGISAILOR / SMART BMS`
  - Website: `www.digisailor.com`
  - Product Overview Year: `2027`
  - Key Disclaimers: Module availability depends on deployment scope; AI/control guardrails; illustrative scenario notice.

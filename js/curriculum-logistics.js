// Optional Template mentioned in Specification Section 3 (Line 77):
// Supply Chain & Logistics (MITx SC0x–SC4x, ASCM CSCP/CPIM/CLTD, Rutgers, CSCMP SCPro)
const SUPPLY_CHAIN_TEMPLATE = {
  id: "supply-chain-logistics-template",
  title: "Supply Chain & Logistics Mastery",
  subtitle: "Synthesized from MITx MicroMasters (SC0x–SC4x), ASCM CSCP/CPIM/CLTD, Rutgers SCM, and CSCMP SCPro.",
  badge: "Optional Template",
  source: "imported",
  tags: ["10 Phases", "MITx SC0x–SC4x", "ASCM CSCP/CPIM/CLTD", "CSCMP SCPro"],
  phases: [
    {
      id: "sc-p1", number: 1, title: "Supply Chain Analytics & Foundations (SC0x)",
      description: "Deterministic optimization, probability, regression, and end-to-end value chain structure.",
      priority: "core", parallelGroup: null,
      nodes: [
        { id: "sc-p1-n1", title: "End-to-End Supply Chain Architecture", priority: "core", overview: "Understand material, information, and cash flows from Tier-N suppliers to end consumers.", keyPoints: ["SCOR model (Plan, Source, Make, Deliver, Return, Enable).", "Push vs. Pull decoupling points and postponement."], formulas: ["Cash-to-Cash Cycle = DIO + DSO - DPO"], resources: [{ label: "MITx Supply Chain MicroMasters", url: "https://micromasters.mit.edu/scm/" }] },
        { id: "sc-p1-n2", title: "Linear & Mixed-Integer Optimization", priority: "core", overview: "Formulate transportation, transshipment, and network facility location models.", keyPoints: ["Decision variables, objective function, capacity & flow-balance constraints.", "Sensitivity analysis & shadow prices."], formulas: ["Min Σ c_ij · x_ij  subject to supply & demand conservation"], resources: [{ label: "MITx Supply Chain MicroMasters", url: "https://micromasters.mit.edu/scm/" }] }
      ]
    },
    {
      id: "sc-p2", number: 2, title: "Demand Forecasting & S&OP (SC1x)",
      description: "Time-series forecasting, error metrics, and Sales & Operations Planning.",
      priority: "core", parallelGroup: null,
      nodes: [
        { id: "sc-p2-n1", title: "Exponential Smoothing & Holt-Winters", priority: "core", overview: "Model level, trend, and seasonality components in SKU-level demand.", keyPoints: ["Simple exponential smoothing, Holt's linear trend, Holt-Winters multiplicative/additive.", "Measure MAPE, RMSE, and tracking signal bias."], formulas: ["F_{t+1} = α·D_t + (1-α)·F_t", "RMSE = √(Σ e_t² / n)"], resources: [{ label: "MITx Supply Chain MicroMasters", url: "https://micromasters.mit.edu/scm/" }] },
        { id: "sc-p2-n2", title: "Sales & Operations Planning (S&OP / IBP)", priority: "core", overview: "Align demand plans, supply capacity, inventory targets, and financial budgets monthly.", keyPoints: ["5-step S&OP cadence from data gathering to executive sign-off.", "Aggregate planning: chase vs. level capacity strategies."], formulas: ["Capacity Utilization = Actual Output / Effective Capacity"], resources: [{ label: "ASCM — Supply Chain Standards", url: "https://www.ascm.org/" }] }
      ]
    },
    {
      id: "sc-p3", number: 3, title: "Inventory Management & Control (SC1x / CPIM)",
      description: "Parallel Branch 1 — EOQ, stochastic safety stock, Newsvendor, and multi-echelon policies.",
      priority: "core", parallelGroup: 1,
      nodes: [
        { id: "sc-p3-n1", title: "EOQ & Quantity Discounts", priority: "core", overview: "Balance fixed ordering/setup costs against annual holding costs.", keyPoints: ["Total relevant cost insensitivity near Q*.", "All-units vs. incremental discount checks."], formulas: ["EOQ = √(2 · D · S / H)", "H = i · c"], resources: [{ label: "MITx Supply Chain MicroMasters", url: "https://micromasters.mit.edu/scm/" }] },
        { id: "sc-p3-n2", title: "Safety Stock, CSL & Newsvendor", priority: "core", overview: "Protect service levels against demand and lead-time uncertainty.", keyPoints: ["Cycle Service Level (CSL) vs. Item Fill Rate (IFR).", "Critical fractile for single-period perishable/seasonal goods."], formulas: ["SS = z · σ_DL = z · √(L·σ_D² + D²·σ_L²)", "F(Q*) = C_u / (C_u + C_o)"], resources: [{ label: "ASCM — CPIM Body of Knowledge", url: "https://www.ascm.org/" }] }
      ]
    },
    {
      id: "sc-p4", number: 4, title: "Strategic Sourcing & Procurement",
      description: "Parallel Branch 1 — Kraljic matrix, TCO, supplier risk, and contract incentives.",
      priority: "core", parallelGroup: 1,
      nodes: [
        { id: "sc-p4-n1", title: "Kraljic Matrix & Total Cost of Ownership", priority: "core", overview: "Segment spend categories into Strategic, Bottleneck, Leverage, and Routine items.", keyPoints: ["Evaluate landed cost, duties, quality defects, working capital, and switching risk.", "Design buy-back, revenue-sharing, and quantity-flexibility contracts."], formulas: ["TCO = Unit Price + Freight + Duties + Quality Cost + Inventory Carrying"], resources: [{ label: "ASCM — CSCP Overview", url: "https://www.ascm.org/" }] }
      ]
    },
    {
      id: "sc-p5", number: 5, title: "Transportation, Freight & CLTD",
      description: "Mode selection, Incoterms, LTL/FTL routing, and Vehicle Routing Problems.",
      priority: "core", parallelGroup: null,
      nodes: [
        { id: "sc-p5-n1", title: "Modes, Incoterms & Routing (VRP)", priority: "core", overview: "Trade off freight cost, transit time, and inventory-in-transit carrying cost across air, ocean, rail, and road.", keyPoints: ["Incoterms 2020 risk/cost transfer (EXW, FOB, CIF, DDP).", "Clark-Wright savings heuristic and cross-docking consolidation."], formulas: ["Pipeline Inventory = D · Transit_Time"], resources: [{ label: "CSCMP — Supply Chain Resources", url: "https://cscmp.org/" }] }
      ]
    },
    {
      id: "sc-p6", number: 6, title: "Warehousing & Fulfillment Operations",
      description: "Warehouse layout, slotting, wave/batch picking, WMS, and automation ROI.",
      priority: "recommended", parallelGroup: null,
      nodes: [
        { id: "sc-p6-n1", title: "Slotting, Order Picking & WMS", priority: "recommended", overview: "Minimize picker travel time and maximize cube utilization inside distribution centers.", keyPoints: ["ABC Cube-per-Order Index (COI) slotting.", "Discrete vs. batch vs. zone vs. wave picking."], formulas: ["COI = Space Required / Order Pick Frequency"], resources: [{ label: "CSCMP — Supply Chain Resources", url: "https://cscmp.org/" }] }
      ]
    },
    {
      id: "sc-p7", number: 7, title: "Supply Chain Network Design (SC2x)",
      description: "Facility location, hub-and-spoke networks, and resilience vs. efficiency trade-offs.",
      priority: "core", parallelGroup: null,
      nodes: [
        { id: "sc-p7-n1", title: "Center of Gravity & MILP Facility Location", priority: "core", overview: "Optimize number, capacity, and geography of plants and DCs.", keyPoints: ["Risk pooling (Square Root Law of Inventory).", "Balancing outbound delivery SLA with fixed facility overhead."], formulas: ["I_new ≈ I_old · √(n_new / n_old)"], resources: [{ label: "MITx Supply Chain MicroMasters", url: "https://micromasters.mit.edu/scm/" }] }
      ]
    },
    {
      id: "sc-p8", number: 8, title: "Production Planning, Lean & ERP (CPIM)",
      description: "MPS, MRP explosion, Little's Law, Theory of Constraints, and Six Sigma.",
      priority: "recommended", parallelGroup: null,
      nodes: [
        { id: "sc-p8-n1", title: "MRP, Little's Law & Bottlenecks", priority: "recommended", overview: "Translate Master Production Schedules into time-phased BOM component orders.", keyPoints: ["Gross-to-net MRP explosion and Available-to-Promise (ATP).", "Little's Law WIP = Throughput × Lead Time."], formulas: ["L = λ · W   (Little's Law)"], resources: [{ label: "ASCM — CPIM Body of Knowledge", url: "https://www.ascm.org/" }] }
      ]
    },
    {
      id: "sc-p9", number: 9, title: "Supply Chain Dynamics & Global Trade (SC3x)",
      description: "Bullwhip effect, customs, risk mitigation, and financial valuation.",
      priority: "recommended", parallelGroup: null,
      nodes: [
        { id: "sc-p9-n1", title: "Bullwhip Effect & Global Resilience", priority: "recommended", overview: "Control order variance amplification across multi-tier supply chains.", keyPoints: ["Causes: demand signal processing, order batching, price promotions, shortage gaming.", "Remedies: POS sharing, EDLP, VMI, dual-sourcing."], formulas: ["Bullwhip Ratio = Var(Orders) / Var(Demand) ≥ 1"], resources: [{ label: "MITx Supply Chain MicroMasters", url: "https://micromasters.mit.edu/scm/" }] }
      ]
    },
    {
      id: "sc-p10", number: 10, title: "Supply Chain Technology, AI & Sustainability (SC4x)",
      description: "Control towers, IoT visibility, ML forecasting, and Scope 3 decarbonization.",
      priority: "specialization", parallelGroup: null,
      nodes: [
        { id: "sc-p10-n1", title: "Digital Twins, Control Towers & Scope 3", priority: "specialization", overview: "Deploy real-time supply visibility, ML demand sensing, and circular/low-carbon logistics.", keyPoints: ["End-to-end event exception management.", "GHG Protocol Scope 3 upstream/downstream freight emissions."], formulas: ["Freight CO₂e = Ton-km × Emission Factor"], resources: [{ label: "MITx Supply Chain MicroMasters", url: "https://micromasters.mit.edu/scm/" }] }
      ]
    }
  ],
  careerTracks: [
    { id: "sc-t1", title: "Supply Chain Planner & S&OP Analyst", badge: "Demand · Inventory", description: "Forecasting, safety stock optimization, and monthly S&OP execution.", focusAreas: "SC1x, CPIM, Inventory & Forecasting", tools: "SAP IBP, Kinaxis, Blue Yonder, Python/SQL", roles: "Demand Planner, Inventory Analyst, S&OP Lead", phaseIds: ["sc-p1", "sc-p2", "sc-p3", "sc-p8"] },
    { id: "sc-t2", title: "Logistics & Transportation Manager", badge: "Freight · Warehousing", description: "Freight procurement, carrier management, WMS, and DC network execution.", focusAreas: "CLTD, Routing, Warehousing, Network Design", tools: "TMS, WMS, Manhattan, Oracle Transportation", roles: "Logistics Manager, Transportation Lead, DC Director", phaseIds: ["sc-p5", "sc-p6", "sc-p7", "sc-p9"] }
  ],
  studyStages: [
    { id: "sc-st1", title: "Stage 1: Quantitative Core", timeframe: "Weeks 1–4", description: "Analytics, forecasting, and EOQ/safety stock.", items: [{ id: "sc-i1", text: "Master MILP formulation, Holt-Winters forecasting, and EOQ + Newsvendor formulas." }] },
    { id: "sc-st2", title: "Stage 2: Execution & Network", timeframe: "Weeks 5–8", description: "Sourcing, freight, warehousing, and network design.", items: [{ id: "sc-i2", text: "Analyze multi-DC Square Root Law risk pooling and Incoterms 2020 cost splits." }] },
    { id: "sc-st3", title: "Stage 3: Dynamics & Tech", timeframe: "Weeks 9–10", description: "Bullwhip mitigation, ERP, and Scope 3 sustainability.", items: [{ id: "sc-i3", text: "Evaluate bullwhip root causes and build a control-tower KPI scorecard." }] }
  ],
  cheatSheet: [
    { id: "sc-cs1", category: "Inventory", title: "EOQ & Safety Stock", formula: "EOQ = √(2DS/H)   |   SS = z·√(L·σ_D² + D²·σ_L²)", notes: "Check total cost indifference near EOQ.", phaseId: "sc-p3" },
    { id: "sc-cs2", category: "Operations", title: "Little's Law & Risk Pooling", formula: "L = λ·W   |   I_pooled = I_1 · √(n₂/n₁)", notes: "Consolidating DCs cuts cycle + safety stock by √n.", phaseId: "sc-p7" }
  ]
};
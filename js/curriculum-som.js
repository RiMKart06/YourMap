const FEATURED_CURRICULUM = {
  id: "strength-of-materials",
  title: "Strength of Materials (Mechanics of Materials)",
  subtitle: "Universal engineering curriculum synthesized from MIT OCW 2.001 / 2.002, NPTEL Mechanical Engineering, R.C. Hibbeler, and Beer & Johnston.",
  badge: "Featured Curriculum",
  source: "curated",
  tags: ["10 Phases + Spec", "50 Sub-Topics", "MIT OCW 2.001/2.002", "NPTEL", "Hibbeler", "Beer & Johnston"],
  phases: SOM_PHASES,
  careerTracks: [
    {
      id: "track-structural",
      title: "Structural & Civil Engineering",
      badge: "Buildings · Bridges · Infrastructure",
      description: "Focuses on determinate and indeterminate beams, frame shear/moment paths, composite girders, and buckling of steel & concrete columns.",
      focusAreas: "SFD/BMD, Flexure & Shear Flow, Deflection, Column Buckling",
      tools: "ETABS, SAP2000, STAAD.Pro, AISC 360 / Eurocode 3",
      roles: "Structural Engineer, Bridge Engineer, Facade Engineer",
      phaseIds: ["som-p1", "som-p2", "som-p3", "som-p5", "som-p6", "som-p9", "som-p11"]
    },
    {
      id: "track-machine",
      title: "Mechanical & Machine Design",
      badge: "Powertrain · Robotics · Industrial",
      description: "Centers on power-transmitting shafts, springs, combined bending + torsion, pressure vessels, yield criteria, and cyclic fatigue life.",
      focusAreas: "Torsion, Combined Loading, Pressure Vessels, Von Mises & Fatigue",
      tools: "SolidWorks Simulation, ANSYS, Shigley / ASME BPV Code",
      roles: "Mechanical Design Engineer, Drivetrain Engineer, Robotics Hardware Lead",
      phaseIds: ["som-p1", "som-p2", "som-p4", "som-p7", "som-p8", "som-p10", "som-p11"]
    },
    {
      id: "track-aerospace",
      title: "Aerospace Structures",
      badge: "Airframes · Launch Vehicles · UAVs",
      description: "Prioritizes minimum-weight thin-walled beams, shear center, energy methods, thin pressure shells, buckling stability, and fracture toughness.",
      focusAreas: "Torsion, Shear Center, Castigliano, Pressure Vessels, Buckling, LEFM",
      tools: "NASTRAN, Patran, Abaqus, Bruhn / MMPDS",
      roles: "Airframe Stress Analyst, Spacecraft Structures Engineer",
      phaseIds: ["som-p4", "som-p5", "som-p6", "som-p7", "som-p8", "som-p9", "som-p10", "som-p11"]
    },
    {
      id: "track-fea",
      title: "FEA & Computational Mechanics",
      badge: "Simulation · Digital Twins · CAE",
      description: "Connects constitutive elasticity, stress invariants, energy theorems, and stability eigenvalues to verified multi-physics finite element models.",
      focusAreas: "Elastic Constants, Energy Theorems, Stress Transformation, Von Mises, FEA",
      tools: "ANSYS Mechanical, Abaqus, COMSOL, CalculiX, Python/NumPy",
      roles: "CAE Analyst, Simulation Engineer, Computational Mechanics Developer",
      phaseIds: ["som-p1", "som-p6", "som-p7", "som-p8", "som-p9", "som-p10", "som-p11"]
    },
    {
      id: "track-materials",
      title: "Materials & Failure Analysis",
      badge: "Forensics · Metallurgy · Reliability",
      description: "Emphasizes stress-strain curves, strain rosettes, theories of failure, stress concentration, S-N fatigue, and LEFM crack propagation.",
      focusAreas: "Stress-Strain Curves, Rosettes, Failure Theories, Fatigue & LEFM",
      tools: "Instron Testing, DIC, SEM Fractography, ASTM E399/E8",
      roles: "Failure Analysis Engineer, Structural Integrity Engineer, Reliability Lead",
      phaseIds: ["som-p1", "som-p7", "som-p8", "som-p10", "som-p11"]
    }
  ],
  studyStages: [
    {
      id: "som-stage-1",
      title: "Stage 1: Foundations & Internal Forces",
      timeframe: "Weeks 1–3 · Phases 1–4",
      description: "Build unshakeable free-body diagram discipline, constitutive laws, axial compatibility, SFD/BMD speed, and shaft torsion.",
      items: [
        { id: "som-s1-1", text: "Solve 15+ problems converting between E, G, K, ν and computing thermal + indeterminate axial reactions." },
        { id: "som-s1-2", text: "Draw SFD and BMD for simply supported, cantilever, and overhanging beams with point, UDL, and UVL loads without algebraic errors." },
        { id: "som-s1-3", text: "Master circular shaft sizing combining τ_allow and θ_allow constraints, plus shafts in series/parallel." }
      ]
    },
    {
      id: "som-stage-2",
      title: "Stage 2: Beam Stresses, Deflection & Mohr's Circle",
      timeframe: "Weeks 4–7 · Phases 5–7",
      description: "Connect internal bending moments and shears to 3D stress distributions, elastic curve integration, and principal stress states.",
      items: [
        { id: "som-s2-1", text: "Compute composite centroid and I_NA for I/T/C sections and locate peak bending and transverse shear τ = VQ/(Ib)." },
        { id: "som-s2-2", text: "Practice Macaulay's method, Moment-Area theorems, and Castigliano's dummy-load theorem on mixed beam loadings." },
        { id: "som-s2-3", text: "Sketch Mohr's Circle from (σ_x, σ_y, τ_xy) in under 2 minutes and verify 3D τ_abs,max including σ₃ = 0." }
      ]
    },
    {
      id: "som-stage-3",
      title: "Stage 3: Failure, Buckling & Advanced Mechanics",
      timeframe: "Weeks 8–10 · Phases 8–11",
      description: "Synthesize multiaxial failure criteria, vessel stresses, buckling stability, fatigue life, and fracture toughness for real design.",
      items: [
        { id: "som-s3-1", text: "Compare Rankine, Tresca, and von Mises safety factors on a combined bending + torsion + pressure vessel case." },
        { id: "som-s3-2", text: "Verify slenderness ratio λ > λ_cr before applying Euler's buckling load, and practice Rankine-Gordon + Secant checks." },
        { id: "som-s3-3", text: "Complete a capstone check combining Goodman fatigue, K_Ic fracture toughness, and a hand-verified 1D/2D FEA sanity benchmark." }
      ]
    }
  ],
  cheatSheet: [
    { id: "som-cs-1", category: "Phase 1 · Elasticity", title: "Elastic Constant Identities", formula: "E = 2G(1 + ν) = 3K(1 - 2ν) = 9KG / (3K + G)", notes: "Valid for homogeneous, isotropic, linear-elastic solids.", phaseId: "som-p1" },
    { id: "som-cs-2", category: "Phase 1–2 · Axial & Thermal", title: "Axial & Thermal Deformation", formula: "δ = PL / (AE) + α·ΔT·L   |   δ_taper = 4PL / (πE d₁d₂)", notes: "Set net δ = 0 between rigid walls; watch compressive sign on heating.", phaseId: "som-p2" },
    { id: "som-cs-3", category: "Phase 3 · Beams", title: "Load–Shear–Moment Calculus", formula: "dV/dx = -w(x)   |   dM/dx = V(x)   |   M_max at V = 0", notes: "Area under SFD = ΔM; moment couple causes jump in BMD only.", phaseId: "som-p3" },
    { id: "som-cs-4", category: "Phase 4 · Torsion", title: "Pure Torsion & Power", formula: "T/J = τ/r = Gθ/L   |   P = 2πNT/60   |   J = πd⁴/32", notes: "θ in radians! Helical spring: δ = 8PD³n / (Gd⁴).", phaseId: "som-p4" },
    { id: "som-cs-5", category: "Phase 5 · Bending", title: "Flexure & Transverse Shear", formula: "M/I = σ/y = E/R   |   τ = VQ/(Ib)   |   I = I_c + Ad²", notes: "Rectangle τ_max = 1.5(V/A); Circle τ_max = (4/3)(V/A).", phaseId: "som-p5" },
    { id: "som-cs-6", category: "Phase 6 · Deflection", title: "Beam Elastic Curve & Energy", formula: "EI y'' = M(x)   |   δ_i = ∂U/∂P_i = ∫ (M/EI)(∂M/∂P_i) dx", notes: "SS center P: PL³/48EI; SS full UDL: 5wL⁴/384EI; Cantilever tip P: PL³/3EI.", phaseId: "som-p6" },
    { id: "som-cs-7", category: "Phase 7 · Mohr's Circle", title: "Principal Stresses & 3D Shear", formula: "σ_1,2 = (σ_x+σ_y)/2 ± √[((σ_x-σ_y)/2)² + τ_xy²]", notes: "Always check σ₃ = 0 for τ_abs,max = max(|σ₁-σ₂|, |σ₁|, |σ₂|)/2.", phaseId: "som-p7" },
    { id: "som-cs-8", category: "Phase 8 · Pressure & Failure", title: "Thin Vessels & Von Mises", formula: "σ_h = pr/t, σ_l = pr/2t   |   σ_vm = √(σ₁² - σ₁σ₂ + σ₂²)", notes: "Equivalent shaft moments: M_eq = ½(M + √(M²+T²)), T_eq = √(M²+T²).", phaseId: "som-p8" },
    { id: "som-cs-9", category: "Phase 9 · Buckling", title: "Euler & Rankine Columns", formula: "P_cr = π²EI_min / (K·L)²   |   1/P_R = 1/P_c + 1/P_E", notes: "K: Pin-Pin=1, Fix-Free=2, Fix-Pin=0.7, Fix-Fix=0.5. Always use I_min!", phaseId: "som-p9" },
    { id: "som-cs-10", category: "Phase 10 · Fatigue & LEFM", title: "Goodman Fatigue & Fracture", formula: "σ_a/S_e + σ_m/S_u = 1/n   |   K_I = Y·σ·√(πa) ≤ K_Ic", notes: "Winkler-Bach curved beam: σ = M(R_n - r)/(A·e·r).", phaseId: "som-p10" }
  ]
};
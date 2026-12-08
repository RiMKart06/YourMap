const SOM_RESOURCES = {
  mit1: { label: "MIT OCW 2.001 — Mechanics & Materials I", url: "https://ocw.mit.edu/courses/2-001-mechanics-materials-i-fall-2006/" },
  mit2: { label: "MIT OCW 2.002 — Mechanics & Materials II", url: "https://ocw.mit.edu/courses/2-002-mechanics-and-materials-ii-spring-2004/" },
  nptel: { label: "NPTEL — Strength of Materials (IIT Roorkee)", url: "https://archive.nptel.ac.in/courses/112/107/112107146/" },
  map: { label: "Mechanics Map — Open Engineering Textbook", url: "https://mechanicsmap.psu.edu/" }
};

const SOM_PHASES = [
  {
    id: "som-p1",
    number: 1,
    title: "Simple Stress & Strain",
    description: "Foundational concepts of internal force intensity, material constitutive response, design safety, and thermal effects.",
    priority: "core",
    parallelGroup: null,
    nodes: [
      {
        id: "som-p1-n1",
        title: "Normal & Shear Stress",
        priority: "core",
        overview: "Stress measures the intensity of internal resisting forces distributed over an internal section area. Normal stress acts perpendicular to the cut plane, while shear stress acts tangential to the plane.",
        keyPoints: [
          "Use the Method of Sections to expose internal axial force (P) and shear force (V) in static equilibrium.",
          "Distinguish uniaxial normal stress (σ = P/A), average direct shear stress (τ = V/A), and bearing stress on projected contact areas.",
          "Identify single shear (1 shear plane) vs. double shear (2 shear planes, V = P/2 per plane) in bolted and pinned joints.",
          "Ensure unit consistency: 1 MPa = 1 N/mm² = 10⁶ Pa; 1 GPa = 10³ MPa."
        ],
        formulas: ["σ = P / A   (Average Normal Stress)", "τ_avg = V / A   (Direct Shear Stress)", "σ_b = P / (t · d)   (Projected Bearing Stress)"],
        resources: [SOM_RESOURCES.mit1, SOM_RESOURCES.nptel, SOM_RESOURCES.map]
      },
      {
        id: "som-p1-n2",
        title: "Hooke's Law & Stress-Strain Curve",
        priority: "core",
        overview: "Uniaxial tensile tests reveal elastic stiffness, yield strength, ultimate tensile strength, ductility, and toughness across ductile and brittle engineering materials.",
        keyPoints: [
          "Locate the proportional limit, elastic limit, upper/lower yield points, strain hardening region, necking, and fracture point.",
          "Apply the 0.2% offset method to define yield strength for alloys without a sharp yield plateau (e.g., aluminum).",
          "Distinguish engineering stress-strain (original area A₀) from true stress-strain (instantaneous area A).",
          "Calculate modulus of resilience (area under elastic curve) and modulus of toughness (total area to fracture)."
        ],
        formulas: ["ε = ΔL / L₀   (Axial Strain)", "σ = E · ε   (Hooke's Law in Linear Elastic Range)", "U_r = σ_y² / (2E)   (Modulus of Resilience)"],
        resources: [SOM_RESOURCES.mit1, SOM_RESOURCES.map]
      },
      {
        id: "som-p1-n3",
        title: "Elastic Constants (E, G, K, ν)",
        priority: "core",
        overview: "Isotropic linear-elastic materials are fully characterized by any two independent constants among Young's modulus (E), shear modulus (G), bulk modulus (K), and Poisson's ratio (ν).",
        keyPoints: [
          "Young's modulus (E) governs axial stiffness; Shear modulus (G) governs angular distortion γ = τ/G.",
          "Poisson's ratio ν = −ε_lateral / ε_axial ranges theoretically from −1 to 0.5 (most metals ~0.25–0.35; incompressible rubber ≈ 0.5).",
          "Bulk modulus (K) relates hydrostatic pressure to volumetric strain (ε_v = ε_x + ε_y + ε_z).",
          "Convert fluidly between E, G, K, and ν using exact elasticity identities."
        ],
        formulas: ["E = 2G(1 + ν) = 3K(1 - 2ν)", "E = (9KG) / (3K + G)", "ε_v = ΔV / V = (σ_x + σ_y + σ_z)(1 - 2ν) / E"],
        resources: [SOM_RESOURCES.nptel, SOM_RESOURCES.mit1]
      },
      {
        id: "som-p1-n4",
        title: "Factor of Safety",
        priority: "core",
        overview: "Factor of safety provides design margin against material scatter, load uncertainty, manufacturing tolerances, and environmental degradation.",
        keyPoints: [
          "Define FS = Failure Load / Allowable Load = σ_fail / σ_allow.",
          "Use yield strength (σ_y) as the failure basis for ductile materials and ultimate strength (σ_u) for brittle materials.",
          "Recognize load-resistance factor design (LRFD) vs. allowable stress design (ASD).",
          "Never multiply factors of safety linearly over non-linear buckling or fatigue formulas without verifying failure mode."
        ],
        formulas: ["FS = σ_failure / σ_allowable", "A_required ≥ P / (σ_failure / FS)"],
        resources: [SOM_RESOURCES.map, SOM_RESOURCES.mit1]
      },
      {
        id: "som-p1-n5",
        title: "Thermal Stress & Strain",
        priority: "core",
        overview: "Temperature changes induce free thermal expansion or contraction; when geometric constraints block that expansion, substantial internal thermal stresses develop.",
        keyPoints: [
          "Unconstrained bodies experience thermal strain ε_T = α·ΔT with zero thermal stress.",
          "Fully rigid constraints enforce compatibility ΔL_total = ΔL_thermal + ΔL_mechanical = 0.",
          "Heating a constrained bar induces compressive stress; cooling induces tensile stress.",
          "Analyze compound bars of dissimilar metals (e.g., brass + steel) using equilibrium plus equal net elongation."
        ],
        formulas: ["δ_T = α · ΔT · L", "σ_T = -E · α · ΔT   (Fully Constrained Bar)", "δ_net = α·ΔT·L + (P·L)/(A·E)"],
        resources: [SOM_RESOURCES.nptel, SOM_RESOURCES.map]
      }
    ]
  },
  {
    id: "som-p2",
    number: 2,
    title: "Axial Loading & Deformation",
    description: "Elongation of uniform, stepped, tapered, and statically indeterminate bars, plus strain energy and impact loading.",
    priority: "core",
    parallelGroup: null,
    nodes: [
      {
        id: "som-p2-n1",
        title: "Uniform & Tapered Bars (δ = PL/AE)",
        priority: "core",
        overview: "Integrate axial strain along members whose cross-sectional area, modulus, or internal axial force varies along the length.",
        keyPoints: [
          "Split stepped bars into uniform segments and sum δ_i = P_i L_i / (A_i E_i) respecting tensile (+) vs. compressive (−) signs.",
          "Integrate δ = ∫ (P(x) / (A(x)E)) dx for linearly tapered circular or rectangular bars and self-weight elongation.",
          "Note that a uniform bar hanging under its own weight W = γAL elongates by δ = WL / (2AE) = γL² / (2E), half of an end-loaded bar.",
          "Remember Saint-Venant's principle: stress distributions become uniform ~1 member-width away from concentrated loads."
        ],
        formulas: ["δ = Σ (P_i · L_i) / (A_i · E_i)", "δ_taper_circ = (4 · P · L) / (π · E · d₁ · d₂)", "δ_self_weight = γ · L² / (2E)"],
        resources: [SOM_RESOURCES.mit1, SOM_RESOURCES.nptel]
      },
      {
        id: "som-p2-n2",
        title: "Superposition",
        priority: "core",
        overview: "Under small deformations and linear-elastic behavior, total displacement or stress under combined loads equals the algebraic sum of individual load responses.",
        keyPoints: [
          "Verify both linearity conditions: linear material law (Hooke's law) and small deflections (no geometric nonlinearity).",
          "Decompose complex multi-load axial problems into simple unit cases.",
          "Avoid superposition in post-yield plasticity, contact gap closing, or large-deflection beam-columns."
        ],
        formulas: ["δ_total = δ(Load 1) + δ(Load 2) + ... + δ(Thermal)"],
        resources: [SOM_RESOURCES.map, SOM_RESOURCES.mit1]
      },
      {
        id: "som-p2-n3",
        title: "Statically Indeterminate Axial Members",
        priority: "core",
        overview: "When unknown reactions outnumber static equilibrium equations, supplement equilibrium with geometric compatibility equations and force-deformation relations.",
        keyPoints: [
          "Step 1: Write all independent equilibrium equations (e.g., ΣF_x = 0).",
          "Step 2: Write compatibility constraints (fixed wall gap = 0, rigid bar rotation θ = δ₁/L₁ = δ₂/L₂).",
          "Step 3: Substitute δ = PL/AE (force method) and solve simultaneously for redundant reactions.",
          "Alternatively use the Force-Superposition method by removing a redundant support and enforcing Δ_redundant = 0."
        ],
        formulas: ["ΣF_x = 0   &   δ_AC + δ_CB = 0   (Fixed-Fixed Bar)", "R_A = P · b / L ,  R_B = P · a / L   (Uniform Bar)"],
        resources: [SOM_RESOURCES.mit1, SOM_RESOURCES.nptel]
      },
      {
        id: "som-p2-n4",
        title: "Composite Bars (Series/Parallel)",
        priority: "core",
        overview: "Combine two or more materials acting in series (shared force, additive deflection) or parallel (shared deflection, shared load) to optimize stiffness and weight.",
        keyPoints: [
          "Parallel composite (e.g., steel core inside copper sleeve): ε₁ = ε₂ ⇒ σ₁/E₁ = σ₂/E₂, and P = P₁ + P₂.",
          "Series composite: P₁ = P₂ = P, and δ_total = δ₁ + δ₂.",
          "Analyze bolt-and-sleeve assemblies during tightening (nut advance = δ_bolt + δ_sleeve)."
        ],
        formulas: ["Parallel: P = σ₁A₁ + σ₂A₂,  σ₁/E₁ = σ₂/E₂", "k_eq_parallel = k₁ + k₂   |   1/k_eq_series = 1/k₁ + 1/k₂"],
        resources: [SOM_RESOURCES.nptel, SOM_RESOURCES.map]
      },
      {
        id: "som-p2-n5",
        title: "Strain Energy & Impact Loading",
        priority: "core",
        overview: "Elastic deformation stores recoverable strain energy U; sudden or falling impact loads amplify peak dynamic stresses compared to static loading.",
        keyPoints: [
          "Calculate axial strain energy U = ∫ (P² / 2AE) dx and strain energy density u = σ² / (2E).",
          "Model a mass dropped from height h onto a collar using conservation of energy: W(h + δ_max) = ½ k δ_max².",
          "Note the sudden-load limit (h = 0): impact factor equals 2, doubling peak instantaneous stress and deflection.",
          "Design energy-absorbing members with uniform cross-section (stepped reductions concentrate stress and drop capacity)."
        ],
        formulas: ["U = P²L / (2AE) = (σ² / 2E) · Volume", "σ_max = σ_st · [1 + √(1 + 2h / δ_st)]"],
        resources: [SOM_RESOURCES.nptel, SOM_RESOURCES.mit1]
      }
    ]
  },
  {
    id: "som-p3",
    number: 3,
    title: "Shear Force & Bending Moment (SFD & BMD)",
    description: "Parallel Branch 1 — Internal shear and bending moment variations across determinate beams.",
    priority: "core",
    parallelGroup: 1,
    nodes: [
      {
        id: "som-p3-n1",
        title: "Beam Supports & Reactions",
        priority: "core",
        overview: "Classify determinate beams (simply supported, cantilever, overhanging) and compute support reactions accurately before cutting internal sections.",
        keyPoints: [
          "Model support idealizations: roller (1 normal force), pin/hinge (2 orthogonal forces), fixed wall (2 forces + 1 moment).",
          "Identify internal hinges (M = 0) in compound beams to split equilibrium into manageable free-body sub-diagrams.",
          "Check static determinacy: r = 3 + c (where c is number of internal hinge release equations)."
        ],
        formulas: ["ΣF_x = 0,   ΣF_y = 0,   ΣM_z = 0"],
        resources: [SOM_RESOURCES.map, SOM_RESOURCES.mit1]
      },
      {
        id: "som-p3-n2",
        title: "Point / UDL / UVL Loading",
        priority: "core",
        overview: "Represent concentrated loads, couples, uniformly distributed loads (UDL), and uniformly varying loads (UVL) cleanly in internal equilibrium cuts.",
        keyPoints: [
          "Use standard sign convention: upward left shear (+V) and sagging moment (concave up, +M).",
          "For UDL (w), cut before replacing with equivalent resultant w·x at centroid x/2.",
          "For triangular UVL (0 to w₀), resultant over x is ½ w(x)·x located at x/3 from the heavy end.",
          "Account for concentrated external moments M₀ as step jumps in BMD with zero effect on SFD."
        ],
        formulas: ["UDL Resultant: W = w · L at L/2", "Triangular UVL Resultant: W = ½ · w₀ · L at L/3 from peak"],
        resources: [SOM_RESOURCES.nptel, SOM_RESOURCES.map]
      },
      {
        id: "som-p3-n3",
        title: "Differential Relations (dV/dx = -w, dM/dx = V)",
        priority: "core",
        overview: "Differential equilibrium of an infinitesimal beam slice connects distributed load intensity, shear force, and bending moment via slope and area rules.",
        keyPoints: [
          "Slope of SFD equals −w(x) (downward load gives negative slope); change in V equals negative area under load curve.",
          "Slope of BMD equals shear force V(x); change in M equals area under the SFD between two points.",
          "Concentrated force P creates a jump of P in SFD and a kink in BMD slope; moment M₀ creates a jump in BMD.",
          "Local extrema of bending moment occur where V(x) = 0 or changes sign."
        ],
        formulas: ["dV / dx = -w(x)   ⇒   ΔV = -∫ w(x) dx", "dM / dx = V(x)   ⇒   ΔM = ∫ V(x) dx"],
        resources: [SOM_RESOURCES.mit1, SOM_RESOURCES.map]
      },
      {
        id: "som-p3-n4",
        title: "SFD / BMD Construction",
        priority: "core",
        overview: "Construct fast, error-checked Shear Force and Bending Moment Diagrams using graphical integration alongside analytical piecewise equations.",
        keyPoints: [
          "Recognize polynomial degree progression: point load → constant V → linear M; UDL → linear V → parabolic M; UVL → parabolic V → cubic M.",
          "Sketch parabolic curvature properly: downward UDL produces concave-downward BMD parabolas.",
          "Verify boundary closure: M and V must return to zero (or applied reaction/couple) at beam ends.",
          "Memorize canonical benchmarks: simply supported central P (M_max = PL/4) and full UDL (M_max = wL²/8)."
        ],
        formulas: ["SS Beam, Center Point Load: M_max = P·L / 4", "SS Beam, Full UDL: M_max = w·L² / 8", "Cantilever, Tip Load: M_max = -P·L"],
        resources: [SOM_RESOURCES.mit1, SOM_RESOURCES.nptel]
      },
      {
        id: "som-p3-n5",
        title: "Point of Contraflexure & Max Bending Moment",
        priority: "core",
        overview: "Locate points of contraflexure (inflection points where bending moment crosses zero and curvature reverses) and critical absolute peak moments for beam sizing.",
        keyPoints: [
          "In overhanging beams, bending moment transitions from sagging (+M) in the span to hogging (−M) over the support.",
          "Set M(x) = 0 to locate points of contraflexure — vital for placing welded/bolted splices or rebar cutoffs.",
          "Check all zero-shear crossings, concentrated load points, and fixed/overhanging supports to find |M|_max."
        ],
        formulas: ["Point of Contraflexure: M(x) = 0  (and d²y/dx² = 0)", "Max Moment Condition: V(x) = dM/dx = 0"],
        resources: [SOM_RESOURCES.nptel, SOM_RESOURCES.map]
      }
    ]
  },
  {
    id: "som-p4",
    number: 4,
    title: "Torsion of Circular Shafts",
    description: "Parallel Branch 1 — Torsional shear stress, angle of twist, shaft power transmission, and helical springs.",
    priority: "core",
    parallelGroup: 1,
    nodes: [
      {
        id: "som-p4-n1",
        title: "Pure Torsion Equation (T/J = τ/r = Gθ/L)",
        priority: "core",
        overview: "Derive and apply the circular shaft torsion equation assuming plane circular cross-sections remain plane and radial lines remain straight.",
        keyPoints: [
          "Shear strain varies linearly from zero at the shaft centerline to γ_max = Rθ/L at the outer radius.",
          "In the linear-elastic range, shear stress varies linearly τ(r) = T·r / J.",
          "Angle of twist θ must always be computed in radians (convert degrees via π/180).",
          "Remember: circular symmetry prevents warping; non-circular shafts require St. Venant torsion or membrane analogy."
        ],
        formulas: ["T / J = τ / r = G · θ / L", "θ = (T · L) / (G · J)   [radians]"],
        resources: [SOM_RESOURCES.mit1, SOM_RESOURCES.nptel]
      },
      {
        id: "som-p4-n2",
        title: "Solid vs. Hollow Shafts & Polar Moment (J)",
        priority: "core",
        overview: "Compare torsional strength-to-weight efficiency of solid vs. hollow circular shafts using polar moment of inertia (J) and torsional section modulus (Z_p).",
        keyPoints: [
          "Hollow shafts remove lightly stressed core material near r = 0, delivering much higher torque capacity per unit mass.",
          "Compute polar moment of inertia J = I_x + I_y by perpendicular axis theorem.",
          "Compare shaft designs on equal strength (same τ_max) or equal stiffness (same θ/L)."
        ],
        formulas: ["J_solid = π · d⁴ / 32", "J_hollow = π · (D⁴ - d⁴) / 32", "τ_max,solid = 16T / (πd³)"],
        resources: [SOM_RESOURCES.nptel, SOM_RESOURCES.map]
      },
      {
        id: "som-p4-n3",
        title: "Power Transmitted (P = 2πNT/60)",
        priority: "core",
        overview: "Size rotating drive shafts, gearboxes, and motor couplings from shaft rotational speed and rated mechanical power.",
        keyPoints: [
          "Convert rotational speed N (rpm) to angular velocity ω = 2πN/60 (rad/s) so Power P = T·ω.",
          "Design shaft diameter against BOTH maximum allowable shear stress (strength criterion) and maximum permissible twist angle per meter (rigidity criterion).",
          "Choose the larger of the two required diameters."
        ],
        formulas: ["P = T · ω = (2 · π · N · T) / 60   [Watts]", "T_design = P / ω"],
        resources: [SOM_RESOURCES.nptel, SOM_RESOURCES.mit1]
      },
      {
        id: "som-p4-n4",
        title: "Shafts in Series & Parallel",
        priority: "core",
        overview: "Analyze stepped shafts, composite coaxial shafts, and statically indeterminate shafts fixed at both ends.",
        keyPoints: [
          "Series shafts: same internal torque T (if no intermediate pulley torques), total twist θ = Σ (T_i L_i / G_i J_i).",
          "Parallel / composite shafts: equal twist θ₁ = θ₂ and shared total torque T = T₁ + T₂.",
          "Fixed-fixed shaft with intermediate torque T₀: equilibrium T_A + T_B = T₀, compatibility θ_AC + θ_CB = 0."
        ],
        formulas: ["Series: θ_total = Σ (T_i L_i / G_i J_i)", "Parallel: T = T₁ + T₂,  θ₁ = θ₂"],
        resources: [SOM_RESOURCES.nptel, SOM_RESOURCES.map]
      },
      {
        id: "som-p4-n5",
        title: "Closed-Coiled Helical Springs",
        priority: "recommended",
        overview: "Model closely wound helical compression/extension springs where wire segments experience primarily torsional shear stress plus direct shear.",
        keyPoints: [
          "Understand spring index C = D/d (mean coil diameter D over wire diameter d).",
          "Account for direct shear and wire curvature via the Wahl correction factor K_w for precision spring fatigue design.",
          "Compute axial deflection δ and spring rate k = P/δ using torsional strain energy U = T²L / (2GJ) over wire length L = πDn."
        ],
        formulas: ["δ = (8 · P · D³ · n) / (G · d⁴)", "k = (G · d⁴) / (8 · D³ · n)", "τ_max = K_w · (8 · P · D) / (π · d³)"],
        resources: [SOM_RESOURCES.nptel]
      }
    ]
  },
  {
    id: "som-p5",
    number: 5,
    title: "Bending & Shear Stresses in Beams",
    description: "Flexure formula, area moments of inertia, section modulus, transverse shear stress distribution, and composite beams.",
    priority: "core",
    parallelGroup: null,
    nodes: [
      {
        id: "som-p5-n1",
        title: "Flexure Formula (M/I = σ/y = E/R)",
        priority: "core",
        overview: "Determine longitudinal normal bending stresses across a beam cross-section under Euler-Bernoulli pure bending kinematics.",
        keyPoints: [
          "Under pure bending, plane cross-sections remain plane and perpendicular to the neutral axis (ε_x = −y/R).",
          "For homogeneous linear-elastic beams, the neutral axis (NA) passes directly through the cross-section centroid.",
          "Bending stress is zero at the NA and reaches peak tension/compression at extreme top and bottom fibers."
        ],
        formulas: ["M / I = σ / y = E / R", "σ = -M · y / I"],
        resources: [SOM_RESOURCES.mit1, SOM_RESOURCES.map]
      },
      {
        id: "som-p5-n2",
        title: "Moment of Inertia & Parallel Axis Theorem",
        priority: "core",
        overview: "Compute second moments of area (I) for symmetric and asymmetric built-up sections (I-beams, T-sections, channels, box girders).",
        keyPoints: [
          "Locate composite centroid ȳ = Σ(A_i y_i) / ΣA_i first.",
          "Transfer each sub-shape's centroidal inertia using Steiner's Parallel Axis Theorem: I = I_c + A·d².",
          "Subtract cutouts/holes cleanly from bounding rectangles."
        ],
        formulas: ["I = Σ (I_ci + A_i · d_i²)", "Rectangle: I = b·h³ / 12   |   Circle: I = π·d⁴ / 64"],
        resources: [SOM_RESOURCES.map, SOM_RESOURCES.mit1]
      },
      {
        id: "som-p5-n3",
        title: "Section Modulus (Z)",
        priority: "core",
        overview: "Section modulus Z = I / y_max directly measures geometric bending strength efficiency and drives standard beam selection tables.",
        keyPoints: [
          "Maximum bending stress simplifies to σ_max = M_max / Z.",
          "Asymmetric sections (e.g., T-beams) have two section moduli (Z_top, Z_bottom) — check both against tensile & compressive allowables.",
          "Understand why I-beams concentrate flange area far from the NA to maximize Z per unit weight."
        ],
        formulas: ["Z = I / y_max", "σ_max = M / Z", "Rectangle: Z = b·h² / 6   |   Circle: Z = π·d³ / 32"],
        resources: [SOM_RESOURCES.nptel, SOM_RESOURCES.map]
      },
      {
        id: "som-p5-n4",
        title: "Transverse Shear Stress (τ = VQ/Ib)",
        priority: "core",
        overview: "Shear force V accompanying varying bending moment creates longitudinal and transverse shear stresses given by Jourawski's shear formula.",
        keyPoints: [
          "Q = A' · ȳ' is the first moment of area of the section slice above (or below) the cut fiber relative to the NA.",
          "Shear stress is zero at free top/bottom edges and typically peaks at the neutral axis.",
          "For rectangles τ_max = 1.5·τ_avg; for solid circles τ_max = (4/3)·τ_avg; in I-beams the web carries ~95% of V.",
          "Use shear flow q = VQ/I to space nails, bolts, or welds in built-up timber and steel beams."
        ],
        formulas: ["τ = (V · Q) / (I · b)", "q = V · Q / I   (Shear Flow [N/m])", "τ_max,rect = (3/2) · (V / A)"],
        resources: [SOM_RESOURCES.mit1, SOM_RESOURCES.nptel]
      },
      {
        id: "som-p5-n5",
        title: "Flitched / Composite Beams & Shear Center",
        priority: "recommended",
        overview: "Analyze multi-material beams using the transformed-section method, and locate the shear center for thin-walled open profiles to prevent twisting.",
        keyPoints: [
          "Transformed section: scale material-2 width by modular ratio n = E₂ / E₁ while keeping y-heights unchanged (preserving strain linearity).",
          "Find true stress in material 2 by multiplying transformed-section stress by n: σ₂ = n · (M·y / I_tr).",
          "Shear center is the point through which transverse loads must pass to produce bending without torsion (e.g., outside the back of a C-channel)."
        ],
        formulas: ["n = E₂ / E₁   (Modular Ratio)", "σ₁ = M·y / I_tr ,   σ₂ = n · M·y / I_tr"],
        resources: [SOM_RESOURCES.mit2, SOM_RESOURCES.nptel]
      }
    ]
  },
  {
    id: "som-p6",
    number: 6,
    title: "Deflection of Beams",
    description: "Parallel Branch 2 — Slope and deflection calculations via integration, Macaulay's method, moment-area, and energy theorems.",
    priority: "core",
    parallelGroup: 2,
    nodes: [
      {
        id: "som-p6-n1",
        title: "Elastic Curve (EI y'' = M)",
        priority: "core",
        overview: "Relate beam curvature κ ≈ d²y/dx² to internal bending moment M(x) and flexural rigidity EI for small deflections.",
        keyPoints: [
          "Establish the 4th-order beam differential hierarchy: y (deflection) → y' (slope) → EIy'' = M → EIy''' = V → EIy'''' = -w.",
          "Check sign conventions carefully (+y upward means EIy'' = +M for sagging moment).",
          "Identify physical boundary conditions: fixed end (y = 0, y' = 0), pin/roller (y = 0), symmetry centerline (y' = 0)."
        ],
        formulas: ["EI · (d²y / dx²) = M(x)", "EI · (d⁴y / dx⁴) = -w(x)"],
        resources: [SOM_RESOURCES.mit1, SOM_RESOURCES.map]
      },
      {
        id: "som-p6-n2",
        title: "Double Integration",
        priority: "core",
        overview: "Integrate EIy'' = M(x) twice and solve integration constants using boundary and continuity conditions.",
        keyPoints: [
          "Obtain slope θ(x) = dy/dx on first integration and deflection y(x) on second integration.",
          "For multi-span loading, enforce deflection and slope continuity across segment junctions.",
          "Verify standard cantilever and simply supported deflection formulas to build intuition."
        ],
        formulas: ["Cantilever, Tip P: δ_max = P·L³ / (3EI),  θ_max = P·L² / (2EI)", "SS Beam, Center P: δ_max = P·L³ / (48EI)", "SS Beam, Full UDL: δ_max = 5·w·L⁴ / (384EI)"],
        resources: [SOM_RESOURCES.nptel, SOM_RESOURCES.map]
      },
      {
        id: "som-p6-n3",
        title: "Macaulay's Method",
        priority: "core",
        overview: "Use singularity bracket functions ⟨x − a⟩ⁿ to write one continuous bending moment expression across beams with multiple point loads, moments, and partial UDLs.",
        keyPoints: [
          "Rule: ⟨x − a⟩ⁿ = 0 when x < a, and (x − a)ⁿ when x ≥ a.",
          "Integrate bracket terms as single units: ∫⟨x − a⟩ⁿ dx = ⟨x − a⟩ⁿ⁺¹ / (n + 1).",
          "Only two integration constants (C₁, C₂) appear for the entire beam regardless of how many point loads exist.",
          "If a partial UDL ends before the right support, extend it to the end and cancel with an equal upward UDL starting at the stop point."
        ],
        formulas: ["EI·y'' = R₁·x - P₁⟨x - a⟩¹ - ½w⟨x - b⟩² + M₀⟨x - c⟩⁰"],
        resources: [SOM_RESOURCES.nptel]
      },
      {
        id: "som-p6-n4",
        title: "Moment-Area Theorems",
        priority: "core",
        overview: "Use geometric areas and centroids of the M/EI diagram to find slopes and tangential deviations rapidly without algebraic integration.",
        keyPoints: [
          "Theorem 1: Change in slope θ_B − θ_A equals the area under the M/EI diagram between A and B.",
          "Theorem 2: Vertical tangential deviation t_B/A (point B relative to tangent at A) equals the first moment of the M/EI area about B.",
          "Draw M/EI diagrams by parts (superposition of simple triangles/parabolas) to make centroid lookup trivial."
        ],
        formulas: ["θ_B/A = ∫_A^B (M / EI) dx", "t_B/A = ∫_A^B (M / EI) · x̄_B dx"],
        resources: [SOM_RESOURCES.mit1, SOM_RESOURCES.map]
      },
      {
        id: "som-p6-n5",
        title: "Castigliano's Energy Theorem",
        priority: "core",
        overview: "Compute displacements and rotations at any point — or solve statically indeterminate structures — by differentiating total elastic strain energy with respect to applied load.",
        keyPoints: [
          "Castigliano's Second Theorem: δ_i = ∂U / ∂P_i and θ_i = ∂U / ∂M_i.",
          "Introduce a fictitious dummy load Q at any point where no external load exists, differentiate inside the integral, then set Q = 0.",
          "Combine axial, torsional, and bending strain energies seamlessly in frames, curved bars, and trusses."
        ],
        formulas: ["U_bending = ∫ M(x)² / (2EI) dx", "δ_i = ∂U / ∂P_i = ∫ (M / EI) · (∂M / ∂P_i) dx"],
        resources: [SOM_RESOURCES.mit2, SOM_RESOURCES.nptel]
      }
    ]
  },
  {
    id: "som-p7",
    number: 7,
    title: "Transformation of Stress & Strain",
    description: "Parallel Branch 2 — 2D plane stress equations, principal stresses, absolute maximum shear, Mohr's Circle, and strain rosettes.",
    priority: "core",
    parallelGroup: 2,
    nodes: [
      {
        id: "som-p7-n1",
        title: "2D Plane Stress Equations",
        priority: "core",
        overview: "Transform normal and shear stress components (σ_x, σ_y, τ_xy) to any rotated material orientation θ using wedge equilibrium.",
        keyPoints: [
          "Follow consistent sign convention: tensile normal stress (+), shear on +x face pointing in +y direction (+τ_xy).",
          "Notice the invariance property: trace σ_x' + σ_y' = σ_x + σ_y remains constant across all rotations θ.",
          "Evaluate weld-seam or grain-direction stresses on inclined structural cuts."
        ],
        formulas: ["σ_x' = (σ_x + σ_y)/2 + ((σ_x - σ_y)/2)cos(2θ) + τ_xy·sin(2θ)", "τ_x'y' = -((σ_x - σ_y)/2)sin(2θ) + τ_xy·cos(2θ)"],
        resources: [SOM_RESOURCES.mit1, SOM_RESOURCES.map]
      },
      {
        id: "som-p7-n2",
        title: "Principal Stresses & Planes",
        priority: "core",
        overview: "Find the extreme maximum and minimum normal stresses (σ₁, σ₂) and the principal planes on which shear stress vanishes completely.",
        keyPoints: [
          "Principal planes are always mutually perpendicular (90° apart in physical space, 180° apart in 2θ space).",
          "Shear stress τ_x'y' = 0 on all principal planes.",
          "Always verify which principal stress corresponds to θ_p1 vs. θ_p2 by plugging θ_p back into σ_x'(θ)."
        ],
        formulas: ["σ_1,2 = (σ_x + σ_y)/2 ± √[((σ_x - σ_y)/2)² + τ_xy²]", "tan(2θ_p) = 2·τ_xy / (σ_x - σ_y)"],
        resources: [SOM_RESOURCES.mit1, SOM_RESOURCES.nptel]
      },
      {
        id: "som-p7-n3",
        title: "Max In-Plane & Absolute Shear Stress",
        priority: "core",
        overview: "Compute both the maximum shear stress in the x-y plane and the true 3D absolute maximum shear stress including the out-of-plane zero stress σ₃ = 0.",
        keyPoints: [
          "Planes of maximum in-plane shear are oriented 45° from the principal planes and carry average normal stress σ_avg = (σ_x + σ_y)/2.",
          "Crucial 3D check: in plane stress, σ_z = 0 is the 3rd principal stress!",
          "If σ₁ and σ₂ have the SAME sign (e.g., both tensile in a pressure vessel), |τ_abs,max| = max(|σ₁|, |σ₂|)/2 > |σ₁ − σ₂|/2."
        ],
        formulas: ["τ_max,in-plane = (σ₁ - σ₂) / 2", "τ_abs,max = max(|σ₁ - σ₂|, |σ₂ - σ₃|, |σ₃ - σ₁|) / 2"],
        resources: [SOM_RESOURCES.mit1, SOM_RESOURCES.map]
      },
      {
        id: "som-p7-n4",
        title: "Mohr's Circle",
        priority: "core",
        overview: "Master graphical stress and strain transformation via Mohr's Circle to visualize principal stresses, shear extrema, and angle rotations effortlessly.",
        keyPoints: [
          "Center C = (σ_avg, 0) = ((σ_x + σ_y)/2, 0); Radius R = √[((σ_x − σ_y)/2)² + τ_xy²].",
          "Rotate 2θ on Mohr's Circle in the same angular direction as physical angle θ (when plotting τ clockwise-positive downward or standard sign convention).",
          "Read off σ₁ = C + R, σ₂ = C − R, and τ_max = R instantaneously."
        ],
        formulas: ["C = (σ_x + σ_y) / 2", "R = √[((σ_x - σ_y)/2)² + τ_xy²]"],
        resources: [SOM_RESOURCES.map, SOM_RESOURCES.nptel]
      },
      {
        id: "som-p7-n5",
        title: "Strain Rosettes",
        priority: "recommended",
        overview: "Convert experimental normal strain readings from 3-gauge strain rosettes (rectangular 0°-45°-90° or delta 0°-60°-120°) into principal stresses.",
        keyPoints: [
          "Electrical resistance strain gauges measure normal strain ε_θ along 3 angles θ_a, θ_b, θ_c.",
          "Solve the 3 rosette equations for ε_x, ε_y, and engineering shear strain γ_xy (using ε_xy = γ_xy / 2 on Mohr's Circle for strain).",
          "Convert principal strains (ε₁, ε₂) to principal stresses via Hooke's Law for plane stress."
        ],
        formulas: ["ε_θ = ε_x·cos²θ + ε_y·sin²θ + γ_xy·sinθ·cosθ", "σ₁ = E / (1 - ν²) · (ε₁ + ν·ε₂)"],
        resources: [SOM_RESOURCES.mit1, SOM_RESOURCES.nptel]
      }
    ]
  },
  {
    id: "som-p8",
    number: 8,
    title: "Combined Loading & Theories of Failure",
    description: "Combined shaft bending & torsion, thin/thick pressure vessels, and classical failure criteria.",
    priority: "recommended",
    parallelGroup: null,
    nodes: [
      {
        id: "som-p8-n1",
        title: "Combined Bending + Torsion (T_eq, M_eq)",
        priority: "recommended",
        overview: "Analyze machine shafts and structural brackets subjected simultaneously to axial load, bending moment, transverse shear, and torsion.",
        keyPoints: [
          "Superpose axial + bending normal stress σ = ±P/A ± My/I and torsional + transverse shear τ at critical surface points.",
          "For circular shafts under bending M and torque T, compute principal stresses and equivalent bending/twisting moments.",
          "Note: M_eq corresponds to maximum principal stress (Rankine), while T_eq corresponds to maximum shear stress (Tresca)."
        ],
        formulas: ["M_eq = ½ · [M + √(M² + T²)]", "T_eq = √(M² + T²)"],
        resources: [SOM_RESOURCES.nptel, SOM_RESOURCES.mit2]
      },
      {
        id: "som-p8-n2",
        title: "Thin-Walled Pressure Vessels",
        priority: "recommended",
        overview: "Determine hoop (circumferential) and longitudinal wall stresses in cylindrical and spherical shells when r/t ≥ 10 (or D/t ≥ 20).",
        keyPoints: [
          "In cylindrical vessels, hoop stress σ_h = pr/t is twice the longitudinal stress σ_l = pr/(2t).",
          "Spherical shells carry equal biaxial stress σ = pr/(2t) in every tangent direction.",
          "Evaluate volumetric strain ε_v = (pr/Et)·(5/2 − 2ν) for cylinders and check 3D absolute shear τ_max = pr/(2t) (since radial inner wall stress ≈ −p or 0)."
        ],
        formulas: ["Cylinder: σ_h = p·r / t ,   σ_l = p·r / (2t)", "Sphere: σ = p·r / (2t)"],
        resources: [SOM_RESOURCES.mit1, SOM_RESOURCES.map]
      },
      {
        id: "som-p8-n3",
        title: "Thick Cylinders (Lamé's Equations)",
        priority: "recommended",
        overview: "Compute non-uniform radial and hoop stress distributions across thick-walled hydraulic cylinders, gun barrels, and shrink-fit assemblies.",
        keyPoints: [
          "Apply Lamé's radial and circumferential stress profiles σ_r = A − B/r² and σ_θ = A + B/r².",
          "Notice that hoop stress σ_θ is always maximum at the inner bore (r = r_i) under internal pressure.",
          "Analyze compound shrink-fitted cylinders to create beneficial compressive hoop prestress at the inner wall."
        ],
        formulas: ["σ_r = A - B / r² ,   σ_θ = A + B / r²", "σ_θ,max(p_i only) = p_i · (r_o² + r_i²) / (r_o² - r_i²)"],
        resources: [SOM_RESOURCES.nptel, SOM_RESOURCES.mit2]
      },
      {
        id: "som-p8-n4",
        title: "Rankine & Tresca",
        priority: "recommended",
        overview: "Compare Maximum Principal Stress theory (Rankine — brittle failure) against Maximum Shear Stress theory (Tresca — conservative ductile yielding).",
        keyPoints: [
          "Rankine (Maximum Normal Stress): safe when max(|σ₁|, |σ₂|, |σ₃|) ≤ σ_u/FS; suited for brittle materials like cast iron.",
          "Tresca (Maximum Shear Stress): yielding begins when τ_abs,max reaches ½ σ_y (uniaxial tensile yield shear).",
          "Tresca predicts pure-shear yield τ_y = 0.50·σ_y and plots as a hexagon in the σ₁-σ₂ plane."
        ],
        formulas: ["Rankine: max(|σ₁|, |σ₂|, |σ₃|) ≤ σ_allow", "Tresca: max(|σ₁ - σ₂|, |σ₂ - σ₃|, |σ₃ - σ₁|) ≤ σ_y / FS"],
        resources: [SOM_RESOURCES.mit2, SOM_RESOURCES.nptel]
      },
      {
        id: "som-p8-n5",
        title: "Von Mises (Distortion Energy)",
        priority: "recommended",
        overview: "Apply the Hencky–von Mises Distortion Energy theory, the gold-standard yield criterion for ductile metals in FEA and machine design.",
        keyPoints: [
          "Splits total strain energy into volumetric (hydrostatic) energy and shape-changing distortion energy; hydrostatic pressure alone does not yield metals.",
          "Von Mises stress σ_vm forms a smooth ellipse enclosing Tresca's hexagon.",
          "Predicts pure-shear yield strength τ_y = σ_y / √3 ≈ 0.577·σ_y, matching ductile alloy test data closely."
        ],
        formulas: ["σ_vm = √[ ½((σ₁-σ₂)² + (σ₂-σ₃)² + (σ₃-σ₁)²) ] ≤ σ_y / FS", "2D Plane Stress: σ_vm = √(σ₁² - σ₁σ₂ + σ₂²) = √(σ_x² - σ_xσ_y + σ_y² + 3τ_xy²)"],
        resources: [SOM_RESOURCES.mit2, SOM_RESOURCES.nptel]
      }
    ]
  },
  {
    id: "som-p9",
    number: 9,
    title: "Buckling of Columns & Struts",
    description: "Elastic instability, Euler's critical load, boundary effective lengths, slenderness limits, and Rankine/Secant design formulas.",
    priority: "recommended",
    parallelGroup: null,
    nodes: [
      {
        id: "som-p9-n1",
        title: "Elastic Stability",
        priority: "recommended",
        overview: "Understand why slender compression members fail abruptly via lateral bifurcation buckling well before reaching compressive material yield stress.",
        keyPoints: [
          "Contrast stable equilibrium (P < P_cr), neutral bifurcation (P = P_cr), and unstable collapse (P > P_cr).",
          "Solve the linearized beam-column eigenvalue problem EIy'' + Py = 0.",
          "Recognize that buckling occurs about the cross-section axis with the MINIMUM second moment of area I_min!"
        ],
        formulas: ["d²y / dx² + (P / EI) · y = 0", "I_min = A · k_min²   (k = radius of gyration)"],
        resources: [SOM_RESOURCES.mit1, SOM_RESOURCES.map]
      },
      {
        id: "som-p9-n2",
        title: "Euler's Formula (P_cr = π²EI_min / L_e²)",
        priority: "recommended",
        overview: "Calculate the critical elastic buckling load and critical buckling stress for long slender columns.",
        keyPoints: [
          "Notice P_cr depends on stiffness E and geometry I_min, NOT on material yield strength σ_y!",
          "High-strength steel yields no buckling benefit over mild steel if both have E ≈ 200 GPa and fail elastically.",
          "Check buckling independently about both x-x and y-y axes when support bracing differs in each plane."
        ],
        formulas: ["P_cr = (π² · E · I_min) / L_e²", "σ_cr = P_cr / A = (π² · E) / λ²"],
        resources: [SOM_RESOURCES.mit1, SOM_RESOURCES.nptel]
      },
      {
        id: "som-p9-n3",
        title: "End Conditions & Effective Length",
        priority: "recommended",
        overview: "Adjust column buckling capacity using effective length L_e = K·L representing the distance between zero-moment inflection points.",
        keyPoints: [
          "Pinned-Pinned (both ends hinged): K = 1.0, L_e = L.",
          "Fixed-Free (flagpole cantilever): K = 2.0, L_e = 2L (1/4 the capacity of pinned-pinned).",
          "Fixed-Fixed (both ends clamped): K = 0.5, L_e = L/2 (4× capacity).",
          "Fixed-Pinned: K ≈ 0.7 (exact 1/√2 ≈ 0.699), L_e ≈ 0.7L."
        ],
        formulas: ["L_e = K · L", "K = {1.0 (Pin-Pin), 2.0 (Fix-Free), 0.7 (Fix-Pin), 0.5 (Fix-Fix)}"],
        resources: [SOM_RESOURCES.nptel, SOM_RESOURCES.map]
      },
      {
        id: "som-p9-n4",
        title: "Slenderness Ratio & Validity Limits",
        priority: "recommended",
        overview: "Determine whether Euler's elastic equation applies by comparing slenderness ratio λ = L_e / k_min against the critical transition slenderness.",
        keyPoints: [
          "Euler's formula is valid ONLY when σ_cr ≤ proportional limit σ_pl (or σ_y).",
          "Compute transition slenderness λ_c = √(π²E / σ_pl); columns with λ < λ_c crush or undergo inelastic buckling first.",
          "Classify columns into short (crushing, λ < ~30), intermediate (inelastic), and slender (Euler elastic)."
        ],
        formulas: ["λ = L_e / k_min = L_e / √(I_min / A)", "λ_critical = √(π² · E / σ_pl)"],
        resources: [SOM_RESOURCES.nptel, SOM_RESOURCES.mit1]
      },
      {
        id: "som-p9-n5",
        title: "Rankine-Gordon & Secant Formula",
        priority: "recommended",
        overview: "Design intermediate columns and eccentrically loaded struts using empirical Rankine-Gordon interpolation and exact elastic Secant bending amplification.",
        keyPoints: [
          "Rankine-Gordon bridges crushing load P_c = σ_c·A and Euler load P_E seamlessly across short, medium, and long columns.",
          "Secant formula accounts for initial load eccentricity e causing coupled axial + bending amplification (nonlinear with P!).",
          "Because Secant stress is nonlinear with load P, apply Factor of Safety to the failure load P_y, never to allowable stress."
        ],
        formulas: ["1 / P_R = 1 / P_c + 1 / P_E   ⇒   P_R = σ_c·A / (1 + a·λ²)", "Secant: σ_max = (P/A)·[1 + (e·c / k²) · sec((L_e/2)·√(P / EI))]"],
        resources: [SOM_RESOURCES.nptel, SOM_RESOURCES.mit2]
      }
    ]
  },
  {
    id: "som-p10",
    number: 10,
    title: "Advanced Mechanics & Energy Methods",
    description: "Unsymmetrical bending, curved beams (Winkler-Bach), fatigue, fracture mechanics, and FEA foundations.",
    priority: "recommended",
    parallelGroup: null,
    nodes: [
      {
        id: "som-p10-n1",
        title: "Unsymmetrical Bending",
        priority: "recommended",
        overview: "Calculate bending stresses and neutral axis tilt when loads act at an angle to principal axes or on asymmetric profiles (Z-sections, unequal angles).",
        keyPoints: [
          "Resolve applied moment M into components M_z and M_y along principal centroidal axes (where product of inertia I_yz = 0).",
          "Superpose normal stresses: σ = −(M_z·y)/I_z + (M_y·z)/I_y.",
          "Note that the Neutral Axis angle β satisfies tan(β) = (I_z / I_y)·tan(θ) and generally does NOT remain perpendicular to the load plane."
        ],
        formulas: ["σ = -(M_z · y) / I_z + (M_y · z) / I_y", "tan(β) = (I_z / I_y) · tan(θ)"],
        resources: [SOM_RESOURCES.mit2, SOM_RESOURCES.nptel]
      },
      {
        id: "som-p10-n2",
        title: "Curved Beams (Winkler-Bach)",
        priority: "recommended",
        overview: "In crane hooks, C-clamps, and chain links with sharp initial curvature (R/h < 5), strain and stress vary hyperbolically rather than linearly.",
        keyPoints: [
          "Neutral axis shifts inward toward the center of curvature by eccentricity e = R_centroid − R_neutral.",
          "Inner-fiber bending stresses become dramatically higher than straight-beam predictions.",
          "Combine direct axial load σ_d = P/A with Winkler-Bach bending stress at inner and outer fibers."
        ],
        formulas: ["σ_b = M · (R_n - r) / (A · e · r)", "R_n = A / ∫ (dA / r) ,   e = R_c - R_n"],
        resources: [SOM_RESOURCES.nptel]
      },
      {
        id: "som-p10-n3",
        title: "Stress Concentration & Fatigue (S-N Curve)",
        priority: "recommended",
        overview: "Design rotating and cyclic components against crack initiation under fluctuating stresses below static yield using K_t, K_f, and endurance limits.",
        keyPoints: [
          "Apply geometric stress concentration factor K_t and notch sensitivity q to obtain fatigue concentration K_f = 1 + q(K_t − 1).",
          "Read S-N curves: ferrous alloys exhibit a true endurance limit (S_e ~ 0.5 σ_u) near 10⁶–10⁷ cycles; aluminum lacks a flat plateau.",
          "Evaluate non-zero mean stress (σ_m) + alternating stress (σ_a) with Goodman, Soderberg, and Gerber lines, plus Miner's cumulative damage rule."
        ],
        formulas: ["K_f = 1 + q · (K_t - 1)", "Goodman: σ_a / S_e + σ_m / S_u = 1 / n", "Miner's Rule: Σ (n_i / N_i) ≤ 1"],
        resources: [SOM_RESOURCES.mit2]
      },
      {
        id: "som-p10-n4",
        title: "Fracture Mechanics (LEFM)",
        priority: "recommended",
        overview: "Predict brittle crack propagation from existing flaws using Linear Elastic Fracture Mechanics and Mode-I stress intensity factor K_I.",
        keyPoints: [
          "Griffith energy balance explains why actual brittle fracture strength is orders of magnitude lower than theoretical atomic bond strength.",
          "Compare applied stress intensity factor K_I = Y·σ·√(πa) against material fracture toughness K_Ic.",
          "Understand leak-before-break safety design and Paris' Law da/dN = C(ΔK)^m for fatigue crack growth life."
        ],
        formulas: ["K_I = Y · σ · √(π · a) ≤ K_Ic", "da / dN = C · (ΔK)^m   (Paris Law)"],
        resources: [SOM_RESOURCES.mit2]
      },
      {
        id: "som-p10-n5",
        title: "Finite Element Analysis (FEA) Fundamentals",
        priority: "recommended",
        overview: "Bridge analytical Strength of Materials to computational stiffness matrices, shape functions, mesh convergence, and result verification.",
        keyPoints: [
          "Assemble 1D bar and 2D beam element stiffness matrices [k] via Principle of Minimum Potential Energy.",
          "Apply essential boundary conditions and solve global linear system [K]{u} = {F}.",
          "Verify FEA outputs with hand-calculated Som benchmarks, equilibrium reaction sums, and mesh-independence checks near stress singularities."
        ],
        formulas: ["k_bar = (A·E / L) · [[1, -1], [-1, 1]]", "[K]{u} = {F}"],
        resources: [SOM_RESOURCES.mit2, SOM_RESOURCES.mit1]
      }
    ]
  },
  {
    id: "som-p11",
    number: 11,
    title: "Specialization Tracks",
    description: "Applied domain pathways integrating Strength of Materials with structural, mechanical, aerospace, computational, and materials engineering.",
    priority: "specialization",
    parallelGroup: null,
    nodes: [
      {
        id: "som-p11-n1",
        title: "Structural & Civil Engineering",
        priority: "specialization",
        overview: "Apply SFD/BMD, beam flexure, shear center, and column buckling to steel frames, reinforced concrete beams, bridges, and seismic load paths.",
        keyPoints: [
          "Master indeterminate frame analysis (slope-deflection, moment distribution, stiffness method).",
          "Connect AISC/Eurocode beam-column interaction checks directly to Euler buckling and plastic hinge formation.",
          "Design composite steel-concrete decks and bolted/welded moment connections."
        ],
        formulas: ["M_p = Z_p · σ_y   (Plastic Moment)", "P/P_y + M/M_p ≤ 1.0   (Interaction Check)"],
        resources: [SOM_RESOURCES.mit1, SOM_RESOURCES.nptel]
      },
      {
        id: "som-p11-n2",
        title: "Mechanical & Machine Design",
        priority: "specialization",
        overview: "Size rotating shafts, bearings, helical springs, pressure vessels, gears, and bolted joints against combined static and fatigue failure.",
        keyPoints: [
          "Apply ASME shaft design equations combining bending + torsion with von Mises + Goodman criteria.",
          "Analyze shrink-fitted hubs, press fits, and high-pressure hydraulic cylinders using Lamé's equations.",
          "Quantify notch sensitivity and surface finish factors in high-cycle rotating machinery."
        ],
        formulas: ["d³ = (16 · FS / π) · √[(2K_f·M / S_e)² + 3(K_fs·T / S_y)²]"],
        resources: [SOM_RESOURCES.mit2, SOM_RESOURCES.nptel]
      },
      {
        id: "som-p11-n3",
        title: "Aerospace Structures",
        priority: "specialization",
        overview: "Design ultra-lightweight semi-monocoque wings, fuselages, thin-walled open/closed torsion cells, and stiffened compression panels.",
        keyPoints: [
          "Compute Bredt–Batho closed-cell shear flow q = T / (2A_m) and torsional stiffness of airfoil skin boxes.",
          "Locate shear center in open wing spars and channels to avoid aeroelastic twist coupling.",
          "Evaluate skin-stringer local buckling, crippling, and damage-tolerant LEFM inspection intervals."
        ],
        formulas: ["q = T / (2 · A_m)   (Bredt-Batho Closed Tube Torsion)", "θ/L = ∮ (q / G·t) ds / (2 · A_m)"],
        resources: [SOM_RESOURCES.mit2]
      },
      {
        id: "som-p11-n4",
        title: "FEA & Computational Mechanics",
        priority: "specialization",
        overview: "Translate PDEs of elasticity and energy variational principles into verified 1D/2D/3D numerical structural simulations.",
        keyPoints: [
          "Choose between beam/shell/solid elements using aspect-ratio and shear-locking awareness.",
          "Validate boundary constraints (avoid artificial over-stiffening or rigid-body singularities).",
          "Interpret von Mises vs. principal stress plots cleanly against material failure theories."
        ],
        formulas: ["Π = U - W = ½ {u}ᵀ[K]{u} - {u}ᵀ{F}   (Minimum Potential Energy)"],
        resources: [SOM_RESOURCES.mit2]
      },
      {
        id: "som-p11-n5",
        title: "Materials & Failure Analysis",
        priority: "specialization",
        overview: "Investigate root-cause mechanical failures via fractography, fatigue striations, fracture toughness testing, and thermal-residual stress evaluation.",
        keyPoints: [
          "Distinguish ductile cup-and-cone dimples, brittle cleavage facets, and fatigue beach marks.",
          "Determine critical crack size a_c = (1/π)·(K_Ic / Yσ)² for non-destructive testing (NDT) limits.",
          "Correlate hardness, yield-to-tensile ratio, and environmental stress-corrosion cracking."
        ],
        formulas: ["a_critical = (1 / π) · (K_Ic / (Y · σ))²"],
        resources: [SOM_RESOURCES.mit2]
      }
    ]
  }
];
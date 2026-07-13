import { MaterialProperties, GuidedScenario, QuizQuestion } from './types';

export const MATERIALS: MaterialProperties[] = [
  {
    id: 'aluminum',
    name: '6061-T6 Aluminum',
    density: 2.7,
    cuttingSpeed: 200, // m/min
    feedPerTooth: 0.15, // mm/tooth
    specificForce: 750, // N/mm² (K_c)
    color: '#cbd5e1', // slate-300
    chipsColor: '#94a3b8', // slate-400
    hardnessHB: 95,
  },
  {
    id: 'steel',
    name: 'AISI 1018 Mild Steel',
    density: 7.8,
    cuttingSpeed: 90, // m/min
    feedPerTooth: 0.08, // mm/tooth
    specificForce: 1900, // N/mm² (K_c)
    color: '#64748b', // slate-500
    chipsColor: '#475569', // slate-600
    hardnessHB: 130,
  },
  {
    id: 'brass',
    name: 'C360 Free-Cutting Brass',
    density: 8.5,
    cuttingSpeed: 150, // m/min
    feedPerTooth: 0.12, // mm/tooth
    specificForce: 650, // N/mm² (K_c)
    color: '#eab308', // yellow-500
    chipsColor: '#ca8a04', // yellow-600
    hardnessHB: 80,
  },
];

export const GUIDED_SCENARIOS: GuidedScenario[] = [
  {
    id: 'lifting-hazard',
    title: 'Workpiece Lifting & Sliding',
    description: 'In Conventional (Up) Milling, the teeth enter at zero thickness and cut upwards, exerting a significant lifting force that can pull the workpiece out of the fixture if not secured tightly.',
    mode: 'up',
    materialId: 'steel',
    speed: 700,
    feed: 110,
    depthOfCut: 3.5,
    teeth: 4,
    focalConcept: 'Workpiece Lifting Force & Mechanical Stability',
    toolType: 'flat',
    millingOperation: 'profiling',
    radialDepthAe: 15,
    helixAngle: 30,
  },
  {
    id: 'climb-finishing',
    title: 'Precision Finishing with Climb Milling',
    description: 'In Climb (Down) Milling, the cutter engages at maximum chip thickness and pulls the workpiece down into the bed, providing excellent stability, minimal tool rubbing, and a premium surface finish with a Ball End Mill.',
    mode: 'down',
    materialId: 'aluminum',
    speed: 2200,
    feed: 450,
    depthOfCut: 1.0,
    teeth: 3,
    focalConcept: 'Chip Thinning & Excellent Surface Quality',
    toolType: 'ball',
    millingOperation: 'profiling',
    radialDepthAe: 8,
    helixAngle: 45,
  },
  {
    id: 'tool-rubbing',
    title: 'Under-feeding & Work Hardening',
    description: 'Using Conventional Milling with an extremely low feed rate creates a long "rubbing" phase before cutting. The tool slides over the work, causing friction, heat, and severe work hardening (especially in steels) during a facing operation.',
    mode: 'up',
    materialId: 'steel',
    speed: 1200,
    feed: 30,
    depthOfCut: 1.5,
    teeth: 4,
    focalConcept: 'Frictional Rubbing vs. Shear Cutting',
    toolType: 'flat',
    millingOperation: 'facing',
    radialDepthAe: 20, // stepover corresponding to 50%
    helixAngle: 30,
  },
  {
    id: 'cutter-impact',
    title: 'Heavy Roughing & Backlash Risk',
    description: 'Climb Milling starts cutting with maximum chip thickness, subjecting each tooth to an abrupt impact force on entry. In old manual machines performing full-slot cuts, this can pull the table forward, causing dangerous backlash.',
    mode: 'down',
    materialId: 'steel',
    speed: 600,
    feed: 240,
    depthOfCut: 4.5,
    teeth: 6,
    focalConcept: 'Initial Shock Loads & Backlash Danger',
    toolType: 'flat',
    millingOperation: 'slotting',
    helixAngle: 30,
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: "Which milling direction starts with a chip thickness of zero, gradually increasing to maximum?",
    options: [
      "Down (Climb) Milling",
      "Up (Conventional) Milling",
      "Face Milling",
      "Plunge Milling"
    ],
    correctAnswer: 1,
    explanation: "Correct! In Conventional (Up) Milling, each tooth sweeps from the bottom up, starting at zero thickness and reaching maximum thickness at the exit."
  },
  {
    id: 2,
    question: "Why does Conventional (Up) milling usually result in worse surface finish than Climb milling?",
    options: [
      "The cutter revolves slower.",
      "The tool rubs against the work surface at entry before shearing starts, causing friction and heat.",
      "The chips are thicker at the end.",
      "It requires higher coolant pressure."
    ],
    correctAnswer: 1,
    explanation: "Correct! Because conventional milling starts at zero chip thickness, the tool 'rubs' and slides over the work material before it actually begins to cut. This rubbing creates high heat, tool wear, and a rougher surface finish."
  },
  {
    id: 3,
    question: "On an older manual milling machine with no backlash eliminator, why is Climb (Down) milling dangerous?",
    options: [
      "The cutter will instantly shatter due to high speeds.",
      "The upward force will pull the spindle out of its socket.",
      "The tool pulls the workpiece and table into the feed backlash, causing the cutter to climb/jump onto the workpiece.",
      "The coolant will spray violently outwards."
    ],
    correctAnswer: 2,
    explanation: "Correct! Climb milling forces tend to pull the workpiece/table in the feed direction. If there is mechanical backlash in the lead screw, the table can be violently sucked in, leading to tool breakage or machine damage."
  },
  {
    id: 4,
    question: "What direction of vertical force is experienced by the workpiece in Climb (Down) milling?",
    options: [
      "An upward force tending to lift the workpiece.",
      "A sideways-only force.",
      "A downward force tending to push the workpiece into the machine table/vise.",
      "No vertical forces are generated."
    ],
    correctAnswer: 2,
    explanation: "Correct! Climb milling forces press downward onto the workpiece, holding it firmly in the vise or fixture. This helps stabilize flimsy workpieces."
  },
  {
    id: 5,
    question: "How does chip thickness change from entry to exit in Climb (Down) milling?",
    options: [
      "Starts at maximum and decreases to zero.",
      "Starts at zero and increases to maximum.",
      "Stays perfectly constant throughout.",
      "It alternates randomly."
    ],
    correctAnswer: 0,
    explanation: "Correct! In Climb milling, the tooth strikes the material at its maximum height and sweeps down, so the chip starts at maximum thickness and decreases to zero at the end of the cut."
  },
  {
    id: 6,
    question: "If a 4-flute cutter rotates at 1000 RPM with a feed rate of 200 mm/min, what is the feed per tooth (fz)?",
    options: [
      "0.20 mm/tooth",
      "0.05 mm/tooth",
      "0.10 mm/tooth",
      "0.50 mm/tooth"
    ],
    correctAnswer: 1,
    explanation: "Correct! Feed per tooth is calculated as: f_z = Feed / (RPM * Teeth) = 200 / (1000 * 4) = 200 / 4000 = 0.05 mm/tooth."
  }
];

export type MillingMode = 'up' | 'down'; // up = Conventional, down = Climb

export type ToolType = 'flat' | 'ball' | 'tslot' | 'vbit';
export type MillingOperation = 'facing' | 'pocketing' | 'profiling' | 'slotting';

export interface MaterialProperties {
  id: string;
  name: string;
  density: number; // g/cm³
  cuttingSpeed: number; // m/min (recommended speed)
  feedPerTooth: number; // mm/tooth (recommended)
  specificForce: number; // N/mm² (K_c coefficient for forces)
  color: string; // for canvas rendering
  chipsColor: string; // for flying chips
  hardnessHB: number;
}

export interface GuidedScenario {
  id: string;
  title: string;
  description: string;
  mode: MillingMode;
  materialId: string;
  speed: number;
  feed: number;
  depthOfCut: number; // axial depth (ap)
  teeth: number;
  focalConcept: string;
  toolType?: ToolType;
  millingOperation?: MillingOperation;
  radialDepthAe?: number;
  helixAngle?: number;
  neckDiameter?: number;
  fluteHeight?: number;
  vAngle?: number;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number; // index of correct option
  explanation: string;
}

export interface SimulationState {
  mode: MillingMode;
  speed: number; // RPM
  feed: number; // mm/min
  depthOfCut: number; // mm (a_p)
  teeth: number; // number of flutes (z)
  materialId: string;
  isPlaying: boolean;
  animationSpeed: number; // multiplier for visualization (e.g. 1x, 2x, 0.5x)
  diameter: number; // cutter diameter in mm
  toolType: ToolType;
  millingOperation: MillingOperation;
}


import React from 'react';
import { MillingMode, ToolType, MillingOperation } from '../types';
import { Layers, RefreshCw, AlertTriangle } from 'lucide-react';

interface ChipThicknessViewerProps {
  mode: MillingMode;
  speed: number;
  feed: number;
  depthOfCut: number; // axial depth (ap)
  teeth: number;
  diameter: number;
  toolType: ToolType;
  millingOperation: MillingOperation;
  stepover: number;
  radialDepthAe: number;
  cornerSpike: boolean;
}

export default function ChipThicknessViewer({
  mode,
  speed,
  feed,
  depthOfCut,
  teeth,
  diameter,
  toolType,
  millingOperation,
  stepover,
  radialDepthAe,
  cornerSpike,
}: ChipThicknessViewerProps) {
  // Calculations
  const R = diameter / 2;
  const fz = speed > 0 ? feed / (speed * teeth) : 0; // mm/tooth

  // Radial engagement (ae)
  let ae = radialDepthAe;
  if (millingOperation === 'facing') {
    ae = (stepover / 100) * diameter;
  } else if (millingOperation === 'slotting') {
    ae = diameter;
  }
  const aeClamped = Math.min(diameter - 0.1, Math.max(0.1, ae));

  // Engagement angle phiMax
  let phiMaxRad = Math.acos((R - aeClamped) / R);
  if (millingOperation === 'pocketing') {
    if (cornerSpike) {
      phiMaxRad = Math.PI * 0.8; // ~144° corner engagement
    } else {
      phiMaxRad = Math.acos((R - Math.min(R - 0.1, radialDepthAe)) / R);
    }
  } else if (millingOperation === 'slotting') {
    phiMaxRad = Math.PI; // Full 180°
  }

  const phiMaxDeg = (phiMaxRad * 180) / Math.PI;

  // Max Chip Thickness: h_max = fz * sin(phiMax). 
  // If engagement crosses 90°, the maximum thickness is exactly fz.
  let hMax = fz;
  if (phiMaxRad < Math.PI / 2) {
    hMax = fz * Math.sin(phiMaxRad);
  }
  
  // Avg Chip Thickness: h_avg approx fz * (ae / D)
  const hAvg = fz * (aeClamped / diameter);

  // Material Removal Rate: MRR = ap * ae * Vf
  const fluteHeight = 10; // reference
  const effectiveAp = toolType === 'tslot' ? Math.min(depthOfCut, fluteHeight) : depthOfCut;
  const mrr = effectiveAp * aeClamped * feed; // mm³/min

  // Scale calculations for SVG drawing
  const visualScale = Math.min(60, 15 + (fz / 0.1) * 35);
  const visualAp = Math.min(70, 20 + (effectiveAp / 2) * 15);

  return (
    <div className="bg-white border-2 border-slate-200 rounded-3xl p-5 flex flex-col justify-between shadow-sm h-full" id="chip-thickness-panel">
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-indigo-600" />
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-800 font-display">Chip Formation & Geometry</h3>
          </div>
          <span className="text-[9px] font-black uppercase tracking-wider bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-xl border border-indigo-100">
            fz = {fz.toFixed(3)} mm/tooth
          </span>
        </div>

        {/* Metrics readout */}
        <div className="grid grid-cols-2 gap-2.5 mb-4">
          <div className="bg-slate-50 border-2 border-slate-100 p-2.5 rounded-2xl">
            <div className="text-[9px] font-black uppercase tracking-wider text-slate-400">Max Chip Thickness (h_max)</div>
            <div className="text-sm font-extrabold text-slate-800 font-mono mt-0.5">
              {hMax.toFixed(4)} <span className="text-[10px] text-slate-500 font-normal">mm</span>
            </div>
          </div>
          <div className="bg-slate-50 border-2 border-slate-100 p-2.5 rounded-2xl">
            <div className="text-[9px] font-black uppercase tracking-wider text-slate-400">Avg Chip Thickness (h_avg)</div>
            <div className="text-sm font-extrabold text-slate-800 font-mono mt-0.5">
              {hAvg.toFixed(4)} <span className="text-[10px] text-slate-500 font-normal">mm</span>
            </div>
          </div>
        </div>

        {/* Dynamic Chip SVG Visualizer */}
        <div className="bg-slate-950 rounded-2xl p-4 border-2 border-slate-800 mb-3 flex flex-col items-center">
          <div className="text-[9px] font-black uppercase tracking-wider text-slate-400 mb-2 self-start">
            High-Magnification Chip Cross-Section
          </div>

          <div className="w-full h-[140px] relative flex items-center justify-center bg-slate-950">
            <svg width="260" height="130" viewBox="0 0 260 130" className="overflow-visible">
              {/* Guides */}
              <line x1="10" y1="110" x2="250" y2="110" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" />

              {mode === 'up' && millingOperation !== 'slotting' ? (
                // Up Milling: Starts at thickness 0 (left), ends at max thickness (right)
                // Drawing a tapered crescent shape
                <g>
                  {/* Underlay work boundary */}
                  <path d="M 10 110 Q 130 110 250 110" stroke="#334155" strokeWidth="1.5" />
                  
                  {/* Chip outline */}
                  <path
                    d={`M 30 110 
                       C 80 110, 160 100, 230 ${110 - visualAp} 
                       C 215 ${110 - visualAp - visualScale * 0.75}, 140 ${110 - visualScale * 0.2}, 30 110 Z`}
                    fill="#ca8a04"
                    fillOpacity="0.85"
                    stroke="#f59e0b"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />

                  {/* Indicators and annotations */}
                  <circle cx="30" cy="110" r="4" fill="#38bdf8" />
                  <text x="30" y="125" fill="#38bdf8" fontSize="9" fontFamily="monospace" textAnchor="middle">
                    Entry (h = 0)
                  </text>
                  <line x1="30" y1="110" x2="30" y2="118" stroke="#38bdf8" strokeWidth="1" />

                  {/* Rubbing zone callout */}
                  <path d="M 35 105 Q 60 75 90 75" fill="none" stroke="#64748b" strokeWidth="1" strokeDasharray="2 2" />
                  <text x="95" y="78" fill="#94a3b8" fontSize="9" textAnchor="start">
                    Rubbing & friction zone
                  </text>

                  {/* Max thickness indicator */}
                  <circle cx="222" cy={110 - visualAp - visualScale * 0.2} r="4" fill="#f43f5e" />
                  <text x="235" y="45" fill="#f43f5e" fontSize="9" fontFamily="monospace" textAnchor="start">
                    Exit h_max
                  </text>
                  <path d={`M 222 ${110 - visualAp - visualScale * 0.2} Q 220 55 232 47`} fill="none" stroke="#f43f5e" strokeWidth="1" />
                </g>
              ) : (
                // Down Milling or Slotting: Starts at max thickness (left), ends at 0 (right)
                <g>
                  {/* Underlay work boundary */}
                  <path d="M 10 110 Q 130 110 250 110" stroke="#334155" strokeWidth="1.5" />

                  {/* Chip outline */}
                  <path
                    d={`M 30 ${110 - visualAp} 
                       C 100 ${110 - visualScale * 0.2}, 180 110, 230 110 
                       C 180 110, 100 ${110 - visualScale * 0.1}, 30 ${110 - visualAp - visualScale * 0.75} Z`}
                    fill="#ca8a04"
                    fillOpacity="0.85"
                    stroke="#f59e0b"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />

                  {/* Impact entry point */}
                  <circle cx="30" cy={110 - visualAp - visualScale * 0.35} r="4" fill="#f43f5e" />
                  <text x="25" y="45" fill="#f43f5e" fontSize="9" fontFamily="monospace" textAnchor="middle">
                    Entry (Impact h_max)
                  </text>
                  <line x1="30" y1="110 - visualAp - visualScale * 0.35" x2="30" y2="52" stroke="#f43f5e" strokeWidth="1" />

                  {/* Exit zero thickness */}
                  <circle cx="230" cy="110" r="4" fill="#10b981" />
                  <text x="230" y="125" fill="#10b981" fontSize="9" fontFamily="monospace" textAnchor="middle">
                    Exit (h = 0)
                  </text>
                  <line x1="230" y1="110" x2="230" y2="118" stroke="#10b981" strokeWidth="1" />

                  {/* Clean shear zone label */}
                  <path d="M 150 102 Q 130 75 110 75" fill="none" stroke="#64748b" strokeWidth="1" strokeDasharray="2 2" />
                  <text x="105" y="78" fill="#94a3b8" fontSize="9" textAnchor="end">
                    Smooth shear exit
                  </text>
                </g>
              )}
            </svg>
          </div>
        </div>

        {/* Diagnostic info block */}
        <div className="bg-slate-50 p-3.5 rounded-2xl border-2 border-slate-100">
          <div className="text-[9px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
            Volumetric Material Removal Rate (MRR)
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-slate-500 font-mono">
              Using radial ae = {aeClamped.toFixed(1)}mm:
            </span>
            <span className="text-sm font-extrabold text-indigo-600 font-mono">
              {mrr.toLocaleString(undefined, { maximumFractionDigits: 0 })}{' '}
              <span className="text-[10px] text-slate-400 font-normal">mm³/min</span>
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-start gap-2.5 text-[11px] text-slate-500 border-t-2 border-slate-100 pt-4 mt-4">
        <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
        <div>
          {millingOperation === 'slotting' ? (
            <span>
              <strong className="text-slate-800 font-extrabold block mb-0.5">Heavy Slotting Loading</strong>
              In 180° slotting, chips are trapped inside the slot groove. Proper chip evacuation and heavy coolant flow are required to prevent re-cutting chips and breaking flutes.
            </span>
          ) : mode === 'up' ? (
            <span>
              <strong className="text-slate-800 font-extrabold block mb-0.5">Work Hardening Alert</strong>
              Because up milling sweeps from zero thickness, the cutter rubs the work. For materials like Stainless Steel, this friction causes severe surface hardening, wearing the tool out instantly.
            </span>
          ) : (
            <span>
              <strong className="text-slate-800 font-extrabold block mb-0.5">Tool Impact Alert</strong>
              Because climb milling starts at maximum chip thickness, the tooth hits the metal with a hammer-like blow. Tool materials must be tough (carbide) to prevent chip breakout on impact.
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

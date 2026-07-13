import React, { useMemo } from 'react';
import { MillingMode, MaterialProperties, ToolType, MillingOperation } from '../types';
import { Info, HelpCircle, AlertTriangle } from 'lucide-react';

interface ForceGraphProps {
  mode: MillingMode;
  speed: number;
  feed: number;
  depthOfCut: number; // axial depth (ap)
  teeth: number;
  material: MaterialProperties;
  diameter: number;
  toolType: ToolType;
  millingOperation: MillingOperation;
  helixAngle: number;
  neckDiameter: number;
  fluteHeight: number;
  vAngle: number;
  stepover: number;
  radialDepthAe: number;
  cornerSpike: boolean;
}

export default function ForceGraph({
  mode,
  speed,
  feed,
  depthOfCut,
  teeth,
  material,
  diameter,
  toolType,
  millingOperation,
  helixAngle,
  neckDiameter,
  fluteHeight,
  vAngle,
  stepover,
  radialDepthAe,
  cornerSpike,
}: ForceGraphProps) {
  // 1. Calculate mechanical parameters
  // Feed per tooth fz = feed / (RPM * teeth)
  const fz = speed > 0 ? feed / (speed * teeth) : 0;
  
  // Radius of cutter
  const R = diameter / 2;

  // Radial engagement (ae) based on operation
  let ae = radialDepthAe;
  if (millingOperation === 'facing') {
    ae = (stepover / 100) * diameter;
  } else if (millingOperation === 'slotting') {
    ae = diameter;
  }

  // Clamp ae so it does not exceed tool diameter
  const aeClamped = Math.min(diameter - 0.1, Math.max(0.1, ae));

  // Determine base engagement angle phiMax
  let phiMaxRad = Math.acos((R - aeClamped) / R);

  if (millingOperation === 'pocketing') {
    if (cornerSpike) {
      phiMaxRad = Math.PI * 0.8; // Heavy corner wrap-around ~144°
    } else {
      phiMaxRad = Math.acos((R - Math.min(R - 0.1, radialDepthAe)) / R);
    }
  } else if (millingOperation === 'slotting') {
    phiMaxRad = Math.PI; // Full 180° slot
  }

  const phiMaxDeg = (phiMaxRad * 180) / Math.PI;

  // Specific cutting force Kc (N/mm²)
  const Kc = material.specificForce;

  // Handle specialized tool cutting geometry
  const isTslotCollision = toolType === 'tslot' && depthOfCut > fluteHeight;
  const effectiveAp = toolType === 'tslot' ? Math.min(depthOfCut, fluteHeight) : depthOfCut;

  let ballForceFactor = 1.0;
  if (toolType === 'ball') {
    const ballRadius = diameter / 2;
    if (depthOfCut < ballRadius) {
      ballForceFactor = 0.4 + 0.6 * (depthOfCut / ballRadius); // reduced chip area at tip
    } else {
      ballForceFactor = 0.95;
    }
  }

  // Calculate Helix Angle Smoothing Lag (degrees)
  // theta_lag = (2 * ap * tan(helix)) / D (rad)
  const helixRad = (helixAngle * Math.PI) / 180;
  const lagRad = (2 * depthOfCut * Math.tan(helixRad)) / diameter;
  const lagDeg = (lagRad * 180) / Math.PI;

  // Let's compute a representative peak force on a single tooth
  let samplePhiRad = phiMaxRad / 2;
  if (millingOperation === 'slotting') samplePhiRad = Math.PI / 2; // peak at 90 deg
  
  let maxForceSingleVal = 0;
  if (toolType === 'vbit') {
    const halfAngleRad = (vAngle * Math.PI) / 360;
    // Area of V cut = ap^2 * tan(halfAngle)
    const cuttingArea = depthOfCut * depthOfCut * Math.tan(halfAngleRad);
    maxForceSingleVal = Kc * cuttingArea * fz * Math.sin(samplePhiRad);
  } else {
    maxForceSingleVal = Kc * effectiveAp * fz * Math.sin(samplePhiRad);
    if (toolType === 'ball') maxForceSingleVal *= ballForceFactor;
  }

  // T-slot rubbing neck friction force additive
  const rubFrictionCoef = isTslotCollision ? 95 * (depthOfCut - fluteHeight) * (feed / 120) : 0;

  // 2. Generate points for 360-degree rotation (0 to 360 degrees)
  const { points, maxTotalForce, avgTotalForce, activeTeethCount } = useMemo(() => {
    const pitchDeg = 360 / teeth;
    const dataPoints: Array<{ angle: number; total: number; teethForces: number[] }> = [];
    
    let highestTotal = 0;
    let sumTotal = 0;

    // Helper to calculate a single tooth's force at a specific rotation angle
    const calculateToothForceAtAngle = (toothAngle: number) => {
      // Helix smoothing: if lagDeg > 1, average force over the helix engagement width
      if (lagDeg <= 1.5) {
        const angleNormalized = (toothAngle + 720) % 360;
        if (angleNormalized >= 0 && angleNormalized <= phiMaxDeg) {
          const phiRad = (angleNormalized * Math.PI) / 180;
          let f = 0;
          if (toolType === 'vbit') {
            const halfAngleRad = (vAngle * Math.PI) / 360;
            const cuttingArea = depthOfCut * depthOfCut * Math.tan(halfAngleRad);
            f = Kc * cuttingArea * fz * Math.sin(phiRad);
          } else {
            f = Kc * effectiveAp * fz * Math.sin(phiRad);
            if (toolType === 'ball') f *= ballForceFactor;
          }
          return f;
        }
        return 0;
      } else {
        // Average over 6 samples across the helical flute lag
        let sum = 0;
        const numSamples = 6;
        for (let s = 0; s < numSamples; s++) {
          const sampleAngle = toothAngle - (s / (numSamples - 1)) * lagDeg;
          const angleNormalized = (sampleAngle + 1440) % 360;
          if (angleNormalized >= 0 && angleNormalized <= phiMaxDeg) {
            const phiRad = (angleNormalized * Math.PI) / 180;
            let f = 0;
            if (toolType === 'vbit') {
              const halfAngleRad = (vAngle * Math.PI) / 360;
              const cuttingArea = depthOfCut * depthOfCut * Math.tan(halfAngleRad);
              f = Kc * cuttingArea * fz * Math.sin(phiRad);
            } else {
              f = Kc * effectiveAp * fz * Math.sin(phiRad);
              if (toolType === 'ball') f *= ballForceFactor;
            }
            sum += f;
          }
        }
        return sum / numSamples;
      }
    };

    for (let angle = 0; angle <= 360; angle += 4) {
      const teethForces: number[] = [];
      let totalForce = 0;

      // Check force for each of the 'z' teeth
      for (let t = 0; t < teeth; t++) {
        const toothAngle = (angle + t * pitchDeg) % 360;
        const toothForce = calculateToothForceAtAngle(toothAngle);
        
        teethForces.push(toothForce);
        totalForce += toothForce;
      }

      // Add shaft rub friction constant during cut angles if slotting/cutting
      let inCutSession = false;
      for (let t = 0; t < teeth; t++) {
        if (teethForces[t] > 1) {
          inCutSession = true;
          break;
        }
      }
      if (inCutSession && isTslotCollision) {
        totalForce += rubFrictionCoef;
      }

      if (totalForce > highestTotal) {
        highestTotal = totalForce;
      }
      sumTotal += totalForce;

      dataPoints.push({
        angle,
        total: totalForce,
        teethForces,
      });
    }

    const avgTotal = sumTotal / dataPoints.length;
    const activeFlutes = phiMaxDeg / pitchDeg;

    return {
      points: dataPoints,
      maxTotalForce: Math.max(15, highestTotal),
      avgTotalForce: avgTotal,
      activeTeethCount: activeFlutes,
    };
  }, [mode, Kc, effectiveAp, depthOfCut, fz, teeth, phiMaxDeg, toolType, vAngle, ballForceFactor, lagDeg, isTslotCollision, rubFrictionCoef]);

  // Dimensions of SVG plot
  const graphWidth = 420;
  const graphHeight = 185;
  const padding = { top: 15, right: 15, bottom: 30, left: 50 };

  // Helper functions for SVG scaling
  const scaleX = (angle: number) => {
    return padding.left + (angle / 360) * (graphWidth - padding.left - padding.right);
  };

  const scaleY = (force: number) => {
    const maxVal = maxTotalForce * 1.15; // 15% padding on top
    const plotHeight = graphHeight - padding.top - padding.bottom;
    return graphHeight - padding.bottom - (force / maxVal) * plotHeight;
  };

  // Build the path string for Total Force
  const totalPath = useMemo(() => {
    if (points.length === 0) return '';
    return points
      .map((p, i) => {
        const x = scaleX(p.angle);
        const y = scaleY(p.total);
        return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
      })
      .join(' ');
  }, [points, maxTotalForce]);

  // Build the path string for each single tooth (to show individual overlaps)
  const teethPaths = useMemo(() => {
    const paths: string[] = [];
    for (let t = 0; t < teeth; t++) {
      const pStr = points
        .map((p, i) => {
          const x = scaleX(p.angle);
          const y = scaleY(p.teethForces[t]);
          return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
        })
        .join(' ');
      paths.push(pStr);
    }
    return paths;
  }, [points, teeth, maxTotalForce]);

  // Tool label mapping
  const toolNameMapping = {
    flat: 'Flat End Mill',
    ball: 'Ball End Mill',
    tslot: 'T-Slot Cutter',
    vbit: 'V-Bit Chamfer Mill',
  };

  const opNameMapping = {
    facing: 'Facing Pass',
    pocketing: 'Pocketing Cavity',
    profiling: 'Side Profiling',
    slotting: 'Full Slotting',
  };

  return (
    <div className="bg-white border-2 border-slate-200 rounded-3xl p-5 flex flex-col justify-between shadow-sm h-full" id="force-graph-panel">
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1.5">
            <Info className="w-4 h-4 text-indigo-600" />
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-800 font-display">
              {toolNameMapping[toolType]} Force Signature
            </h3>
          </div>
          <span className="text-[9px] font-black uppercase tracking-wider bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-xl border border-indigo-100">
            {opNameMapping[millingOperation]}
          </span>
        </div>

        {/* Theoretical Metrics Grid */}
        <div className="grid grid-cols-3 gap-2.5 mb-4">
          <div className="bg-slate-50 border-2 border-slate-100 p-2.5 rounded-2xl text-center shadow-inner">
            <div className="text-[9px] font-black uppercase tracking-wider text-slate-400">Peak Force</div>
            <div className="text-base font-extrabold text-rose-600 font-mono mt-0.5">
              {maxTotalForce.toFixed(0)} <span className="text-[10px] font-normal text-slate-400">N</span>
            </div>
          </div>
          <div className="bg-slate-50 border-2 border-slate-100 p-2.5 rounded-2xl text-center shadow-inner">
            <div className="text-[9px] font-black uppercase tracking-wider text-slate-400">Average Force</div>
            <div className="text-base font-extrabold text-indigo-600 font-mono mt-0.5">
              {avgTotalForce.toFixed(0)} <span className="text-[10px] font-normal text-slate-400">N</span>
            </div>
          </div>
          <div className="bg-slate-50 border-2 border-slate-100 p-2.5 rounded-2xl text-center shadow-inner">
            <div className="text-[9px] font-black uppercase tracking-wider text-slate-400">Active Flutes</div>
            <div className={`text-base font-extrabold font-mono mt-0.5 ${activeTeethCount > 1.0 ? 'text-emerald-600' : 'text-amber-500'}`}>
              {activeTeethCount.toFixed(2)}
            </div>
          </div>
        </div>

        {/* Alarm and Collision Warnings */}
        {isTslotCollision && (
          <div className="mb-4 p-3 bg-rose-50 border-2 border-rose-200 rounded-2xl text-[11px] text-rose-700 flex items-start gap-2 animate-pulse">
            <AlertTriangle className="w-4.5 h-4.5 text-rose-600 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="font-extrabold uppercase">Collar/Spindle Neck Rub Collision!</strong>
              <p className="mt-0.5 font-medium">
                Depth of cut ({depthOfCut.toFixed(1)}mm) exceeds the T-slot flute height ({fluteHeight.toFixed(1)}mm). The thin neck shaft is colliding and rubbing against the workpiece wall, skyrocketing cutting forces and friction heat!
              </p>
            </div>
          </div>
        )}

        {millingOperation === 'pocketing' && cornerSpike && (
          <div className="mb-4 p-3 bg-amber-50 border-2 border-amber-200 rounded-2xl text-[11px] text-amber-800 flex items-start gap-2">
            <AlertTriangle className="w-4.5 h-4.5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="font-extrabold uppercase">Corner Engagement Force Spike!</strong>
              <p className="mt-0.5 font-medium">
                As the tool wraps around the internal corner of the pocket, the contact arc instantly surges from its nominal width to 144°, creating a massive mechanical shock spike!
              </p>
            </div>
          </div>
        )}

        {/* Force Profile Explanation */}
        <div className="bg-slate-50 p-3.5 rounded-2xl border-2 border-slate-100 mb-4 text-[11px] leading-relaxed text-slate-600">
          <p>
            ℹ️ <strong className="font-bold text-slate-700 uppercase tracking-wide mr-1">
              Physics Signature:
            </strong>
            {millingOperation === 'slotting' ? (
              <span>
                In <strong>Full Slotting</strong>, the cutter is engaged a full 180°. Teeth undergo <strong>Conventional (Up)</strong> cut vectors on entry (0°-90°), immediately switching to <strong>Climb (Down)</strong> cut vectors at the exit side (90°-180°), creating a combined force pattern.
              </span>
            ) : mode === 'up' ? (
              <span>
                Forces start at <strong>0 N</strong> due to tool rubbing, then climb non-linearly to a peak of <strong className="text-rose-700">{maxForceSingleVal.toFixed(0)} N</strong> before dropping. Helix angle of <strong>{helixAngle}°</strong> smooths this peak by distributing the contact over {lagDeg.toFixed(1)}°.
              </span>
            ) : (
              <span>
                Each tooth strikes the metal with a maximum impact force of <strong className="text-emerald-700">{maxForceSingleVal.toFixed(0)} N</strong> on entry, decreasing smoothly to zero. Helix angle of <strong>{helixAngle}°</strong> dampens the impact force spike.
              </span>
            )}
          </p>
        </div>

        {/* SVG Plot */}
        <div className="bg-slate-950 rounded-2xl p-2 border-2 border-slate-800 flex items-center justify-center">
          <svg
            width="100%"
            height={graphHeight}
            viewBox={`0 0 ${graphWidth} ${graphHeight}`}
            className="overflow-visible select-none"
          >
            {/* Grid Lines */}
            <line x1={scaleX(0)} y1={scaleY(0)} x2={scaleX(360)} y2={scaleY(0)} stroke="#334155" strokeWidth={1} />
            <line x1={scaleX(0)} y1={scaleY(maxTotalForce)} x2={scaleX(360)} y2={scaleY(maxTotalForce)} stroke="#1e293b" strokeDasharray="3 3" />
            <line x1={scaleX(180)} y1={scaleY(0)} x2={scaleX(180)} y2={scaleY(maxTotalForce * 1.15)} stroke="#1e293b" strokeDasharray="3 3" />

            {/* X-Axis ticks */}
            {[0, 90, 180, 270, 360].map((deg) => (
              <g key={deg}>
                <line x1={scaleX(deg)} y1={graphHeight - padding.bottom} x2={scaleX(deg)} y2={graphHeight - padding.bottom + 4} stroke="#475569" />
                <text
                  x={scaleX(deg)}
                  y={graphHeight - padding.bottom + 15}
                  fill="#64748b"
                  fontSize="9"
                  fontFamily="monospace"
                  textAnchor="middle"
                >
                  {deg}°
                </text>
              </g>
            ))}

            {/* Y-Axis ticks */}
            {[0, Math.floor(maxTotalForce / 2), Math.floor(maxTotalForce)].map((forceVal) => (
              <g key={forceVal}>
                <line x1={padding.left - 4} y1={scaleY(forceVal)} x2={padding.left} y2={scaleY(forceVal)} stroke="#475569" />
                <text
                  x={padding.left - 8}
                  y={scaleY(forceVal) + 3}
                  fill="#64748b"
                  fontSize="9"
                  fontFamily="monospace"
                  textAnchor="end"
                >
                  {forceVal}N
                </text>
              </g>
            ))}

            {/* Plot labels */}
            <text
              x={(graphWidth + padding.left) / 2}
              y={graphHeight - 4}
              fill="#475569"
              fontSize="9"
              fontFamily="monospace"
              textAnchor="middle"
            >
              Spindle Rotation Angle (φ)
            </text>

            <text
              x={12}
              y={(graphHeight - padding.bottom) / 2}
              fill="#475569"
              fontSize="9"
              fontFamily="monospace"
              textAnchor="middle"
              transform={`rotate(-90, 12, ${(graphHeight - padding.bottom) / 2})`}
            >
              Cutting Force Fc
            </text>

            {/* Individual Tooth Force Profiles (dashed/faded) */}
            {teethPaths.map((path, idx) => (
              <path
                key={idx}
                d={path}
                fill="none"
                stroke={mode === 'up' ? 'rgba(239, 68, 68, 0.25)' : 'rgba(34, 197, 94, 0.25)'}
                strokeWidth={1.2}
                strokeDasharray="2 2"
              />
            ))}

            {/* Total Combined Force (Thick glowing curve) */}
            <path
              d={totalPath}
              fill="none"
              stroke={isTslotCollision ? '#ef4444' : mode === 'up' ? '#f43f5e' : '#10b981'}
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      <div className="flex items-start gap-2.5 mt-4 pt-4 border-t-2 border-slate-100 text-[11px] text-slate-500">
        <HelpCircle className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
        <div>
          <span className="text-slate-800 font-extrabold block mb-0.5">Educational Tip</span>
          {toolType === 'vbit' ? (
            <span>
              <strong>V-Bits</strong> cut deep V patterns, but as depth of cut increases, the width of contact grows rapidly. Forces increase quadratically with depth, not linearly!
            </span>
          ) : toolType === 'ball' ? (
            <span>
              <strong>Ball End Mills</strong> have a smaller cutting boundary near the spherical center tip. This lowers cutting speed and forces at small depths, but can lead to tool rubbing if speeds aren't compensated.
            </span>
          ) : (
            <span>
              Higher helix angles (e.g., <strong>45°</strong>) spread tooth load, converting the force curve from a series of severe spikes into a smooth, continuous wave.
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

import React, { useRef, useEffect, useState } from 'react';
import { MillingMode, ToolType } from '../types';
import { Play, Pause, RefreshCw, ZoomIn, ZoomOut, Eye, HelpCircle, AlertTriangle } from 'lucide-react';

interface MillingCanvasProps {
  mode: MillingMode;
  speed: number; // RPM
  feed: number; // mm/min
  depthOfCut: number; // mm
  teeth: number; // flutes
  material: {
    id: string;
    name: string;
    specificForce: number;
    color: string;
    chipsColor: string;
  };
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
  diameter: number; // mm
  rotation: 'cw' | 'ccw';
  feedDirection: 'left-to-right' | 'right-to-left';
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number; // 0 to 1
  size: number;
  color: string;
}

export default function MillingCanvas({
  mode,
  speed,
  feed,
  depthOfCut,
  teeth,
  material,
  isPlaying,
  setIsPlaying,
  diameter,
  rotation,
  feedDirection,
}: MillingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [zoom, setZoom] = useState<number>(0.95);
  const [showGlow, setShowGlow] = useState<boolean>(true);
  const [particles, setParticles] = useState<Particle[]>([]);
  const animationRef = useRef<number | null>(null);

  // Rotation angle in radians
  const angleRef = useRef<number>(0);
  // Feed position offset for drawing visual texture moving on workpiece
  const feedOffsetRef = useRef<number>(0);

  // Reset positions
  const handleReset = () => {
    angleRef.current = 0;
    feedOffsetRef.current = 0;
    setParticles([]);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let lastTime = performance.now();

    const draw = (time: number) => {
      const dt = (time - lastTime) / 1000;
      lastTime = time;

      if (isPlaying) {
        // Convert RPM to radians per second
        const radPerSec = (speed / 60) * 2 * Math.PI;
        
        // Direction of rotation: CW is 1, CCW is -1
        const direction = rotation === 'cw' ? 1 : -1;
        angleRef.current += radPerSec * dt * direction;

        // Workpiece moves (feed rate visual movement)
        const pixelsPerSec = (feed / 60) * 3;
        if (feedDirection === 'right-to-left') {
          feedOffsetRef.current = (feedOffsetRef.current + pixelsPerSec * dt) % 40;
        } else {
          feedOffsetRef.current = (feedOffsetRef.current - pixelsPerSec * dt);
          if (feedOffsetRef.current < -40) feedOffsetRef.current = 0;
        }

        // Update chips particles
        setParticles((prev) =>
          prev
            .map((p) => ({
              ...p,
              x: p.x + p.vx * dt * 60,
              y: p.y + p.vy * dt * 60 + 0.15, // gravity
              life: p.life - dt * 2.5,
            }))
            .filter((p) => p.life > 0)
        );
      }

      // Draw high-contrast slate-950 container workspace
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.save();
      // Apply interactive zoom centered in workspace
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.scale(zoom, zoom);
      ctx.translate(-canvas.width / 2, -canvas.height / 2);

      // ==========================================
      // RENDERING TAB 1: UP / DOWN MILLING
      // ==========================================
      {
        const cx = canvas.width / 2; // Perfectly centered in space-efficient view
        const cy = canvas.height / 2 - 20;
        const R = 90; // Standard visual cutter radius
        
        const aePixels = 22; // Hardcoded aesthetic radial engagement
        const uncutY = cy + R - aePixels;
        const cutY = cy + R;

        const cosPhiMax = Math.max(0, Math.min(1, (R - aePixels) / R));
        const phiMax = Math.acos(cosPhiMax);
        const startAngle = Math.PI / 2; // Bottom-most point

        // 1. Draw Workpiece Base
        ctx.beginPath();
        if (feedDirection === 'left-to-right') {
          // Left-to-Right feed: Uncut on Left, Cut on Right
          ctx.moveTo(15, canvas.height - 30);
          ctx.lineTo(canvas.width - 15, canvas.height - 30);
          ctx.lineTo(canvas.width - 15, cutY);
          ctx.lineTo(cx, cutY);
          ctx.arc(cx, cy, R, startAngle, startAngle + phiMax, false);
          ctx.lineTo(cx - R * Math.sin(phiMax), uncutY);
          ctx.lineTo(15, uncutY);
        } else {
          // Right-to-Left feed: Uncut on Right, Cut on Left (standard)
          ctx.moveTo(15, canvas.height - 30);
          ctx.lineTo(canvas.width - 15, canvas.height - 30);
          ctx.lineTo(canvas.width - 15, uncutY);
          ctx.lineTo(cx + R * Math.sin(phiMax), uncutY);
          ctx.arc(cx, cy, R, startAngle - phiMax, startAngle, false);
          ctx.lineTo(15, cutY);
        }
        ctx.closePath();

        ctx.fillStyle = material.color;
        ctx.fill();
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Workpiece machined and uncut surface textures
        ctx.save();
        if (feedDirection === 'left-to-right') {
          // Left uncut texture
          ctx.save();
          ctx.beginPath();
          ctx.rect(15, uncutY + 2, cx - R * Math.sin(phiMax) - 15, canvas.height - uncutY - 32);
          ctx.clip();
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.15)';
          ctx.lineWidth = 4;
          for (let x = -40; x < canvas.width; x += 15) {
            const sx = x - (isPlaying ? feedOffsetRef.current : 0);
            ctx.beginPath();
            ctx.moveTo(sx, uncutY);
            ctx.lineTo(sx - 20, canvas.height);
            ctx.stroke();
          }
          ctx.restore();

          // Right cut texture
          ctx.save();
          ctx.beginPath();
          ctx.rect(cx, cutY + 2, canvas.width - cx - 15, canvas.height - cutY - 32);
          ctx.clip();
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.15)';
          ctx.lineWidth = 4;
          for (let x = -40; x < canvas.width; x += 15) {
            const sx = x - (isPlaying ? feedOffsetRef.current : 0);
            ctx.beginPath();
            ctx.moveTo(sx, cutY);
            ctx.lineTo(sx - 20, canvas.height);
            ctx.stroke();
          }
          ctx.restore();
        } else {
          // Right-to-Left standard texture (Left cut, Right uncut)
          ctx.save();
          ctx.beginPath();
          ctx.rect(15, cutY + 2, cx + R * Math.sin(phiMax) - 15, canvas.height - cutY - 32);
          ctx.clip();
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.15)';
          ctx.lineWidth = 4;
          for (let x = -40; x < canvas.width; x += 15) {
            const sx = x - (isPlaying ? feedOffsetRef.current : 0);
            ctx.beginPath();
            ctx.moveTo(sx, cutY);
            ctx.lineTo(sx - 20, canvas.height);
            ctx.stroke();
          }
          ctx.restore();

          ctx.save();
          ctx.beginPath();
          ctx.rect(cx + R * Math.sin(phiMax), uncutY + 2, canvas.width - cx - R * Math.sin(phiMax) - 15, canvas.height - uncutY - 32);
          ctx.clip();
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.15)';
          ctx.lineWidth = 4;
          for (let x = -40; x < canvas.width; x += 15) {
            const sx = x - (isPlaying ? feedOffsetRef.current : 0);
            ctx.beginPath();
            ctx.moveTo(sx, uncutY);
            ctx.lineTo(sx - 20, canvas.height);
            ctx.stroke();
          }
          ctx.restore();
        }
        ctx.restore();

        // 1.5 Draw Crescent Chip Formation Layers (Thin-to-Thick / Thick-to-Thin)
        const drawCrescentWedge = (start: number, end: number) => {
          ctx.save();
          ctx.beginPath();
          const samples = 40;
          for (let j = 0; j <= samples; j++) {
            const t = j / samples;
            const theta = start + t * (end - start);
            
            // Linear interpolation of chip thickness: always thin/0 at the bottom (Math.PI / 2), and thick at the top/exit/entry
            const distFromBottom = Math.abs(theta - Math.PI / 2) / phiMax;
            const thickness = distFromBottom * 11;
            
            const rOuter = R + thickness;
            const x = cx + rOuter * Math.cos(theta);
            const y = cy + rOuter * Math.sin(theta);
            if (j === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          for (let j = samples; j >= 0; j--) {
            const t = j / samples;
            const theta = start + t * (end - start);
            const x = cx + R * Math.cos(theta);
            const y = cy + R * Math.sin(theta);
            ctx.lineTo(x, y);
          }
          ctx.closePath();
          
          ctx.fillStyle = 'rgba(245, 158, 11, 0.28)';
          ctx.fill();
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 1.8;
          ctx.stroke();
          ctx.restore();
        };

        // Draw wedges based on state
        if (feedDirection === 'right-to-left') {
          drawCrescentWedge(startAngle - phiMax, startAngle);
        } else {
          drawCrescentWedge(startAngle, startAngle + phiMax);
        }

        // Draw clean labels for Entry/Exit and Chip Thickness
        const drawChipLabel = (text: string, x: number, y: number, color: string) => {
          ctx.save();
          ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
          ctx.font = 'bold 8px sans-serif';
          const txtWidth = ctx.measureText(text).width;
          ctx.fillRect(x - txtWidth / 2 - 4, y - 6, txtWidth + 8, 12);
          ctx.strokeStyle = '#334155';
          ctx.strokeRect(x - txtWidth / 2 - 4, y - 6, txtWidth + 8, 12);
          ctx.fillStyle = color;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(text, x, y);
          ctx.restore();
        };

        if (feedDirection === 'right-to-left') {
          if (mode === 'up') {
            drawChipLabel('Entry (Thin Chip)', cx + 30, cy + R + 18, '#cbd5e1');
            drawChipLabel('Exit (Thick Chip)', cx + R * Math.cos(startAngle - phiMax) + 40, cy + R * Math.sin(startAngle - phiMax) - 5, '#f59e0b');
          } else {
            drawChipLabel('Exit (Thin Chip)', cx + 30, cy + R + 18, '#cbd5e1');
            drawChipLabel('Entry (Thick Chip)', cx + R * Math.cos(startAngle - phiMax) + 40, cy + R * Math.sin(startAngle - phiMax) - 5, '#f59e0b');
          }
        } else {
          if (mode === 'up') {
            drawChipLabel('Entry (Thin Chip)', cx - 30, cy + R + 18, '#cbd5e1');
            drawChipLabel('Exit (Thick Chip)', cx - R * Math.cos(startAngle - phiMax) - 40, cy + R * Math.sin(startAngle - phiMax) - 5, '#f59e0b');
          } else {
            drawChipLabel('Exit (Thin Chip)', cx - 30, cy + R + 18, '#cbd5e1');
            drawChipLabel('Entry (Thick Chip)', cx - R * Math.cos(startAngle - phiMax) - 40, cy + R * Math.sin(startAngle - phiMax) - 5, '#f59e0b');
          }
        }

        // Draw heat / shear boundary zone
        let arcStart = startAngle - phiMax;
        let arcEnd = startAngle;
        if (feedDirection === 'left-to-right') {
          arcStart = startAngle;
          arcEnd = startAngle + phiMax;
        }

        ctx.beginPath();
        ctx.arc(cx, cy, R, arcStart, arcEnd, false);
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 3;
        ctx.stroke();

        if (showGlow) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, cy, R, arcStart, arcEnd, false);
          ctx.strokeStyle = 'rgba(244, 63, 94, 0.35)';
          ctx.lineWidth = 12;
          ctx.stroke();
          ctx.restore();
        }

        // 2. Draw Cutter Body
        ctx.beginPath();
        ctx.arc(cx, cy, R - 15, 0, 2 * Math.PI);
        const radGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, R - 15);
        radGrad.addColorStop(0, '#334155');
        radGrad.addColorStop(1, '#1e293b');
        ctx.fillStyle = radGrad;
        ctx.fill();
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Inner spindle collar
        ctx.beginPath();
        ctx.arc(cx, cy, 22, 0, 2 * Math.PI);
        ctx.fillStyle = '#0f172a';
        ctx.fill();
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Keyway slot
        ctx.fillStyle = '#475569';
        ctx.fillRect(cx - 5, cy - 25, 10, 8);

        // 3. Draw Rotating Carbide Teeth
        const baseAngle = angleRef.current;
        const angleStep = (2 * Math.PI) / teeth;
        const cuttingTeeth: Array<{ angle: number; x: number; y: number }> = [];

        for (let i = 0; i < teeth; i++) {
          const toothAngle = baseAngle + i * angleStep;
          const tx = cx + R * Math.cos(toothAngle);
          const ty = cy + R * Math.sin(toothAngle);

          let normalizedAngle = toothAngle % (2 * Math.PI);
          if (normalizedAngle < 0) normalizedAngle += 2 * Math.PI;

          // Compute active cutting zone boundary based on feed direction
          let inCuttingZone = false;
          let lowBound = Math.PI / 2 - phiMax;
          let upBound = Math.PI / 2;

          if (feedDirection === 'left-to-right') {
            lowBound = Math.PI / 2;
            upBound = Math.PI / 2 + phiMax;
            inCuttingZone = normalizedAngle >= lowBound && normalizedAngle <= upBound;
          } else {
            lowBound = Math.PI / 2 - phiMax;
            upBound = Math.PI / 2;
            inCuttingZone = normalizedAngle >= lowBound && normalizedAngle <= upBound;
          }

          // Draw Tooth Flute Profile
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          const innerRadius = R - 20;
          const backAngle = toothAngle + (rotation === 'ccw' ? 0.35 : -0.35);
          const bx = cx + innerRadius * Math.cos(backAngle);
          const by = cy + innerRadius * Math.sin(backAngle);
          ctx.quadraticCurveTo(
            cx + (R - 5) * Math.cos(backAngle + (rotation === 'ccw' ? 0.1 : -0.1)),
            cy + (R - 5) * Math.sin(backAngle + (rotation === 'ccw' ? 0.1 : -0.1)),
            bx,
            by
          );
          const baseRadius = R - 15;
          const baseX = cx + baseRadius * Math.cos(toothAngle + (rotation === 'ccw' ? 0.6 : -0.6));
          const baseY = cy + baseRadius * Math.sin(toothAngle + (rotation === 'ccw' ? 0.6 : -0.6));
          ctx.lineTo(baseX, baseY);
          ctx.closePath();

          ctx.fillStyle = '#475569';
          ctx.fill();
          ctx.strokeStyle = '#94a3b8';
          ctx.stroke();

          // Gold carbide tip
          ctx.beginPath();
          ctx.arc(tx, ty, 4.5, 0, 2 * Math.PI);
          ctx.fillStyle = '#eab308';
          ctx.fill();
          ctx.strokeStyle = '#ca8a04';
          ctx.lineWidth = 1;
          ctx.stroke();

          // Flute index label
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 9px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`${i + 1}`, cx + (R - 25) * Math.cos(toothAngle), cy + (R - 25) * Math.sin(toothAngle));

          if (inCuttingZone && speed > 0) {
            // The thickness is physically determined by the angle from the machined surface (bottom, Math.PI / 2).
            // It is 0 at the bottom and max at the side (Math.PI / 2 +/- phiMax).
            const deltaPhi = Math.abs(normalizedAngle - Math.PI / 2);
            cuttingTeeth.push({ angle: deltaPhi, x: tx, y: ty });

            // Visual chip layer being cut
            ctx.save();
            ctx.beginPath();
            ctx.lineWidth = Math.max(1.5, Math.abs(Math.sin(deltaPhi)) * 6 + 1.5);
            ctx.strokeStyle = material.chipsColor;
            ctx.lineCap = 'round';
            const arcSpread = 0.08;
            if (rotation === 'ccw') {
              // Tooth moves towards smaller angles, chip should be ahead (smaller angle)
              ctx.arc(cx, cy, R - 1, normalizedAngle - arcSpread, normalizedAngle, false);
            } else {
              // Tooth moves towards larger angles, chip should be ahead (larger angle)
              ctx.arc(cx, cy, R - 1, normalizedAngle, normalizedAngle + arcSpread, false);
            }
            ctx.stroke();
            ctx.restore();

            // Spawn visual chips flying away from edge
            if (isPlaying && Math.random() < 0.45) {
              const exitTangentialAngle = toothAngle + (rotation === 'ccw' ? -Math.PI / 2 : Math.PI / 2);
              const speedMult = (speed / 1000) * 5 + 3.5;
              let biasX = 0;
              let biasY = -1.5;
              if (tx > cx) {
                biasX = 2; // fly right
              } else {
                biasX = -2; // fly left
              }
              const vx = Math.cos(exitTangentialAngle) * speedMult + biasX + (Math.random() - 0.5) * 2;
              const vy = Math.sin(exitTangentialAngle) * speedMult + biasY - Math.random() * 3;

              setParticles((prev) => [
                ...prev,
                {
                  x: tx,
                  y: ty,
                  vx,
                  vy,
                  life: 1.0,
                  size: Math.random() * 2.5 + 1.5,
                  color: material.chipsColor,
                },
              ]);
            }
          }
        }

        // Draw flowing chips
        particles.forEach((p) => {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, 2 * Math.PI);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.life;
          ctx.fill();
          ctx.globalAlpha = 1.0;
        });

      }

      ctx.restore();

      // Show small legend/labels in the upper left corner
      drawLegend(ctx, mode);

      if (isPlaying) {
        animationRef.current = requestAnimationFrame(draw);
      }
    };

    if (isPlaying) {
      animationRef.current = requestAnimationFrame(draw);
    } else {
      draw(performance.now());
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [
    mode, speed, feed, depthOfCut, teeth, material, isPlaying, zoom, 
    showGlow, rotation, feedDirection
  ]);

  // Clean vector arrow function
  const drawArrow = (
    ctx: CanvasRenderingContext2D,
    fromx: number,
    fromy: number,
    tox: number,
    toy: number,
    color: string,
    lineWidth: number,
    label?: string
  ) => {
    const headlen = 8;
    const angle = Math.atan2(toy - fromy, tox - fromx);

    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lineWidth;

    ctx.beginPath();
    ctx.moveTo(fromx, fromy);
    ctx.lineTo(tox, toy);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(tox, toy);
    ctx.lineTo(tox - headlen * Math.cos(angle - Math.PI / 6), toy - headlen * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(tox - headlen * Math.cos(angle + Math.PI / 6), toy - headlen * Math.sin(angle + Math.PI / 6));
    ctx.closePath();
    ctx.fill();

    if (label) {
      ctx.font = 'bold 8px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      const mx = (fromx + tox) / 2;
      const my = (fromy + toy) / 2 - 4;
      ctx.fillText(label, mx, my);
    }
    ctx.restore();
  };

  // Quick legend helper
  const drawLegend = (
    ctx: CanvasRenderingContext2D, 
    mode: MillingMode
  ) => {
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.fillRect(15, 15, 185, 78);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(15, 15, 185, 78);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 9px monospace';
    ctx.fillText('UP/DOWN PHYSICS', 22, 28);

    ctx.font = '7.5px monospace';
    ctx.fillStyle = mode === 'up' ? '#f43f5e' : '#10b981';
    ctx.fillText(`Process: ${mode === 'up' ? 'UP (Conventional)' : 'DOWN (Climb)'}`, 22, 42);
    ctx.fillStyle = '#38bdf8';
    ctx.fillText(`Feed velocity: ${feed} mm/min`, 22, 53);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(`Active Cutter: Flat 4T`, 22, 64);

    ctx.restore();
  };

  return (
    <div className="flex flex-col bg-slate-800 border border-slate-700 rounded-3xl overflow-hidden shadow-xl h-full" id="milling-canvas-panel">
      {/* Visual Sandbox Controls */}
      <div className="flex items-center justify-between px-5 py-3.5 bg-slate-900/60 border-b border-slate-750">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse"></span>
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-200 font-mono">
            Up & Down Milling Simulation
          </h3>
        </div>
        <div className="flex items-center gap-2">
          {true && (
            <>
              {/* Show Glow toggle */}
              <button
                id="toggle-glow"
                onClick={() => setShowGlow(!showGlow)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[10px] font-bold transition-all border ${
                  showGlow 
                    ? 'bg-indigo-600/20 text-indigo-300 border-indigo-500/40' 
                    : 'bg-slate-950 text-slate-500 border-slate-800 hover:text-slate-300'
                }`}
                title="Toggle Friction Glow"
              >
                <Eye className="w-3 h-3" />
                <span>Shear Glow</span>
              </button>

              <div className="h-4 w-px bg-slate-700 mx-1"></div>
            </>
          )}

          {/* Zoom controls */}
          <button
            id="zoom-in-btn"
            onClick={() => setZoom(Math.min(1.4, zoom + 0.1))}
            className="p-1.5 rounded-xl bg-slate-950 hover:bg-slate-900 text-slate-400 transition-colors border border-slate-800"
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            id="zoom-out-btn"
            onClick={() => setZoom(Math.max(0.65, zoom - 0.1))}
            className="p-1.5 rounded-xl bg-slate-950 hover:bg-slate-900 text-slate-400 transition-colors border border-slate-800"
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Canvas Wrapper */}
      <div className="relative flex-1 bg-slate-950 flex items-center justify-center p-3 min-h-[220px] sm:min-h-[330px]">
        <canvas
          ref={canvasRef}
          width={540}
          height={320}
          className="rounded-2xl shadow-inner w-full max-w-full aspect-[27/16] object-contain border border-slate-850"
        />

        {/* Small floating info text */}
        <div className="absolute bottom-3 right-3 sm:bottom-5 sm:right-5 flex items-center gap-1.5 bg-slate-900/90 text-[9px] text-slate-400 px-2.5 py-1 rounded-xl border border-slate-800 font-mono">
          <HelpCircle className="w-3.5 h-3.5 text-indigo-400" />
          <span>Workpiece feed: {feedDirection === 'right-to-left' ? 'Leftwards (←)' : 'Rightwards (→)'}</span>
        </div>
      </div>

      {/* Animation Control Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3.5 bg-slate-900/60 border-t border-slate-750">
        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <button
            id="play-pause-btn"
            onClick={() => setIsPlaying(!isPlaying)}
            className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl font-black uppercase text-[10px] tracking-wider transition-all shadow-md flex-1 sm:flex-initial ${
              isPlaying
                ? 'bg-amber-600 hover:bg-amber-500 text-white'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white'
            }`}
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5 fill-current" />
                <span>Pause Physics</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Start Physics</span>
              </>
            )}
          </button>

          <button
            id="reset-physics-btn"
            onClick={handleReset}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-900 text-slate-300 text-[10px] font-bold transition-all border border-slate-800 shadow-sm flex-1 sm:flex-initial"
            title="Reset positions"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Reset Positions</span>
          </button>
        </div>

        <div className="text-[9px] text-slate-500 font-bold tracking-wider font-mono flex items-center justify-center sm:justify-start gap-4 w-full sm:w-auto mt-1 sm:mt-0 border-t border-slate-800/40 sm:border-none pt-2 sm:pt-0">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
            <span>Feed: <strong className="text-slate-300 font-black">{feed} mm/min</strong></span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            <span>Speed: <strong className="text-slate-300 font-black">{speed} RPM</strong></span>
          </div>
        </div>
      </div>
    </div>
  );
}

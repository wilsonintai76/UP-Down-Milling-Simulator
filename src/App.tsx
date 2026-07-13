import React, { useState } from 'react';
import { MillingMode } from './types';
import MillingCanvas from './components/MillingCanvas';
import { 
  Wrench, 
  RotateCw, 
  Compass, 
  Info,
  Sliders
} from 'lucide-react';

export default function App() {
  // Core States
  const [rotation, setRotation] = useState<'cw' | 'ccw'>('cw');
  const [feedDirection, setFeedDirection] = useState<'left-to-right' | 'right-to-left'>('right-to-left');
  const [speed, setSpeed] = useState<number>(1500); // RPM (500 to 3000)
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  // Derived Mode
  const activeMode: MillingMode = ((rotation === 'ccw' && feedDirection === 'right-to-left') || (rotation === 'cw' && feedDirection === 'left-to-right') ? 'up' : 'down');

  // Constants
  const feed = 240; // mm/min (constant)
  const depthOfCut = 2.0; // mm (constant)
  const teeth = 4; // flutes (constant)
  const diameter = 40; // mm (constant)

  // Hardcoded premium material properties for aluminum
  const material = {
    id: 'aluminum',
    name: 'Aluminum (6061-T6)',
    specificForce: 700,
    color: '#cbd5e1', // slate-300
    chipsColor: '#e2e8f0', // slate-200
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans antialiased p-3 sm:p-6" id="app-root">
      {/* Dynamic Lab Header */}
      <header className="max-w-6xl mx-auto mb-6 bg-slate-800 border border-slate-700 p-4 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-2xl rounded-3xl" id="main-header">
        <div className="flex items-start gap-3 sm:gap-4">
          <div className="p-2 sm:p-3 bg-indigo-500/10 border border-indigo-500/30 rounded-2xl mt-1 shrink-0">
            <Wrench className="w-5 h-5 sm:w-6 sm:h-6 text-indigo-400 animate-pulse" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-1">
              <span className="text-[9px] sm:text-[10px] font-black text-indigo-400 uppercase tracking-widest font-mono">
                Interactive Physics Lab
              </span>
              <span className="px-1.5 py-0.5 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-full text-[8px] sm:text-[9px] font-extrabold uppercase tracking-wider">
                Simulation Active
              </span>
            </div>
            <h1 className="text-lg sm:text-2xl font-black tracking-tight uppercase text-white">
              Milling Mechanics <span className="font-light text-slate-400">Sandbox</span>
            </h1>
            <p className="text-[11px] sm:text-xs text-slate-400 mt-1 max-w-xl leading-relaxed">
              Explore machining physics inside a high-fidelity interactive simulation. Compare forces, chip thickness profiles, and vector fields of Climb (Down) vs Conventional (Up) milling.
            </p>
          </div>
        </div>
      </header>

      {/* Main Interactive Workspace Grid */}
      <main className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6" id="dashboard-grid">
        
        {/* Left Column: Contextual Controls (4 Cols) - Rendered second on mobile for canvas priority */}
        <div className="lg:col-span-4 flex flex-col gap-6 order-2 lg:order-1" id="controls-column">
          
          {/* Main Controls Panel */}
          <section className="bg-slate-800 border border-slate-700 rounded-3xl p-4 sm:p-5 shadow-xl flex flex-col gap-5" id="control-card">
            <div className="flex items-center gap-2 pb-2.5 border-b border-slate-700/65">
              <Sliders className="w-5 h-5 text-indigo-400" />
              <h2 className="text-xs font-black uppercase tracking-wider text-slate-200 font-mono">
                Physics Controls
              </h2>
            </div>

            <div className="flex flex-col gap-5">
                {/* 1. High-Level Preset Modes */}
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider block mb-2">
                    Milling Presets (High-Level)
                  </label>
                  <div className="grid grid-cols-2 gap-1.5 bg-slate-900 p-1 rounded-2xl border border-slate-800">
                    <button
                      id="mode-up-toggle"
                      onClick={() => {
                        if (rotation === 'ccw') {
                          setFeedDirection('right-to-left');
                        } else {
                          setFeedDirection('left-to-right');
                        }
                      }}
                      className={`py-2 px-1 rounded-xl text-[10px] font-black tracking-tight transition-all text-center ${
                        activeMode === 'up'
                          ? 'bg-rose-500/25 border border-rose-500/50 text-rose-300 shadow-md'
                          : 'text-slate-400 hover:text-slate-200 border border-transparent'
                      }`}
                    >
                      Up Mill
                    </button>
                    <button
                      id="mode-down-toggle"
                      onClick={() => {
                        if (rotation === 'ccw') {
                          setFeedDirection('left-to-right');
                        } else {
                          setFeedDirection('right-to-left');
                        }
                      }}
                      className={`py-2 px-1 rounded-xl text-[10px] font-black tracking-tight transition-all text-center ${
                        activeMode === 'down'
                          ? 'bg-emerald-500/25 border border-emerald-500/50 text-emerald-300 shadow-md'
                          : 'text-slate-400 hover:text-slate-200 border border-transparent'
                      }`}
                    >
                      Down Mill
                    </button>
                  </div>
                </div>

                {/* 2. Kinematic Override Variables */}
                <div className="bg-slate-900/40 border border-slate-750 p-3 rounded-2xl flex flex-col gap-3">
                  <span className="text-[9px] font-black uppercase text-indigo-400 tracking-wider">
                    Kinematic Overrides (Physics Variables)
                  </span>

                  {/* Spindle Rotation */}
                  <div>
                    <span className="text-[9px] font-bold text-slate-400 block mb-1 uppercase">Spindle Rotation</span>
                    <div className="grid grid-cols-2 gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-900">
                      <button
                        onClick={() => setRotation('cw')}
                        className={`py-1 px-1.5 rounded-lg text-[9px] font-bold transition-all text-center leading-tight ${
                          rotation === 'cw'
                            ? 'bg-slate-800 text-indigo-300 border border-slate-700/60 font-black'
                            : 'text-slate-500 hover:text-slate-300 border border-transparent'
                        }`}
                      >
                        CW (Standard)
                      </button>
                      <button
                        onClick={() => setRotation('ccw')}
                        className={`py-1 px-1.5 rounded-lg text-[9px] font-bold transition-all text-center leading-tight ${
                          rotation === 'ccw'
                            ? 'bg-slate-800 text-indigo-300 border border-slate-700/60 font-black'
                            : 'text-slate-500 hover:text-slate-300 border border-transparent'
                        }`}
                      >
                        CCW (Reverse)
                      </button>
                    </div>
                  </div>

                  {/* Feed Direction */}
                  <div>
                    <span className="text-[9px] font-bold text-slate-400 block mb-1 uppercase">Workpiece Feed</span>
                    <div className="grid grid-cols-2 gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-900">
                      <button
                        onClick={() => setFeedDirection('right-to-left')}
                        className={`py-1 px-1.5 rounded-lg text-[9px] font-bold transition-all text-center leading-tight ${
                          feedDirection === 'right-to-left'
                            ? 'bg-slate-800 text-indigo-300 border border-slate-700/60 font-black'
                            : 'text-slate-500 hover:text-slate-300 border border-transparent'
                        }`}
                      >
                        Right to Left (←)
                      </button>
                      <button
                        onClick={() => setFeedDirection('left-to-right')}
                        className={`py-1 px-1.5 rounded-lg text-[9px] font-bold transition-all text-center leading-tight ${
                          feedDirection === 'left-to-right'
                            ? 'bg-slate-800 text-indigo-300 border border-slate-700/60 font-black'
                            : 'text-slate-500 hover:text-slate-300 border border-transparent'
                        }`}
                      >
                        Left to Right (→)
                      </button>
                    </div>
                  </div>

                </div>

                {/* State explanation display */}
                <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-3 text-xs leading-normal text-slate-300">
                  <div className="flex items-center gap-1.5 font-bold mb-1.5 text-indigo-300">
                    <Info className="w-4 h-4 shrink-0" />
                    <span>Active Mechanics: <span className="uppercase text-white font-black">{(activeMode === 'up' ? 'Up Milling' : 'Down Milling')}</span></span>
                  </div>
                  {activeMode === 'up' ? (
                    <p className="text-[11px] text-slate-400">
                      <strong>Conventional (Up) milling</strong>: The tooth cuts upward through the material, starting at zero chip thickness (sliding friction) and exiting with a <strong className="text-rose-400 font-bold">thick</strong> chip, causing upward lifting forces.
                    </p>
                  ) : (
                    <p className="text-[11px] text-slate-400">
                      <strong>Climb (Down) milling</strong>: The tooth shears instantly into a <strong className="text-emerald-400 font-bold">thick</strong> chip and tapers down to zero at exit, creating downward clamping forces and superior surface finish.
                    </p>
                  )}
                </div>
              </div>



            <hr className="border-slate-750" />

            {/* The ONLY machining parameter slider: Spindle Speed (RPM) */}
            <div>
              <div className="flex justify-between text-[10px] font-black uppercase tracking-wider mb-2">
                <span className="text-slate-400">Spindle Speed (N)</span>
                <span className="text-indigo-400 font-black font-mono">{speed} RPM</span>
              </div>
              <input
                id="spindle-speed-slider"
                type="range"
                min="500"
                max="3000"
                step="50"
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="w-full accent-indigo-500 h-2 bg-slate-900 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-slate-500 font-mono mt-1.5">
                <span>500 RPM (Roughing)</span>
                <span>3000 RPM (Finishing)</span>
              </div>
            </div>
          </section>

          {/* Quick Concept Card */}
          <section className="bg-slate-800/60 border border-slate-750 rounded-3xl p-5 shadow-sm">
            <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2 flex items-center gap-1.5">
              <RotateCw className="w-4 h-4 text-indigo-400" />
              Interactive Lab Feedback
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Use the play controls on the right to pause physics at any frame. Drag the Spindle Speed slider to instantly witness real-time frequency changes in cutting vectors, shear heat glows, and chip generation rates.
            </p>
          </section>
        </div>

        {/* Right Column: Visual Physics Canvas (8 Cols) - Rendered first on mobile */}
        <div className="lg:col-span-8 flex flex-col gap-6 order-1 lg:order-2" id="visualization-column">
          <MillingCanvas
            mode={activeMode}
            speed={speed}
            feed={feed}
            depthOfCut={depthOfCut}
            teeth={teeth}
            material={material}
            isPlaying={isPlaying}
            setIsPlaying={setIsPlaying}
            diameter={diameter}
            rotation={rotation}
            feedDirection={feedDirection}
          />
        </div>
      </main>

      {/* Dynamic Mechanics Study Panel */}
      <section className="max-w-6xl mx-auto mt-8 bg-slate-800 border border-slate-700/60 rounded-3xl p-5 sm:p-7 shadow-2xl" id="theory-panel">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-700/60">
          <div className="flex items-center gap-2.5">
            <Info className="w-5 h-5 text-indigo-400" id="theory-icon" />
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-200 font-mono">
              Real-time Mechanics Study
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-slate-400 font-mono uppercase">Active State:</span>
            {activeMode === 'up' && (
              <span className="px-3 py-1 bg-rose-500/10 text-rose-400 border border-rose-500/30 rounded-xl text-[10px] font-black uppercase tracking-wider">
                Up Milling (Conventional)
              </span>
            )}
            {activeMode === 'down' && (
              <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded-xl text-[10px] font-black uppercase tracking-wider">
                Down Milling (Climb)
              </span>
            )}
          </div>
        </div>

        {activeMode === 'up' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Card 1: Kinematic Direction */}
              <div className="bg-slate-900/60 border border-slate-750 p-4 rounded-2xl flex flex-col gap-2">
                <div className="flex items-center gap-2 text-rose-400 font-bold text-xs uppercase tracking-wider font-mono">
                  <span>🔄</span>
                  <span>Kinematic Contact</span>
                </div>
                <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed">
                  Cutter teeth move in the <strong className="text-white">opposite direction</strong> to the workpiece feed at the point of contact, forcing the tooth to slide before cutting.
                </p>
              </div>

              {/* Card 2: Chip Thickness */}
              <div className="bg-slate-900/60 border border-slate-750 p-4 rounded-2xl flex flex-col gap-2">
                <div className="flex items-center gap-2 text-rose-400 font-bold text-xs uppercase tracking-wider font-mono">
                  <span>📈</span>
                  <span>Chip Thickness Profile</span>
                </div>
                <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed">
                  Starts at <strong className="text-rose-300">zero thickness</strong> and reaches <strong className="text-rose-300">maximum thickness</strong> at exit. This causes severe rubbing/friction at entry.
                </p>
              </div>

              {/* Card 3: Force Behavior */}
              <div className="bg-slate-900/60 border border-slate-750 p-4 rounded-2xl flex flex-col gap-2">
                <div className="flex items-center gap-2 text-rose-400 font-bold text-xs uppercase tracking-wider font-mono">
                  <span>⬆️</span>
                  <span>Workpiece Lifting Force</span>
                </div>
                <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed">
                  The cutting forces point <strong className="text-rose-300">upward</strong>, trying to pull/lift the workpiece off the table. Requires rigid fixtures to prevent vibration.
                </p>
              </div>

              {/* Card 4: Efficiency & Tool Life */}
              <div className="bg-slate-900/60 border border-slate-750 p-4 rounded-2xl flex flex-col gap-2">
                <div className="flex items-center gap-2 text-rose-400 font-bold text-xs uppercase tracking-wider font-mono">
                  <span>⚙️</span>
                  <span>Friction & Tool Wear</span>
                </div>
                <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed">
                  Initial sliding creates high friction, heat, and <strong className="text-rose-300">accelerated tool wear</strong>. Less energy-efficient than down milling.
                </p>
              </div>

              {/* Card 5: Surface Quality */}
              <div className="bg-slate-900/60 border border-slate-750 p-4 rounded-2xl flex flex-col gap-2">
                <div className="flex items-center gap-2 text-rose-400 font-bold text-xs uppercase tracking-wider font-mono">
                  <span>✔️</span>
                  <span>Surface Finish</span>
                </div>
                <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed">
                  <strong className="text-rose-300">Poorer finish</strong>. Chips are carried upwards and ejected in front of the cut path, causing chips to be re-cut and scratch the surface.
                </p>
              </div>

              {/* Card 6: Application */}
              <div className="bg-slate-900/60 border border-slate-750 p-4 rounded-2xl flex flex-col gap-2">
                <div className="flex items-center gap-2 text-rose-400 font-bold text-xs uppercase tracking-wider font-mono">
                  <span>🛡️</span>
                  <span>When to Use</span>
                </div>
                <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed">
                  Required on <strong className="text-rose-300">older manual machines</strong> with table backlash to prevent self-feeding. Also great for castings with hard, abrasive outer skins.
                </p>
              </div>
            </div>

            <div className="p-4 bg-rose-500/5 border border-rose-500/10 rounded-2xl flex items-start gap-3">
              <span className="text-lg shrink-0">💡</span>
              <div className="text-xs text-slate-300 leading-relaxed">
                <strong className="font-extrabold uppercase text-rose-400 font-mono text-[10px]">Student Note:</strong> Conventional up-milling was the historical standard because old machines had loose lead screws. Notice in the animation how chips fly up and forward because the teeth scoop the material from the bottom upwards.
              </div>
            </div>
          </div>
        )}

        {activeMode === 'down' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Card 1: Kinematic Direction */}
              <div className="bg-slate-900/60 border border-slate-750 p-4 rounded-2xl flex flex-col gap-2">
                <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase tracking-wider font-mono">
                  <span>🔄</span>
                  <span>Kinematic Contact</span>
                </div>
                <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed">
                  Cutter teeth move in the <strong className="text-white">same direction</strong> as the workpiece feed at the point of shear contact, engaging the material immediately.
                </p>
              </div>

              {/* Card 2: Chip Thickness */}
              <div className="bg-slate-900/60 border border-slate-750 p-4 rounded-2xl flex flex-col gap-2">
                <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase tracking-wider font-mono">
                  <span>📈</span>
                  <span>Chip Thickness Profile</span>
                </div>
                <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed">
                  Starts at <strong className="text-emerald-300">maximum thickness</strong> and decreases to <strong className="text-emerald-300">zero</strong> at exit. Instantly shears chips, eliminating rubbing.
                </p>
              </div>

              {/* Card 3: Force Behavior */}
              <div className="bg-slate-900/60 border border-slate-750 p-4 rounded-2xl flex flex-col gap-2">
                <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase tracking-wider font-mono">
                  <span>⬇️</span>
                  <span>Workpiece Clamping Force</span>
                </div>
                <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed">
                  Forces point <strong className="text-emerald-300">downward</strong>, actively pressing the workpiece into the machine table. This helps stabilize thin or delicate parts.
                </p>
              </div>

              {/* Card 4: Efficiency & Tool Life */}
              <div className="bg-slate-900/60 border border-slate-750 p-4 rounded-2xl flex flex-col gap-2">
                <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase tracking-wider font-mono">
                  <span>⚙️</span>
                  <span>High Efficiency & Tool Life</span>
                </div>
                <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed">
                  With friction-free cutting, heat goes into the chip rather than the tool. Tool life is <strong className="text-emerald-300">increased up to 50%</strong>. Highly energy-efficient.
                </p>
              </div>

              {/* Card 5: Surface Quality */}
              <div className="bg-slate-900/60 border border-slate-750 p-4 rounded-2xl flex flex-col gap-2">
                <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase tracking-wider font-mono">
                  <span>✔️</span>
                  <span>Excellent Surface Finish</span>
                </div>
                <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed">
                  Produces a <strong className="text-emerald-300">polished surface finish</strong>. Chips are discarded behind the tool, so they never get re-cut or scratch the finished surface.
                </p>
              </div>

              {/* Card 6: Application */}
              <div className="bg-slate-900/60 border border-slate-750 p-4 rounded-2xl flex flex-col gap-2">
                <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase tracking-wider font-mono">
                  <span>🛡️</span>
                  <span>When to Use</span>
                </div>
                <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed">
                  Standard choice for <strong className="text-emerald-300">modern rigid CNC machines</strong>. Do not use on manual tables without backlash eliminators, as the cutter can pull the table and crash.
                </p>
              </div>
            </div>

            <div className="p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl flex items-start gap-3">
              <span className="text-lg shrink-0">💡</span>
              <div className="text-xs text-slate-300 leading-relaxed">
                <strong className="font-extrabold uppercase text-emerald-400 font-mono text-[10px]">Student Note:</strong> Down milling is also called "Climb Milling" because the tool tries to climb onto the metal. In the simulator, notice how the chips fly out backwards and downwards relative to the feeding workpiece.
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Visually clean minimalist footer */}
      <footer className="max-w-6xl mx-auto text-center mt-12 mb-6 text-[10px] text-slate-600 font-bold tracking-widest font-mono uppercase">
        UP/DOWN MILLING & CUTTER GEOMETRY SEPARATE SIMULATOR • DESIGNED FOR MANUFACTURING CONCEPTS
      </footer>
    </div>
  );
}

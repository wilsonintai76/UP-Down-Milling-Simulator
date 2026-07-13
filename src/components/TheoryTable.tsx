import React, { useState } from 'react';
import { HelpCircle, Check, AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react';

interface TheoryRow {
  parameter: string;
  conventional: string;
  climb: string;
  isClimbBetter: boolean;
  explanation: string;
}

const COMPARISON_DATA: TheoryRow[] = [
  {
    parameter: 'Chip Thickness Profile',
    conventional: 'Starts at zero, increases to maximum (0 → h_max).',
    climb: 'Starts at maximum, decreases to zero (h_max → 0).',
    isClimbBetter: true,
    explanation: 'In up milling, the tooth must slide and rub until enough stress builds up to initiate shear cutting. In climb milling, the tooth begins cutting metal instantly at maximum depth, avoiding the initial friction sliding stage.'
  },
  {
    parameter: 'Workpiece Vertical Force',
    conventional: 'UPWARD force. Tends to lift the workpiece out of the fixture.',
    climb: 'DOWNWARD force. Presses the workpiece firmly into the table.',
    isClimbBetter: true,
    explanation: 'Conventional milling sweeps the tool upwards, requiring heavy clamping pressure to prevent the work from lifting. Climb milling sweeps downwards, naturally stable and self-clamping.'
  },
  {
    parameter: 'Tool Rubbing & Wear',
    conventional: 'HIGH. Sliding friction causes extreme heat and rapid dulling.',
    climb: 'LOW. Clean shearing increases tool life by up to 50%.',
    isClimbBetter: true,
    explanation: 'Because up milling teeth glide across the surface before cutting, they suffer heavy friction. For high-strength alloys or stainless steel, this rubbing instantly work-hardens the surface, making subsequent passes even harder to cut.'
  },
  {
    parameter: 'Surface Finish Quality',
    conventional: 'POOR. Rougher texture due to rubbing marks and chip recutting.',
    climb: 'EXCELLENT. Extremely smooth, premium finish.',
    isClimbBetter: true,
    explanation: 'The rubbing phase in up milling leaves minute burnish marks and causes micro-chatter. In climb milling, the clean entry shearing action leaves an incredibly smooth glossy finish, which is the gold standard for final precision passes.'
  },
  {
    parameter: 'Backlash Safety Hazard',
    conventional: 'SAFE. Forces push against the table screw, keeping it stable.',
    climb: 'HIGH RISK. Tool pulls the table forward, risking table jump.',
    isClimbBetter: false,
    explanation: 'Older manual milling machines have slack (backlash) in their lead screws. Because climb milling pushes the workpiece in the feed direction, it can suck the slack in, pulling the table forward and causing the cutter to climb on top of the work, breaking teeth or bending the spindle.'
  },
  {
    parameter: 'Chip Disposal & Recutting',
    conventional: 'RISKY. Chips are thrown ahead of the cut and may be re-cut.',
    climb: 'CLEAN. Chips are deposited behind the tool, away from the cut.',
    isClimbBetter: true,
    explanation: 'Conventional milling deposits chips in front of the cutter path. As the tool moves forward, it often cuts those chips again, ruining surface finish. Climb milling throws chips behind the feed direction, keeping the cutting path pristine.'
  }
];

export default function TheoryTable() {
  const [expandedRow, setExpandedRow] = useState<number | null>(null);

  const toggleRow = (idx: number) => {
    if (expandedRow === idx) {
      setExpandedRow(null);
    } else {
      setExpandedRow(idx);
    }
  };

  return (
    <div className="bg-white border-2 border-slate-200 rounded-3xl p-5 shadow-sm flex flex-col justify-between" id="theory-table-panel">
      <div>
        <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-3.5">
          <HelpCircle className="w-5 h-5 text-indigo-600" />
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-800 font-display">Mechanical Comparison Ledger</h3>
        </div>

        <p className="text-[11px] text-slate-500 mb-4 leading-relaxed">
          The difference between conventional and climb milling forms the foundation of CNC tooling selection. Click on any row to expand a detailed engineering breakdown of the physical mechanics.
        </p>

        {/* Desktop View Table */}
        <div className="overflow-hidden border-2 border-slate-200 rounded-2xl bg-white">
          <div className="grid grid-cols-12 bg-slate-50 px-4 py-3 text-[10px] font-black uppercase tracking-wider text-slate-500 border-b-2 border-slate-200">
            <div className="col-span-4">Mechanical Aspect</div>
            <div className="col-span-4 text-rose-600">Up (Conventional)</div>
            <div className="col-span-4 text-emerald-600">Down (Climb)</div>
          </div>

          <div className="divide-y-2 divide-slate-100">
            {COMPARISON_DATA.map((row, idx) => {
              const isExpanded = expandedRow === idx;
              return (
                <div key={idx} className="transition-colors hover:bg-slate-50/30">
                  <button
                    id={`theory-row-btn-${idx}`}
                    onClick={() => toggleRow(idx)}
                    className="w-full text-left grid grid-cols-12 px-4 py-3.5 text-xs items-center gap-2"
                  >
                    <div className="col-span-4 font-extrabold text-slate-800 flex items-center gap-1.5 pr-2">
                      <span>{row.parameter}</span>
                      {isExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                      )}
                    </div>
                    <div className="col-span-4 text-slate-500 pr-2 flex items-start gap-1.5">
                      {!row.isClimbBetter && <Check className="w-3.5 h-3.5 text-emerald-500 mt-0.5 flex-shrink-0" />}
                      <span>{row.conventional}</span>
                    </div>
                    <div className="col-span-4 text-slate-500 flex items-start gap-1.5">
                      {row.isClimbBetter && <Check className="w-3.5 h-3.5 text-emerald-500 mt-0.5 flex-shrink-0" />}
                      {row.parameter === 'Backlash Safety Hazard' && (
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-500 mt-0.5 flex-shrink-0" />
                      )}
                      <span>{row.climb}</span>
                    </div>
                  </button>

                  {/* Expanded Explanation Section */}
                  {isExpanded && (
                    <div className="px-5 py-4 bg-indigo-50/40 border-t-2 border-indigo-100 text-[11px] text-slate-600 leading-relaxed font-sans border-l-4 border-indigo-500">
                      <div className="font-black text-indigo-700 uppercase tracking-wider text-[10px] mb-1.5">Deep-Dive Mechanics:</div>
                      {row.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-4 p-3.5 bg-slate-50 rounded-2xl border-2 border-slate-100 text-xs text-slate-500 flex items-start gap-2.5">
        <AlertTriangle className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
        <span>
          <strong className="text-slate-800 font-extrabold block mb-0.5">Pro Rule of Thumb</strong>
          Always use <strong>Climb Milling</strong> on CNC machines for better tool life and finish. Only switch to <strong>Conventional</strong> if rough casting scale is present or when using manual machines with worn lead screws.
        </span>
      </div>
    </div>
  );
}

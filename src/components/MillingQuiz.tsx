import React, { useState } from 'react';
import { QUIZ_QUESTIONS } from '../data';
import { Award, CheckCircle, XCircle, ChevronRight, RotateCcw, ShieldCheck, ClipboardCheck } from 'lucide-react';

export default function MillingQuiz() {
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedAns, setSelectedAns] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [quizComplete, setQuizComplete] = useState<boolean>(false);
  const [studentName, setStudentName] = useState<string>('');
  const [showCertificate, setShowCertificate] = useState<boolean>(false);

  const currentQuestion = QUIZ_QUESTIONS[currentIdx];

  const handleOptionClick = (optionIdx: number) => {
    if (isSubmitted) return;
    setSelectedAns(optionIdx);
  };

  const handleSubmit = () => {
    if (selectedAns === null || isSubmitted) return;
    
    setIsSubmitted(true);
    if (selectedAns === currentQuestion.correctAnswer) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 < QUIZ_QUESTIONS.length) {
      setCurrentIdx((prev) => prev + 1);
      setSelectedAns(null);
      setIsSubmitted(false);
    } else {
      setQuizComplete(true);
    }
  };

  const handleRestart = () => {
    setCurrentIdx(0);
    setSelectedAns(null);
    setIsSubmitted(false);
    setScore(0);
    setQuizComplete(false);
    setShowCertificate(false);
  };

  // Grade calculation
  const percentage = (score / QUIZ_QUESTIONS.length) * 100;
  let grade = 'F';
  let feedback = 'Keep studying the mechanical differences!';
  if (percentage >= 90) {
    grade = 'A+ (Master Machinist)';
    feedback = 'Outstanding! You have a flawless grasp of milling mechanics, vector forces, and safety guidelines!';
  } else if (percentage >= 75) {
    grade = 'B (Precision Engineer)';
    feedback = 'Great job! You understand conventional and climb milling forces and chip geometries well.';
  } else if (percentage >= 50) {
    grade = 'C (Apprentice)';
    feedback = 'Good start. Review the differences in force vectors and the danger of feed backlash.';
  }

  return (
    <div className="bg-white border-2 border-slate-200 rounded-3xl p-5 shadow-sm flex flex-col justify-between" id="quiz-panel">
      <div>
        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 mb-4">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-indigo-600" />
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-800 font-display">Student Self-Assessment</h3>
          </div>
          <span className="text-[10px] font-black uppercase bg-slate-100 text-slate-500 px-2.5 py-1 rounded-xl border border-slate-200">
            {!quizComplete ? `Q: ${currentIdx + 1} / ${QUIZ_QUESTIONS.length}` : 'Completed'}
          </span>
        </div>

        {!quizComplete ? (
          <div className="flex flex-col gap-4">
            {/* Question Text */}
            <h4 className="text-sm font-extrabold text-slate-800 leading-snug">
              {currentQuestion.question}
            </h4>

            {/* Options List */}
            <div className="flex flex-col gap-2.5">
              {currentQuestion.options.map((option, idx) => {
                let optionStyle = 'border-2 border-slate-200 hover:border-slate-300 bg-slate-50 text-slate-700 font-semibold';
                
                if (selectedAns === idx) {
                  optionStyle = 'border-2 border-indigo-500 bg-indigo-50/70 text-indigo-950 font-extrabold';
                }

                if (isSubmitted) {
                  if (idx === currentQuestion.correctAnswer) {
                    optionStyle = 'border-2 border-emerald-500 bg-emerald-50 text-emerald-950 font-black';
                  } else if (selectedAns === idx) {
                    optionStyle = 'border-2 border-rose-500 bg-rose-50 text-rose-950 font-black';
                  } else {
                    optionStyle = 'border-2 border-slate-100 opacity-40 bg-slate-50 text-slate-400';
                  }
                }

                return (
                  <button
                    key={idx}
                    id={`quiz-option-${idx}`}
                    onClick={() => handleOptionClick(idx)}
                    disabled={isSubmitted}
                    className={`w-full text-left p-3.5 rounded-2xl text-xs transition-all duration-150 flex items-center justify-between ${optionStyle}`}
                  >
                    <span>{option}</span>
                    {isSubmitted && idx === currentQuestion.correctAnswer && (
                      <CheckCircle className="w-4.5 h-4.5 text-emerald-600 flex-shrink-0 ml-2" />
                    )}
                    {isSubmitted && selectedAns === idx && idx !== currentQuestion.correctAnswer && (
                      <XCircle className="w-4.5 h-4.5 text-rose-600 flex-shrink-0 ml-2" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Explanation / Feedback block */}
            {isSubmitted && (
              <div className="p-4 rounded-2xl bg-slate-50 border-2 border-slate-100 text-xs text-slate-600 leading-relaxed mt-1 animate-fadeIn">
                <strong className={selectedAns === currentQuestion.correctAnswer ? 'text-emerald-700 font-black block mb-0.5' : 'text-rose-700 font-black block mb-0.5'}>
                  {selectedAns === currentQuestion.correctAnswer ? 'Correct Answer' : 'Incorrect Response'}
                </strong>{' '}
                {currentQuestion.explanation}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 mt-2 border-t border-slate-100 pt-4">
              {!isSubmitted ? (
                <button
                  id="quiz-submit-btn"
                  onClick={handleSubmit}
                  disabled={selectedAns === null}
                  className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                    selectedAns !== null
                      ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm cursor-pointer'
                      : 'bg-slate-100 text-slate-400 cursor-not-allowed border-2 border-slate-200'
                  }`}
                >
                  Submit Answer
                </button>
              ) : (
                <button
                  id="quiz-next-btn"
                  onClick={handleNext}
                  className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-sm"
                >
                  <span>{currentIdx + 1 === QUIZ_QUESTIONS.length ? 'Finish Quiz' : 'Next Question'}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ) : (
          /* Quiz Finished State */
          <div className="flex flex-col items-center text-center p-3">
            <Award className="w-12 h-12 text-amber-500 mb-3 animate-bounce" />
            <h4 className="text-base font-black text-slate-800">Assessment Complete!</h4>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              You scored <strong className="text-slate-800 font-extrabold">{score}</strong> out of{' '}
              <strong className="text-slate-800 font-extrabold">{QUIZ_QUESTIONS.length}</strong> ({percentage.toFixed(0)}%)
            </p>

            <div className="bg-slate-50 border-2 border-slate-100 p-4 rounded-2xl w-full mb-4">
              <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 block mb-1">
                Calculated Rank
              </span>
              <span className="text-lg font-black text-amber-600 font-display block mb-2">{grade}</span>
              <p className="text-xs text-slate-600 leading-relaxed">{feedback}</p>
            </div>

            {/* Certificate Form */}
            {percentage >= 75 && !showCertificate && (
              <div className="w-full bg-slate-50 border-2 border-slate-200 rounded-2xl p-4 mb-4">
                <span className="text-xs text-slate-700 font-extrabold block mb-2">
                  Claim your printable Machining Certificate:
                </span>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    id="student-name-input"
                    type="text"
                    placeholder="Enter Student Name"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    className="bg-white border-2 border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 placeholder-slate-400 flex-1 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-semibold"
                  />
                  <button
                    id="claim-certificate-btn"
                    onClick={() => studentName.trim() && setShowCertificate(true)}
                    disabled={!studentName.trim()}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase text-xs tracking-wider px-4 py-2 rounded-xl disabled:opacity-40 transition-colors"
                  >
                    Claim Certificate
                  </button>
                </div>
              </div>
            )}

            {/* Digital Certificate of Competence */}
            {showCertificate && (
              <div className="w-full bg-white border-4 border-double border-amber-500 p-6 rounded-2xl text-center relative overflow-hidden my-4 shadow-md">
                {/* Visual design marks */}
                <div className="absolute top-0 left-0 w-2.5 h-full bg-amber-500"></div>
                <div className="absolute top-0 right-0 w-2.5 h-full bg-amber-500"></div>
                <ShieldCheck className="w-8 h-8 text-amber-500 mx-auto mb-2 opacity-85" />
                
                <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block">
                  Certificate of Achievement
                </span>
                <h5 className="text-sm font-black text-slate-800 mt-1 mb-2 font-display uppercase tracking-wide">
                  Machining Mechanics Competency
</h5>
                <p className="text-[11px] text-slate-400 italic">This certifies that</p>
                <div className="text-base font-extrabold text-amber-600 font-serif my-2.5 border-b-2 border-slate-100 pb-1.5 px-5 inline-block">
                  {studentName}
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed max-w-[280px] mx-auto">
                  has demonstrated a comprehensive engineering knowledge of <strong>Up vs Down Milling mechanical forces</strong>, Chip Thinning geometry, and manual feed safety.
                </p>
                <div className="text-[8px] font-black uppercase tracking-widest text-slate-400 mt-4">
                  VERIFIED BY GOOGLE AI STUDIO LABS • GRADE: {grade}
                </div>
              </div>
            )}

            <button
              id="quiz-restart-btn"
              onClick={handleRestart}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold rounded-xl transition-colors border-2 border-slate-200 shadow-sm"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retry Assessment</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

import React from 'react';
import { Lightbulb, RotateCcw, Crosshair, CheckCircle2, ArrowRight, Award } from 'lucide-react';
import { Puzzle } from '../types/chess';
import { soundEffects } from '../utils/audio';

interface PuzzlesPanelProps {
  puzzles: Puzzle[];
  activePuzzle: Puzzle;
  onSelectPuzzle: (p: Puzzle) => void;
  onResetPuzzle: () => void;
  onNextPuzzle: () => void;
  isSolved: boolean;
  onRevealSolution: () => void;
}

export const PuzzlesPanel: React.FC<PuzzlesPanelProps> = ({
  puzzles,
  activePuzzle,
  onSelectPuzzle,
  onResetPuzzle,
  onNextPuzzle,
  isSolved,
  onRevealSolution,
}) => {
  const [showHint, setShowHint] = React.useState(false);

  const handlePuzzleSelect = (p: Puzzle) => {
    soundEffects.playClick();
    setShowHint(false);
    onSelectPuzzle(p);
  };

  return (
    <div className="flex flex-col gap-4 bg-slate-900 border border-slate-800 p-5 rounded-3xl shadow-xl w-full flex-1 max-h-[600px] overflow-y-auto custom-scrollbar">
      
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Crosshair className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-base text-white tracking-tight">Entraînement Tactique</h3>
            <p className="text-xs text-slate-400">Maîtrisez les patterns de mat des grands maîtres</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <Award className="w-5 h-5 text-amber-400" />
        </div>
      </div>

      <div className={`p-4 rounded-2xl border transition-all ${
        isSolved 
          ? 'bg-emerald-950/40 border-emerald-500/60 shadow-lg shadow-emerald-500/10' 
          : 'bg-slate-950/60 border-slate-800'
      }`}>
        <div className="flex items-center justify-between mb-2">
          <span className="font-extrabold text-sm text-white flex items-center gap-2">
            <span>{activePuzzle.title}</span>
          </span>
          <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${
            activePuzzle.difficulty === 'Easy' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
            activePuzzle.difficulty === 'Medium' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
            'bg-rose-500/10 text-rose-400 border-rose-500/20'
          }`}>
            {activePuzzle.difficulty === 'Easy' ? 'Facile' : activePuzzle.difficulty === 'Medium' ? 'Moyen' : 'Difficile'}
          </span>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed font-medium">
          {activePuzzle.description}
        </p>

        {isSolved && (
          <div className="mt-4 pt-3 border-t border-emerald-500/30 flex items-center justify-between animate-in fade-in slide-in-from-bottom-2 duration-200">
            <div className="flex items-center gap-2 text-emerald-400 font-extrabold text-sm">
              <CheckCircle2 className="w-5 h-5 animate-bounce" />
              <span>Coup brillant ! Tactique résolue.</span>
            </div>
            <button
              onClick={() => { soundEffects.playClick(); onNextPuzzle(); }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs hover:bg-emerald-400 transition"
            >
              <span>Suivant</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2">
        <button
          onClick={() => { soundEffects.playClick(); onResetPuzzle(); }}
          className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700 transition active:scale-95"
        >
          <RotateCcw className="w-4 h-4 text-slate-400" />
          <span>Recommencer</span>
        </button>

        <button
          onClick={() => { soundEffects.playClick(); setShowHint(!showHint); }}
          className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 font-bold text-xs border border-amber-500/20 transition active:scale-95"
        >
          <Lightbulb className="w-4 h-4 text-amber-400" />
          <span>{showHint ? 'Cacher' : 'Indice'}</span>
        </button>

        <button
          onClick={() => { soundEffects.playClick(); onRevealSolution(); }}
          disabled={isSolved}
          className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 font-bold text-xs border border-slate-700 transition disabled:opacity-40 disabled:pointer-events-none active:scale-95"
        >
          <span>Solution</span>
        </button>
      </div>

      {showHint && (
        <div className="p-3.5 bg-amber-950/30 border border-amber-500/40 rounded-2xl text-xs text-amber-200/90 animate-in fade-in duration-150">
          <span className="font-bold text-amber-400 block mb-1 uppercase tracking-wider text-[10px]">Indice du Grand Maître :</span>
          {activePuzzle.hint}
        </div>
      )}

      <div className="mt-2">
        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-2 px-1">Liste des défis</span>
        <div className="flex flex-col gap-1.5">
          {puzzles.map((p, index) => {
            const isActive = p.id === activePuzzle.id;

            return (
              <button
                key={p.id}
                onClick={() => handlePuzzleSelect(p)}
                className={`flex items-center justify-between p-3 rounded-2xl text-xs font-semibold transition text-left ${
                  isActive
                    ? 'bg-indigo-600/20 text-white border border-indigo-500/60 shadow-md shadow-indigo-600/10'
                    : 'text-slate-300 hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <span className="w-5 text-center font-bold text-slate-500">#{index + 1}</span>
                  <span className="truncate">{p.title}</span>
                </div>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase shrink-0 ${
                  p.difficulty === 'Easy' ? 'bg-emerald-500/10 text-emerald-400' :
                  p.difficulty === 'Medium' ? 'bg-amber-500/10 text-amber-400' :
                  'bg-rose-500/10 text-rose-400'
                }`}>
                  {p.difficulty === 'Easy' ? 'Facile' : p.difficulty === 'Medium' ? 'Moyen' : 'Difficile'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

    </div>
  );
};

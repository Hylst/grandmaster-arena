import React from 'react';
import { RotateCcw, Lightbulb, FlipHorizontal, Flag, Sparkles, PlusCircle } from 'lucide-react';
import { GameMode, AIDifficulty } from '../types/chess';
import { soundEffects } from '../utils/audio';

interface GameControlsProps {
  currentMode: GameMode;
  aiDifficulty: AIDifficulty;
  onSelectAiDifficulty: (diff: AIDifficulty) => void;
  onNewGame: () => void;
  onUndoMove: () => void;
  canUndo: boolean;
  onTriggerHint: () => void;
  onFlipBoard: () => void;
  onResign: () => void;
  isGameOver: boolean;
}

export const GameControls: React.FC<GameControlsProps> = ({
  currentMode,
  aiDifficulty,
  onSelectAiDifficulty,
  onNewGame,
  onUndoMove,
  canUndo,
  onTriggerHint,
  onFlipBoard,
  onResign,
  isGameOver,
}) => {
  const aiLevels: { id: AIDifficulty; name: string; desc: string }[] = [
    { id: 'easy', name: 'Facile', desc: 'Pour débutants' },
    { id: 'medium', name: 'Moyen', desc: 'Niveau club' },
    { id: 'hard', name: 'Difficile', desc: 'Niveau maître' },
    { id: 'master', name: 'Grand Maître', desc: 'Précision ultime' },
  ];

  return (
    <div className="flex flex-col gap-3 bg-slate-900 border border-slate-800 p-4 lg:p-5 rounded-3xl shadow-xl w-full">
      
      <div className="grid grid-cols-2 gap-2.5">
        <button
          onClick={() => { soundEffects.playClick(); onNewGame(); }}
          className="flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-sm transition shadow-lg shadow-indigo-600/25 active:scale-95"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Nouvelle Partie</span>
        </button>

        <button
          onClick={() => { soundEffects.playClick(); onTriggerHint(); }}
          disabled={isGameOver}
          className="flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 font-bold text-sm transition disabled:opacity-40 disabled:pointer-events-none active:scale-95"
        >
          <Lightbulb className="w-4 h-4 text-amber-400" />
          <span>Indice</span>
        </button>
      </div>

      {currentMode === 'ai' && (
        <div className="flex flex-col bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
          <div className="flex items-center justify-between mb-2 px-1">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Niveau de l'IA</span>
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {aiLevels.map((lvl) => (
              <button
                key={lvl.id}
                onClick={() => { soundEffects.playClick(); onSelectAiDifficulty(lvl.id); }}
                className={`py-2 px-2.5 rounded-xl text-xs font-bold transition truncate ${
                  aiDifficulty === lvl.id
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                {lvl.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-3 gap-2">
        <button
          onClick={() => { soundEffects.playClick(); onUndoMove(); }}
          disabled={!canUndo || isGameOver}
          className="flex flex-col items-center justify-center gap-1 p-2.5 rounded-2xl bg-slate-800/80 hover:bg-slate-800 text-slate-300 font-semibold text-xs border border-slate-700/80 transition disabled:opacity-40 disabled:pointer-events-none active:scale-95"
        >
          <RotateCcw className="w-4 h-4 text-slate-400" />
          <span>Annuler</span>
        </button>

        <button
          onClick={() => { soundEffects.playClick(); onFlipBoard(); }}
          className="flex flex-col items-center justify-center gap-1 p-2.5 rounded-2xl bg-slate-800/80 hover:bg-slate-800 text-slate-300 font-semibold text-xs border border-slate-700/80 transition active:scale-95"
        >
          <FlipHorizontal className="w-4 h-4 text-slate-400" />
          <span>Retourner</span>
        </button>

        <button
          onClick={() => { soundEffects.playClick(); onResign(); }}
          disabled={isGameOver}
          className="flex flex-col items-center justify-center gap-1 p-2.5 rounded-2xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-semibold text-xs border border-rose-500/20 transition disabled:opacity-40 disabled:pointer-events-none active:scale-95"
        >
          <Flag className="w-4 h-4" />
          <span>Abandonner</span>
        </button>
      </div>

    </div>
  );
};

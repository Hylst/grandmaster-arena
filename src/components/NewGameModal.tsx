import React, { useState } from 'react';
import { Bot, Users, Clock, Sparkles, X, Play, Dices } from 'lucide-react';
import { GameMode, AIDifficulty, TimeControl } from '../types/chess';
import { soundEffects } from '../utils/audio';

interface NewGameModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartMatch: (
    mode: GameMode,
    difficulty: AIDifficulty,
    timeControl: TimeControl,
    playerColor: 'w' | 'b'
  ) => void;
  initialMode?: GameMode;
}

export const NewGameModal: React.FC<NewGameModalProps> = ({
  isOpen,
  onClose,
  onStartMatch,
  initialMode = 'ai',
}) => {
  const [mode, setMode] = useState<GameMode>(initialMode === 'pass_and_play' ? 'pass_and_play' : 'ai');
  const [difficulty, setDifficulty] = useState<AIDifficulty>('medium');
  const [timeControl, setTimeControl] = useState<TimeControl>('unlimited');
  const [colorChoice, setColorChoice] = useState<'w' | 'b' | 'random'>('w');

  if (!isOpen) return null;

  const aiLevels: { id: AIDifficulty; name: string; desc: string }[] = [
    { id: 'easy', name: 'Facile', desc: 'Pour débutants' },
    { id: 'medium', name: 'Moyen', desc: 'Niveau club' },
    { id: 'hard', name: 'Difficile', desc: 'Niveau maître' },
    { id: 'master', name: 'Grand Maître', desc: 'Précision ultime' },
  ];

  const timeControls: { id: TimeControl; name: string; time: string }[] = [
    { id: 'unlimited', name: 'Sans limite', time: '∞' },
    { id: 'bullet', name: 'Bullet', time: '1 min' },
    { id: 'blitz', name: 'Blitz', time: '3 min' },
    { id: 'rapid', name: 'Rapide', time: '10 min' },
  ];

  const handleLaunch = () => {
    soundEffects.playClick();
    let chosenColor: 'w' | 'b' = colorChoice === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : colorChoice;
    onStartMatch(mode, difficulty, timeControl, chosenColor);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 animate-in fade-in duration-200 select-none">
      
      <div className="bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 rounded-3xl shadow-2xl max-w-md w-full flex flex-col relative overflow-hidden p-6 lg:p-8">
        
        <div className="absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-indigo-500/10 to-transparent pointer-events-none" />

        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shadow-inner">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-extrabold text-xl text-white tracking-tight">Configurer la partie</h2>
              <p className="text-xs text-slate-400 font-medium">Choisissez vos paramètres de combat</p>
            </div>
          </div>

          <button
            onClick={() => { soundEffects.playClick(); onClose(); }}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-950/80 rounded-2xl border border-slate-800 mb-6">
          <button
            onClick={() => { soundEffects.playClick(); setMode('ai'); }}
            className={`flex items-center justify-center gap-2 py-3 px-3 rounded-xl font-bold text-xs transition ${
              mode === 'ai'
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/25'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Bot className="w-4 h-4" />
            <span>vs Ordinateur</span>
          </button>

          <button
            onClick={() => { soundEffects.playClick(); setMode('pass_and_play'); }}
            className={`flex items-center justify-center gap-2 py-3 px-3 rounded-xl font-bold text-xs transition ${
              mode === 'pass_and_play'
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/25'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Pass & Play</span>
          </button>
        </div>

        {mode === 'ai' && (
          <div className="mb-6">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2 px-1">
              Niveau de l'adversaire IA
            </label>
            <div className="grid grid-cols-2 gap-2">
              {aiLevels.map((lvl) => (
                <button
                  key={lvl.id}
                  onClick={() => { soundEffects.playClick(); setDifficulty(lvl.id); }}
                  className={`flex flex-col p-3 rounded-2xl border text-left transition ${
                    difficulty === lvl.id
                      ? 'bg-indigo-600/20 border-indigo-500 text-white ring-1 ring-indigo-500/50'
                      : 'bg-slate-950/50 border-slate-800 text-slate-300 hover:bg-slate-800/40'
                  }`}
                >
                  <span className="font-extrabold text-xs text-white">{lvl.name}</span>
                  <span className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">{lvl.desc}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mb-6">
          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2 px-1 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>Contrôle du temps</span>
          </label>
          <div className="grid grid-cols-2 gap-2">
            {timeControls.map((tc) => (
              <button
                key={tc.id}
                onClick={() => { soundEffects.playClick(); setTimeControl(tc.id); }}
                className={`flex items-center justify-between p-3 rounded-2xl border transition ${
                  timeControl === tc.id
                    ? 'bg-amber-500/15 border-amber-500/80 text-amber-300 font-bold ring-1 ring-amber-500/40'
                    : 'bg-slate-950/50 border-slate-800 text-slate-300 hover:bg-slate-800/40'
                }`}
              >
                <span className="text-xs font-semibold">{tc.name}</span>
                <span className="font-['JetBrains_Mono'] font-extrabold text-xs px-2 py-0.5 rounded-lg bg-slate-900 text-slate-300 border border-slate-800">
                  {tc.time}
                </span>
              </button>
            ))}
          </div>
        </div>

        {mode === 'ai' && (
          <div className="mb-8">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2 px-1">
              Jouer avec les
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => { soundEffects.playClick(); setColorChoice('w'); }}
                className={`flex items-center justify-center gap-2 py-3 px-3 rounded-2xl border font-extrabold text-xs transition ${
                  colorChoice === 'w'
                    ? 'bg-slate-100 text-slate-900 border-white shadow-lg shadow-white/10'
                    : 'bg-slate-950/80 border-slate-800 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <span className="w-3.5 h-3.5 rounded-full bg-white ring-2 ring-slate-400" />
                <span>Blancs</span>
              </button>

              <button
                onClick={() => { soundEffects.playClick(); setColorChoice('b'); }}
                className={`flex items-center justify-center gap-2 py-3 px-3 rounded-2xl border font-extrabold text-xs transition ${
                  colorChoice === 'b'
                    ? 'bg-slate-800 text-slate-100 border-slate-600 shadow-lg shadow-black/50'
                    : 'bg-slate-950/80 border-slate-800 text-slate-400 hover:bg-slate-800'
                }`}
              >
                <span className="w-3.5 h-3.5 rounded-full bg-slate-950 ring-2 ring-slate-600" />
                <span>Noirs</span>
              </button>

              <button
                onClick={() => { soundEffects.playClick(); setColorChoice('random'); }}
                className={`flex items-center justify-center gap-2 py-3 px-3 rounded-2xl border font-extrabold text-xs transition ${
                  colorChoice === 'random'
                    ? 'bg-gradient-to-tr from-purple-600 to-indigo-600 text-white border-purple-500 shadow-lg shadow-purple-600/25'
                    : 'bg-slate-950/80 border-slate-800 text-slate-400 hover:bg-slate-800'
                }`}
              >
                <Dices className="w-4 h-4" />
                <span>Aléatoire</span>
              </button>
            </div>
          </div>
        )}

        <button
          onClick={handleLaunch}
          className="flex items-center justify-center gap-2 py-4 px-6 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-extrabold text-base transition shadow-xl shadow-indigo-600/30 active:scale-95 mt-auto"
        >
          <Play className="w-5 h-5 fill-white" />
          <span>Lancer la partie</span>
        </button>

      </div>

    </div>
  );
};

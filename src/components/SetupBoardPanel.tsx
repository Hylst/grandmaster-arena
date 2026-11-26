import React, { useState } from 'react';
import { Sliders, Play, RotateCcw, Copy, Check, Sparkles, CheckCircle2 } from 'lucide-react';
import { PRESET_POSITIONS } from '../data/puzzles';
import { soundEffects } from '../utils/audio';

interface SetupBoardPanelProps {
  currentFen: string;
  onLoadFen: (fen: string) => boolean;
  onStartPlaying: (mode: 'ai' | 'pass_and_play') => void;
}

export const SetupBoardPanel: React.FC<SetupBoardPanelProps> = ({
  currentFen,
  onLoadFen,
  onStartPlaying,
}) => {
  const [fenInput, setFenInput] = useState(currentFen);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleApplyFen = () => {
    soundEffects.playClick();
    setError('');
    setSuccess('');
    const valid = onLoadFen(fenInput.trim());
    if (valid) {
      setSuccess('Position chargée avec succès !');
      setTimeout(() => setSuccess(''), 3000);
    } else {
      setError('Chaîne FEN invalide. Vérifiez la syntaxe.');
    }
  };

  const handleCopyFen = () => {
    soundEffects.playClick();
    navigator.clipboard.writeText(currentFen);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSelectPreset = (fen: string) => {
    soundEffects.playClick();
    setError('');
    setSuccess('');
    setFenInput(fen);
    onLoadFen(fen);
    setSuccess('Position chargée !');
    setTimeout(() => setSuccess(''), 2500);
  };

  return (
    <div className="flex flex-col gap-4 bg-slate-900 border border-slate-800 p-5 rounded-3xl shadow-xl w-full flex-1 max-h-[600px] overflow-y-auto custom-scrollbar">
      
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-violet-500/10 text-violet-400 border border-violet-500/20">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-base text-white tracking-tight">Configuration du plateau</h3>
            <p className="text-xs text-slate-400">Chargez ou personnalisez des positions spécifiques</p>
          </div>
        </div>
      </div>

      <div>
        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-2 px-1">Positions légendaires</span>
        <div className="grid grid-cols-1 gap-2">
          {PRESET_POSITIONS.map((preset) => (
            <button
              key={preset.id}
              onClick={() => handleSelectPreset(preset.fen)}
              className="flex flex-col p-3 bg-slate-950/60 hover:bg-indigo-600/20 border border-slate-800 hover:border-indigo-500/50 rounded-2xl transition text-left group"
            >
              <div className="flex items-center justify-between w-full">
                <span className="font-extrabold text-xs text-white group-hover:text-indigo-300 transition">
                  {preset.name}
                </span>
                <Sparkles className="w-3.5 h-3.5 text-slate-600 group-hover:text-indigo-400 transition" />
              </div>
              <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">
                {preset.desc}
              </p>
            </button>
          ))}
        </div>
      </div>

      <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Notation FEN
          </label>
          <button
            onClick={handleCopyFen}
            className="text-[11px] font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            <span>{copied ? 'Copié' : 'Copier'}</span>
          </button>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={fenInput}
            onChange={(e) => setFenInput(e.target.value)}
            placeholder="Collez une FEN ici..."
            className="flex-1 bg-slate-900 border border-slate-700 focus:border-indigo-500 rounded-xl px-3 py-2 font-['JetBrains_Mono'] text-xs text-slate-200 focus:outline-none transition"
          />
          <button
            onClick={handleApplyFen}
            className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition shadow-md shadow-indigo-600/20 shrink-0"
          >
            Charger
          </button>
        </div>

        {error && <p className="text-xs text-rose-400 font-medium mt-1">{error}</p>}
        {success && (
          <p className="text-xs text-emerald-400 font-bold mt-1 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{success}</span>
          </p>
        )}
      </div>

      <div className="mt-auto pt-2 flex flex-col gap-2.5">
        <button
          onClick={() => { soundEffects.playClick(); onStartPlaying('ai'); }}
          className="flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-extrabold text-sm transition shadow-lg shadow-indigo-600/30 active:scale-95"
        >
          <Play className="w-4 h-4 fill-white" />
          <span>Jouer cette position vs IA</span>
        </button>

        <button
          onClick={() => { soundEffects.playClick(); onStartPlaying('pass_and_play'); }}
          className="flex items-center justify-center gap-2 py-3 px-5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm border border-slate-700 transition active:scale-95"
        >
          <span>Jouer cette position à 2</span>
        </button>

        <button
          onClick={() => handleSelectPreset(PRESET_POSITIONS[0].fen)}
          className="flex items-center justify-center gap-1.5 py-2 text-slate-500 hover:text-slate-300 font-semibold text-xs transition mt-1"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Réinitialiser au départ standard</span>
        </button>
      </div>

    </div>
  );
};

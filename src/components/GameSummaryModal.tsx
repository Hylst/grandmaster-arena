import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Trophy, Clock, Swords, RotateCcw, AlertTriangle, Sparkles } from 'lucide-react';
import { GameStats } from '../types/chess';
import { soundEffects } from '../utils/audio';

interface GameSummaryModalProps {
  stats: GameStats;
  onPlayAgain: () => void;
  onReviewBoard: () => void;
}

export const GameSummaryModal: React.FC<GameSummaryModalProps> = ({
  stats,
  onPlayAgain,
  onReviewBoard,
}) => {
  useEffect(() => {
    if (stats.result === 'white_win' || stats.result === 'black_win') {
      soundEffects.playVictory();
      confetti({
        particleCount: 150,
        spread: 90,
        origin: { y: 0.6 },
        colors: ['#818CF8', '#C084FC', '#FBBF24', '#34D399', '#F472B6']
      });
    } else {
      soundEffects.playDefeat();
    }
  }, [stats.result]);

  const isWin = stats.result === 'white_win' || stats.result === 'black_win';
  const isWhiteWin = stats.result === 'white_win';

  const formatSecs = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}m ${s}s`;
  };

  const getTitle = () => {
    if (stats.result === 'draw') return 'Partie Nulle';
    if (isWhiteWin) return 'Victoire des Blancs !';
    return 'Victoire des Noirs !';
  };

  const getSubtitle = () => {
    switch (stats.winReason) {
      case 'checkmate': return 'Par échec et mat décisif';
      case 'timeout': return 'Temps écoulé de l\'adversaire';
      case 'resignation': return 'Par abandon de l\'adversaire';
      case 'stalemate': return 'Nulle par pat (aucun coup légal)';
      case 'repetition': return 'Nulle par triple répétition';
      case 'insufficient': return 'Nulle par matériel insuffisant';
      default: return 'Partie terminée';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      
      <div className="bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 rounded-3xl shadow-2xl p-6 lg:p-8 max-w-md w-full flex flex-col items-center relative overflow-hidden">
        
        <div className="absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-indigo-500/10 via-purple-500/5 to-transparent pointer-events-none" />

        <div className="relative mb-4">
          <div className={`w-20 h-20 rounded-3xl flex items-center justify-center border shadow-2xl ${
            isWin
              ? 'bg-gradient-to-tr from-amber-500 via-amber-400 to-yellow-300 text-slate-950 border-amber-300 shadow-amber-500/30 animate-bounce'
              : 'bg-gradient-to-tr from-slate-700 to-slate-800 text-slate-300 border-slate-600 shadow-slate-900'
          }`}>
            {isWin ? <Trophy className="w-10 h-10" /> : <AlertTriangle className="w-10 h-10" />}
          </div>
          {isWin && (
            <span className="absolute -top-1 -right-1 bg-indigo-600 text-white p-1 rounded-full shadow-md animate-spin">
              <Sparkles className="w-4 h-4" />
            </span>
          )}
        </div>

        <h2 className="font-extrabold text-2xl lg:text-3xl text-white tracking-tight text-center mb-1">
          {getTitle()}
        </h2>
        <p className="font-semibold text-xs lg:text-sm text-indigo-400 text-center mb-6 uppercase tracking-wider">
          {getSubtitle()}
        </p>

        <div className="grid grid-cols-2 gap-3 w-full mb-8 bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80">
          
          <div className="flex flex-col items-center justify-center p-2 bg-slate-900/60 rounded-xl border border-slate-800">
            <Swords className="w-5 h-5 text-violet-400 mb-1" />
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Coups joués</span>
            <span className="font-['JetBrains_Mono'] font-extrabold text-lg text-white mt-0.5">{stats.movesCount}</span>
          </div>

          <div className="flex flex-col items-center justify-center p-2 bg-slate-900/60 rounded-xl border border-slate-800">
            <Clock className="w-5 h-5 text-indigo-400 mb-1" />
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Durée totale</span>
            <span className="font-['JetBrains_Mono'] font-extrabold text-lg text-white mt-0.5">
              {formatSecs(stats.whiteTimeUsed + stats.blackTimeUsed)}
            </span>
          </div>

          <div className="flex flex-col items-center justify-center p-2 bg-slate-900/60 rounded-xl border border-slate-800">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Captures Blancs</span>
            <span className="font-['JetBrains_Mono'] font-extrabold text-base text-slate-200 mt-1">
              {stats.capturedByWhite} pièces
            </span>
          </div>

          <div className="flex flex-col items-center justify-center p-2 bg-slate-900/60 rounded-xl border border-slate-800">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Captures Noirs</span>
            <span className="font-['JetBrains_Mono'] font-extrabold text-base text-slate-200 mt-1">
              {stats.capturedByBlack} pièces
            </span>
          </div>

        </div>

        <div className="flex flex-col gap-3 w-full">
          <button
            onClick={() => { soundEffects.playClick(); onPlayAgain(); }}
            className="flex items-center justify-center gap-2 py-4 px-6 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-extrabold text-base transition shadow-xl shadow-indigo-600/30 active:scale-95"
          >
            <RotateCcw className="w-5 h-5" />
            <span>Nouvelle Partie</span>
          </button>

          <button
            onClick={() => { soundEffects.playClick(); onReviewBoard(); }}
            className="flex items-center justify-center gap-2 py-3 px-6 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-sm border border-slate-700 transition active:scale-95"
          >
            <span>Revoir le plateau final</span>
          </button>
        </div>

      </div>

    </div>
  );
};

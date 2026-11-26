import React from 'react';
import { Color, PieceSymbol } from 'chess.js';
import { Bot, User, Timer } from 'lucide-react';
import { PieceIcon } from './PieceIcon';
import { PieceStyle } from '../types/chess';

interface PlayerCardProps {
  color: Color;
  name: string;
  isAI?: boolean;
  aiDifficulty?: string;
  isCurrentTurn: boolean;
  capturedPieces: PieceSymbol[];
  scoreAdvantage: number;
  timeSeconds: number | null;
  pieceStyle: PieceStyle;
  isCheck?: boolean;
  isWinner?: boolean;
}

const SORT_ORDER: { [key in PieceSymbol]: number } = {
  q: 1, r: 2, b: 3, n: 4, p: 5, k: 6,
};

export const PlayerCard: React.FC<PlayerCardProps> = ({
  color,
  name,
  isAI = false,
  aiDifficulty,
  isCurrentTurn,
  capturedPieces,
  scoreAdvantage,
  timeSeconds,
  pieceStyle,
  isCheck = false,
  isWinner = false,
}) => {
  const isWhite = color === 'w';

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m < 10 ? `0${m}` : m}:${s < 10 ? `0${s}` : s}`;
  };

  const sortedCaptured = [...capturedPieces].sort((a, b) => SORT_ORDER[a] - SORT_ORDER[b]);
  const capturedColor: Color = isWhite ? 'b' : 'w';
  const isLowTime = timeSeconds !== null && timeSeconds <= 30 && timeSeconds > 0;

  return (
    <div
      className={`relative flex items-center justify-between p-3 lg:p-4 rounded-2xl transition-all duration-300 border ${
        isCurrentTurn
          ? 'bg-slate-900/95 border-indigo-500/80 shadow-xl shadow-indigo-500/10 ring-2 ring-indigo-500/20'
          : 'bg-slate-950/80 border-slate-800/80 shadow-md'
      } ${isWinner ? 'bg-emerald-950/40 border-emerald-500/60 ring-2 ring-emerald-500/30' : ''}`}
    >
      {isCurrentTurn && (
        <div className="absolute left-0 top-3 bottom-3 w-1.5 rounded-r-full bg-gradient-to-t from-indigo-500 to-violet-500 animate-pulse" />
      )}

      <div className="flex items-center gap-3.5 pl-1 overflow-hidden">
        <div className="relative shrink-0">
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center border transition-all ${
              isWhite
                ? 'bg-gradient-to-br from-slate-100 to-slate-300 text-slate-900 border-white/60 shadow-md'
                : 'bg-gradient-to-br from-slate-800 to-slate-950 text-slate-100 border-slate-700 shadow-md shadow-black/50'
            }`}
          >
            {isAI ? <Bot className="w-6 h-6 text-indigo-500" /> : <User className="w-6 h-6" />}
          </div>

          {isCheck && (
            <span className="absolute -top-1.5 -right-1.5 bg-rose-600 text-white font-black text-[10px] px-1.5 py-0.5 rounded-full ring-2 ring-slate-950 animate-bounce shadow-lg shadow-rose-600/50">
              ÉCHEC
            </span>
          )}
        </div>

        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-sm lg:text-base text-white tracking-tight truncate">
              {name}
            </h3>
            {isAI && aiDifficulty && (
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 shrink-0">
                IA {aiDifficulty}
              </span>
            )}
            {isWhite ? (
              <span className="w-2.5 h-2.5 rounded-full bg-slate-200 ring-1 ring-slate-400 shrink-0" title="Joue les Blancs" />
            ) : (
              <span className="w-2.5 h-2.5 rounded-full bg-slate-800 ring-1 ring-slate-600 shrink-0" title="Joue les Noirs" />
            )}
          </div>

          <div className="flex items-center gap-1 mt-1 h-6">
            {sortedCaptured.length > 0 ? (
              <div className="flex items-center flex-wrap gap-x-0.5">
                {sortedCaptured.map((p, idx) => (
                  <div key={idx} className="-mr-1.5 last:mr-0 transition-transform hover:-translate-y-1">
                    <PieceIcon piece={p} color={capturedColor} pieceStyle={pieceStyle} size={22} />
                  </div>
                ))}
              </div>
            ) : (
              <span className="text-xs text-slate-500 italic">Aucune capture</span>
            )}

            {scoreAdvantage > 0 && (
              <span className="ml-3 font-extrabold text-xs text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded-md border border-emerald-500/20">
                +{scoreAdvantage}
              </span>
            )}
          </div>
        </div>
      </div>

      {timeSeconds !== null && (
        <div className="shrink-0 ml-4">
          <div
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl font-['JetBrains_Mono'] font-bold text-base lg:text-lg tracking-wider border shadow-inner transition-all ${
              isLowTime
                ? 'bg-rose-950/40 text-rose-400 border-rose-500/60 animate-pulse'
                : isCurrentTurn
                  ? 'bg-indigo-950/60 text-indigo-200 border-indigo-500/50'
                  : 'bg-slate-950 text-slate-400 border-slate-800/80'
            }`}
          >
            <Timer className={`w-4 h-4 ${isLowTime ? 'text-rose-400 animate-spin' : isCurrentTurn ? 'text-indigo-400' : 'text-slate-600'}`} />
            <span>{formatTime(timeSeconds)}</span>
          </div>
        </div>
      )}
    </div>
  );
};

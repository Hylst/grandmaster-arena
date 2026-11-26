import React, { useRef, useEffect } from 'react';
import { ChevronFirst, ChevronLeft, ChevronRight, ChevronLast, Copy, Download, Check } from 'lucide-react';
import { MoveRecord } from '../types/chess';
import { soundEffects } from '../utils/audio';

interface MoveHistoryProps {
  moves: MoveRecord[];
  activeMoveIndex: number;
  onSelectMoveIndex: (index: number) => void;
  pgn: string;
}

export const MoveHistory: React.FC<MoveHistoryProps> = ({
  moves,
  activeMoveIndex,
  onSelectMoveIndex,
  pgn,
}) => {
  const [copied, setCopied] = React.useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [activeMoveIndex, moves.length]);

  const movePairs: { moveNumber: number; white?: MoveRecord; black?: MoveRecord; wIndex: number; bIndex: number }[] = [];
  for (let i = 0; i < moves.length; i += 2) {
    movePairs.push({
      moveNumber: Math.floor(i / 2) + 1,
      white: moves[i],
      black: moves[i + 1],
      wIndex: i,
      bIndex: i + 1,
    });
  }

  const handleCopyPGN = () => {
    soundEffects.playClick();
    navigator.clipboard.writeText(pgn);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPGN = () => {
    soundEffects.playClick();
    const blob = new Blob([pgn], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Grandmaster_Arena_${new Date().toISOString().slice(0,10)}.pgn`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col bg-slate-900 border border-slate-800 rounded-3xl h-full shadow-xl overflow-hidden flex-1 max-h-[500px] lg:max-h-[600px]">
      
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800 bg-slate-950/40">
        <h3 className="font-bold text-sm text-slate-200 uppercase tracking-wider flex items-center gap-2">
          <span>Historique</span>
          <span className="bg-indigo-500/10 text-indigo-400 font-bold text-xs px-2 py-0.5 rounded-full border border-indigo-500/20">
            {moves.length} Coups
          </span>
        </h3>

        <div className="flex items-center gap-1.5">
          <button
            onClick={handleCopyPGN}
            disabled={!pgn}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-40 transition"
            title="Copier le PGN"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>
          <button
            onClick={handleDownloadPGN}
            disabled={!pgn}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-40 transition"
            title="Télécharger le PGN"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 border-b border-slate-800/80 bg-slate-950/20 p-1">
        <button
          onClick={() => { soundEffects.playClick(); onSelectMoveIndex(-1); }}
          disabled={activeMoveIndex === -1}
          className="flex items-center justify-center py-2 text-slate-400 hover:text-white hover:bg-slate-800/50 rounded-xl disabled:opacity-30 disabled:pointer-events-none transition"
          title="Début de la partie"
        >
          <ChevronFirst className="w-4 h-4" />
        </button>
        <button
          onClick={() => { soundEffects.playClick(); onSelectMoveIndex(activeMoveIndex - 1); }}
          disabled={activeMoveIndex === -1}
          className="flex items-center justify-center py-2 text-slate-400 hover:text-white hover:bg-slate-800/50 rounded-xl disabled:opacity-30 disabled:pointer-events-none transition"
          title="Coup précédent"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          onClick={() => { soundEffects.playClick(); onSelectMoveIndex(activeMoveIndex + 1); }}
          disabled={activeMoveIndex >= moves.length - 1}
          className="flex items-center justify-center py-2 text-slate-400 hover:text-white hover:bg-slate-800/50 rounded-xl disabled:opacity-30 disabled:pointer-events-none transition"
          title="Coup suivant"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
        <button
          onClick={() => { soundEffects.playClick(); onSelectMoveIndex(moves.length - 1); }}
          disabled={activeMoveIndex >= moves.length - 1}
          className="flex items-center justify-center py-2 text-slate-400 hover:text-white hover:bg-slate-800/50 rounded-xl disabled:opacity-30 disabled:pointer-events-none transition"
          title="Position actuelle"
        >
          <ChevronLast className="w-4 h-4" />
        </button>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-2 custom-scrollbar font-['JetBrains_Mono'] text-xs">
        {movePairs.length > 0 ? (
          <div className="flex flex-col gap-1">
            {movePairs.map((mp) => {
              const isWhiteActive = activeMoveIndex === mp.wIndex;
              const isBlackActive = activeMoveIndex === mp.bIndex;

              return (
                <div key={mp.moveNumber} className="flex items-center rounded-xl hover:bg-slate-800/30 px-3 py-1.5 transition">
                  <span className="w-8 text-slate-500 font-bold select-none">{mp.moveNumber}.</span>
                  
                  {mp.white ? (
                    <button
                      onClick={() => { soundEffects.playClick(); onSelectMoveIndex(mp.wIndex); }}
                      className={`flex-1 text-left px-2 py-1 rounded-lg font-medium transition ${
                        isWhiteActive
                          ? 'bg-indigo-600/30 text-indigo-300 font-bold border border-indigo-500/40'
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      {mp.white.san}
                    </button>
                  ) : (
                    <div className="flex-1" />
                  )}

                  {mp.black ? (
                    <button
                      onClick={() => { soundEffects.playClick(); onSelectMoveIndex(mp.bIndex); }}
                      className={`flex-1 text-left px-2 py-1 rounded-lg font-medium transition ${
                        isBlackActive
                          ? 'bg-indigo-600/30 text-indigo-300 font-bold border border-indigo-500/40'
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      {mp.black.san}
                    </button>
                  ) : (
                    <div className="flex-1" />
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-48 text-slate-500 text-center px-4">
            <p className="font-sans font-medium text-sm">Aucun coup enregistré</p>
            <p className="font-sans text-xs mt-1">Jouez un coup sur le plateau pour commencer</p>
          </div>
        )}
      </div>

    </div>
  );
};

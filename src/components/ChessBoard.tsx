import React, { useState } from 'react';
import { Chess, Square, PieceSymbol } from 'chess.js';
import { BoardTheme, PieceStyle } from '../types/chess';
import { PieceIcon } from './PieceIcon';
import { Trophy } from 'lucide-react';

interface ChessBoardProps {
  game: Chess;
  boardTheme: BoardTheme;
  pieceStyle: PieceStyle;
  isFlipped: boolean; // true = Black at bottom
  onMakeMove: (from: Square, to: Square, promotion?: PieceSymbol) => boolean;
  lastMove: { from: Square; to: Square } | null;
  disabled?: boolean;
}

interface LegalDest {
  isCapture: boolean;
  isPromotion: boolean;
}

export const ChessBoard: React.FC<ChessBoardProps> = ({
  game,
  boardTheme,
  pieceStyle,
  isFlipped,
  onMakeMove,
  lastMove,
  disabled = false,
}) => {
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [legalMoves, setLegalMoves] = useState<{ [key in Square]: LegalDest }>({} as { [key in Square]: LegalDest });
  const [pendingPromotion, setPendingPromotion] = useState<{ from: Square; to: Square } | null>(null);

  const turn = game.turn();
  const isCheck = game.inCheck();

  // Board background themes
  const getSquareThemeClasses = (isLight: boolean, sq: Square) => {
    // Highlight states
    const isSelected = selectedSquare === sq;
    const isLastFrom = lastMove?.from === sq;
    const isLastTo = lastMove?.to === sq;
    
    // Check if King is in check
    const piece = game.get(sq);
    const isKingInCheck = isCheck && piece?.type === 'k' && piece?.color === turn;

    // Highlights
    if (isKingInCheck) {
      return 'bg-gradient-to-br from-rose-600 to-red-700 shadow-inner shadow-black/40 animate-pulse';
    }
    if (isSelected) {
      return 'bg-amber-400/80 shadow-inner shadow-amber-900/30';
    }
    if (isLastFrom || isLastTo) {
      return isLight ? 'bg-amber-200/70' : 'bg-amber-500/60';
    }

    // Standard Theme Colors
    switch (boardTheme) {
      case 'midnight':
        return isLight ? 'bg-slate-300 text-slate-800' : 'bg-blue-900 text-blue-200';
      case 'emerald':
        return isLight ? 'bg-stone-200 text-stone-800' : 'bg-emerald-800 text-emerald-200';
      case 'cyberpunk':
        return isLight ? 'bg-indigo-300 text-indigo-950' : 'bg-purple-950 text-purple-300';
      case 'coffee':
        return isLight ? 'bg-[#E6D7C3] text-[#4A3B32]' : 'bg-[#8B6B58] text-[#E6D7C3]';
      case 'royal':
        return isLight ? 'bg-indigo-100 text-indigo-950' : 'bg-violet-950 text-violet-200';
      case 'classic':
      default:
        return isLight ? 'bg-[#EEDCBE] text-[#8B5A2B]' : 'bg-[#B07A43] text-[#EEDCBE]';
    }
  };

  // Helper to get coordinates
  const ranks = isFlipped ? [1, 2, 3, 4, 5, 6, 7, 8] : [8, 7, 6, 5, 4, 3, 2, 1];
  const files = isFlipped ? ['h', 'g', 'f', 'e', 'd', 'c', 'b', 'a'] : ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

  const handleSquareClick = (sq: Square) => {
    if (disabled) return;

    // If we already have a selected square and click a legal destination
    const destMeta = legalMoves[sq];
    if (selectedSquare && destMeta) {
      if (destMeta.isPromotion) {
        // Trigger promotion modal
        setPendingPromotion({ from: selectedSquare, to: sq });
        return;
      }

      // Execute normal move
      const success = onMakeMove(selectedSquare, sq);
      if (success) {
        setSelectedSquare(null);
        setLegalMoves({} as { [key in Square]: LegalDest });
      }
      return;
    }

    // Clicking our own piece to select
    const piece = game.get(sq);
    if (piece && piece.color === turn) {
      setSelectedSquare(sq);

      // Get all legal moves from this square
      const moves = game.moves({ square: sq, verbose: true });
      const newLegalMoves: { [key in Square]: LegalDest } = {} as { [key in Square]: LegalDest };
      moves.forEach(m => {
        newLegalMoves[m.to] = {
          isCapture: !!m.captured,
          isPromotion: !!m.promotion,
        };
      });
      setLegalMoves(newLegalMoves);
    } else {
      // Deselect
      setSelectedSquare(null);
      setLegalMoves({} as { [key in Square]: LegalDest });
    }
  };

  const executePromotion = (promotionPiece: PieceSymbol) => {
    if (!pendingPromotion) return;
    onMakeMove(pendingPromotion.from, pendingPromotion.to, promotionPiece);
    setPendingPromotion(null);
    setSelectedSquare(null);
    setLegalMoves({} as { [key in Square]: LegalDest });
  };

  return (
    <div className="relative select-none flex flex-col items-center justify-center">
      
      {/* Board Outer Bevel / Frame */}
      <div className="relative bg-gradient-to-b from-slate-800 to-slate-950 p-3 lg:p-4 rounded-3xl shadow-2xl border border-slate-700/80 shadow-black/80">
        
        {/* The 8x8 Grid */}
        <div className="grid grid-cols-8 grid-rows-8 w-[92vw] h-[92vw] sm:w-[500px] sm:h-[500px] md:w-[540px] md:h-[540px] lg:w-[620px] lg:h-[620px] rounded-2xl overflow-hidden shadow-inner border border-black/40">
          
          {ranks.map((rank, rIdx) => 
            files.map((file, fIdx) => {
              const sq = `${file}${rank}` as Square;
              const isLight = (rIdx + fIdx) % 2 === 0;
              const themeClasses = getSquareThemeClasses(isLight, sq);
              const piece = game.get(sq);
              const destMeta = legalMoves[sq];
              const isLegalDest = !!destMeta;
              const isCapture = destMeta?.isCapture;

              // Show coordinates on border squares
              const showRank = fIdx === (isFlipped ? 7 : 0);
              const showFile = rIdx === (isFlipped ? 0 : 7);

              return (
                <div
                  key={sq}
                  onClick={() => handleSquareClick(sq)}
                  className={`relative flex items-center justify-center cursor-pointer transition-colors duration-150 ${themeClasses}`}
                >
                  {/* Coordinates overlay */}
                  {showRank && (
                    <span className="absolute top-1 left-1.5 font-['JetBrains_Mono'] font-bold text-[10px] lg:text-xs opacity-75 select-none pointer-events-none">
                      {rank}
                    </span>
                  )}
                  {showFile && (
                    <span className="absolute bottom-1 right-1.5 font-['JetBrains_Mono'] font-bold text-[10px] lg:text-xs opacity-75 select-none pointer-events-none">
                      {file}
                    </span>
                  )}

                  {/* Piece */}
                  {piece && (
                    <div className="w-full h-full flex items-center justify-center transition-transform hover:scale-110 active:scale-95 duration-150">
                      <PieceIcon
                        piece={piece.type}
                        color={piece.color}
                        pieceStyle={pieceStyle}
                        size={56} // CSS will auto scale inside flex
                        className="w-[80%] h-[80%]"
                      />
                    </div>
                  )}

                  {/* Legal move indicators */}
                  {isLegalDest && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                      {isCapture ? (
                        /* Capture Target Ring */
                        <div className="w-[85%] h-[85%] rounded-full border-4 border-rose-500/80 shadow-lg shadow-rose-500/40 animate-pulse" />
                      ) : (
                        /* Empty Destination Dot */
                        <div className="w-4 h-4 lg:w-5 lg:h-5 rounded-full bg-black/30 backdrop-blur-xs shadow-md animate-scale" />
                      )}
                    </div>
                  )}

                </div>
              );
            })
          )}
        </div>

        {/* Promotion Dialog Popup Modal */}
        {pendingPromotion && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/85 backdrop-blur-md rounded-3xl animate-in fade-in duration-200">
            <div className="bg-slate-900 border border-slate-700 p-6 rounded-3xl shadow-2xl flex flex-col items-center max-w-sm w-full mx-4">
              <div className="flex items-center gap-2 text-indigo-400 mb-2">
                <Trophy className="w-6 h-6" />
                <h3 className="font-extrabold text-xl text-white">Promote Your Pawn</h3>
              </div>
              <p className="text-xs text-slate-400 mb-6 text-center font-medium">Choose a legendary elite piece to replace your victorious pawn.</p>

              <div className="grid grid-cols-2 gap-4 w-full mb-6">
                {(['q', 'r', 'b', 'n'] as PieceSymbol[]).map((pType) => (
                  <button
                    key={pType}
                    onClick={() => executePromotion(pType)}
                    className="flex flex-col items-center justify-center p-4 bg-slate-800/80 hover:bg-indigo-600/30 hover:border-indigo-500 border border-slate-700/80 rounded-2xl transition group shadow-lg"
                  >
                    <PieceIcon
                      piece={pType}
                      color={turn}
                      pieceStyle={pieceStyle}
                      size={64}
                      className="group-hover:scale-110 transition-transform duration-200"
                    />
                    <span className="mt-2 font-bold text-sm text-slate-200 uppercase tracking-wider group-hover:text-indigo-300">
                      {pType === 'q' ? 'Queen' : pType === 'r' ? 'Rook' : pType === 'b' ? 'Bishop' : 'Knight'}
                    </span>
                  </button>
                ))}
              </div>

              <button
                onClick={() => setPendingPromotion(null)}
                className="text-xs font-semibold text-slate-400 hover:text-white transition py-2"
              >
                Cancel Move
              </button>
            </div>
          </div>
        )}

      </div>

    </div>
  );
};

import { Chess, Move, PieceSymbol, Color } from 'chess.js';
import { AIDifficulty } from '../types/chess';

// Standard piece values
const PIECE_VALUES: { [key in PieceSymbol]: number } = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

// Piece-Square Evaluation Tables (Centipawns)
// Flipped for Black automatically
const PAWN_TABLE = [
  0,  0,  0,  0,  0,  0,  0,  0,
  50, 50, 50, 50, 50, 50, 50, 50,
  10, 10, 20, 30, 30, 20, 10, 10,
   5,  5, 10, 25, 25, 10,  5,  5,
   0,  0,  0, 20, 20,  0,  0,  0,
   5, -5,-10,  0,  0,-10, -5,  5,
   5, 10, 10,-20,-20, 10, 10,  5,
   0,  0,  0,  0,  0,  0,  0,  0
];

const KNIGHT_TABLE = [
  -50,-40,-30,-30,-30,-30,-40,-50,
  -40,-20,  0,  0,  0,  0,-20,-40,
  -30,  0, 10, 15, 15, 10,  0,-30,
  -30,  5, 15, 20, 20, 15,  5,-30,
  -30,  0, 15, 20, 20, 15,  0,-30,
  -30,  5, 10, 15, 15, 10,  5,-30,
  -40,-20,  0,  5,  5,  0,-20,-40,
  -50,-40,-30,-30,-30,-30,-40,-50
];

const BISHOP_TABLE = [
  -20,-10,-10,-10,-10,-10,-10,-20,
  -10,  0,  0,  0,  0,  0,  0,-10,
  -10,  0,  5, 10, 10,  5,  0,-10,
  -10,  5,  5, 10, 10,  5,  5,-10,
  -10,  0, 10, 10, 10, 10,  0,-10,
  -10, 10, 10, 10, 10, 10, 10,-10,
  -10,  5,  0,  0,  0,  0,  5,-10,
  -20,-10,-10,-10,-10,-10,-10,-20
];

const ROOK_TABLE = [
   0,  0,  0,  0,  0,  0,  0,  0,
   5, 10, 10, 10, 10, 10, 10,  5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  -5,  0,  0,  0,  0,  0,  0, -5,
   0,  0,  0,  5,  5,  0,  0,  0
];

const QUEEN_TABLE = [
  -20,-10,-10, -5, -5,-10,-10,-20,
  -10,  0,  0,  0,  0,  0,  0,-10,
  -10,  0,  5,  5,  5,  5,  0,-10,
   -5,  0,  5,  5,  5,  5,  0, -5,
   0,  0,  5,  5,  5,  5,  0, -5,
  -10,  5,  5,  5,  5,  5,  0,-10,
  -10,  0,  5,  0,  0,  0,  0,-10,
  -20,-10,-10, -5, -5,-10,-10,-20
];

const KING_TABLE_MIDDLE = [
  -30,-40,-40,-50,-50,-40,-40,-30,
  -30,-40,-40,-50,-50,-40,-40,-30,
  -30,-40,-40,-50,-50,-40,-40,-30,
  -30,-40,-40,-50,-50,-40,-40,-30,
  -20,-30,-30,-40,-40,-30,-30,-20,
  -10,-20,-20,-20,-20,-20,-20,-10,
   20, 20,  0,  0,  0,  0, 20, 20,
   20, 30, 10,  0,  0, 10, 30, 20
];

function getSquareIndex(square: string, color: Color): number {
  const file = square.charCodeAt(0) - 'a'.charCodeAt(0);
  const rank = 8 - parseInt(square[1], 10);
  let index = rank * 8 + file;
  if (color === 'b') {
    // Reverse board index for Black
    index = 63 - index;
  }
  return index;
}

export function evaluateBoard(game: Chess): number {
  let totalScore = 0;
  const board = game.board();

  if (game.isCheckmate()) {
    return game.turn() === 'w' ? -99999 : 99999;
  }
  if (game.isDraw() || game.isStalemate() || game.isThreefoldRepetition() || game.isInsufficientMaterial()) {
    return 0;
  }

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece) continue;

      const color = piece.color;
      const type = piece.type;
      const value = PIECE_VALUES[type];

      const squareName = String.fromCharCode('a'.charCodeAt(0) + c) + (8 - r);
      const sqIndex = getSquareIndex(squareName, color);

      let positionalBonus = 0;
      if (type === 'p') positionalBonus = PAWN_TABLE[sqIndex];
      else if (type === 'n') positionalBonus = KNIGHT_TABLE[sqIndex];
      else if (type === 'b') positionalBonus = BISHOP_TABLE[sqIndex];
      else if (type === 'r') positionalBonus = ROOK_TABLE[sqIndex];
      else if (type === 'q') positionalBonus = QUEEN_TABLE[sqIndex];
      else if (type === 'k') positionalBonus = KING_TABLE_MIDDLE[sqIndex];

      const pieceScore = value + positionalBonus;
      if (color === 'w') {
        totalScore += pieceScore;
      } else {
        totalScore -= pieceScore;
      }
    }
  }

  return totalScore;
}

// Move ordering to speed up Alpha-Beta Pruning significantly
function orderMoves(_moves: Move[]): Move[] {
  return _moves.sort((a, b) => {
    let scoreA = 0;
    let scoreB = 0;

    if (a.captured) scoreA += 10 * PIECE_VALUES[a.captured] - PIECE_VALUES[a.piece];
    if (a.san.includes('+')) scoreA += 50;
    if (a.promotion) scoreA += PIECE_VALUES[a.promotion];

    if (b.captured) scoreB += 10 * PIECE_VALUES[b.captured] - PIECE_VALUES[b.piece];
    if (b.san.includes('+')) scoreB += 50;
    if (b.promotion) scoreB += PIECE_VALUES[b.promotion];

    return scoreB - scoreA;
  });
}

export function findBestMove(
  game: Chess,
  difficulty: AIDifficulty
): Move | null {
  const moves = game.moves({ verbose: true });
  if (moves.length === 0) return null;

  // Easy mode: chance of random move, otherwise simple capture/first move
  if (difficulty === 'easy') {
    if (Math.random() < 0.6) {
      const randomIndex = Math.floor(Math.random() * moves.length);
      return moves[randomIndex];
    }
    // Pick the one that captures if any
    const captureMove = moves.find(m => m.captured);
    if (captureMove) return captureMove;
    return moves[0];
  }

  // Determine depth
  let depth = 2; // Medium
  if (difficulty === 'hard') depth = 3;
  if (difficulty === 'master') depth = 3; // Keep perfectly responsive but very sharp

  let bestMove: Move | null = null;
  const isWhite = game.turn() === 'w';
  let bestValue = isWhite ? -Infinity : Infinity;

  const orderedMoves = orderMoves(moves);

  for (const move of orderedMoves) {
    game.move(move);
    const value = minimax(game, depth - 1, -Infinity, Infinity, !isWhite);
    game.undo();

    if (isWhite) {
      if (value > bestValue) {
        bestValue = value;
        bestMove = move;
      }
    } else {
      if (value < bestValue) {
        bestValue = value;
        bestMove = move;
      }
    }
  }

  // Fallback if none found
  return bestMove || moves[0];
}

function minimax(
  game: Chess,
  depth: number,
  alpha: number,
  beta: number,
  isMaximizingPlayer: boolean
): number {
  if (depth === 0 || game.isGameOver()) {
    return evaluateBoard(game);
  }

  const moves = orderMoves(game.moves({ verbose: true }));

  if (isMaximizingPlayer) {
    let maxEval = -Infinity;
    for (const move of moves) {
      game.move(move);
      const evaluation = minimax(game, depth - 1, alpha, beta, false);
      game.undo();
      maxEval = Math.max(maxEval, evaluation);
      alpha = Math.max(alpha, evaluation);
      if (beta <= alpha) break; // Beta cutoff
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const move of moves) {
      game.move(move);
      const evaluation = minimax(game, depth - 1, alpha, beta, true);
      game.undo();
      minEval = Math.min(minEval, evaluation);
      beta = Math.min(beta, evaluation);
      if (beta <= alpha) break; // Alpha cutoff
    }
    return minEval;
  }
}

import { PieceSymbol, Color, Square } from 'chess.js';

export type GameMode = 'ai' | 'pass_and_play' | 'puzzles' | 'custom_setup';

export type AIDifficulty = 'easy' | 'medium' | 'hard' | 'master';

export type BoardTheme = 'classic' | 'midnight' | 'emerald' | 'cyberpunk' | 'coffee' | 'royal';

export type PieceStyle = 'staunton' | 'minimal' | 'royal' | 'cosmic';

export type AmbientTrack = 'ephemere' | 'profondeur' | 'eclat';

export type TimeControl = 'unlimited' | 'bullet' | 'blitz' | 'rapid'; // unlimited, 1m, 3m, 10m

export interface TimeSettings {
  initialSeconds: number;
  incrementSeconds: number;
  label: string;
}

export interface CapturedPieces {
  w: { [key in PieceSymbol]: number };
  b: { [key in PieceSymbol]: number };
  scoreDifference: number; // + positive for white advantage, - negative for black advantage
}

export interface MoveRecord {
  san: string;        // e.g. "Nf3"
  from: Square;
  to: Square;
  color: Color;
  piece: PieceSymbol;
  captured?: PieceSymbol;
  flags: string;      // 'n', 'c', 'e', 'p', 'k', 'q'
  timeElapsed?: number; // seconds spent on this move
}

export interface Puzzle {
  id: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  description: string;
  fen: string;
  solution: string[]; // Solution moves in SAN or Universal format (e.g. ['Qxf7+', 'Kh8', 'Qg7#'])
  hint: string;
}

export interface GameStats {
  movesCount: number;
  whiteTimeUsed: number;
  blackTimeUsed: number;
  capturedByWhite: number;
  capturedByBlack: number;
  result: 'white_win' | 'black_win' | 'draw' | null;
  winReason: 'checkmate' | 'timeout' | 'stalemate' | 'repetition' | 'insufficient' | 'agreement' | 'resignation' | null;
}

import React from 'react';
import { PieceSymbol, Color } from 'chess.js';
import { PieceStyle } from '../types/chess';

interface PieceIconProps {
  piece: PieceSymbol; // 'p' | 'r' | 'n' | 'b' | 'q' | 'k'
  color: Color;       // 'w' | 'b'
  pieceStyle?: PieceStyle;
  className?: string;
  size?: number;
}

export const PieceIcon: React.FC<PieceIconProps> = ({
  piece,
  color,
  pieceStyle = 'staunton',
  className = '',
  size = 48,
}) => {
  const isWhite = color === 'w';

  // Distinct premium colors for White and Black pieces
  const fill = isWhite ? '#F8FAFC' : '#1E293B';
  const stroke = isWhite ? '#334155' : '#CBD5E1';
  const innerFill = isWhite ? '#E2E8F0' : '#0F172A';
  const detailStroke = isWhite ? '#64748B' : '#94A3B8';

  // Minimalist / Modern Style
  if (pieceStyle === 'minimal') {
    return (
      <svg
        viewBox="0 0 100 100"
        width={size}
        height={size}
        className={`select-none drop-shadow-md transition-transform duration-200 ${className}`}
      >
        <circle cx="50" cy="50" r="44" fill={fill} stroke={stroke} strokeWidth="6" />
        <circle cx="50" cy="50" r="36" fill={innerFill} opacity={0.3} />
        {piece === 'p' && (
          <circle cx="50" cy="50" r="16" fill={stroke} />
        )}
        {piece === 'r' && (
          <rect x="32" y="32" width="36" height="36" rx="6" fill={stroke} />
        )}
        {piece === 'n' && (
          <polygon points="34,65 50,32 66,65" fill={stroke} rx="4" />
        )}
        {piece === 'b' && (
          <path d="M50 28 L66 50 L50 72 L34 50 Z" fill={stroke} />
        )}
        {piece === 'q' && (
          <path d="M30 40 L50 24 L70 40 L60 70 L40 70 Z" fill={stroke} />
        )}
        {piece === 'k' && (
          <path d="M44 26 H56 V38 H68 V50 H56 V62 H44 V50 H32 V38 H44 Z" fill={stroke} />
        )}
      </svg>
    );
  }

  // Staunton Classic Style with beautiful detailed SVGs
  return (
    <svg
      viewBox="0 0 45 45"
      width={size}
      height={size}
      className={`select-none transition-transform duration-150 drop-shadow-[0_3px_5px_rgba(0,0,0,0.4)] ${className}`}
    >
      {piece === 'p' && (
        <g style={{ fill, stroke, strokeWidth: 1.5, strokeLinejoin: 'round' }}>
          <path d="M 22.5,9 C 19.5,9 17.5,11.5 17.5,14.5 C 17.5,17.5 20,19 21,20 C 17,21.5 15,26 15,28 L 30,28 C 30,26 28,21.5 24,20 C 25,19 27.5,17.5 27.5,14.5 C 27.5,11.5 25.5,9 22.5,9 z" />
          <path d="M 12.5,31 L 32.5,31 L 34,35 L 11,35 z" />
          <path d="M 10,35 L 35,35 L 35,38 L 10,38 z" />
          <circle cx="22.5" cy="14" r="3.5" style={{ fill: stroke, opacity: 0.15 }} />
        </g>
      )}

      {piece === 'r' && (
        <g style={{ fill, stroke, strokeWidth: 1.5, strokeLinejoin: 'round' }}>
          <path d="M 9,39 L 36,39 L 36,36 L 9,36 z" />
          <path d="M 12,36 L 33,36 L 33,31 L 12,31 z" />
          <path d="M 14,31 L 31,31 L 29,19 L 16,19 z" />
          <path d="M 14,19 L 31,19 L 31,16 L 14,16 z" />
          <path d="M 12,16 L 33,16 L 33,10 L 29,10 L 29,13 L 26,13 L 26,10 L 19,10 L 19,13 L 16,13 L 16,10 L 12,10 z" />
          <line x1="17" y1="23" x2="28" y2="23" style={{ stroke: detailStroke, strokeWidth: 1 }} />
          <line x1="17" y1="27" x2="28" y2="27" style={{ stroke: detailStroke, strokeWidth: 1 }} />
        </g>
      )}

      {piece === 'n' && (
        <g style={{ fill, stroke, strokeWidth: 1.5, strokeLinejoin: 'round' }}>
          <path d="M 22,10 C 32.5,11 34,22 34,29 C 34,31 32,32 32,32 L 13,32 C 13,32 12.5,31 12.5,29 C 12.5,23 15,22 17,21 C 18.5,20.5 19.5,20 18.5,17 C 17.5,14 14,15 12,13 C 14.5,11.5 18,9 22,10 z" />
          <path d="M 10,36 L 35,36 L 35,39 L 10,39 z" />
          <path d="M 12,32 L 33,32 L 33,36 L 12,36 z" />
          <circle cx="18" cy="15" r="1.5" style={{ fill: detailStroke, stroke: 'none' }} />
          <path d="M 25,18 C 26,21 27,25 26,28" style={{ fill: 'none', stroke: detailStroke, strokeWidth: 1.5 }} />
        </g>
      )}

      {piece === 'b' && (
        <g style={{ fill, stroke, strokeWidth: 1.5, strokeLinejoin: 'round' }}>
          <path d="M 9,36 C 12.3,37 17,38 22.5,38 C 28,38 32.7,37 36,36 C 36,36 37,34 36,33 C 35,32 32,31 30,31 C 29,31 29,30 29,29 C 29,24 33.5,19 28,14 C 27,13 25,10.5 22.5,10.5 C 20,10.5 18,13 17,14 C 11.5,19 16,24 16,29 C 16,30 16,31 15,31 C 13,31 10,32 9,33 C 8,34 9,36 9,36 z" />
          <path d="M 10,38 L 35,38 L 35,40 L 10,40 z" />
          <circle cx="22.5" cy="8.5" r="2" />
          <path d="M 20,20 L 25,20 M 22.5,17.5 L 22.5,22.5" style={{ fill: 'none', stroke: detailStroke, strokeWidth: 1.5 }} />
        </g>
      )}

      {piece === 'q' && (
        <g style={{ fill, stroke, strokeWidth: 1.5, strokeLinejoin: 'round' }}>
          <path d="M 9,26 C 17.5,24.5 30,24.5 36,26 L 38.5,13.5 L 31,21 L 22.5,10.5 L 14,21 L 6.5,13.5 L 9,26 z" />
          <path d="M 9,26 C 9,28 10.5,28 11.5,30 C 12.5,31.5 12.5,31 12.5,31 L 32.5,31 C 32.5,31 32.5,31.5 33.5,30 C 34.5,28 36,28 36,26 C 27.5,27.5 17.5,27.5 9,26 z" />
          <path d="M 10,31 L 35,31 L 35,35 L 10,35 z" />
          <path d="M 8,35 L 37,35 L 37,38 L 8,38 z" />
          <circle cx="6.5" cy="11.5" r="2" />
          <circle cx="14" cy="9" r="2" />
          <circle cx="22.5" cy="8" r="2" />
          <circle cx="31" cy="9" r="2" />
          <circle cx="38.5" cy="11.5" r="2" />
        </g>
      )}

      {piece === 'k' && (
        <g style={{ fill, stroke, strokeWidth: 1.5, strokeLinejoin: 'round' }}>
          <path d="M 22.5,11.6 L 22.5,6 M 20,8 L 25,8" style={{ fill: 'none', stroke, strokeWidth: 2 }} />
          <path d="M 22.5,25 C 22.5,25 27,17.5 25.5,14.5 C 24.2,12 20.8,12 19.5,14.5 C 18,17.5 22.5,25 22.5,25 z" />
          <path d="M 11.5,37 C 17,38.5 28,38.5 33.5,37 L 33.5,34 C 33.5,31 31.5,30 30,30 C 30,27 28.5,26 27,26 C 24.5,26 24,28 22.5,28 C 21,28 20.5,26 18,26 C 16.5,26 15,27 15,30 C 13.5,30 11.5,31 11.5,34 L 11.5,37 z" />
          <path d="M 11.5,30 L 33.5,30 M 11.5,34 L 33.5,34 M 10,37 L 35,37 L 35,40 L 10,40 z" />
          <path d="M 22.5,28 L 22.5,34" style={{ fill: 'none', stroke: detailStroke, strokeWidth: 1.5 }} />
          <path d="M 18,28 L 18,34" style={{ fill: 'none', stroke: detailStroke, strokeWidth: 1.5 }} />
          <path d="M 27,28 L 27,34" style={{ fill: 'none', stroke: detailStroke, strokeWidth: 1.5 }} />
        </g>
      )}
    </svg>
  );
};

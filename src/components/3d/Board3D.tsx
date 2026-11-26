import React, { useMemo, useRef, useState, useEffect, useCallback } from 'react';
import * as THREE from 'three';
import { Chess, Square, PieceSymbol } from 'chess.js';
import { BoardTheme, PieceStyle } from '../../types/chess';
import { Piece3D } from './Piece3D';

interface Board3DProps {
  game: Chess;
  boardTheme: BoardTheme;
  pieceStyle: PieceStyle;
  isFlipped: boolean;
  onMove: (from: Square, to: Square, promotion?: PieceSymbol) => boolean;
  lastMove: { from: Square; to: Square } | null;
  disabled?: boolean;
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

const THEMES: Record<BoardTheme, { light: string; dark: string; accent: string; frame: string }> = {
  classic:   { light: '#E8D5B7', dark: '#B07A43', accent: '#FBBF24', frame: '#3D2817' },
  midnight:  { light: '#7EB8DA', dark: '#1E3A5F', accent: '#38BDF8', frame: '#0A1628' },
  emerald:   { light: '#A7D8C8', dark: '#0D5C3B', accent: '#10B981', frame: '#052E1F' },
  cyberpunk: { light: '#D8B4FE', dark: '#4C1D95', accent: '#F472B6', frame: '#09090B' },
  coffee:    { light: '#E6D7C3', dark: '#8B6B58', accent: '#FCD34D', frame: '#3D2817' },
  royal:     { light: '#C7D2FE', dark: '#312E81', accent: '#C084FC', frame: '#1E1B4B' },
};

// Blancs en bas par defaut : l'axe des rangs est inverse par rapport a
// l'ancien rendu, et le plateau pivote de 180 degres pour les Noirs.
const squareToWorld = (file: number, rank: number, flipped: boolean): [number, number, number] => [
  flipped ? 3.5 - file : file - 3.5,
  0,
  flipped ? rank - 3.5 : 3.5 - rank,
];

interface SelectionState {
  from: Square | null;
  legalTargets: Square[];
}

export const Board3D: React.FC<Board3DProps> = ({
  game,
  boardTheme,
  pieceStyle,
  isFlipped,
  onMove,
  lastMove,
  disabled = false,
}) => {
  const theme = THEMES[boardTheme];
  const [selection, setSelection] = useState<SelectionState>({ from: null, legalTargets: [] });
  const [hoveredSquare, setHoveredSquare] = useState<Square | null>(null);

  useEffect(() => {
    setSelection({ from: null, legalTargets: [] });
  }, [game.board().toString()]);

  const handleSquareClick = useCallback((square: Square) => {
    if (disabled) return;

    const piece = game.get(square);
    const turn = game.turn();

    if (selection.from) {
      if (selection.legalTargets.includes(square)) {
        const fromPiece = game.get(selection.from);
        const isPawn = fromPiece?.type === 'p';
        const targetRank = parseInt(square[1]);
        const isWhite = fromPiece?.color === 'w';
        if (isPawn && ((isWhite && targetRank === 8) || (!isWhite && targetRank === 1))) {
          onMove(selection.from, square, 'q');
        } else {
          onMove(selection.from, square);
        }
        setSelection({ from: null, legalTargets: [] });
        return;
      }
      if (piece && piece.color === turn) {
        const moves = game.moves({ square, verbose: true });
        setSelection({ from: square, legalTargets: moves.map((m) => m.to) });
      } else {
        setSelection({ from: null, legalTargets: [] });
      }
    } else {
      if (piece && piece.color === turn) {
        const moves = game.moves({ square, verbose: true });
        setSelection({ from: square, legalTargets: moves.map((m) => m.to) });
      }
    }
  }, [disabled, game, selection, onMove]);

  const isSelected = (sq: Square) => selection.from === sq;
  const isLegalTarget = (sq: Square) => selection.legalTargets.includes(sq);
  const isLastMove = (sq: Square) => !!(lastMove && (lastMove.from === sq || lastMove.to === sq));
  const isKingInCheck = (sq: Square) => {
    const piece = game.get(sq);
    return game.inCheck() && piece?.type === 'k' && piece?.color === game.turn();
  };

  return (
    <group>
      {/* Sol */}
      <FloorShadowCatcher color={theme.frame} />

      {/* Cases */}
      {FILES.map((file, fIdx) =>
        Array.from({ length: 8 }, (_, rIdx) => {
          const rank = rIdx + 1;
          const square = `${file}${rank}` as Square;
          const isLight = (fIdx + rIdx) % 2 === 1;
          const [x, _y, z] = squareToWorld(fIdx, rIdx, isFlipped);

          const isLast = isLastMove(square);
          const isSel = isSelected(square);
          const isLegal = isLegalTarget(square);
          const isCheck = isKingInCheck(square);
          const isHovered = hoveredSquare === square;

          return (
            <Square3D
              key={square}
              position={[x, 0, z]}
              isLight={isLight}
              color={isLight ? theme.light : theme.dark}
              accentColor={theme.accent}
              selected={isSel}
              lastMove={isLast}
              isCheck={isCheck}
              legalTarget={isLegal}
              hasPiece={!!game.get(square)}
              hovered={isHovered}
              onClick={() => handleSquareClick(square)}
              onHover={(hovered) => setHoveredSquare(hovered ? square : null)}
            />
          );
        })
      )}

      {/* Pièces */}
      {FILES.map((file, fIdx) =>
        Array.from({ length: 8 }, (_, rIdx) => {
          const rank = rIdx + 1;
          const square = `${file}${rank}` as Square;
          const piece = game.get(square);
          if (!piece) return null;
          const [x, _y, z] = squareToWorld(fIdx, rIdx, isFlipped);
          return (
            <Piece3D
              key={square}
              piece={piece.type}
              color={piece.color}
              pieceStyle={pieceStyle}
              position={[x, 0, z]}
              selected={isSelected(square)}
              highlighted={isLegalTarget(square)}
              isCheck={isKingInCheck(square)}
            />
          );
        })
      )}
    </group>
  );
};

interface Square3DProps {
  position: [number, number, number];
  isLight: boolean;
  color: string;
  accentColor: string;
  selected: boolean;
  lastMove: boolean;
  isCheck: boolean;
  legalTarget: boolean;
  hasPiece: boolean;
  hovered: boolean;
  onClick: () => void;
  onHover: (hovered: boolean) => void;
}

const Square3D: React.FC<Square3DProps> = ({
  position,
  color,
  accentColor,
  selected,
  lastMove,
  isCheck,
  legalTarget,
  hasPiece,
  hovered,
  onClick,
  onHover,
}) => {
  const meshRef = useRef<THREE.Mesh>(null);

  const emissiveColor = useMemo(() => {
    if (isCheck) return '#DC2626';
    if (selected) return accentColor;
    if (lastMove) return '#FBBF24';
    if (hovered) return '#FFFFFF';
    return '#000000';
  }, [isCheck, selected, lastMove, accentColor, hovered]);

  const emissiveIntensity = useMemo(() => {
    if (isCheck) return 0.6;
    if (selected) return 0.55;
    if (lastMove) return 0.3;
    if (hovered) return 0.15;
    return 0;
  }, [isCheck, selected, lastMove, hovered]);

  return (
    <group position={position}>
      <mesh
        ref={meshRef}
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          onHover(false);
          document.body.style.cursor = 'auto';
        }}
      >
        <boxGeometry args={[0.97, 0.12, 0.97]} />
        <meshStandardMaterial
          color={color}
          roughness={0.55}
          metalness={0.05}
          emissive={emissiveColor}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>

      {/* Bordure intérieure */}
      <mesh position={[0, 0.062, 0]} receiveShadow>
        <boxGeometry args={[0.93, 0.004, 0.93]} />
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.12} />
      </mesh>

      {/* Indicateur de coup légal */}
      {legalTarget && (
        hasPiece ? (
          <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.38, 0.48, 48]} />
            <meshBasicMaterial color="#EF4444" transparent opacity={0.9} />
          </mesh>
        ) : (
          <mesh position={[0, 0.08, 0]}>
            <cylinderGeometry args={[0.14, 0.14, 0.004, 48]} />
            <meshBasicMaterial color="#000000" transparent opacity={0.4} />
          </mesh>
        )
      )}
    </group>
  );
};

const FloorShadowCatcher: React.FC<{ color: string }> = ({ color }) => {
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.07, 0]} receiveShadow>
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial color={color} roughness={0.95} metalness={0.02} />
      </mesh>

      {/* Cadre du plateau */}
      <mesh position={[0, -0.04, 0]}>
        <boxGeometry args={[8.8, 0.06, 8.8]} />
        <meshStandardMaterial color="#0F172A" metalness={0.7} roughness={0.25} />
      </mesh>
      <mesh position={[0, -0.03, 0]}>
        <boxGeometry args={[8.6, 0.06, 8.6]} />
        <meshStandardMaterial color="#1E293B" metalness={0.5} roughness={0.35} />
      </mesh>

      {/* Bordures */}
      {Array.from({ length: 4 }).map((_, i) => {
        const angle = (i * Math.PI) / 2;
        const cx = Math.cos(angle) * 4.4;
        const cz = Math.sin(angle) * 4.4;
        return (
          <group key={i} position={[cx, 0, cz]} rotation={[0, -angle, 0]}>
            <mesh position={[0.5, 0, 0]} castShadow receiveShadow>
              <boxGeometry args={[1, 0.5, 9.2]} />
              <meshStandardMaterial color="#0F172A" metalness={0.65} roughness={0.3} />
            </mesh>
          </group>
        );
      })}

      {/* Piliers d'angle */}
      {[
        [-4.9, 0, -4.9],
        [4.9, 0, -4.9],
        [-4.9, 0, 4.9],
        [4.9, 0, 4.9],
      ].map((pos, i) => (
        <group key={i}>
          <mesh position={[pos[0], 0.25, pos[2]]} castShadow receiveShadow>
            <cylinderGeometry args={[0.22, 0.25, 0.5, 24]} />
            <meshStandardMaterial color="#1E293B" metalness={0.75} roughness={0.2} />
          </mesh>
          <mesh position={[pos[0], 0.55, pos[2]]} castShadow receiveShadow>
            <sphereGeometry args={[0.18, 24, 24]} />
            <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.15} />
          </mesh>
        </group>
      ))}
    </>
  );
};

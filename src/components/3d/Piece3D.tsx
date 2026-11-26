import React, { useMemo, useRef, useState, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { PieceSymbol, Color } from 'chess.js';
import { PieceStyle } from '../../types/chess';

interface Piece3DProps {
  piece: PieceSymbol;
  color: Color;
  pieceStyle?: PieceStyle;
  position: [number, number, number];
  selected?: boolean;
  highlighted?: boolean;
  isCheck?: boolean;
}

// Matériaux premium PBR en français (et avec de beaux reflets magiques)
function createMaterial(color: Color, selected: boolean, isCheck: boolean, pieceStyle: PieceStyle): THREE.MeshPhysicalMaterial {
  if (isCheck) {
    return new THREE.MeshPhysicalMaterial({
      color: '#EF4444',
      metalness: 0.6,
      roughness: 0.2,
      emissive: '#991B1B',
      emissiveIntensity: 0.9,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    });
  }
  if (selected) {
    return new THREE.MeshPhysicalMaterial({
      color: '#FCD34D',
      metalness: 0.7,
      roughness: 0.1,
      emissive: '#D97706',
      emissiveIntensity: 0.65,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    });
  }
  
  if (pieceStyle === 'royal') {
    // Royal : tons porcelaine et obsidienne avec reflets métalliques or/argent
    if (color === 'w') {
      return new THREE.MeshPhysicalMaterial({
        color: '#FFFFFF',
        metalness: 0.15,
        roughness: 0.15,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
        sheen: 1.0,
        sheenColor: '#FEF3C7',
        sheenRoughness: 0.2,
        envMapIntensity: 1.8,
      });
    }
    return new THREE.MeshPhysicalMaterial({
      color: '#090D16',
      metalness: 0.45,
      roughness: 0.2,
      clearcoat: 0.9,
      clearcoatRoughness: 0.15,
      sheen: 1.0,
      sheenColor: '#818CF8',
      sheenRoughness: 0.25,
      envMapIntensity: 1.4,
    });
  }

  if (pieceStyle === 'minimal') {
    // Minimaliste : finitions mat absolu type béton/pierre et ardoise
    if (color === 'w') {
      return new THREE.MeshPhysicalMaterial({
        color: '#F1F5F9',
        metalness: 0.0,
        roughness: 0.45,
        clearcoat: 0.1,
        envMapIntensity: 0.8,
      });
    }
    return new THREE.MeshPhysicalMaterial({
      color: '#1E293B',
      metalness: 0.1,
      roughness: 0.5,
      clearcoat: 0.1,
      envMapIntensity: 0.8,
    });
  }

  if (pieceStyle === 'cosmic') {
    // Cosmique : matières célestes avec éclat et transparence énergétique
    if (color === 'w') {
      return new THREE.MeshPhysicalMaterial({
        color: '#E0E7FF',
        metalness: 0.5,
        roughness: 0.15,
        emissive: '#6366F1',
        emissiveIntensity: 0.35,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        envMapIntensity: 2.0,
      });
    }
    return new THREE.MeshPhysicalMaterial({
      color: '#1E1B4B',
      metalness: 0.55,
      roughness: 0.2,
      emissive: '#7C3AED',
      emissiveIntensity: 0.3,
      clearcoat: 0.9,
      clearcoatRoughness: 0.1,
      envMapIntensity: 1.8,
    });
  }

  // Staunton Standard
  if (color === 'w') {
    return new THREE.MeshPhysicalMaterial({
      color: '#FAFAFA',
      metalness: 0.02,
      roughness: 0.2,
      clearcoat: 0.8,
      clearcoatRoughness: 0.1,
      envMapIntensity: 1.5,
    });
  }
  return new THREE.MeshPhysicalMaterial({
    color: '#161625',
    metalness: 0.35,
    roughness: 0.25,
    clearcoat: 0.6,
    clearcoatRoughness: 0.15,
    envMapIntensity: 1.2,
  });
}

const GOLD_MAT = new THREE.MeshStandardMaterial({
  color: '#F59E0B',
  metalness: 0.95,
  roughness: 0.1,
  emissive: '#B45309',
  emissiveIntensity: 0.2,
});

// ========================================================================
// 1. STYLE CLASSIQUE STAUNTON
// ========================================================================

function StauntonSet({ piece, mat }: { piece: PieceSymbol; mat: THREE.Material }) {
  if (piece === 'p') return (
    <group>
      <mesh position={[0, 0.04, 0]} material={mat} castShadow receiveShadow>
        <cylinderGeometry args={[0.28, 0.34, 0.08, 48]} />
      </mesh>
      <mesh position={[0, 0.13, 0]} material={mat} castShadow receiveShadow>
        <cylinderGeometry args={[0.23, 0.28, 0.1, 48]} />
      </mesh>
      <mesh position={[0, 0.3, 0]} material={mat} castShadow receiveShadow>
        <cylinderGeometry args={[0.17, 0.23, 0.22, 48]} />
      </mesh>
      <mesh position={[0, 0.48, 0]} material={mat} castShadow receiveShadow>
        <cylinderGeometry args={[0.3, 0.17, 0.16, 48]} />
      </mesh>
      <mesh position={[0, 0.62, 0]} material={mat} castShadow receiveShadow>
        <sphereGeometry args={[0.2, 48, 48]} />
      </mesh>
      <mesh position={[0, 0.74, 0]} material={mat} castShadow receiveShadow>
        <sphereGeometry args={[0.065, 24, 24]} />
      </mesh>
    </group>
  );

  if (piece === 'b') return (
    <group>
      <mesh position={[0, 0.04, 0]} material={mat} castShadow receiveShadow>
        <cylinderGeometry args={[0.34, 0.42, 0.1, 48]} />
      </mesh>
      <mesh position={[0, 0.2, 0]} material={mat} castShadow receiveShadow>
        <cylinderGeometry args={[0.26, 0.34, 0.22, 48]} />
      </mesh>
      <mesh position={[0, 0.4, 0]} material={mat} castShadow receiveShadow>
        <cylinderGeometry args={[0.2, 0.26, 0.1, 48]} />
      </mesh>
      <mesh position={[0, 0.58, 0]} material={mat} castShadow receiveShadow>
        <cylinderGeometry args={[0.32, 0.2, 0.2, 48]} />
      </mesh>
      <mesh position={[0, 0.82, 0]} material={mat} castShadow receiveShadow>
        <sphereGeometry args={[0.24, 48, 48]} />
      </mesh>
      <mesh position={[0, 0.98, 0]} material={mat} castShadow receiveShadow>
        <torusGeometry args={[0.11, 0.035, 16, 48]} />
      </mesh>
      <mesh position={[0, 1.04, 0]} material={mat} castShadow receiveShadow>
        <coneGeometry args={[0.07, 0.14, 16]} />
      </mesh>
    </group>
  );

  if (piece === 'n') return (
    <group>
      <mesh position={[0, 0.05, 0]} material={mat} castShadow receiveShadow>
        <boxGeometry args={[0.68, 0.1, 0.58]} />
      </mesh>
      <mesh position={[0, 0.17, 0]} material={mat} castShadow receiveShadow>
        <boxGeometry args={[0.58, 0.1, 0.48]} />
      </mesh>
      <mesh position={[0, 0.4, 0]} rotation={[0.25, 0, 0]} material={mat} castShadow receiveShadow>
        <boxGeometry args={[0.42, 0.38, 0.48]} />
      </mesh>
      <mesh position={[0, 0.58, 0.04]} rotation={[0.35, 0, 0]} material={mat} castShadow receiveShadow>
        <boxGeometry args={[0.34, 0.22, 0.42]} />
      </mesh>
      <mesh position={[0, 0.76, 0.18]} rotation={[0.25, 0, 0]} material={mat} castShadow receiveShadow>
        <boxGeometry args={[0.24, 0.2, 0.32]} />
      </mesh>
      <mesh position={[0, 0.68, 0.34]} rotation={[Math.PI / 2, 0, 0]} material={mat} castShadow receiveShadow>
        <coneGeometry args={[0.09, 0.18, 16]} />
      </mesh>
      <mesh position={[-0.09, 0.94, 0.1]} rotation={[-0.15, 0, 0]} material={mat} castShadow receiveShadow>
        <coneGeometry args={[0.055, 0.16, 8]} />
      </mesh>
      <mesh position={[0.09, 0.94, 0.1]} rotation={[-0.15, 0, 0]} material={mat} castShadow receiveShadow>
        <coneGeometry args={[0.055, 0.16, 8]} />
      </mesh>
      <mesh position={[-0.2, 0.58, 0]} rotation={[0, 0, 0.25]} material={mat} castShadow receiveShadow>
        <boxGeometry args={[0.08, 0.48, 0.42]} />
      </mesh>
      <mesh position={[0.2, 0.6, 0]} rotation={[0, 0, -0.25]} material={mat} castShadow receiveShadow>
        <boxGeometry args={[0.08, 0.44, 0.42]} />
      </mesh>
    </group>
  );

  if (piece === 'r') return (
    <group>
      <mesh position={[0, 0.05, 0]} material={mat} castShadow receiveShadow>
        <cylinderGeometry args={[0.38, 0.44, 0.1, 48]} />
      </mesh>
      <mesh position={[0, 0.28, 0]} material={mat} castShadow receiveShadow>
        <cylinderGeometry args={[0.32, 0.38, 0.34, 48]} />
      </mesh>
      <mesh position={[0, 0.55, 0]} material={mat} castShadow receiveShadow>
        <cylinderGeometry args={[0.38, 0.32, 0.1, 48]} />
      </mesh>
      <mesh position={[0, 0.78, 0]} material={mat} castShadow receiveShadow>
        <cylinderGeometry args={[0.3, 0.38, 0.34, 48]} />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[Math.cos((i * Math.PI) / 2) * 0.3, 0.98, Math.sin((i * Math.PI) / 2) * 0.3]}
          material={mat}
          castShadow receiveShadow
        >
          <boxGeometry args={[0.1, 0.14, 0.1]} />
        </mesh>
      ))}
      <mesh position={[0, 1.06, 0]} material={mat} castShadow receiveShadow>
        <cylinderGeometry args={[0.34, 0.3, 0.06, 48]} />
      </mesh>
    </group>
  );

  if (piece === 'q') return (
    <group>
      <mesh position={[0, 0.04, 0]} material={mat} castShadow receiveShadow>
        <cylinderGeometry args={[0.38, 0.48, 0.1, 48]} />
      </mesh>
      <mesh position={[0, 0.22, 0]} material={mat} castShadow receiveShadow>
        <cylinderGeometry args={[0.32, 0.38, 0.2, 48]} />
      </mesh>
      <mesh position={[0, 0.42, 0]} material={mat} castShadow receiveShadow>
        <cylinderGeometry args={[0.24, 0.32, 0.1, 48]} />
      </mesh>
      <mesh position={[0, 0.6, 0]} material={mat} castShadow receiveShadow>
        <cylinderGeometry args={[0.38, 0.24, 0.2, 48]} />
      </mesh>
      <mesh position={[0, 0.88, 0]} material={mat} castShadow receiveShadow>
        <sphereGeometry args={[0.28, 48, 48]} />
      </mesh>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const angle = (i / 8) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(angle) * 0.24, 1.14, Math.sin(angle) * 0.24]}
            rotation={[0, -angle, 0]}
            material={mat}
            castShadow receiveShadow
          >
            <coneGeometry args={[0.055, 0.2, 8]} />
          </mesh>
        );
      })}
      <mesh position={[0, 1.2, 0]} material={mat} castShadow receiveShadow>
        <sphereGeometry args={[0.09, 24, 24]} />
      </mesh>
    </group>
  );

  if (piece === 'k') return (
    <group>
      <mesh position={[0, 0.04, 0]} material={mat} castShadow receiveShadow>
        <cylinderGeometry args={[0.42, 0.52, 0.1, 48]} />
      </mesh>
      <mesh position={[0, 0.22, 0]} material={mat} castShadow receiveShadow>
        <cylinderGeometry args={[0.34, 0.42, 0.2, 48]} />
      </mesh>
      <mesh position={[0, 0.42, 0]} material={mat} castShadow receiveShadow>
        <cylinderGeometry args={[0.26, 0.34, 0.1, 48]} />
      </mesh>
      <mesh position={[0, 0.6, 0]} material={mat} castShadow receiveShadow>
        <cylinderGeometry args={[0.4, 0.26, 0.2, 48]} />
      </mesh>
      <mesh position={[0, 0.9, 0]} material={mat} castShadow receiveShadow>
        <sphereGeometry args={[0.3, 48, 48]} />
      </mesh>
      <mesh position={[0, 1.14, 0]} material={mat} castShadow receiveShadow>
        <cylinderGeometry args={[0.3, 0.3, 0.08, 48]} />
      </mesh>
      <mesh position={[0, 1.28, 0]} material={mat} castShadow receiveShadow>
        <boxGeometry args={[0.09, 0.09, 0.09]} />
      </mesh>
      <mesh position={[0, 1.42, 0]} material={mat} castShadow receiveShadow>
        <boxGeometry args={[0.09, 0.32, 0.09]} />
      </mesh>
      <mesh position={[0, 1.42, 0]} material={mat} castShadow receiveShadow>
        <boxGeometry args={[0.24, 0.09, 0.09]} />
      </mesh>
    </group>
  );

  return null;
}

// ========================================================================
// 2. STYLE MODERNE MINIMALISTE
// ========================================================================

function MinimalSet({ piece, mat }: { piece: PieceSymbol; mat: THREE.Material }) {
  if (piece === 'p') return (
    <group position={[0, 0.2, 0]}>
      <mesh material={mat} castShadow receiveShadow>
        <coneGeometry args={[0.32, 0.5, 32]} />
      </mesh>
    </group>
  );

  if (piece === 'b') return (
    <group position={[0, 0.38, 0]}>
      <mesh material={mat} castShadow receiveShadow>
        <octahedronGeometry args={[0.36, 2]} />
      </mesh>
    </group>
  );

  if (piece === 'n') return (
    <group position={[0, 0.35, 0]}>
      <mesh material={mat} castShadow receiveShadow>
        <boxGeometry args={[0.55, 0.7, 0.4]} />
      </mesh>
      <mesh position={[0.12, 0.2, 0]} material={mat} castShadow receiveShadow>
        <boxGeometry args={[0.3, 0.3, 0.42]} />
      </mesh>
    </group>
  );

  if (piece === 'r') return (
    <group position={[0, 0.32, 0]}>
      <mesh material={mat} castShadow receiveShadow>
        <boxGeometry args={[0.62, 0.64, 0.62]} />
      </mesh>
    </group>
  );

  if (piece === 'q') return (
    <group position={[0, 0.45, 0]}>
      <mesh material={mat} castShadow receiveShadow>
        <cylinderGeometry args={[0.42, 0.3, 0.9, 32]} />
      </mesh>
      <mesh position={[0, 0.48, 0]} material={mat} castShadow receiveShadow>
        <sphereGeometry args={[0.15, 32, 32]} />
      </mesh>
    </group>
  );

  if (piece === 'k') return (
    <group position={[0, 0.55, 0]}>
      <mesh material={mat} castShadow receiveShadow>
        <cylinderGeometry args={[0.38, 0.42, 1.1, 32]} />
      </mesh>
      <mesh position={[0, 0.65, 0]} material={mat} castShadow receiveShadow>
        <boxGeometry args={[0.15, 0.3, 0.15]} />
      </mesh>
      <mesh position={[0, 0.65, 0]} material={mat} castShadow receiveShadow>
        <boxGeometry args={[0.3, 0.15, 0.15]} />
      </mesh>
    </group>
  );

  return null;
}

// ========================================================================
// 3. STYLE ROYAL ORNEMENTAL (MAJESTUEUX AVEC OR/ARGENT & HALOS)
// ========================================================================

function RoyalSet({ piece, mat }: { piece: PieceSymbol; mat: THREE.Material }) {
  const isP = piece === 'p';
  const isB = piece === 'b';
  const isN = piece === 'n';
  const isR = piece === 'r';
  const isQ = piece === 'q';
  const isK = piece === 'k';

  return (
    <group>
      {/* Socle majestueux à 3 anneaux gravés dorés */}
      <mesh position={[0, 0.03, 0]} material={GOLD_MAT} castShadow receiveShadow>
        <cylinderGeometry args={[0.36, 0.44, 0.06, 48]} />
      </mesh>
      <mesh position={[0, 0.1, 0]} material={mat} castShadow receiveShadow>
        <cylinderGeometry args={[0.32, 0.36, 0.08, 48]} />
      </mesh>
      <mesh position={[0, 0.16, 0]} material={GOLD_MAT} castShadow receiveShadow>
        <torusGeometry args={[0.3, 0.025, 16, 48]} />
      </mesh>
      <mesh position={[0, 0.28, 0]} material={mat} castShadow receiveShadow>
        <cylinderGeometry args={[0.22, 0.3, 0.24, 48]} />
      </mesh>

      {isP && (
        <group position={[0, 0.45, 0]}>
          <mesh material={mat} castShadow receiveShadow>
            <sphereGeometry args={[0.22, 32, 32]} />
          </mesh>
          <mesh position={[0, 0.24, 0]} material={GOLD_MAT} castShadow receiveShadow>
            <coneGeometry args={[0.08, 0.2, 16]} />
          </mesh>
        </group>
      )}

      {isB && (
        <group position={[0, 0.55, 0]}>
          <mesh material={mat} castShadow receiveShadow>
            <cylinderGeometry args={[0.18, 0.22, 0.35, 32]} />
          </mesh>
          <mesh position={[0, 0.3, 0]} material={GOLD_MAT} castShadow receiveShadow>
            <sphereGeometry args={[0.24, 32, 32]} />
          </mesh>
          <mesh position={[0, 0.48, 0]} material={mat} castShadow receiveShadow>
            <coneGeometry args={[0.06, 0.22, 16]} />
          </mesh>
        </group>
      )}

      {isN && (
        <group position={[0, 0.6, 0]}>
          <mesh rotation={[0.2, 0, 0]} material={mat} castShadow receiveShadow>
            <boxGeometry args={[0.42, 0.55, 0.42]} />
          </mesh>
          <mesh position={[0, 0.12, 0.22]} rotation={[Math.PI / 2, 0, 0]} material={GOLD_MAT} castShadow receiveShadow>
            <coneGeometry args={[0.14, 0.32, 24]} />
          </mesh>
        </group>
      )}

      {isR && (
        <group position={[0, 0.58, 0]}>
          <mesh material={mat} castShadow receiveShadow>
            <cylinderGeometry args={[0.34, 0.22, 0.4, 32]} />
          </mesh>
          <mesh position={[0, 0.22, 0]} material={GOLD_MAT} castShadow receiveShadow>
            <cylinderGeometry args={[0.38, 0.34, 0.08, 24]} />
          </mesh>
          <mesh position={[0, 0.34, 0]} material={mat} castShadow receiveShadow>
            <sphereGeometry args={[0.2, 24, 24]} />
          </mesh>
        </group>
      )}

      {isQ && (
        <group position={[0, 0.65, 0]}>
          <mesh material={mat} castShadow receiveShadow>
            <cylinderGeometry args={[0.38, 0.22, 0.5, 48]} />
          </mesh>
          <mesh position={[0, 0.28, 0]} material={GOLD_MAT} castShadow receiveShadow>
            <torusGeometry args={[0.36, 0.04, 16, 48]} />
          </mesh>
          <mesh position={[0, 0.45, 0]} material={mat} castShadow receiveShadow>
            <sphereGeometry args={[0.3, 48, 48]} />
          </mesh>
          <mesh position={[0, 0.76, 0]} material={GOLD_MAT} castShadow receiveShadow>
            <octahedronGeometry args={[0.15, 2]} />
          </mesh>
        </group>
      )}

      {isK && (
        <group position={[0, 0.7, 0]}>
          <mesh material={mat} castShadow receiveShadow>
            <cylinderGeometry args={[0.42, 0.22, 0.6, 48]} />
          </mesh>
          <mesh position={[0, 0.32, 0]} material={GOLD_MAT} castShadow receiveShadow>
            <torusGeometry args={[0.4, 0.05, 16, 48]} />
          </mesh>
          <mesh position={[0, 0.55, 0]} material={mat} castShadow receiveShadow>
            <sphereGeometry args={[0.34, 48, 48]} />
          </mesh>
          {/* Halos et grande croix dorée */}
          <mesh position={[0, 0.88, 0]} material={GOLD_MAT} castShadow receiveShadow>
            <boxGeometry args={[0.1, 0.35, 0.1]} />
          </mesh>
          <mesh position={[0, 0.88, 0]} material={GOLD_MAT} castShadow receiveShadow>
            <boxGeometry args={[0.28, 0.1, 0.1]} />
          </mesh>
        </group>
      )}

    </group>
  );
}

// ========================================================================
// 4. STYLE COSMIQUE — ÉNERGIE GALACTIQUE & HALOS D'ORBITES
// ========================================================================

const COSMIC_GLOW_MAT = new THREE.MeshBasicMaterial({
  color: '#818CF8',
  transparent: true,
  opacity: 0.5,
});

const COSMIC_RING_MAT = new THREE.MeshBasicMaterial({
  color: '#F472B6',
  transparent: true,
  opacity: 0.4,
});

function CosmicSet({ piece, mat }: { piece: PieceSymbol; mat: THREE.Material }) {
  const isP = piece === 'p';
  const isB = piece === 'b';
  const isN = piece === 'n';
  const isR = piece === 'r';
  const isQ = piece === 'q';
  const isK = piece === 'k';

  return (
    <group>
      {/* Socle énergétique */}
      <mesh position={[0, 0.02, 0]} material={COSMIC_GLOW_MAT} castShadow>
        <cylinderGeometry args={[0.36, 0.42, 0.04, 48]} />
      </mesh>
      <mesh position={[0, 0.08, 0]} material={mat} castShadow receiveShadow>
        <cylinderGeometry args={[0.32, 0.36, 0.08, 48]} />
      </mesh>
      <mesh position={[0, 0.14, 0]} material={COSMIC_RING_MAT}>
        <torusGeometry args={[0.34, 0.02, 16, 48]} />
      </mesh>

      {isP && (
        <group position={[0, 0.3, 0]}>
          <mesh material={mat} castShadow receiveShadow>
            <octahedronGeometry args={[0.22, 2]} />
          </mesh>
          <mesh position={[0, 0.22, 0]} material={COSMIC_GLOW_MAT}>
            <sphereGeometry args={[0.1, 24, 24]} />
          </mesh>
          {/* Anneau orbital */}
          <mesh rotation={[Math.PI / 3, 0, 0]} material={COSMIC_RING_MAT}>
            <torusGeometry args={[0.3, 0.015, 16, 48]} />
          </mesh>
        </group>
      )}

      {isB && (
        <group position={[0, 0.45, 0]}>
          <mesh rotation={[0, 0, Math.PI / 4]} material={mat} castShadow receiveShadow>
            <boxGeometry args={[0.32, 0.32, 0.32]} />
          </mesh>
          <mesh position={[0, 0.28, 0]} material={COSMIC_GLOW_MAT}>
            <octahedronGeometry args={[0.14, 2]} />
          </mesh>
          <mesh rotation={[Math.PI / 2.5, 0, 0]} material={COSMIC_RING_MAT}>
            <torusGeometry args={[0.38, 0.018, 16, 48]} />
          </mesh>
        </group>
      )}

      {isN && (
        <group position={[0, 0.5, 0]}>
          <mesh material={mat} castShadow receiveShadow>
            <icosahedronGeometry args={[0.34, 1]} />
          </mesh>
          <mesh position={[0, 0.22, 0.15]} material={COSMIC_GLOW_MAT}>
            <octahedronGeometry args={[0.12, 2]} />
          </mesh>
          <mesh rotation={[Math.PI / 2, Math.PI / 4, 0]} material={COSMIC_RING_MAT}>
            <torusGeometry args={[0.42, 0.02, 16, 48]} />
          </mesh>
          <mesh rotation={[Math.PI / 3, 0, Math.PI / 3]} material={COSMIC_RING_MAT}>
            <torusGeometry args={[0.35, 0.015, 16, 48]} />
          </mesh>
        </group>
      )}

      {isR && (
        <group position={[0, 0.48, 0]}>
          <mesh material={mat} castShadow receiveShadow>
            <cylinderGeometry args={[0.3, 0.2, 0.6, 32]} />
          </mesh>
          <mesh position={[0, 0.34, 0]} material={mat} castShadow receiveShadow>
            <boxGeometry args={[0.5, 0.12, 0.5]} />
          </mesh>
          <mesh position={[0, 0.15, 0]} material={COSMIC_GLOW_MAT}>
            <sphereGeometry args={[0.18, 24, 24]} />
          </mesh>
        </group>
      )}

      {isQ && (
        <group position={[0, 0.55, 0]}>
          <mesh material={mat} castShadow receiveShadow>
            <dodecahedronGeometry args={[0.32, 1]} />
          </mesh>
          <mesh position={[0, 0.38, 0]} material={COSMIC_GLOW_MAT}>
            <sphereGeometry args={[0.2, 32, 32]} />
          </mesh>
          <mesh position={[0, 0.38, 0]} material={COSMIC_RING_MAT}>
            <torusGeometry args={[0.36, 0.022, 16, 48]} />
          </mesh>
          <mesh rotation={[0, 0, 0]} material={COSMIC_RING_MAT}>
            <torusGeometry args={[0.28, 0.018, 16, 48]} />
          </mesh>
        </group>
      )}

      {isK && (
        <group position={[0, 0.6, 0]}>
          <mesh material={mat} castShadow receiveShadow>
            <icosahedronGeometry args={[0.36, 2]} />
          </mesh>
          <mesh position={[0, 0.4, 0]} material={COSMIC_GLOW_MAT}>
            <sphereGeometry args={[0.22, 32, 32]} />
          </mesh>
          <mesh position={[0, 0.4, 0]} material={COSMIC_RING_MAT}>
            <torusGeometry args={[0.44, 0.025, 16, 48]} />
          </mesh>
          <mesh rotation={[Math.PI / 4, 0, 0]} material={COSMIC_RING_MAT}>
            <torusGeometry args={[0.35, 0.018, 16, 48]} />
          </mesh>
          {/* Couronne cosmique */}
          <mesh position={[0, 0.65, 0]} material={COSMIC_GLOW_MAT}>
            <octahedronGeometry args={[0.14, 2]} />
          </mesh>
        </group>
      )}
    </group>
  );
}

// ========================================================================
// COMPOSANT PRINCIPAL AVEC CINÉMATIQUE DE VOL & APPARITION
// ========================================================================

export const Piece3D: React.FC<Piece3DProps> = React.memo(
  ({ piece, color, pieceStyle = 'staunton', position, selected = false, highlighted = false, isCheck = false }) => {
    const groupRef = useRef<THREE.Group>(null);
    const meshRef = useRef<THREE.Group>(null);

    // État d'animation d'apparition magique au changement de style
    const [spawnScale, setSpawnScale] = useState(0);

    // Gestion du vol parabolique en 3D lors d'un coup
    const [prevPos, setPrevPos] = useState<[number, number, number]>(position);
    const [flying, setFlying] = useState<{ start: THREE.Vector3; target: THREE.Vector3; progress: number } | null>(null);

    useEffect(() => {
      // Déclencher une belle apparition par mise à l'échelle au changement de style
      setSpawnScale(0);
    }, [pieceStyle]);

    useEffect(() => {
      // Si la position 3D demandée change, on initialise un vol parabolique
      if (position[0] !== prevPos[0] || position[2] !== prevPos[2]) {
        const startVec = new THREE.Vector3(prevPos[0], 0, prevPos[2]);
        const targetVec = new THREE.Vector3(position[0], 0, position[2]);
        setFlying({
          start: startVec,
          target: targetVec,
          progress: 0,
        });
        setPrevPos(position);
      }
    }, [position, prevPos]);

    const mat = useMemo(() => createMaterial(color, selected || highlighted, isCheck, pieceStyle), [color, selected, highlighted, isCheck, pieceStyle]);

    useFrame(({ clock }) => {
      if (!groupRef.current || !meshRef.current) return;
      const t = clock.getElapsedTime();

      // 1. Apparition magique (scale lerp)
      if (spawnScale < 1) {
        setSpawnScale(s => THREE.MathUtils.lerp(s, 1.05, 0.1));
      }
      const actualScale = spawnScale > 1.01 ? 1 : spawnScale;
      groupRef.current.scale.set(actualScale, actualScale, actualScale);

      // 2. Gestion du vol parabolique 3D
      if (flying) {
        flying.progress += 0.055; // Vitesse du vol
        if (flying.progress >= 1) {
          // Atterrissage
          groupRef.current.position.set(flying.target.x, 0, flying.target.z);
          setFlying(null);
        } else {
          // Vol en cours
          const currentX = THREE.MathUtils.lerp(flying.start.x, flying.target.x, flying.progress);
          const currentZ = THREE.MathUtils.lerp(flying.start.z, flying.target.z, flying.progress);
          
          // Arc de parabole : hauteur max dépend de la distance
          const dist = flying.start.distanceTo(flying.target);
          const maxHeight = Math.min(2.5, Math.max(1.0, dist * 0.4));
          const currentY = Math.sin(flying.progress * Math.PI) * maxHeight;

          groupRef.current.position.set(currentX, currentY, currentZ);
          
          // Légère rotation magique pendant le vol
          meshRef.current.rotation.y = flying.progress * Math.PI * 2;
        }
      } else {
        // Au sol : animation de flottement subtile
        const floatY = Math.sin(t * 1.2 + position[0] * 0.8 + position[2] * 0.6) * (selected ? 0.08 : 0.015);
        groupRef.current.position.set(position[0], floatY, position[2]);

        // Rotation pour les pièces sélectionnées
        if (selected) {
          meshRef.current.rotation.y = Math.sin(t * 1.5) * 0.08;
        } else {
          meshRef.current.rotation.y = THREE.MathUtils.lerp(meshRef.current.rotation.y, 0, 0.05);
        }

        // Tremblement en échec
        if (isCheck) {
          meshRef.current.rotation.z = Math.sin(t * 15) * 0.035;
          meshRef.current.position.x = Math.sin(t * 20) * 0.01;
        } else {
          meshRef.current.rotation.z = THREE.MathUtils.lerp(meshRef.current.rotation.z, 0, 0.1);
          meshRef.current.position.x = THREE.MathUtils.lerp(meshRef.current.position.x, 0, 0.1);
        }
      }
    });

    return (
      <group ref={groupRef} position={position}>
        <group ref={meshRef}>
          {pieceStyle === 'staunton' && <StauntonSet piece={piece} mat={mat} />}
          {pieceStyle === 'minimal' && <MinimalSet piece={piece} mat={mat} />}
          {pieceStyle === 'royal' && <RoyalSet piece={piece} mat={mat} />}
          {pieceStyle === 'cosmic' && <CosmicSet piece={piece} mat={mat} />}

          {/* Sillage / Halo magique pendant un vol ou une sélection */}
          {(flying || selected) && (
            <mesh position={[0, flying ? 0.5 : 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.3, 0.5, 32]} />
              <meshBasicMaterial color={selected ? '#FCD34D' : '#38BDF8'} transparent opacity={0.6 + Math.sin(Date.now() * 0.01) * 0.3} />
            </mesh>
          )}
        </group>
      </group>
    );
  }
);

Piece3D.displayName = 'Piece3D';

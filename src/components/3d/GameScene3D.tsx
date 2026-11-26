import React, { Suspense, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  OrbitControls,
  ContactShadows,
  Sparkles,
  Stars,
} from '@react-three/drei';
import * as THREE from 'three';
import { Chess, Square, PieceSymbol } from 'chess.js';
import { BoardTheme, PieceStyle } from '../../types/chess';
import { Board3D } from './Board3D';

interface GameScene3DProps {
  game: Chess;
  boardTheme: BoardTheme;
  pieceStyle: PieceStyle;
  isFlipped: boolean;
  onMove: (from: Square, to: Square, promotion?: PieceSymbol) => boolean;
  lastMove: { from: Square; to: Square } | null;
  disabled?: boolean;
}

const THEME_BACKGROUND: Record<BoardTheme, string> = {
  classic: '#0B0F1A',
  midnight: '#020617',
  emerald: '#031A10',
  cyberpunk: '#050508',
  coffee: '#120A04',
  royal: '#0D0B1E',
};

const THEME_LIGHT_COLOR: Record<BoardTheme, string> = {
  classic: '#FEF3C7',
  midnight: '#60A5FA',
  emerald: '#6EE7B7',
  cyberpunk: '#F472B6',
  coffee: '#FCD34D',
  royal: '#C084FC',
};

function CameraRig({ isFlipped }: { isFlipped: boolean }) {
  const { camera } = useThree();

  useFrame(() => {
    const desiredY = 9.5;
    const desiredZ = isFlipped ? -10 : 10;
    camera.position.lerp(new THREE.Vector3(0, desiredY, desiredZ), 0.04);
    camera.lookAt(0, 0, 0);
  });

  return null;
}

export const GameScene3D: React.FC<GameScene3DProps> = ({
  game,
  boardTheme,
  pieceStyle,
  isFlipped,
  onMove,
  lastMove,
  disabled = false,
}) => {
  const [autoRotate, setAutoRotate] = useState(false);
  const bgColor = THEME_BACKGROUND[boardTheme];
  const lightColor = THEME_LIGHT_COLOR[boardTheme];

  useEffect(() => {
    const t = setTimeout(() => setAutoRotate(true), 6000);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="w-full h-full">
      <Canvas
        shadows="percentage"
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.1,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        camera={{ position: [0, 9.5, 10], fov: 36 }}
        dpr={[1, 2]}
      >
        <color attach="background" args={[bgColor]} />
        <fog attach="fog" args={[bgColor, 14, 35]} />

        <Stars
          radius={60}
          depth={40}
          count={2000}
          factor={5}
          saturation={0.2}
          fade
          speed={0.4}
        />

        {/* Éclairage ambiant de base */}
        <ambientLight intensity={0.3} color={lightColor} />

        {/* Lumière principale — key light */}
        <directionalLight
          position={[7, 14, 5]}
          intensity={2.0}
          color="#FFF8F0"
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-near={0.1}
          shadow-camera-far={40}
          shadow-camera-left={-10}
          shadow-camera-right={10}
          shadow-camera-top={10}
          shadow-camera-bottom={-10}
          shadow-bias={-0.0003}
          shadow-normalBias={0.02}
        />

        {/* Rim light arrière */}
        <directionalLight
          position={[-7, 10, -7]}
          intensity={1.5}
          color={lightColor}
        />

        {/* Lumière de remplissage */}
        <directionalLight
          position={[-4, 6, 8]}
          intensity={0.6}
          color="#E0E7FF"
        />

        {/* Glow sous le plateau */}
        <pointLight position={[0, -1.5, 0]} intensity={0.4} color={lightColor} distance={14} />

        {/* Lumières d'accent */}
        <pointLight position={[4, 7, 4]} intensity={0.5} color="#FFE4B5" distance={16} />
        <pointLight position={[-4, 7, -4]} intensity={0.5} color="#FFE4B5" distance={16} />
        <pointLight position={[4, 7, -4]} intensity={0.3} color={lightColor} distance={14} />
        <pointLight position={[-4, 7, 4]} intensity={0.3} color={lightColor} distance={14} />

        <Suspense fallback={null}>
          <Board3D
            game={game}
            boardTheme={boardTheme}
            pieceStyle={pieceStyle}
            isFlipped={isFlipped}
            onMove={onMove}
            lastMove={lastMove}
            disabled={disabled}
          />

          <ContactShadows
            position={[0, -0.06, 0]}
            opacity={0.5}
            scale={22}
            blur={3}
            far={10}
            resolution={1024}
            color="#000000"
          />

          <Sparkles
            count={150}
            scale={[25, 18, 25]}
            size={3}
            speed={0.25}
            color="#FBBF24"
            opacity={0.12}
          />
        </Suspense>

        <OrbitControls
          enablePan={false}
          enableZoom={true}
          enableRotate={true}
          autoRotate={autoRotate}
          autoRotateSpeed={0.25}
          minDistance={5.5}
          maxDistance={18}
          minPolarAngle={Math.PI / 10}
          maxPolarAngle={Math.PI / 2.1}
          target={[0, 0, 0]}
          onStart={() => setAutoRotate(false)}
        />

        <CameraRig isFlipped={isFlipped} />
      </Canvas>
    </div>
  );
};

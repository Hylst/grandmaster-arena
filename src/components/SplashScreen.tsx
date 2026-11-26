import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Music, Volume2 } from 'lucide-react';
import { AmbientTrackType } from '../utils/audio';

interface SplashScreenProps {
  onEnter: () => void;
  musicPlaying: boolean;
  onToggleMusic: () => void;
  sfxEnabled: boolean;
  onToggleSfx: () => void;
  ambientTrack: AmbientTrackType;
  onSelectAmbientTrack: (track: AmbientTrackType) => void;
}

const CITATIONS = [
  "« On peut tirer plus d'utilité d'une partie perdue que de cent parties gagnées. » (José Raúl Capablanca)",
  "« Les échecs sont le gymnase de l'esprit. La douche est froide, mais on y retourne. » (un joueur de club)",
  "« Les pions sont l'âme des échecs. » (François-André Danican Philidor)",
  "« Les échecs sont assez beaux pour y gaspiller sa vie. » (Hans Ree)",
  "« Tout ce qui se trouve sur l'échiquier est exposé à être capturé. » (attribuée à Siegbert Tarrasch)",
  "« La tactique, c'est ce que tu fais quand il y a quelque chose à faire. La stratégie, c'est ce que tu fais quand il n'y a rien à faire. » (attribuée à Savielly Tartakower)",
];

export const SplashScreen: React.FC<SplashScreenProps> = ({
  onEnter,
  musicPlaying,
  onToggleMusic,
  sfxEnabled,
  onToggleSfx,
  ambientTrack,
  onSelectAmbientTrack,
}) => {
  const [quoteIdx] = useState(() => Math.floor(Math.random() * CITATIONS.length));
  const [showEnter, setShowEnter] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    timeoutRef.current = window.setTimeout(() => setShowEnter(true), 2000);
    return () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.03 }}
      transition={{ duration: 1 }}
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden"
      style={{ background: 'radial-gradient(ellipse at center, #1a1147 0%, #070a13 50%, #000000 100%)' }}
    >
      {/* Arrière-plan éthéré animé */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          animate={{ opacity: [0.2, 0.5, 0.2], scale: [1, 1.1, 1] }}
          transition={{ duration: 8, repeat: Infinity }}
          className="absolute top-1/4 left-1/4 w-[45rem] h-[45rem] rounded-full bg-indigo-600/20 blur-3xl"
        />
        <motion.div
          animate={{ opacity: [0.2, 0.4, 0.2], scale: [1, 1.15, 1] }}
          transition={{ duration: 6, repeat: Infinity, delay: 1.5 }}
          className="absolute bottom-1/4 right-1/4 w-[40rem] h-[40rem] rounded-full bg-fuchsia-600/20 blur-3xl"
        />
        <motion.div
          animate={{ opacity: [0.15, 0.35, 0.15] }}
          transition={{ duration: 10, repeat: Infinity, delay: 3 }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[55rem] h-[55rem] rounded-full bg-violet-600/12 blur-3xl"
        />
      </div>

      {/* Particules flottantes */}
      {Array.from({ length: 30 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 rounded-full"
          style={{
            background: i % 3 === 0 ? '#FBBF24' : i % 3 === 1 ? '#C084FC' : '#60A5FA',
          }}
          initial={{
            x: `${Math.random() * 100}%`,
            y: `${Math.random() * 100}%`,
            opacity: 0,
          }}
          animate={{
            y: [`${Math.random() * 100}%`, `${Math.random() * 100 - 25}%`],
            opacity: [0, 0.7, 0],
          }}
          transition={{
            duration: 5 + Math.random() * 5,
            repeat: Infinity,
            delay: Math.random() * 3,
          }}
        />
      ))}

      <div className="relative z-10 flex flex-col items-center gap-5 text-center px-6 max-w-2xl">
        {/* Logo */}
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ duration: 1.4, type: 'spring', stiffness: 60 }}
          className="relative"
        >
          <div className="w-32 h-32 rounded-3xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-fuchsia-500 flex items-center justify-center shadow-2xl shadow-indigo-500/40">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-0 rounded-3xl border-2 border-indigo-400/20"
            />
            <Sparkles className="w-16 h-16 text-white drop-shadow-2xl" />
          </div>
          <motion.div
            animate={{ scale: [1, 1.3, 1] }}
            transition={{ duration: 2.5, repeat: Infinity }}
            className="absolute -inset-4 rounded-3xl bg-indigo-500/15 blur-xl"
          />
        </motion.div>

        {/* Titre */}
        <motion.h1
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6, duration: 1 }}
          className="text-5xl md:text-7xl font-black tracking-tight"
        >
          <span className="text-white">Arène des</span>
          <br />
          <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
            MAÎTRES
          </span>
        </motion.h1>

        {/* Sous-titre */}
        <motion.p
          initial={{ y: 25, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1.0, duration: 0.8 }}
          className="text-sm md:text-base text-slate-300 max-w-lg tracking-wide"
        >
          Un jeu d'échecs 3D, quatre niveaux d'IA et six thèmes. Une vue 2D prend le relais si la carte graphique boude.
        </motion.p>

        {/* Citation */}
        <motion.blockquote
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1.3, duration: 0.8 }}
          className="text-xs md:text-sm italic text-slate-400 max-w-xl font-light leading-relaxed"
        >
          {CITATIONS[quoteIdx]}
        </motion.blockquote>

        {/* Crédit créateur */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1.6, duration: 0.8 }}
          className="flex flex-col items-center gap-1.5"
        >
          <span className="text-[10px] uppercase tracking-[0.25em] text-slate-500 font-semibold">
            Conçu et développé par
          </span>
          <span className="text-2xl md:text-3xl font-black tracking-tight bg-gradient-to-r from-amber-300 via-fuchsia-300 to-indigo-300 bg-clip-text text-transparent">
            Hylst / Geoffroy
          </span>
          <span className="text-[10px] uppercase tracking-[0.2em] text-slate-600 font-medium mt-1">
            Création assistée par <span className="text-indigo-400/80 font-bold">Intelligence Artificielle</span>
          </span>
        </motion.div>

        {/* Sélecteur de musique d'ambiance */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1.8, duration: 0.8 }}
          className="flex items-center gap-2 mt-1"
        >
          {[
            { id: 'ephemere' as AmbientTrackType, label: '☁️ Éphémère' },
            { id: 'profondeur' as AmbientTrackType, label: '🌊 Profondeur' },
            { id: 'eclat' as AmbientTrackType, label: '✨ Éclat' },
          ].map((track) => (
            <button
              key={track.id}
              onClick={() => onSelectAmbientTrack(track.id)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition ${
                ambientTrack === track.id
                  ? 'bg-gradient-to-r from-indigo-600/40 to-violet-600/40 text-white border border-indigo-400/40 shadow-md'
                  : 'bg-slate-900/40 text-slate-400 border border-slate-700/30 hover:bg-slate-800'
              }`}
            >
              {track.label}
            </button>
          ))}
        </motion.div>

        {/* Contrôles audio */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 2.0, duration: 0.8 }}
          className="flex items-center gap-3 mt-1"
        >
          <button
            onClick={onToggleMusic}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition ${
              musicPlaying
                ? 'bg-fuchsia-600/30 text-fuchsia-200 border border-fuchsia-400/50 shadow-lg shadow-fuchsia-500/20'
                : 'bg-slate-900/50 text-slate-300 border border-slate-700/50 hover:bg-slate-800'
            }`}
          >
            <Music className="w-4 h-4" />
            {musicPlaying ? 'Musique ON' : 'Musique OFF'}
          </button>

          <button
            onClick={onToggleSfx}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition ${
              sfxEnabled
                ? 'bg-indigo-600/30 text-indigo-200 border border-indigo-400/50 shadow-lg shadow-indigo-500/20'
                : 'bg-slate-900/50 text-slate-300 border border-slate-700/50 hover:bg-slate-800'
            }`}
          >
            <Volume2 className="w-4 h-4" />
            {sfxEnabled ? 'SFX ON' : 'SFX OFF'}
          </button>
        </motion.div>

        {/* Bouton Entrer */}
        <AnimatePresence>
          {showEnter && (
            <motion.button
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              onClick={onEnter}
              className="mt-3 px-12 py-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 text-white font-black text-base md:text-lg shadow-2xl shadow-violet-500/40 hover:shadow-violet-500/60 transition-all tracking-wide"
            >
              ENTRER DANS L'ARÈNE
            </motion.button>
          )}
        </AnimatePresence>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 3, duration: 1 }}
          className="text-xs text-slate-600 mt-1"
        >
          Appuyez sur une touche pour continuer
        </motion.p>
      </div>
    </motion.div>
  );
};

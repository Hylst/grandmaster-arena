import React, { useState } from 'react';
import {
  Bot,
  Users,
  Crosshair,
  Sliders,
  Volume2,
  VolumeX,
  Palette,
  HelpCircle,
  Music,
  Check,
  ChevronDown,
  Crown,
} from 'lucide-react';
import { GameMode, BoardTheme, PieceStyle } from '../types/chess';
import { soundEffects, AmbientTrackType } from '../utils/audio';

interface HeaderProps {
  currentMode: GameMode;
  onSelectMode: (mode: GameMode) => void;
  boardTheme: BoardTheme;
  onSelectTheme: (theme: BoardTheme) => void;
  pieceStyle: PieceStyle;
  onSelectPieceStyle: (style: PieceStyle) => void;
  onOpenHowToPlay: () => void;
  musicPlaying?: boolean;
  onToggleMusic?: () => void;
  ambientTrack?: AmbientTrackType;
  onSelectAmbientTrack?: (track: AmbientTrackType) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentMode,
  onSelectMode,
  boardTheme,
  onSelectTheme,
  pieceStyle,
  onSelectPieceStyle,
  onOpenHowToPlay,
  musicPlaying = false,
  onToggleMusic,
  ambientTrack = 'ephemere',
  onSelectAmbientTrack,
}) => {
  const [soundEnabled, setSoundEnabled] = useState(soundEffects.isEnabled());
  const [showThemeMenu, setShowThemeMenu] = useState(false);

  const toggleSound = () => {
    const nextState = !soundEnabled;
    soundEffects.setEnabled(nextState);
    setSoundEnabled(nextState);
    if (nextState) soundEffects.playClick();
  };

  const themes: { id: BoardTheme; name: string; colors: string }[] = [
    { id: 'classic', name: 'Bois Classique', colors: 'from-amber-800 to-amber-200' },
    { id: 'midnight', name: 'Minuit Bleu', colors: 'from-blue-900 to-blue-300' },
    { id: 'emerald', name: 'Émeraude', colors: 'from-emerald-800 to-emerald-200' },
    { id: 'cyberpunk', name: 'Cyber Néon', colors: 'from-purple-900 to-pink-500' },
    { id: 'coffee', name: 'Espresso', colors: 'from-stone-800 to-amber-100' },
    { id: 'royal', name: 'Velours Royal', colors: 'from-violet-950 to-indigo-300' },
  ];

  const pieceStyles: { id: PieceStyle; name: string }[] = [
    { id: 'staunton', name: 'Classique Staunton' },
    { id: 'minimal', name: 'Moderne Minimaliste' },
    { id: 'royal', name: 'Royal Ornemental' },
    { id: 'cosmic', name: 'Cosmique Galactique' },
  ];

  const ambientTracks: { id: AmbientTrackType; name: string; icon: string }[] = [
    { id: 'ephemere', name: 'Éphémère', icon: '☁️' },
    { id: 'profondeur', name: 'Profondeur', icon: '🌊' },
    { id: 'eclat', name: 'Éclat', icon: '✨' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-xl border-b border-slate-800/80 px-4 lg:px-8 py-3 transition-all">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Branding */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/25">
              <Crown className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg lg:text-xl text-white tracking-tight flex items-center gap-2">
                Arène des <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400">Maîtres</span>
              </h1>
              <p className="text-[10px] text-slate-400 font-medium tracking-wide">
                par <span className="text-indigo-300 font-bold">Hylst / Geoffroy</span>
              </p>
            </div>
          </div>

          {/* Mobile Right Controls */}
          <div className="flex items-center gap-1.5 md:hidden">
            <button
              type="button"
              aria-label={soundEnabled ? "Couper le son" : "Activer le son"}
              aria-pressed={soundEnabled}
              onClick={toggleSound}
              className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition"
            >
              {soundEnabled ? <Volume2 className="w-5 h-5 text-indigo-400" /> : <VolumeX className="w-5 h-5 text-slate-500" />}
            </button>
            <button
              type="button"
              aria-label="Comment jouer"
              onClick={onOpenHowToPlay}
              className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition"
            >
              <HelpCircle className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation des modes */}
        <nav className="flex items-center bg-slate-900/60 p-1.5 rounded-xl border border-slate-800/80 shadow-inner w-full md:w-auto justify-center overflow-x-auto">
          <button
            onClick={() => { soundEffects.playClick(); onSelectMode('ai'); }}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs lg:text-sm font-semibold transition-all shrink-0 ${
              currentMode === 'ai'
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Bot className="w-4 h-4" />
            <span>vs Ordinateur</span>
          </button>

          <button
            onClick={() => { soundEffects.playClick(); onSelectMode('pass_and_play'); }}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs lg:text-sm font-semibold transition-all shrink-0 ${
              currentMode === 'pass_and_play'
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Pass & Play</span>
          </button>

          <button
            onClick={() => { soundEffects.playClick(); onSelectMode('puzzles'); }}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs lg:text-sm font-semibold transition-all shrink-0 ${
              currentMode === 'puzzles'
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Crosshair className="w-4 h-4" />
            <span>Tactiques</span>
            <span className="bg-amber-500/20 text-amber-300 text-[10px] px-1.5 py-0.5 rounded-full border border-amber-500/30">Hot</span>
          </button>

          <button
            onClick={() => { soundEffects.playClick(); onSelectMode('custom_setup'); }}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs lg:text-sm font-semibold transition-all shrink-0 ${
              currentMode === 'custom_setup'
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>Setup</span>
          </button>
        </nav>

        {/* Desktop Controls */}
        <div className="hidden md:flex items-center gap-2">
          
          {/* Theme dropdown */}
          <div className="relative">
            <button
              onClick={() => { soundEffects.playClick(); setShowThemeMenu(!showThemeMenu); }}
              className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-xs font-semibold text-slate-300 border border-slate-700/80 hover:border-slate-600 transition shadow-sm"
            >
              <Palette className="w-4 h-4 text-violet-400" />
              <span>Thème</span>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${showThemeMenu ? 'rotate-180' : ''}`} />
            </button>

            {showThemeMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowThemeMenu(false)} />
                <div className="absolute right-0 mt-2 w-64 bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl p-3 z-50">
                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-2">Palette du plateau</div>
                  <div className="grid grid-cols-2 gap-1.5 mb-3">
                    {themes.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => { soundEffects.playClick(); onSelectTheme(t.id); }}
                        className={`flex items-center gap-2 p-2 rounded-xl text-xs font-medium transition text-left ${
                          boardTheme === t.id
                            ? 'bg-indigo-600/20 text-white border border-indigo-500/50'
                            : 'text-slate-300 hover:bg-slate-800/80 border border-transparent'
                        }`}
                      >
                        <div className={`w-4 h-4 rounded-full bg-gradient-to-br ${t.colors} shrink-0 shadow-sm`} />
                        <span className="truncate">{t.name}</span>
                        {boardTheme === t.id && <Check className="w-3 h-3 text-indigo-400 ml-auto" />}
                      </button>
                    ))}
                  </div>

                  <div className="border-t border-slate-800 my-2" />

                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-2">Apparence des pièces 3D</div>
                  <div className="flex flex-col gap-1">
                    {pieceStyles.map((ps) => (
                      <button
                        key={ps.id}
                        onClick={() => {
                          soundEffects.playStyleChange();
                          onSelectPieceStyle(ps.id);
                        }}
                        className={`flex items-center justify-between p-2 rounded-xl text-xs font-medium transition ${
                          pieceStyle === ps.id
                            ? 'bg-violet-600/20 text-white border border-violet-500/50'
                            : 'text-slate-300 hover:bg-slate-800/80 border border-transparent'
                        }`}
                      >
                        <span>{ps.name}</span>
                        {pieceStyle === ps.id && <Check className="w-3 h-3 text-violet-400" />}
                      </button>
                    ))}
                  </div>

                  <div className="border-t border-slate-800 my-2" />

                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-2 flex items-center gap-1.5">
                    <Music className="w-3.5 h-3.5 text-fuchsia-400" />
                    <span>Piste d'ambiance</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    {ambientTracks.map((at) => (
                      <button
                        key={at.id}
                        onClick={() => {
                          soundEffects.playClick();
                          onSelectAmbientTrack?.(at.id);
                        }}
                        className={`flex items-center justify-between p-2 rounded-xl text-xs font-medium transition ${
                          ambientTrack === at.id
                            ? 'bg-fuchsia-600/20 text-white border border-fuchsia-500/50'
                            : 'text-slate-300 hover:bg-slate-800/80 border border-transparent'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span>{at.icon}</span>
                          <span>{at.name}</span>
                        </span>
                        {ambientTrack === at.id && <Check className="w-3 h-3 text-fuchsia-400" />}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Music toggle */}
          <button
            onClick={() => {
              soundEffects.playClick();
              onToggleMusic?.();
            }}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border transition shadow-sm ${
              musicPlaying
                ? 'bg-gradient-to-r from-fuchsia-600/30 to-indigo-600/30 text-white border-fuchsia-400/50'
                : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300 border-slate-700/80 hover:border-slate-600'
            }`}
          >
            <Music className={`w-4 h-4 ${musicPlaying ? 'text-fuchsia-300 animate-pulse' : 'text-slate-400'}`} />
            <span>{musicPlaying ? 'Musique' : 'Silence'}</span>
          </button>

          {/* SFX toggle */}
          <button
            onClick={toggleSound}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-xs font-semibold text-slate-300 border border-slate-700/80 hover:border-slate-600 transition shadow-sm"
          >
            {soundEnabled ? (
              <>
                <Volume2 className="w-4 h-4 text-indigo-400" />
                <span>SFX</span>
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4 text-slate-500" />
                <span>Muted</span>
              </>
            )}
          </button>

          {/* Guide */}
          <button
            onClick={() => { soundEffects.playClick(); onOpenHowToPlay(); }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-xs font-semibold text-slate-300 border border-slate-700/80 hover:border-slate-600 transition shadow-sm"
          >
            <HelpCircle className="w-4 h-4 text-slate-400" />
            <span>Règles</span>
          </button>

        </div>

      </div>
    </header>
  );
};

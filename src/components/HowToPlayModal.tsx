import React from 'react';
import { X, Shield, Zap, Sparkles, Flag, BookOpen, Palette } from 'lucide-react';
import { soundEffects } from '../utils/audio';

interface HowToPlayModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      
      <div className="bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 rounded-3xl shadow-2xl max-w-2xl w-full max-h-[85vh] flex flex-col relative overflow-hidden">
        
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800/80 bg-slate-950/40">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <BookOpen className="w-5 h-5" />
            </div>
            <h2 className="font-extrabold text-lg text-white">Manuel du Grand Maître</h2>
          </div>

          <button
            onClick={() => { soundEffects.playClick(); onClose(); }}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 lg:p-8 overflow-y-auto custom-scrollbar flex flex-col gap-6 text-slate-300 text-xs lg:text-sm leading-relaxed font-medium">
          
          <div className="bg-indigo-950/40 border border-indigo-500/30 p-4 rounded-2xl flex items-start gap-3">
            <Sparkles className="w-6 h-6 text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-extrabold text-sm text-white mb-1">Le but du jeu</h4>
              <p className="text-slate-300">
                Les échecs sont un jeu de stratégie pour deux joueurs sur un plateau de 64 cases. L'objectif ultime est de faire un <strong className="text-white">échec et mat</strong> au roi adverse, c'est-à-dire le mettre en position d'être capturé sans qu'il puisse s'échapper légalement.
              </p>
            </div>
          </div>

          <div>
            <h3 className="font-extrabold text-base text-white tracking-tight mb-3 flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              <span>Déplacements et captures</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="bg-slate-950/60 p-3.5 rounded-2xl border border-slate-800">
                <span className="font-black text-white block mb-1">👑 Roi</span>
                <p className="text-slate-400">Se déplace d'une case dans toutes les directions. Ne peut jamais se mettre en échec.</p>
              </div>

              <div className="bg-slate-950/60 p-3.5 rounded-2xl border border-slate-800">
                <span className="font-black text-white block mb-1">♕ Dame</span>
                <p className="text-slate-400">La pièce la plus puissante. Se déplace horizontalement, verticalement ou en diagonale sans limite.</p>
              </div>

              <div className="bg-slate-950/60 p-3.5 rounded-2xl border border-slate-800">
                <span className="font-black text-white block mb-1">♖ Tour</span>
                <p className="text-slate-400">Se déplace horizontalement ou verticalement sans limite. Essentielle pour le roque.</p>
              </div>

              <div className="bg-slate-950/60 p-3.5 rounded-2xl border border-slate-800">
                <span className="font-black text-white block mb-1">♗ Fou</span>
                <p className="text-slate-400">Se déplace en diagonale sans limite. Reste toujours sur la couleur de sa case de départ.</p>
              </div>

              <div className="bg-slate-950/60 p-3.5 rounded-2xl border border-slate-800">
                <span className="font-black text-white block mb-1">♘ Cavalier</span>
                <p className="text-slate-400">Se déplace en « L » (2 cases puis 1 perpendiculaire). Seule pièce qui peut sauter par-dessus les autres !</p>
              </div>

              <div className="bg-slate-950/60 p-3.5 rounded-2xl border border-slate-800">
                <span className="font-black text-white block mb-1">♙ Pion</span>
                <p className="text-slate-400">Avance d'une case (ou 2 au premier coup). Capture en diagonale. Se promeut en arrivant au bout.</p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-extrabold text-base text-white tracking-tight mb-3 flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-400" />
              <span>Règles spéciales</span>
            </h3>

            <div className="flex flex-col gap-3">
              <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
                <h5 className="font-black text-sm text-slate-100 mb-1">Roque (O-O / O-O-O)</h5>
                <p className="text-slate-300">
                  Manœuvre défensive où le roi se déplace de 2 cases vers une tour, et la tour saute par-dessus. <em>Conditions :</em> ni le roi ni la tour n'ont bougé, les cases intermédiaires sont vides, et le roi n'est pas en échec.
                </p>
              </div>

              <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
                <h5 className="font-black text-sm text-slate-100 mb-1">Prise en passant</h5>
                <p className="text-slate-300">
                  Si un pion adverse avance de 2 cases depuis sa position initiale et atterrit à côté de votre pion, vous pouvez le capturer en diagonale comme s'il n'avait avancé que d'une case. Ce droit ne dure qu'<strong>un seul tour</strong>.
                </p>
              </div>

              <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
                <h5 className="font-black text-sm text-slate-100 mb-1">Promotion du pion</h5>
                <p className="text-slate-300">
                  Quand un pion atteint la dernière rangée (8ème pour les blancs, 1ère pour les noirs), il est immédiatement promu en Dame, Tour, Fou ou Cavalier au choix du joueur.
                </p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-extrabold text-base text-white tracking-tight mb-2 flex items-center gap-2">
              <Flag className="w-4 h-4 text-violet-400" />
              <span>Pat et parties nulles</span>
            </h3>
            <p className="text-slate-300 bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
              Une partie est <strong>nulle</strong> si : (1) <em>Pat</em> : le joueur dont c'est le tour n'est pas en échec mais n'a aucun coup légal. (2) <em>Triple répétition</em> : la même position apparaît 3 fois. (3) <em>Matériel insuffisant</em> : impossible de mater (ex: Roi vs Roi).
            </p>
          </div>

          {/* Personnalisation */}
          <div>
            <h3 className="font-extrabold text-base text-white tracking-tight mb-3 flex items-center gap-2">
              <Palette className="w-4 h-4 text-fuchsia-400" />
              <span>Personnalisation de l'arène</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="bg-slate-950/60 p-3.5 rounded-2xl border border-slate-800">
                <span className="font-black text-white block mb-1">🎭 4 Styles de Pièces 3D</span>
                <p className="text-slate-400">Classique Staunton, Moderne Minimaliste, Royal Ornemental, Cosmique Galactique. Chaque style modifie totalement l'apparence des pièces en temps réel.</p>
              </div>

              <div className="bg-slate-950/60 p-3.5 rounded-2xl border border-slate-800">
                <span className="font-black text-white block mb-1">🎵 3 Pistes d'Ambiance</span>
                <p className="text-slate-400">Éphémère (douce et aérienne), Profondeur (mystérieuse et sombre), Éclat (lumineuse et inspirante). Changez à tout moment.</p>
              </div>

              <div className="bg-slate-950/60 p-3.5 rounded-2xl border border-slate-800">
                <span className="font-black text-white block mb-1">🎨 6 Thèmes de Plateau</span>
                <p className="text-slate-400">Bois Classique, Minuit Bleu, Émeraude, Cyber Néon, Espresso, Velours Royal. Avec éclairage d'ambiance adaptatif.</p>
              </div>

              <div className="bg-slate-950/60 p-3.5 rounded-2xl border border-slate-800">
                <span className="font-black text-white block mb-1">💫 Animations 3D</span>
                <p className="text-slate-400">Vol parabolique magique lors des déplacements, halos lumineux, flottement, rotation, tremblement en échec, particules.</p>
              </div>
            </div>
          </div>

        </div>

        <div className="px-6 py-4 border-t border-slate-800/80 bg-slate-950/40 flex justify-between items-center">
          <span className="text-[10px] text-slate-600 italic">
            Hylst / Geoffroy · Création assistée par IA
          </span>
          <button
            onClick={() => { soundEffects.playClick(); onClose(); }}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition shadow-lg shadow-indigo-600/20"
          >
            Compris, jouons !
          </button>
        </div>

      </div>

    </div>
  );
};

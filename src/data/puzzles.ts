import { Puzzle } from '../types/chess';

export const PUZZLES: Puzzle[] = [
  {
    id: 'puzzle-1',
    title: 'Surprise du fond',
    difficulty: 'Easy',
    description: 'Les Blancs jouent et matent en 1 coup. Profitez du roi noir piégé.',
    fen: '6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1',
    solution: ['Re8#'],
    hint: 'Cherchez un coup de Tour décisif sur la dernière rangée.'
  },
  {
    id: 'puzzle-2',
    title: 'Le sacrifice de Dame',
    difficulty: 'Medium',
    description: 'Les Blancs jouent et forcent le mat en 2 coups par un sacrifice spectaculaire de Dame !',
    fen: 'r1b1k2r/pppp1ppp/8/4N3/2B4q/8/PPPP2PP/RNBQ2K1 w kq - 0 1',
    solution: ['Bxf7+', 'Ke7', 'd4'],
    hint: 'N\'ayez pas peur de sacrifier votre pièce la plus précieuse pour ouvrir le roi adverse.'
  },
  {
    id: 'puzzle-3',
    title: 'Fourchette Royale',
    difficulty: 'Easy',
    description: 'Les Blancs jouent. Gagnez la Dame noire par une fourchette de Cavalier décisive.',
    fen: '8/2q3k1/8/8/4N3/6P1/5P1P/6K1 w - - 0 1',
    solution: ['Ne8+', 'Kf7', 'Nxc7'],
    hint: 'Où le Cavalier blanc peut-il sauter pour attaquer à la fois le Roi et la Dame ?'
  },
  {
    id: 'puzzle-4',
    title: 'Attaque de Dame',
    difficulty: 'Hard',
    description: 'Les Blancs jouent et trouvent une combinaison tactique puissante.',
    fen: 'r1b1k2r/pppp1ppp/8/4N3/2B4q/8/PPPP2PP/RNBQ2K1 w kq - 0 1',
    solution: ['Bxf7+', 'Ke7', 'd4'],
    hint: 'Regardez le pion faible f7 près du Roi noir.'
  },
  {
    id: 'puzzle-5',
    title: 'Mat de l\'étouffée',
    difficulty: 'Medium',
    description: 'Les Blancs jouent et matent le Roi noir coincé dans son coin en 1 coup.',
    fen: '6rk/6pp/8/6N1/8/8/8/7K w - - 0 1',
    solution: ['Nf7#'],
    hint: 'Le Cavalier peut sauter par-dessus les pions défenseurs noirs !'
  }
];

export const PRESET_POSITIONS: { id: string; name: string; fen: string; desc: string }[] = [
  {
    id: 'standard',
    name: 'Position de départ standard',
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    desc: 'La configuration officielle de départ pour les parties classiques.'
  },
  {
    id: 'kasparov_immortal',
    name: 'Immortelle de Kasparov (vs Topalov, 1999)',
    fen: '1r2r2k/pbp2pp1/1p1p3p/5P2/2q1P3/2N3R1/PPP3PP/3QR1K1 w - - 0 24',
    desc: 'Le début de la spectaculaire chasse au roi de Garry Kasparov.'
  },
  {
    id: 'opera_game',
    name: 'Partie d\'Opéra de Morphy (1858)',
    fen: 'rn3rk1/pbpp1ppp/1p6/3P4/2B1q3/5N2/PPP2PPP/R2Q1RK1 w - - 0 13',
    desc: 'Le légendaire cours d\'attaque agressive de Paul Morphy.'
  },
  {
    id: 'pawn_endgame',
    name: 'Finale de pions tendue',
    fen: '8/8/4k3/8/4K3/8/8/8 w - - 0 1',
    desc: 'Entraînez-vous sur l\'opposition et les techniques de pions purs.'
  }
];

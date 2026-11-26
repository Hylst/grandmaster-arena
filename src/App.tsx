import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Chess, Square, PieceSymbol, Move } from 'chess.js';
import { Header } from './components/Header';
import { PlayerCard } from './components/PlayerCard';
import { GameControls } from './components/GameControls';
import { MoveHistory } from './components/MoveHistory';
import { GameSummaryModal } from './components/GameSummaryModal';
import { NewGameModal } from './components/NewGameModal';
import { HowToPlayModal } from './components/HowToPlayModal';
import { PuzzlesPanel } from './components/PuzzlesPanel';
import { SetupBoardPanel } from './components/SetupBoardPanel';
import { GameScene3D } from './components/3d/GameScene3D';
import { ChessBoard } from './components/ChessBoard';
import { SplashScreen } from './components/SplashScreen';

import { GameMode, AIDifficulty, BoardTheme, PieceStyle, TimeControl, MoveRecord, GameStats } from './types/chess';
import { PUZZLES } from './data/puzzles';
import { findBestMove } from './utils/ai';
import { soundEffects, sound } from './utils/audio';
import { AlertCircle, Eye, Play } from 'lucide-react';

const TIME_PRESETS: { [key in TimeControl]: number | null } = {
  unlimited: null,
  bullet: 60,
  blitz: 180,
  rapid: 600,
};

const App: React.FC = () => {
  // Splash screen state
  const [showSplash, setShowSplash] = useState(true);

  // Rendu 3D avec repli 2D si WebGL n'est pas disponible.
  const webglAvailable = useMemo(() => {
    try {
      const canvas = document.createElement('canvas');
      return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
    } catch {
      return false;
    }
  }, []);
  const [view3D, setView3D] = useState(webglAvailable);

  // Game Configuration State
  const [currentMode, setCurrentMode] = useState<GameMode>('ai');
  const [aiDifficulty, setAiDifficulty] = useState<AIDifficulty>('medium');
  const [_timeControl, setTimeControl] = useState<TimeControl>('unlimited');
  const [playerColor, setPlayerColor] = useState<'w' | 'b'>('w');

  // Custom Styling State
  const [boardTheme, setBoardTheme] = useState<BoardTheme>('royal');
  const [pieceStyle, setPieceStyle] = useState<PieceStyle>('staunton');
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [ambientTrack, setAmbientTrack] = useState<'ephemere' | 'profondeur' | 'eclat'>('ephemere');

  // Active Chess Instance & History FENs
  const [game, setGame] = useState<Chess>(() => new Chess());
  const [startingFen, setStartingFen] = useState<string>('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
  const [boardVersion, setBoardVersion] = useState<number>(0);
  const [lastMove, setLastMove] = useState<{ from: Square; to: Square } | null>(null);

  // Move History & Review State
  const [moveRecords, setMoveRecords] = useState<MoveRecord[]>([]);
  const [reviewIndex, setReviewIndex] = useState<number>(-1);

  // Clocks State
  const [whiteTime, setWhiteTime] = useState<number | null>(null);
  const [blackTime, setBlackTime] = useState<number | null>(null);
  const [initialTimeSecs, setInitialTimeSecs] = useState<number | null>(null);

  // Modals
  const [showNewGameModal, setShowNewGameModal] = useState<boolean>(false);
  const [showHowToPlayModal, setShowHowToPlayModal] = useState<boolean>(false);
  const [gameSummaryStats, setGameSummaryStats] = useState<GameStats | null>(null);

  // Puzzles State
  const [activePuzzleIndex, setActivePuzzleIndex] = useState<number>(0);
  const [puzzleSolved, setPuzzleSolved] = useState<boolean>(false);

  // Custom Setup State
  const [setupFen, setSetupFen] = useState<string>('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');

  // Music state
  const [musicPlaying, setMusicPlaying] = useState<boolean>(false);

  // Play background music when toggled on
  useEffect(() => {
    if (musicPlaying) {
      sound.startMusic();
    } else {
      sound.stopMusic();
    }
    return () => sound.stopMusic();
  }, [musicPlaying]);

  // Play sound helper based on move type
  const executeMoveSound = useCallback((m: Move, isCheck: boolean, isMate: boolean) => {
    if (isMate) {
      soundEffects.playVictory();
    } else if (isCheck) {
      soundEffects.playCheck();
    } else if (m.captured) {
      soundEffects.playCapture();
    } else {
      soundEffects.playMove();
    }
  }, []);

  // Compute stats when match ends
  const generateGameStats = useCallback((res: 'white_win' | 'black_win' | 'draw', reason: GameStats['winReason']): GameStats => {
    const whiteUsed = initialTimeSecs && whiteTime ? initialTimeSecs - whiteTime : Math.floor(moveRecords.length * 4);
    const blackUsed = initialTimeSecs && blackTime ? initialTimeSecs - blackTime : Math.floor(moveRecords.length * 4);

    let wCaps = 0;
    let bCaps = 0;
    moveRecords.forEach(mr => {
      if (mr.captured) {
        if (mr.color === 'w') wCaps++;
        else bCaps++;
      }
    });

    return {
      movesCount: moveRecords.length,
      whiteTimeUsed: whiteUsed,
      blackTimeUsed: blackUsed,
      capturedByWhite: wCaps,
      capturedByBlack: bCaps,
      result: res,
      winReason: reason,
    };
  }, [initialTimeSecs, whiteTime, blackTime, moveRecords]);

  // Check Game Over status
  const checkGameCompletion = useCallback((currentGame: Chess) => {
    if (currentGame.isCheckmate()) {
      const winner = currentGame.turn() === 'w' ? 'black_win' : 'white_win';
      setGameSummaryStats(generateGameStats(winner, 'checkmate'));
    } else if (currentGame.isStalemate()) {
      setGameSummaryStats(generateGameStats('draw', 'stalemate'));
    } else if (currentGame.isThreefoldRepetition()) {
      setGameSummaryStats(generateGameStats('draw', 'repetition'));
    } else if (currentGame.isInsufficientMaterial()) {
      setGameSummaryStats(generateGameStats('draw', 'insufficient'));
    }
  }, [generateGameStats]);

  // Initialize Match
  const initializeMatch = useCallback((
    newMode: GameMode,
    newDiff: AIDifficulty,
    newTime: TimeControl,
    newHumanColor: 'w' | 'b',
    customStartFen?: string
  ) => {
    const newChess = new Chess();
    const startFenToUse = customStartFen || 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

    if (customStartFen) {
      newChess.load(customStartFen);
    }

    setGame(newChess);
    setStartingFen(startFenToUse);
    setBoardVersion(v => v + 1);
    setLastMove(null);
    setMoveRecords([]);
    setReviewIndex(-1);
    setGameSummaryStats(null);
    setPuzzleSolved(false);

    setCurrentMode(newMode);
    setAiDifficulty(newDiff);
    setTimeControl(newTime);
    setPlayerColor(newHumanColor);
    setIsFlipped(newHumanColor === 'b');

    const secs = TIME_PRESETS[newTime];
    setInitialTimeSecs(secs);
    setWhiteTime(secs);
    setBlackTime(secs);
  }, []);

  // Handle Player / AI actual moves
  const makeMoveOnBoard = useCallback((from: Square, to: Square, promotion?: PieceSymbol): boolean => {
    if (game.isGameOver() || gameSummaryStats) return false;

    if (reviewIndex !== -1 && reviewIndex < moveRecords.length - 1) {
      setReviewIndex(moveRecords.length - 1);
    }

    try {
      const m = game.move({ from, to, promotion: promotion || 'q' });
      setBoardVersion(v => v + 1);
      setLastMove({ from: m.from, to: m.to });

      const isCheck = game.inCheck();
      const isMate = game.isCheckmate();
      executeMoveSound(m, isCheck, isMate);

      const newRecord: MoveRecord = {
        san: m.san,
        from: m.from,
        to: m.to,
        color: m.color,
        piece: m.piece,
        captured: m.captured,
        flags: m.flags,
      };

      setMoveRecords(prev => {
        const next = [...prev, newRecord];
        setReviewIndex(next.length - 1);
        return next;
      });

      if (currentMode === 'puzzles') {
        const p = PUZZLES[activePuzzleIndex];
        const expectedSan = p.solution[0];
        if (m.san === expectedSan || m.san.replace('+', '') === expectedSan.replace('+', '')) {
          setPuzzleSolved(true);
          soundEffects.playVictory();
        }
      }

      checkGameCompletion(game);
      return true;
    } catch {
      return false;
    }
  }, [game, gameSummaryStats, reviewIndex, moveRecords.length, executeMoveSound, currentMode, checkGameCompletion, activePuzzleIndex]);

  // AI Turn automation
  useEffect(() => {
    if (currentMode === 'ai' && !game.isGameOver() && !gameSummaryStats) {
      const currentTurn = game.turn();
      if (currentTurn !== playerColor) {
        const timer = setTimeout(() => {
          const aiMove = findBestMove(game, aiDifficulty);
          if (aiMove) {
            makeMoveOnBoard(aiMove.from, aiMove.to, aiMove.promotion);
          }
        }, 500);
        return () => clearTimeout(timer);
      }
    }
  }, [boardVersion, currentMode, game, gameSummaryStats, playerColor, aiDifficulty, makeMoveOnBoard]);

  // Clock Ticker Effect
  useEffect(() => {
    if ((currentMode === 'ai' || currentMode === 'pass_and_play') && !game.isGameOver() && !gameSummaryStats) {
      if (whiteTime !== null && blackTime !== null) {
        const activeTurn = game.turn();

        const ticker = setInterval(() => {
          if (activeTurn === 'w') {
            setWhiteTime(w => {
              if (w === null || w <= 1) {
                clearInterval(ticker);
                if (playerColor === 'w') soundEffects.playDefeat();
                else soundEffects.playVictory();
                setGameSummaryStats(generateGameStats('black_win', 'timeout'));
                return 0;
              }
              return w - 1;
            });
          } else {
            setBlackTime(b => {
              if (b === null || b <= 1) {
                clearInterval(ticker);
                if (playerColor === 'b') soundEffects.playDefeat();
                else soundEffects.playVictory();
                setGameSummaryStats(generateGameStats('white_win', 'timeout'));
                return 0;
              }
              return b - 1;
            });
          }
        }, 1000);

        return () => clearInterval(ticker);
      }
    }
  }, [boardVersion, currentMode, game, gameSummaryStats, whiteTime, blackTime, generateGameStats, playerColor]);

  // Déclencher l'indice de l'IA
  const handleTriggerHint = () => {
    const hintMove = findBestMove(game, aiDifficulty);
    if (hintMove) {
      soundEffects.playMagicHint();
      setLastMove({ from: hintMove.from, to: hintMove.to });
    }
  };

  // Undo Move
  const handleUndoMove = () => {
    if (moveRecords.length === 0) return;
    soundEffects.playClick();

    if (currentMode === 'ai') {
      game.undo();
      game.undo();
      setMoveRecords(prev => prev.slice(0, -2));
      setReviewIndex(r => Math.max(-1, r - 2));
    } else {
      game.undo();
      setMoveRecords(prev => prev.slice(0, -1));
      setReviewIndex(r => Math.max(-1, r - 1));
    }

    setBoardVersion(v => v + 1);
    setLastMove(null);
    setGameSummaryStats(null);
    setPuzzleSolved(false);
  };

  // Handle Mode Change
  const handleSelectMode = (mode: GameMode) => {
    if (mode === 'puzzles') {
      loadPuzzleScenario(0);
    } else if (mode === 'custom_setup') {
      setCurrentMode('custom_setup');
      setSetupFen(startingFen);
    } else {
      setCurrentMode(mode);
      setShowNewGameModal(true);
    }
  };

  // Puzzles loading helper
  const loadPuzzleScenario = useCallback((puzzleIdx: number) => {
    const p = PUZZLES[puzzleIdx % PUZZLES.length];
    setActivePuzzleIndex(puzzleIdx % PUZZLES.length);
    initializeMatch('puzzles', 'master', 'unlimited', 'w', p.fen);
  }, [initializeMatch]);

  const handleNextPuzzle = () => {
    loadPuzzleScenario(activePuzzleIndex + 1);
  };

  const handleRevealSolution = () => {
    const p = PUZZLES[activePuzzleIndex];
    const solutionMove = p.solution[0];
    const legalMoves = game.moves({ verbose: true });
    const match = legalMoves.find(m => m.san === solutionMove || m.san.replace('+', '') === solutionMove.replace('+', ''));
    if (match) {
      makeMoveOnBoard(match.from, match.to, match.promotion);
    }
  };

  // Apply Manual Setup FEN
  const handleApplySetupFen = (fenStr: string): boolean => {
    try {
      const temp = new Chess(fenStr);
      setSetupFen(temp.fen());
      return true;
    } catch {
      return false;
    }
  };

  const handleStartFromSetup = (playMode: 'ai' | 'pass_and_play') => {
    initializeMatch(playMode, aiDifficulty, 'unlimited', 'w', setupFen);
  };

  // Compute Captured Pieces
  const capturedPiecesInfo = useMemo(() => {
    const whiteCaps: PieceSymbol[] = [];
    const blackCaps: PieceSymbol[] = [];

    const initialCounts: { [key in PieceSymbol]: number } = { p: 8, r: 2, n: 2, b: 2, q: 1, k: 1 };
    const currentCountsW: { [key in PieceSymbol]: number } = { p: 0, r: 0, n: 0, b: 0, q: 0, k: 0 };
    const currentCountsB: { [key in PieceSymbol]: number } = { p: 0, r: 0, n: 0, b: 0, q: 0, k: 0 };

    const boardToInspect = game.board();

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = boardToInspect[r][c];
        if (p) {
          if (p.color === 'w') currentCountsW[p.type]++;
          else currentCountsB[p.type]++;
        }
      }
    }

    (['q', 'r', 'b', 'n', 'p'] as PieceSymbol[]).forEach(pt => {
      const missingBlack = Math.max(0, initialCounts[pt] - currentCountsB[pt]);
      for (let i = 0; i < missingBlack; i++) whiteCaps.push(pt);

      const missingWhite = Math.max(0, initialCounts[pt] - currentCountsW[pt]);
      for (let i = 0; i < missingWhite; i++) blackCaps.push(pt);
    });

    const vals: { [key in PieceSymbol]: number } = { q: 9, r: 5, b: 3, n: 3, p: 1, k: 0 };
    let wScore = 0;
    let bScore = 0;
    whiteCaps.forEach(c => wScore += vals[c]);
    blackCaps.forEach(c => bScore += vals[c]);

    return {
      whiteCaptured: whiteCaps,
      blackCaptured: blackCaps,
      whiteAdvantage: Math.max(0, wScore - bScore),
      blackAdvantage: Math.max(0, bScore - wScore),
    };
  }, [boardVersion, game]);

  // Deriving the exact game state for Historical Review Mode
  const reviewGameInstance = useMemo(() => {
    if (reviewIndex === -1 && moveRecords.length === 0) return game;
    if (reviewIndex >= moveRecords.length - 1) return game;

    const replay = new Chess();
    if (startingFen) replay.load(startingFen);

    for (let i = 0; i <= reviewIndex; i++) {
      if (moveRecords[i]) {
        replay.move(moveRecords[i].san);
      }
    }
    return replay;
  }, [game, startingFen, moveRecords, reviewIndex]);

  const isReviewingPast = reviewIndex !== -1 && reviewIndex < moveRecords.length - 1;

  const topPlayerName = isFlipped ? "Joueur Blancs" : (currentMode === 'ai' ? "Adversaire IA" : "Joueur Noirs");
  const bottomPlayerName = isFlipped ? (currentMode === 'ai' ? "Adversaire IA" : "Joueur Noirs") : "Joueur Blancs";

  const topPlayerColor = isFlipped ? 'w' : 'b';
  const bottomPlayerColor = isFlipped ? 'b' : 'w';

  const topCaptured = topPlayerColor === 'w' ? capturedPiecesInfo.whiteCaptured : capturedPiecesInfo.blackCaptured;
  const bottomCaptured = bottomPlayerColor === 'w' ? capturedPiecesInfo.whiteCaptured : capturedPiecesInfo.blackCaptured;

  const topAdvantage = topPlayerColor === 'w' ? capturedPiecesInfo.whiteAdvantage : capturedPiecesInfo.blackAdvantage;
  const bottomAdvantage = bottomPlayerColor === 'w' ? capturedPiecesInfo.whiteAdvantage : capturedPiecesInfo.blackAdvantage;

  const topTime = topPlayerColor === 'w' ? whiteTime : blackTime;
  const bottomTime = bottomPlayerColor === 'w' ? whiteTime : blackTime;

  const activeTurn = reviewGameInstance.turn();
  const activeCheck = reviewGameInstance.inCheck();

  return (
    <>
      {showSplash && (
        <SplashScreen
          onEnter={() => setShowSplash(false)}
          musicPlaying={musicPlaying}
          onToggleMusic={() => setMusicPlaying(m => !m)}
          sfxEnabled={soundEffects.isSfxEnabled()}
          onToggleSfx={() => soundEffects.setSfxEnabled(!soundEffects.isSfxEnabled())}
          ambientTrack={ambientTrack}
          onSelectAmbientTrack={(track) => {
            setAmbientTrack(track);
            sound.setAmbientTrack(track);
          }}
        />
      )}
      <div className="min-h-screen bg-slate-950 flex flex-col font-['Plus_Jakarta_Sans'] text-slate-100 relative overflow-x-hidden">

      {/* Ambient animated background gradient blobs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10">
        <div className="absolute -top-32 -left-32 w-[40rem] h-[40rem] bg-indigo-600/20 rounded-full blur-3xl mix-blend-screen animate-pulse-slow" />
        <div className="absolute top-1/3 -right-40 w-[36rem] h-[36rem] bg-violet-600/20 rounded-full blur-3xl mix-blend-screen animate-pulse-slow" style={{ animationDelay: '1s' }} />
        <div className="absolute -bottom-40 left-1/4 w-[44rem] h-[44rem] bg-fuchsia-700/15 rounded-full blur-3xl mix-blend-screen animate-pulse-slow" style={{ animationDelay: '2s' }} />
      </div>

      {/* Top Elite Navigation */}
      <Header
        currentMode={currentMode}
        onSelectMode={handleSelectMode}
        boardTheme={boardTheme}
        onSelectTheme={setBoardTheme}
        pieceStyle={pieceStyle}
        onSelectPieceStyle={setPieceStyle}
        onOpenHowToPlay={() => setShowHowToPlayModal(true)}
        musicPlaying={musicPlaying}
        onToggleMusic={() => setMusicPlaying(m => !m)}
        ambientTrack={ambientTrack}
        onSelectAmbientTrack={(track) => {
          setAmbientTrack(track);
          sound.setAmbientTrack(track);
        }}
      />

      {/* Bannière de révision du passé */}
      {isReviewingPast && (
        <div className="bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-500 text-slate-950 font-extrabold px-4 py-2 flex items-center justify-between shadow-lg animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center gap-2 max-w-7xl mx-auto w-full justify-between">
            <span className="flex items-center gap-2 text-xs lg:text-sm">
              <Eye className="w-5 h-5" />
              <span>Révision du coup (#{reviewIndex + 1}: {moveRecords[reviewIndex]?.san}). Partie en pause.</span>
            </span>
            <button
              onClick={() => { soundEffects.playClick(); setReviewIndex(moveRecords.length - 1); }}
              className="flex items-center gap-1 bg-slate-950 text-amber-400 hover:text-amber-300 px-3 py-1 rounded-xl text-xs font-black shadow transition active:scale-95"
            >
              <Play className="w-3.5 h-3.5 fill-amber-400" />
              <span>Reprendre la partie</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Playing Arena Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 lg:p-6 flex flex-col xl:flex-row items-center xl:items-stretch justify-center gap-4 lg:gap-6">

        {/* Left Side: 3D Chessboard & Players View */}
        <div className="flex flex-col gap-3 w-full xl:w-[740px] xl:max-w-[740px] items-center">

          {/* Top Player Card */}
          <div className="w-full max-w-[92vw] sm:max-w-[500px] md:max-w-[540px] lg:max-w-[620px] xl:max-w-[740px]">
            <PlayerCard
              color={topPlayerColor}
              name={topPlayerName}
              isAI={currentMode === 'ai' && topPlayerColor !== playerColor}
              aiDifficulty={aiDifficulty}
              isCurrentTurn={activeTurn === topPlayerColor}
              capturedPieces={topCaptured}
              scoreAdvantage={topAdvantage}
              timeSeconds={topTime}
              pieceStyle={pieceStyle}
              isCheck={activeCheck && activeTurn === topPlayerColor}
              isWinner={gameSummaryStats?.result === (topPlayerColor === 'w' ? 'white_win' : 'black_win')}
            />
          </div>

          {/* 3D Interactive Chessboard */}
          <div className="relative w-full max-w-[92vw] sm:max-w-[500px] md:max-w-[540px] lg:max-w-[620px] xl:max-w-[740px] aspect-square rounded-2xl overflow-hidden shadow-2xl shadow-black/50 ring-1 ring-white/10">
            {view3D ? (
              <GameScene3D
                game={reviewGameInstance}
                boardTheme={boardTheme}
                pieceStyle={pieceStyle}
                isFlipped={isFlipped}
                onMove={makeMoveOnBoard}
                lastMove={lastMove}
                disabled={isReviewingPast || (currentMode === 'ai' && activeTurn !== playerColor)}
              />
            ) : (
              <ChessBoard
                game={reviewGameInstance}
                boardTheme={boardTheme}
                pieceStyle={pieceStyle}
                isFlipped={isFlipped}
                onMakeMove={makeMoveOnBoard}
                lastMove={lastMove}
                disabled={isReviewingPast || (currentMode === 'ai' && activeTurn !== playerColor)}
              />
            )}
            <div className="absolute top-2 right-2 z-20 flex items-center gap-2">
              {!webglAvailable && (
                <span className="rounded-full bg-slate-950/85 px-2.5 py-1 text-[10px] font-semibold text-amber-200 ring-1 ring-amber-300/30">
                  Mode 2D : WebGL indisponible
                </span>
              )}
              <button
                type="button"
                onClick={() => setView3D((value) => !value)}
                disabled={!webglAvailable}
                className="rounded-full bg-slate-950/85 px-2.5 py-1 text-[10px] font-bold text-slate-200 ring-1 ring-white/15 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                title={webglAvailable ? 'Basculer entre la vue 3D et la vue 2D' : 'WebGL indisponible, vue 2D active'}
              >
                {view3D ? 'Vue 2D' : 'Vue 3D'}
              </button>
            </div>
          </div>

          {/* Bottom Player Card */}
          <div className="w-full max-w-[92vw] sm:max-w-[500px] md:max-w-[540px] lg:max-w-[620px] xl:max-w-[740px]">
            <PlayerCard
              color={bottomPlayerColor}
              name={bottomPlayerName}
              isAI={currentMode === 'ai' && bottomPlayerColor !== playerColor}
              aiDifficulty={aiDifficulty}
              isCurrentTurn={activeTurn === bottomPlayerColor}
              capturedPieces={bottomCaptured}
              scoreAdvantage={bottomAdvantage}
              timeSeconds={bottomTime}
              pieceStyle={pieceStyle}
              isCheck={activeCheck && activeTurn === bottomPlayerColor}
              isWinner={gameSummaryStats?.result === (bottomPlayerColor === 'w' ? 'white_win' : 'black_win')}
            />
          </div>

        </div>

        {/* Right Side: Game Controls, Puzzles Tracker, Setup Editor, Move History */}
        <div className="flex flex-col gap-4 w-full max-w-[92vw] sm:max-w-[500px] xl:w-[22rem] flex-shrink-0">
          {currentMode === 'puzzles' ? (
            <PuzzlesPanel
              puzzles={PUZZLES}
              activePuzzle={PUZZLES[activePuzzleIndex]}
              onSelectPuzzle={(p) => {
                const idx = PUZZLES.findIndex(item => item.id === p.id);
                loadPuzzleScenario(idx);
              }}
              onResetPuzzle={() => loadPuzzleScenario(activePuzzleIndex)}
              onNextPuzzle={handleNextPuzzle}
              isSolved={puzzleSolved}
              onRevealSolution={handleRevealSolution}
            />
          ) : currentMode === 'custom_setup' ? (
            <SetupBoardPanel
              currentFen={setupFen}
              onLoadFen={handleApplySetupFen}
              onStartPlaying={handleStartFromSetup}
            />
          ) : (
            <GameControls
              currentMode={currentMode}
              aiDifficulty={aiDifficulty}
              onSelectAiDifficulty={(newD) => {
                setAiDifficulty(newD);
                setGameSummaryStats(null);
              }}
              onNewGame={() => setShowNewGameModal(true)}
              onUndoMove={handleUndoMove}
              canUndo={moveRecords.length > 0}
              onTriggerHint={handleTriggerHint}
              onFlipBoard={() => setIsFlipped(f => !f)}
              onResign={() => {
                const winner = playerColor === 'w' ? 'black_win' : 'white_win';
                setGameSummaryStats(generateGameStats(winner, 'resignation'));
              }}
              isGameOver={!!gameSummaryStats || game.isGameOver()}
            />
          )}

          {currentMode !== 'custom_setup' && (
            <MoveHistory
              moves={moveRecords}
              activeMoveIndex={reviewIndex}
              onSelectMoveIndex={setReviewIndex}
              pgn={game.pgn()}
            />
          )}
        </div>

      </main>

      {/* Match End Modal */}
      {gameSummaryStats && (
        <GameSummaryModal
          stats={gameSummaryStats}
          onPlayAgain={() => {
            setGameSummaryStats(null);
            setShowNewGameModal(true);
          }}
          onReviewBoard={() => {
            setGameSummaryStats(null);
          }}
        />
      )}

      {/* Configure New Battle Modal */}
      <NewGameModal
        isOpen={showNewGameModal}
        initialMode={currentMode === 'pass_and_play' ? 'pass_and_play' : 'ai'}
        onClose={() => setShowNewGameModal(false)}
        onStartMatch={(modeChoice, diffChoice, timeChoice, colorChoice) => {
          setShowNewGameModal(false);
          initializeMatch(modeChoice, diffChoice, timeChoice, colorChoice);
        }}
      />

      {/* Interactive Comprehensive Guide */}
      <HowToPlayModal
        isOpen={showHowToPlayModal}
        onClose={() => setShowHowToPlayModal(false)}
      />

      {/* Footer Branding */}
      <footer className="border-t border-slate-900 bg-slate-950/60 py-4 text-center text-xs text-slate-500 font-medium relative overflow-hidden">
        {/* Footer Glow */}
        <div className="absolute -inset-x-32 -top-12 h-24 bg-gradient-to-b from-indigo-600/10 to-transparent pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-3 relative z-10">
          <span className="flex items-center gap-2 flex-wrap justify-center md:justify-start">
            <span className="font-semibold text-slate-400">Arène des Maîtres</span>
            <span className="text-slate-700">|</span>
            <span className="text-slate-300">
              <span className="font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-violet-400 to-fuchsia-400">Créateur</span>
              <span className="ml-2 font-black text-white tracking-tight">Hylst / Geoffroy</span>
            </span>
            <span className="text-slate-700">|</span>
            <span className="text-slate-500 italic text-[11px]">
              Création assistée par <span className="text-indigo-400/80 font-bold not-italic">IA</span>
            </span>
          </span>
          <span className="flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5 text-indigo-400" />
            <span>React 19 · Vite · Tailwind · Three.js</span>
          </span>
        </div>
      </footer>

      </div>
    </>
  );
};

export { App };
export default App;

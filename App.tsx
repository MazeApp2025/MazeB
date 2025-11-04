import React, { useState, useEffect, useCallback } from 'react';
import { GameState, GameData, GameMode } from './types';
import { INITIAL_LIVES, LEVEL_CONFIGS } from './constants';
import { loadGameData, saveGameData } from './services/storageService';
import Maze from './components/Maze';
import StartScreen from './components/StartScreen';
import GameUI from './components/GameUI';
import GameOverScreen from './components/GameOverScreen';
import ModeSelectScreen from './components/ModeSelectScreen';
import LeaderboardScreen from './components/LeaderboardScreen';
import AchievementsScreen from './components/AchievementsScreen';
import PrivacyPolicyScreen from './components/PrivacyPolicyScreen';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.StartScreen);
  const [gameMode, setGameMode] = useState<GameMode>(GameMode.Classic);
  const [gameData, setGameData] = useState<GameData>({
    level: 1,
    lives: INITIAL_LIVES,
    score: 0,
    bestScore: 0,
    bestScoreTimeAttack: 0,
    bestScoreEndless: 0,
  });
  const [isAccessibilityMode, setIsAccessibilityMode] = useState<boolean>(false);
  const [showInstructions, setShowInstructions] = useState<boolean>(false);
  const [theme, setTheme] = useState<string>('cyberpunk');
  const [refreshId, setRefreshId] = useState(0);

  useEffect(() => {
    const savedData = loadGameData();
    if (savedData) {
      setGameData(s => ({...s, ...savedData}));
    }
  }, []);

  useEffect(() => {
    saveGameData(gameData);
  }, [gameData]);

  useEffect(() => {
    document.body.className = `theme-${theme}`;
  }, [theme]);
  

  const handleModeSelect = useCallback((mode: GameMode) => {
    setGameMode(mode);
    setGameState(GameState.Playing);
  }, []);

  const handleGameStart = useCallback(() => {
    setGameState(GameState.ModeSelect);
  }, []);

  const handleResetGame = useCallback(() => {
    const { bestScore, bestScoreTimeAttack, bestScoreEndless } = gameData;
    setGameData({
      level: 1,
      lives: INITIAL_LIVES,
      score: 0,
      bestScore,
      bestScoreTimeAttack,
      bestScoreEndless,
    });
    setGameState(GameState.Playing);
  }, [gameData]);
  
  const handleBackToMenu = useCallback(() => {
    setGameState(GameState.StartScreen);
  }, []);

  const handleRefreshLevel = useCallback(() => {
    setRefreshId(id => id + 1);
  }, []);

  const handleLevelComplete = useCallback((timeTaken: number) => {
    const timeBonus = Math.max(0, 100 - Math.floor(timeTaken / 1000));
    const levelBonus = gameData.level * 50;
    const newScore = gameData.score + timeBonus + levelBonus;
    
    setGameData(prev => ({
      ...prev,
      level: prev.level + 1,
      score: newScore,
      bestScore: Math.max(prev.bestScore, newScore)
    }));
  }, [gameData.level, gameData.score]);

  const handleLifeLost = useCallback(() => {
    if (gameMode === GameMode.Endless) return;
    setGameData(prev => {
      const newLives = prev.lives - 1;
      if (newLives <= 0) {
        setGameState(GameState.GameOver);
      }
      return { ...prev, lives: newLives };
    });
  }, [gameMode]);

  const renderContent = () => {
    switch (gameState) {
      case GameState.Playing:
        const currentLevelConfig = LEVEL_CONFIGS[Math.min(gameData.level - 1, LEVEL_CONFIGS.length - 1)];
        return (
          <>
            <GameUI 
              level={gameData.level}
              lives={gameData.lives}
              score={gameData.score}
              bestScore={gameData.bestScore}
              gameMode={gameMode}
              onRefresh={handleRefreshLevel}
              onBackToHome={handleBackToMenu}
            />
            <Maze
              key={`${gameMode}-${gameData.level}-${refreshId}`}
              levelConfig={currentLevelConfig}
              isAccessibilityMode={isAccessibilityMode}
              onLevelComplete={handleLevelComplete}
              onLifeLost={handleLifeLost}
              lives={gameData.lives}
              gameMode={gameMode}
              onGameOver={() => setGameState(GameState.GameOver)}
              setGameData={setGameData}
            />
          </>
        );
      case GameState.GameOver:
        return <GameOverScreen score={gameData.score} onRestart={handleResetGame} onMenu={handleBackToMenu}/>;
      case GameState.ModeSelect:
        return <ModeSelectScreen onSelect={handleModeSelect} onBack={handleBackToMenu} />;
      case GameState.Leaderboard:
        return <LeaderboardScreen onBack={handleBackToMenu} />;
      case GameState.Achievements:
        return <AchievementsScreen onBack={handleBackToMenu} />;
      case GameState.PrivacyPolicy:
        return <PrivacyPolicyScreen onBack={handleBackToMenu} />;
      case GameState.StartScreen:
      default:
        return (
          <StartScreen
            onStart={handleGameStart}
            isAccessibilityMode={isAccessibilityMode}
            onToggleAccessibility={() => setIsAccessibilityMode(prev => !prev)}
            onShowInstructions={() => setShowInstructions(true)}
            showInstructions={showInstructions}
            onCloseInstructions={() => setShowInstructions(false)}
            onShowLeaderboard={() => setGameState(GameState.Leaderboard)}
            onShowAchievements={() => setGameState(GameState.Achievements)}
            onShowPrivacyPolicy={() => setGameState(GameState.PrivacyPolicy)}
            theme={theme}
            setTheme={setTheme}
          />
        );
    }
  };

  return (
    <div className="bg-grid min-h-screen w-full flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-4xl mx-auto text-center mb-16">
        {renderContent()}
      </div>
       <footer className="absolute bottom-2 left-0 right-0 text-center text-xs text-cyan-500/50">
        MindMaze © 2025 — Built for cognitive and memory skill enhancement
      </footer>
    </div>
  );
};

export default App;
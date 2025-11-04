import React from 'react';
import { GameMode } from '../types';

interface GameUIProps {
  level: number;
  lives: number;
  score: number;
  bestScore: number;
  gameMode: GameMode;
  onRefresh: () => void;
  onBackToHome: () => void;
}

const GameUI: React.FC<GameUIProps> = ({ level, lives, score, bestScore, gameMode, onRefresh, onBackToHome }) => {
  return (
    <div className="w-full max-w-xl mx-auto mb-4 p-2 border-2 rounded-lg bg-black/30" style={{borderColor: 'color-mix(in srgb, var(--primary-glow-color) 50%, transparent)'}}>
        <div className="flex justify-between items-center text-lg" style={{color: 'var(--text-color)'}}>
            <div className="flex items-center gap-4 flex-wrap">
                <div>
                    <span className="font-bold">LEVEL:</span> <span className="glow">{level}</span>
                </div>
                <div>
                    <span className="font-bold">LIVES:</span> <span className="glow">{gameMode === GameMode.Endless ? '∞' : lives}</span>
                </div>
                <div>
                    <span className="font-bold">SCORE:</span> <span className="glow">{score}</span>
                </div>
                <div>
                    <span className="font-bold">BEST:</span> <span className="glow">{bestScore}</span>
                </div>
            </div>
            {(gameMode === GameMode.Classic || gameMode === GameMode.Endless) && (
              <div className="flex items-center gap-2">
                {gameMode === GameMode.Classic && (
                  <button onClick={onRefresh} className="text-sm font-bold py-1 px-3 rounded-lg btn-glow secondary">
                    Refresh
                  </button>
                )}
                <button onClick={onBackToHome} className="text-sm font-bold py-1 px-3 rounded-lg btn-glow secondary">
                  Menu
                </button>
              </div>
            )}
        </div>
    </div>
  );
};

export default GameUI;
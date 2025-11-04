
import React from 'react';

interface GameOverScreenProps {
  score: number;
  onRestart: () => void;
  onMenu: () => void;
}

const GameOverScreen: React.FC<GameOverScreenProps> = ({ score, onRestart, onMenu }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full">
      <h1 className="text-7xl font-black mb-4 glow text-red-500" style={{textShadow: '0 0 10px #f00'}}>Game Over</h1>
      <p className="text-2xl mb-8">Your final score is: <span className="font-bold glow">{score}</span></p>
      <div className="space-y-4 w-full max-w-xs">
        <button
          onClick={onRestart}
          className="w-full text-2xl font-bold py-3 px-6 rounded-lg btn-glow"
        >
          Play Again
        </button>
        <button
          onClick={onMenu}
          className="w-full text-lg font-bold py-3 px-6 rounded-lg btn-glow secondary"
        >
          Back to Menu
        </button>
      </div>
    </div>
  );
};

export default GameOverScreen;

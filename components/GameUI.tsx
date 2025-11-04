
import React from 'react';

interface GameUIProps {
  level: number;
  lives: number;
  score: number;
  bestScore: number;
}

const GameUI: React.FC<GameUIProps> = ({ level, lives, score, bestScore }) => {
  return (
    <div className="w-full max-w-xl mx-auto mb-4 p-2 border-2 rounded-lg bg-black/30" style={{borderColor: 'color-mix(in srgb, var(--primary-glow-color) 50%, transparent)'}}>
        <div className="flex justify-between items-center text-lg" style={{color: 'var(--text-color)'}}>
            <div>
                <span className="font-bold">LEVEL:</span> <span className="glow">{level}</span>
            </div>
            <div>
                <span className="font-bold">LIVES:</span> <span className="glow">{lives}</span>
            </div>
            <div>
                <span className="font-bold">SCORE:</span> <span className="glow">{score}</span>
            </div>
            <div>
                <span className="font-bold">BEST:</span> <span className="glow">{bestScore}</span>
            </div>
        </div>
    </div>
  );
};

export default GameUI;

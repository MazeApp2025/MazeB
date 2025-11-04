
import React, { useState, useEffect } from 'react';
import { LeaderboardEntry, GameMode } from '../types';
import { loadLeaderboard } from '../services/storageService';

interface LeaderboardScreenProps {
  onBack: () => void;
}

const LeaderboardScreen: React.FC<LeaderboardScreenProps> = ({ onBack }) => {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [mode, setMode] = useState<GameMode>(GameMode.Classic);

  useEffect(() => {
    setLeaderboard(loadLeaderboard());
  }, []);

  const filteredBoard = leaderboard.filter(e => e.mode === mode).slice(0, 5);

  return (
    <div className="flex flex-col items-center justify-center h-full">
      <h1 className="text-5xl font-black mb-8 glow">Leaderboard</h1>
      <div className="w-full max-w-md">
        <div className="flex justify-center mb-4 border-b-2" style={{borderColor: 'var(--primary-glow-color)'}}>
          {Object.values(GameMode).map(m => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-4 py-2 text-lg font-bold transition-colors ${mode === m ? 'glow' : 'opacity-50'}`}
            >
              {m}
            </button>
          ))}
        </div>
        <div className="space-y-2 text-xl p-4 rounded-lg bg-black/30">
          {filteredBoard.length > 0 ? (
            filteredBoard.map((entry, index) => (
              <div key={index} className="flex justify-between">
                <span>{index + 1}. {entry.score}</span>
                <span className="text-sm opacity-60">{new Date(entry.date).toLocaleDateString()}</span>
              </div>
            ))
          ) : (
            <p className="text-center opacity-70">No scores yet for this mode.</p>
          )}
        </div>
        <button onClick={onBack} className="w-full text-lg font-bold py-3 px-6 rounded-lg btn-glow secondary mt-8">
          Back to Menu
        </button>
      </div>
    </div>
  );
};

export default LeaderboardScreen;

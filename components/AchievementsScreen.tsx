
import React, { useState, useEffect } from 'react';
import { Achievement } from '../types';
import { loadAchievements } from '../services/storageService';

interface AchievementsScreenProps {
  onBack: () => void;
}

const AchievementsScreen: React.FC<AchievementsScreenProps> = ({ onBack }) => {
  const [achievements, setAchievements] = useState<Achievement[]>([]);

  useEffect(() => {
    setAchievements(loadAchievements());
  }, []);

  return (
    <div className="flex flex-col items-center justify-center h-full">
      <h1 className="text-5xl font-black mb-8 glow">Achievements</h1>
      <div className="w-full max-w-md p-4 bg-black/30 rounded-lg space-y-4">
        {achievements.map(ach => (
          <div key={ach.id} className={`p-3 border-l-4 rounded-r-md transition-opacity ${ach.unlocked ? 'opacity-100' : 'opacity-40'}`} style={{borderColor: 'var(--primary-glow-color)', backgroundColor: 'rgba(0,0,0,0.3)'}}>
            <h3 className={`font-bold text-lg ${ach.unlocked ? 'glow' : ''}`}>{ach.name}</h3>
            <p className="text-sm">{ach.description}</p>
          </div>
        ))}
      </div>
      <button onClick={onBack} className="w-full max-w-md text-lg font-bold py-3 px-6 rounded-lg btn-glow secondary mt-8">
          Back to Menu
      </button>
    </div>
  );
};

export default AchievementsScreen;

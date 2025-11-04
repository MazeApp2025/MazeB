
import React from 'react';
import { GameMode } from '../types';

interface ModeSelectScreenProps {
  onSelect: (mode: GameMode) => void;
  onBack: () => void;
}

const ModeSelectScreen: React.FC<ModeSelectScreenProps> = ({ onSelect, onBack }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full">
      <h1 className="text-5xl font-black mb-8 glow">Select Mode</h1>
      <div className="space-y-4 w-full max-w-xs">
        <button
          onClick={() => onSelect(GameMode.Classic)}
          className="w-full text-2xl font-bold py-3 px-6 rounded-lg btn-glow"
        >
          Classic
        </button>
        <button
          onClick={() => onSelect(GameMode.TimeAttack)}
          className="w-full text-2xl font-bold py-3 px-6 rounded-lg btn-glow"
        >
          Time Attack
        </button>
        <button
          onClick={() => onSelect(GameMode.Endless)}
          className="w-full text-2xl font-bold py-3 px-6 rounded-lg btn-glow"
        >
          Endless
        </button>
        <button
          onClick={onBack}
          className="w-full text-lg font-bold py-3 px-6 rounded-lg btn-glow secondary mt-4"
        >
          Back to Menu
        </button>
      </div>
    </div>
  );
};

export default ModeSelectScreen;

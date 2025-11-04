
import React from 'react';

interface InstructionsModalProps {
  onClose: () => void;
}

const InstructionsModal: React.FC<InstructionsModalProps> = ({ onClose }) => (
  <div className="modal-overlay" onClick={onClose}>
    <div className="modal-content" onClick={e => e.stopPropagation()}>
      <h2 className="text-3xl font-bold mb-4 glow">How to Play</h2>
      <div className="space-y-3" style={{color: 'var(--text-color)'}}>
        <p><strong style={{color: 'var(--primary-glow-color)'}}>Goal:</strong> Navigate the player (glowing dot) to the green square.</p>
        <p><strong style={{color: 'var(--primary-glow-color)'}}>Memorize:</strong> The maze walls are visible for only 3 seconds. Memorize the path!</p>
        <p><strong style={{color: 'var(--primary-glow-color)'}}>Controls:</strong> Use Arrow Keys on desktop or Swipe on mobile to move.</p>
        <p><strong style={{color: 'var(--primary-glow-color)'}}>Beware of:</strong></p>
        <ul className="list-disc list-inside pl-4 space-y-2">
            <li><strong className="text-red-400">Red Squares:</strong> Decoy goals that will cost you a life!</li>
            <li><strong className="text-purple-400">Purple Circles:</strong> Teleporters to another part of the maze.</li>
            <li><strong className="text-yellow-400">Golden Keys/Doors:</strong> You must collect the key to pass through the locked door.</li>
            <li><strong className="text-orange-400">Crumbling Floors:</strong> These tiles can only be stepped on once!</li>
        </ul>
        <p><strong style={{color: 'var(--primary-glow-color)'}}>Accessibility:</strong> Navigate using sound. A soft beep means you moved, a 'thud' means a wall. A chime plays when near the goal.</p>
      </div>
      <button onClick={onClose} className="mt-6 w-full btn-glow text-black font-bold py-2 px-4 rounded-lg">
        Got It!
      </button>
    </div>
  </div>
);

interface StartScreenProps {
  onStart: () => void;
  isAccessibilityMode: boolean;
  onToggleAccessibility: () => void;
  onShowInstructions: () => void;
  showInstructions: boolean;
  onCloseInstructions: () => void;
  onShowLeaderboard: () => void;
  onShowAchievements: () => void;
  onShowPrivacyPolicy: () => void;
  theme: string;
  setTheme: (theme: string) => void;
}

const StartScreen: React.FC<StartScreenProps> = ({ onStart, isAccessibilityMode, onToggleAccessibility, onShowInstructions, showInstructions, onCloseInstructions, onShowLeaderboard, onShowAchievements, onShowPrivacyPolicy, theme, setTheme }) => {
  const themes = ['cyberpunk', 'arcane', '8bit'];
  
  return (
    <div className="flex flex-col items-center justify-center h-full">
      {showInstructions && <InstructionsModal onClose={onCloseInstructions} />}
      <h1 className="text-7xl md:text-8xl font-black mb-4 glow">MindMaze</h1>
      <p className="text-xl mb-12">A test of memory and navigation.</p>
      <div className="space-y-4 w-full max-w-xs">
        <button onClick={onStart} className="w-full text-2xl font-bold py-3 px-6 rounded-lg btn-glow">
          Start Game
        </button>
        <div className="grid grid-cols-2 gap-4">
            <button onClick={onShowInstructions} className="w-full text-lg font-bold py-3 px-6 rounded-lg btn-glow secondary">
              How to Play
            </button>
            <button onClick={onShowLeaderboard} className="w-full text-lg font-bold py-3 px-6 rounded-lg btn-glow secondary">
              Leaderboard
            </button>
        </div>
        <button onClick={onShowAchievements} className="w-full text-lg font-bold py-3 px-6 rounded-lg btn-glow secondary">
          Achievements
        </button>
        <button onClick={onShowPrivacyPolicy} className="w-full text-lg font-bold py-3 px-6 rounded-lg btn-glow secondary">
          Privacy Policy
        </button>
        <div className="flex items-center justify-center pt-4">
          <label htmlFor="accessibility-toggle" className="mr-4 text-lg">Accessibility Mode</label>
          <button
            id="accessibility-toggle"
            onClick={onToggleAccessibility}
            className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors ${isAccessibilityMode ? 'bg-cyan-500' : 'bg-gray-600'}`}
          >
            <span
              className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${isAccessibilityMode ? 'translate-x-6' : 'translate-x-1'}`}
            />
          </button>
        </div>
        <div className="flex items-center justify-center pt-2 space-x-2">
          <span className="text-lg">Theme:</span>
          {themes.map(t => (
            <button key={t} onClick={() => setTheme(t)} className={`px-3 py-1 text-sm rounded capitalize border-2 transition-colors ${theme === t ? 'btn-glow' : 'btn-glow secondary'}`}>
              {t}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default StartScreen;
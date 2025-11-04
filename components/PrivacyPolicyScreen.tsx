
import React from 'react';

interface PrivacyPolicyScreenProps {
  onBack: () => void;
}

const PrivacyPolicyScreen: React.FC<PrivacyPolicyScreenProps> = ({ onBack }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full text-left">
      <h1 className="text-5xl font-black mb-8 glow">Privacy Policy</h1>
      <div className="w-full max-w-2xl p-6 bg-black/30 rounded-lg space-y-4 overflow-y-auto" style={{maxHeight: '60vh'}}>
          <p className="text-sm opacity-80">Last Updated: {new Date().toLocaleDateString()}</p>

          <h2 className="text-2xl font-bold glow" style={{color: 'var(--primary-glow-color)'}}>Introduction</h2>
          <p>Welcome to MindMaze. We are committed to protecting your privacy. This Privacy Policy explains how we handle your information when you use our game.</p>

          <h2 className="text-2xl font-bold glow" style={{color: 'var(--primary-glow-color)'}}>Information We Collect</h2>
          <p>MindMaze is designed to be a client-side application. We collect a minimal amount of information necessary for the game's functionality:</p>
          <ul className="list-disc list-inside pl-4">
              <li><strong>Game Data:</strong> We use your browser's local storage to save your game progress, including your best scores and unlocked achievements. This data is stored only on your device and is not transmitted to us or any third party.</li>
          </ul>

          <h2 className="text-2xl font-bold glow" style={{color: 'var(--primary-glow-color)'}}>How We Use Information</h2>
          <p>The data stored locally on your device is used solely to enhance your gaming experience by:</p>
          <ul className="list-disc list-inside pl-4">
              <li>Saving your progress so you can pick up where you left off.</li>
              <li>Tracking your high scores for the leaderboard feature.</li>
              <li>Recording your unlocked achievements.</li>
          </ul>

          <h2 className="text-2xl font-bold glow" style={{color: 'var(--primary-glow-color)'}}>Third-Party Services & Advertising</h2>
          <p>Currently, MindMaze does not integrate with any third-party services that collect personal information.</p>
          <p>In the future, we may implement Google AdSense to support the game. Google AdSense may use cookies to serve ads based on a user's prior visits to this and other websites. Google's use of advertising cookies enables it and its partners to serve ads to users based on their visit to our sites and/or other sites on the Internet. Users may opt out of personalized advertising by visiting <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer" className="underline">Ads Settings</a>.</p>

          <h2 className="text-2xl font-bold glow" style={{color: 'var(--primary-glow-color)'}}>Your Choices</h2>
          <p>You can clear your locally stored game data at any time by clearing your browser's cache and site data for MindMaze.</p>

          <h2 className="text-2xl font-bold glow" style={{color: 'var(--primary-glow-color)'}}>Changes to This Policy</h2>
          <p>We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page.</p>
          
          <h2 className="text-2xl font-bold glow" style={{color: 'var(--primary-glow-color)'}}>Contact Us</h2>
          <p>If you have any questions about this Privacy Policy, please contact us through the app's support channels.</p>
      </div>
      <button onClick={onBack} className="w-full max-w-md text-lg font-bold py-3 px-6 rounded-lg btn-glow secondary mt-8">
          Back to Menu
      </button>
    </div>
  );
};

export default PrivacyPolicyScreen;

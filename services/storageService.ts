
import type { GameData, LeaderboardEntry, Achievement } from '../types';
import { ACHIEVEMENTS_LIST } from '../constants';

const GAME_DATA_KEY = 'mindmaze_gamedata';
const LEADERBOARD_KEY = 'mindmaze_leaderboard';
const ACHIEVEMENTS_KEY = 'mindmaze_achievements';

export const saveGameData = (data: GameData): void => {
  try {
    const dataToSave = {
      bestScore: data.bestScore,
      bestScoreTimeAttack: data.bestScoreTimeAttack,
      bestScoreEndless: data.bestScoreEndless,
    };
    localStorage.setItem(GAME_DATA_KEY, JSON.stringify(dataToSave));
  } catch (error) {
    console.error("Failed to save game data", error);
  }
};

export const loadGameData = (): Partial<GameData> | null => {
  try {
    const dataString = localStorage.getItem(GAME_DATA_KEY);
    if (dataString) {
      return JSON.parse(dataString);
    }
    return null;
  } catch (error) {
    console.error("Failed to load game data", error);
    return null;
  }
};

export const loadLeaderboard = (): LeaderboardEntry[] => {
    try {
        const dataString = localStorage.getItem(LEADERBOARD_KEY);
        return dataString ? JSON.parse(dataString) : [];
    } catch (e) {
        return [];
    }
}

export const addLeaderboardEntry = (entry: LeaderboardEntry): void => {
    try {
        const board = loadLeaderboard();
        board.push(entry);
        board.sort((a, b) => b.score - a.score);
        localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(board.slice(0, 10)));
    } catch (e) {
        console.error("Failed to save leaderboard data", e);
    }
}

export const loadAchievements = (): Achievement[] => {
    try {
        const dataString = localStorage.getItem(ACHIEVEMENTS_KEY);
        if (dataString) {
            const saved: Achievement[] = JSON.parse(dataString);
            // Sync with constant list in case new achievements were added
            return ACHIEVEMENTS_LIST.map(ach => saved.find(s => s.id === ach.id) || ach);
        }
        return ACHIEVEMENTS_LIST;
    } catch (e) {
        return ACHIEVEMENTS_LIST;
    }
}

export const saveAchievements = (achievements: Achievement[]): void => {
    try {
        localStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(achievements));
    } catch (e) {
        console.error("Failed to save achievements", e);
    }
}

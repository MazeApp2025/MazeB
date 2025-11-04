
export enum GameState {
  StartScreen = 'StartScreen',
  ModeSelect = 'ModeSelect',
  Playing = 'Playing',
  GameOver = 'GameOver',
  Leaderboard = 'Leaderboard',
  Achievements = 'Achievements',
  PrivacyPolicy = 'PrivacyPolicy',
}

export enum GameMode {
    Classic = 'Classic',
    TimeAttack = 'TimeAttack',
    Endless = 'Endless',
}

export interface Cell {
  x: number;
  y: number;
  walls: {
    top: boolean;
    right: boolean;
    bottom: boolean;
    left: boolean;
  };
  visited: boolean;
  isCrumbling?: boolean;
}

export type MazeGrid = Cell[][];

export interface PlayerPosition {
  x: number;
  y: number;
}

export interface Door {
    x: number;
    y: number;
    wall: 'top' | 'right' | 'bottom' | 'left';
}

export interface GameData {
  level: number;
  lives: number;
  score: number;
  bestScore: number;
  bestScoreTimeAttack: number;
  bestScoreEndless: number;
}

export interface LevelConfig {
    size: number;
    decoys: number;
    teleporters: number;
    shadowMaze: boolean;
    keys: number;
    crumblingFloors: number;
}

export interface LeaderboardEntry {
    mode: GameMode;
    score: number;
    date: string;
}

export interface Achievement {
    id: string;
    name: string;
    description: string;
    unlocked: boolean;
}
import type { LevelConfig, Achievement } from './types';

export const INITIAL_LIVES: number = 5;
export const MAZE_PREVIEW_TIME: number = 10000; // 10 seconds
export const TIME_ATTACK_SECONDS = 90;
export const TIME_ATTACK_LEVEL_BONUS_SECONDS = 10;

export const LEVEL_CONFIGS: LevelConfig[] = [
    // Level 1-2: Very basic introduction
    { size: 5, decoys: 0, teleporters: 0, shadowMaze: false, keys: 0, crumblingFloors: 0 },
    { size: 6, decoys: 0, teleporters: 0, shadowMaze: false, keys: 0, crumblingFloors: 0 },
    // Level 3-4: Introduce decoys
    { size: 7, decoys: 1, teleporters: 0, shadowMaze: false, keys: 0, crumblingFloors: 0 },
    { size: 8, decoys: 1, teleporters: 0, shadowMaze: false, keys: 0, crumblingFloors: 0 },
    // Level 5: Introduce shadow maze (shorter preview)
    { size: 9, decoys: 1, teleporters: 0, shadowMaze: true, keys: 0, crumblingFloors: 0 },
    // Level 6: Introduce teleporters
    { size: 10, decoys: 2, teleporters: 1, shadowMaze: true, keys: 0, crumblingFloors: 0 },
    // Level 7: Introduce keys and doors
    { size: 12, decoys: 2, teleporters: 1, shadowMaze: true, keys: 1, crumblingFloors: 0 },
    // Level 8: Introduce crumbling floors
    { size: 14, decoys: 2, teleporters: 1, shadowMaze: true, keys: 1, crumblingFloors: 2 },
    // Level 9+: Combine features and increase difficulty
    { size: 16, decoys: 3, teleporters: 2, shadowMaze: true, keys: 1, crumblingFloors: 4 },
    { size: 18, decoys: 3, teleporters: 2, shadowMaze: true, keys: 1, crumblingFloors: 6 },
    { size: 20, decoys: 4, teleporters: 2, shadowMaze: true, keys: 1, crumblingFloors: 8 },
    { size: 22, decoys: 4, teleporters: 3, shadowMaze: true, keys: 1, crumblingFloors: 10 },
];


export const ACHIEVEMENTS_LIST: Achievement[] = [
    { id: 'level_10', name: 'Pathfinder', description: 'Complete 10 levels in any mode.', unlocked: false },
    { id: 'no_walls_1', name: 'Untouchable', description: 'Complete a level without hitting a single wall.', unlocked: false },
    { id: 'speed_demon_1', name: 'Speed Demon', description: 'Complete a level in under 5 seconds.', unlocked: false },
    { id: 'memory_master_1', name: 'Memory Master', description: 'Complete a 20x20 maze.', unlocked: false },
    { id: 'score_1000', name: 'High Scorer', description: 'Reach a score of 1000.', unlocked: false },
    { id: 'endless_20', name: 'Survivor', description: 'Reach level 20 in Endless mode.', unlocked: false },
];
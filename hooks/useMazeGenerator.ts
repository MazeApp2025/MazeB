import { useState, useEffect } from 'react';
import type { MazeGrid, PlayerPosition, LevelConfig, Door } from '../types';

interface Teleporter {
    from: PlayerPosition;
    to: PlayerPosition;
}

export const useMazeGenerator = (config: LevelConfig) => {
  // FIX: Destructure properties from `config` using the correct names from the `LevelConfig` type and alias them to the variable names used in this hook.
  const { size, decoys: decoyCount, teleporters: teleporterCount, keys: keyCount, crumblingFloors: crumblingFloorCount, shadowMaze: isShadow = false } = config;
  
  const [maze, setMaze] = useState<MazeGrid>([]);
  const [playerPos, setPlayerPos] = useState<PlayerPosition>({ x: 0, y: 0 });
  const [goalPos, setGoalPos] = useState<PlayerPosition>({ x: size - 1, y: size - 1 });
  const [decoys, setDecoys] = useState<PlayerPosition[]>([]);
  const [teleporters, setTeleporters] = useState<Teleporter[]>([]);
  const [keyPos, setKeyPos] = useState<PlayerPosition | null>(null);
  const [door, setDoor] = useState<Door | null>(null);
  const [crumblingFloors, setCrumblingFloors] = useState<PlayerPosition[]>([]);

  useEffect(() => {
    const grid: MazeGrid = Array.from({ length: size }, (_, y) =>
      Array.from({ length: size }, (_, x) => ({
        x, y,
        walls: { top: true, right: true, bottom: true, left: true },
        visited: false,
      }))
    );
      
    if (isShadow) {
        setMaze(grid);
        return;
    }

    const path: PlayerPosition[] = [];
    const carvePassagesFrom = (cx: number, cy: number) => {
      path.push({x: cx, y: cy});
      const directions = [
        { x: 0, y: -1, wall: 'top', opposite: 'bottom' }, { x: 1, y: 0, wall: 'right', opposite: 'left' },
        { x: 0, y: 1, wall: 'bottom', opposite: 'top' }, { x: -1, y: 0, wall: 'left', opposite: 'right' },
      ].sort(() => Math.random() - 0.5) as {x:number, y:number, wall: 'top'|'right'|'bottom'|'left', opposite: 'top'|'right'|'bottom'|'left'}[];

      for (const { x, y, wall, opposite } of directions) {
        const nx = cx + x;
        const ny = cy + y;

        if (ny >= 0 && ny < size && nx >= 0 && nx < size && !grid[ny][nx].visited) {
          grid[cy][cx].visited = true;
          grid[ny][nx].visited = true;
          grid[cy][cx].walls[wall] = false;
          grid[ny][nx].walls[opposite] = false;
          carvePassagesFrom(nx, ny);
        }
      }
    };
    
    carvePassagesFrom(0, 0);

    const emptyCells: PlayerPosition[] = [];
    for(let y = 0; y < size; y++) {
        for(let x = 0; x < size; x++) {
            if (!((x === 0 && y === 0) || (x === size - 1 && y === size - 1))) {
                emptyCells.push({x, y});
            }
        }
    }
    emptyCells.sort(() => Math.random() - 0.5);

    if (keyCount > 0) {
        setKeyPos(emptyCells.pop() || null);
        // Find a wall on the path to be a door
        if (path.length > 2) {
            const doorCellIndex = Math.floor(path.length / 2) + Math.floor(Math.random() * (path.length / 3));
            const doorCell = path[doorCellIndex];
            const prevCell = path[doorCellIndex - 1];
            let wallSide: 'top' | 'right' | 'bottom' | 'left' = 'top';
            if (prevCell.x < doorCell.x) wallSide = 'left';
            if (prevCell.x > doorCell.x) wallSide = 'right';
            if (prevCell.y < doorCell.y) wallSide = 'top';
            if (prevCell.y > doorCell.y) wallSide = 'bottom';
            setDoor({ x: doorCell.x, y: doorCell.y, wall: wallSide });
            grid[doorCell.y][doorCell.x].walls[wallSide] = true; // Add back the wall for the door
        }
    }

    setDecoys(emptyCells.splice(0, decoyCount));
    
    const tempTeleporters: Teleporter[] = [];
    for (let i = 0; i < teleporterCount && emptyCells.length >= 2; i++) {
        const from = emptyCells.pop()!;
        const to = emptyCells.pop()!;
        tempTeleporters.push({ from, to });
    }
    setTeleporters(tempTeleporters);
    
    setCrumblingFloors(emptyCells.splice(0, crumblingFloorCount));

    setMaze(grid);
    setPlayerPos({ x: 0, y: 0 });
    setGoalPos({ x: size - 1, y: size - 1 });
  }, [size, decoyCount, teleporterCount, keyCount, crumblingFloorCount, isShadow]);

  return { maze, playerPos, setPlayerPos, goalPos, decoys, teleporters, keyPos, door, crumblingFloors };
};

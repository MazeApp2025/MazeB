
import React, { useRef, useEffect, useState, useCallback } from 'react';
import { MazeGrid, PlayerPosition, LevelConfig, GameMode, GameData } from '../types';
import { useMazeGenerator } from '../hooks/useMazeGenerator';
import { useGameSounds } from '../hooks/useGameSounds';
import { usePlayerMovement } from '../hooks/usePlayerMovement';
import { MAZE_PREVIEW_TIME, SHADOW_MAZE_TIME, TIME_ATTACK_SECONDS, TIME_ATTACK_LEVEL_BONUS_SECONDS } from '../constants';
import { addLeaderboardEntry } from '../services/storageService';

interface MazeProps {
  levelConfig: LevelConfig;
  isAccessibilityMode: boolean;
  onLevelComplete: (timeTaken: number) => void;
  onLifeLost: () => void;
  gameMode: GameMode;
  onGameOver: () => void;
  setGameData: React.Dispatch<React.SetStateAction<GameData>>;
}

const Maze: React.FC<MazeProps> = ({ levelConfig, isAccessibilityMode, onLevelComplete, onLifeLost, gameMode, onGameOver, setGameData }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { maze, playerPos, goalPos, decoys, teleporters, setPlayerPos, keyPos, door, crumblingFloors } = useMazeGenerator(levelConfig);
  
  const [visualPlayerPos, setVisualPlayerPos] = useState({ x: playerPos.x, y: playerPos.y });
  const [isMazeVisible, setIsMazeVisible] = useState(true);
  const [isFrozen, setIsFrozen] = useState(true);
  const [startTime, setStartTime] = useState<number>(0);
  const [showShadow, setShowShadow] = useState(false);
  const [hasKey, setHasKey] = useState(false);
  const [crumbled, setCrumbled] = useState<Set<string>>(new Set());
  const [timer, setTimer] = useState(TIME_ATTACK_SECONDS);

  const gameSounds = useGameSounds();
  const animationFrameId = useRef<number>();

  const drawMaze = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !maze) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const styles = getComputedStyle(document.body);
    const wallColor = styles.getPropertyValue('--wall-color');
    const playerColor = styles.getPropertyValue('--player-color');
    const goalColor = styles.getPropertyValue('--goal-color');
    const decoyColor = styles.getPropertyValue('--decoy-color');
    const teleporterColor = styles.getPropertyValue('--teleporter-color');
    const keyColor = styles.getPropertyValue('--key-color');
    const doorColor = styles.getPropertyValue('--door-color');
    const crumbFloorColor = styles.getPropertyValue('--crumb-floor-color');

    const { width, height } = canvas;
    const cellSize = Math.min(width, height) / levelConfig.size;
    
    ctx.clearRect(0, 0, width, height);

    // Animate player position
    const targetX = playerPos.x * cellSize + cellSize / 2;
    const targetY = playerPos.y * cellSize + cellSize / 2;
    const currentX = visualPlayerPos.x * cellSize + cellSize / 2;
    const currentY = visualPlayerPos.y * cellSize + cellSize / 2;
    const newVisualX = currentX + (targetX - currentX) * 0.3;
    const newVisualY = currentY + (targetY - currentY) * 0.3;
    setVisualPlayerPos({x: newVisualX / cellSize - 0.5, y: newVisualY / cellSize - 0.5});
    
    // Draw crumbling floors
    crumblingFloors.forEach(pos => {
        if (!crumbled.has(`${pos.x},${pos.y}`)) {
            const x = pos.x * cellSize;
            const y = pos.y * cellSize;
            ctx.fillStyle = crumbFloorColor;
            ctx.fillRect(x, y, cellSize, cellSize);
        }
    });

    // Draw grid
    maze.forEach(row => {
      row.forEach(cell => {
        const x = cell.x * cellSize;
        const y = cell.y * cellSize;
        ctx.strokeStyle = wallColor;
        ctx.lineWidth = 2;
        
        if(isMazeVisible) {
            if (cell.walls.top && !(door && door.x === cell.x && door.y === cell.y && door.wall === 'top')) {
              ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + cellSize, y); ctx.stroke();
            }
            if (cell.walls.right && !(door && door.x === cell.x && door.y === cell.y && door.wall === 'right')) {
              ctx.beginPath(); ctx.moveTo(x + cellSize, y); ctx.lineTo(x + cellSize, y + cellSize); ctx.stroke();
            }
            if (cell.walls.bottom && !(door && door.x === cell.x && door.y === cell.y && door.wall === 'bottom')) {
              ctx.beginPath(); ctx.moveTo(x + cellSize, y + cellSize); ctx.lineTo(x, y + cellSize); ctx.stroke();
            }
            if (cell.walls.left && !(door && door.x === cell.x && door.y === cell.y && door.wall === 'left')) {
              ctx.beginPath(); ctx.moveTo(x, y + cellSize); ctx.lineTo(x, y); ctx.stroke();
            }
        }
      });
    });

    // Draw Door
    if (door && isMazeVisible) {
        ctx.strokeStyle = doorColor;
        ctx.lineWidth = hasKey ? 4 : 2;
        ctx.setLineDash(hasKey ? [] : [5, 5]);
        const x = door.x * cellSize;
        const y = door.y * cellSize;
        ctx.beginPath();
        if (door.wall === 'top') { ctx.moveTo(x, y); ctx.lineTo(x + cellSize, y); }
        if (door.wall === 'right') { ctx.moveTo(x + cellSize, y); ctx.lineTo(x + cellSize, y + cellSize); }
        if (door.wall === 'bottom') { ctx.moveTo(x + cellSize, y + cellSize); ctx.lineTo(x, y + cellSize); }
        if (door.wall === 'left') { ctx.moveTo(x, y + cellSize); ctx.lineTo(x, y); }
        ctx.stroke();
        ctx.setLineDash([]);
    }

    // Draw Key
    if (keyPos && !hasKey) {
        ctx.fillStyle = keyColor;
        ctx.shadowColor = keyColor;
        ctx.shadowBlur = 10;
        ctx.fillRect(keyPos.x * cellSize + cellSize / 3, keyPos.y * cellSize + cellSize / 3, cellSize / 3, cellSize / 3);
    }

    // Draw Goal, Decoys, Teleporters
    const drawFeature = (pos: PlayerPosition, color: string, type: 'rect' | 'arc') => {
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 10;
        if (type === 'rect') {
            ctx.fillRect(pos.x * cellSize + cellSize / 4, pos.y * cellSize + cellSize / 4, cellSize / 2, cellSize / 2);
        } else {
            ctx.beginPath();
            ctx.arc(pos.x * cellSize + cellSize / 2, pos.y * cellSize + cellSize / 2, cellSize / 4, 0, Math.PI * 2);
            ctx.fill();
        }
    };
    drawFeature(goalPos, goalColor, 'rect');
    decoys.forEach(d => drawFeature(d, decoyColor, 'rect'));
    teleporters.forEach(t => drawFeature(t.from, teleporterColor, 'arc'));
    
    // Draw Player
    ctx.fillStyle = playerColor;
    ctx.shadowColor = playerColor;
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.arc(newVisualX, newVisualY, cellSize / 3, 0, 2 * Math.PI);
    ctx.fill();

    ctx.shadowBlur = 0;
    animationFrameId.current = requestAnimationFrame(drawMaze);
  }, [maze, playerPos, visualPlayerPos, goalPos, decoys, teleporters, levelConfig.size, isMazeVisible, door, hasKey, keyPos, crumbled, crumblingFloors]);
  
  useEffect(() => {
    setVisualPlayerPos({ x: playerPos.x, y: playerPos.y });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playerPos]);

  useEffect(() => {
    animationFrameId.current = requestAnimationFrame(drawMaze);
    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [drawMaze]);

  useEffect(() => {
    if (gameMode === GameMode.TimeAttack) {
        const interval = setInterval(() => {
            setTimer(t => {
                if (t <= 1) {
                    clearInterval(interval);
                    addLeaderboardEntry({ mode: GameMode.TimeAttack, score: 0, date: new Date().toISOString() });
                    onGameOver();
                    return 0;
                }
                return t - 1;
            });
        }, 1000);
        return () => clearInterval(interval);
    }
  }, [gameMode, onGameOver]);

  useEffect(() => {
    if (isAccessibilityMode) {
      setIsMazeVisible(false);
      setIsFrozen(false);
      setStartTime(Date.now());
    } else {
      setTimeout(() => {
        setIsMazeVisible(false);
        setIsFrozen(false);
        setStartTime(Date.now());
      }, MAZE_PREVIEW_TIME);
    }
  }, [isAccessibilityMode]);

  const handleMove = (newPos: PlayerPosition) => {
    if (!maze || maze.length === 0) return;
    const currentCell = maze[playerPos.y][playerPos.x];
    let canMove = false;
    if (newPos.x > playerPos.x && !currentCell.walls.right) canMove = true;
    if (newPos.x < playerPos.x && !currentCell.walls.left) canMove = true;
    if (newPos.y > playerPos.y && !currentCell.walls.bottom) canMove = true;
    if (newPos.y < playerPos.y && !currentCell.walls.top) canMove = true;

    // Check for door
    if (door && hasKey) {
        if (door.x === playerPos.x && door.y === playerPos.y) {
            if (door.wall === 'right' && newPos.x > playerPos.x) canMove = true;
            if (door.wall === 'left' && newPos.x < playerPos.x) canMove = true;
            if (door.wall === 'bottom' && newPos.y > playerPos.y) canMove = true;
            if (door.wall === 'top' && newPos.y < playerPos.y) canMove = true;
        }
    }

    if (canMove) {
        let finalPos = newPos;

        const teleporter = teleporters.find(t => t.from.x === newPos.x && t.from.y === newPos.y);
        if (teleporter) {
            finalPos = teleporter.to;
            gameSounds.playSuccess();
        }
        
        const isCrumbling = crumblingFloors.some(c => c.x === finalPos.x && c.y === finalPos.y);
        if (isCrumbling && crumbled.has(`${finalPos.x},${finalPos.y}`)) {
             gameSounds.playThud();
             onLifeLost();
             return;
        }
        if(isCrumbling) {
            setCrumbled(prev => new Set(prev).add(`${finalPos.x},${finalPos.y}`));
        }


        setPlayerPos(finalPos);
      
        if (isAccessibilityMode) {
            const dist = Math.abs(finalPos.x - goalPos.x) + Math.abs(finalPos.y - goalPos.y);
            if (dist < 3) gameSounds.playChime();
            else gameSounds.playBeep();
        }
    } else {
      gameSounds.playThud();
    }
  };

  usePlayerMovement(handleMove, isFrozen, playerPos);

  useEffect(() => {
    if (isFrozen) return;

    // Key pickup
    if (keyPos && !hasKey && playerPos.x === keyPos.x && playerPos.y === keyPos.y) {
        setHasKey(true);
        gameSounds.playSuccess();
    }

    // Goal reached
    if (playerPos.x === goalPos.x && playerPos.y === goalPos.y) {
      setIsFrozen(true);
      gameSounds.playSuccess();
      const timeTaken = Date.now() - startTime;
      
      if (gameMode === GameMode.TimeAttack) {
          setTimer(t => t + TIME_ATTACK_LEVEL_BONUS_SECONDS);
      }
      
      setTimeout(() => onLevelComplete(timeTaken), 500);
    }
    
    // Decoy hit
    decoys.forEach(decoy => {
        if(playerPos.x === decoy.x && playerPos.y === decoy.y) {
            setIsFrozen(true);
            gameSounds.playThud();
            onLifeLost();
        }
    });
  }, [playerPos, goalPos, decoys, isFrozen, onLevelComplete, onLifeLost, startTime, gameSounds, hasKey, keyPos, gameMode]);

  return (
    <div className="relative w-full aspect-square max-w-xl mx-auto border-2" style={{borderColor: 'var(--primary-glow-color)', boxShadow: '0 0 20px var(--primary-glow-color)'}}>
      <canvas ref={canvasRef} width="800" height="800" className="w-full h-full"></canvas>
      {isFrozen && !isAccessibilityMode && isMazeVisible && !showShadow &&
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <h2 className="text-4xl font-bold text-white glow animate-pulse">Memorize...</h2>
        </div>
      }
      {gameMode === GameMode.TimeAttack && !isFrozen && (
          <div className="absolute top-2 right-2 bg-black/50 p-2 rounded">
              <span className="text-2xl font-bold glow">{timer}s</span>
          </div>
      )}
    </div>
  );
};

export default Maze;

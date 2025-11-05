import React, { useRef, useEffect, useState, useCallback } from 'react';
import { MazeGrid, PlayerPosition, LevelConfig, GameMode, GameData } from '../types';
import { useMazeGenerator } from '../hooks/useMazeGenerator';
import { useGameSounds } from '../hooks/useGameSounds';
import { usePlayerMovement } from '../hooks/usePlayerMovement';
import { MAZE_PREVIEW_TIME, TIME_ATTACK_SECONDS, TIME_ATTACK_LEVEL_BONUS_SECONDS } from '../constants';
import { addLeaderboardEntry } from '../services/storageService';
import NavigationControls from './NavigationControls';

interface MazeProps {
  levelConfig: LevelConfig;
  isAccessibilityMode: boolean;
  onLevelComplete: (timeTaken: number) => void;
  onLifeLost: () => void;
  lives: number;
  gameMode: GameMode;
  onGameOver: () => void;
  setGameData: React.Dispatch<React.SetStateAction<GameData>>;
}

const Maze: React.FC<MazeProps> = ({ levelConfig, isAccessibilityMode, onLevelComplete, onLifeLost, lives, gameMode, onGameOver, setGameData }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { maze, playerPos, goalPos, decoys, teleporters, setPlayerPos, keyPos, door, crumblingFloors } = useMazeGenerator(levelConfig);
  
  const [isMazeVisible, setIsMazeVisible] = useState(true);
  const [isFrozen, setIsFrozen] = useState(true);
  const [startTime, setStartTime] = useState<number>(0);
  const [hasKey, setHasKey] = useState(false);
  const [crumbled, setCrumbled] = useState<Set<string>>(new Set());
  const [timer, setTimer] = useState(TIME_ATTACK_SECONDS);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  const [isAnimating, setIsAnimating] = useState(false);
  const animationState = useRef<{ startPos: PlayerPosition, endPos: PlayerPosition, startTime: number, duration: number } | null>(null);

  // Fix: Pass the isAccessibilityMode prop to the useGameSounds hook to resolve the "Expected 1 arguments, but got 0" error.
  const gameSounds = useGameSounds(isAccessibilityMode);
  const animationFrameId = useRef<number>();
  
  useEffect(() => {
    setIsTouchDevice('ontouchstart' in window);
  }, []);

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
    let playerDrawX, playerDrawY;

    if (isAnimating && animationState.current) {
        const { startPos, endPos, startTime, duration } = animationState.current;
        const elapsedTime = performance.now() - startTime;
        const progress = Math.min(elapsedTime / duration, 1);

        const interpX = startPos.x + (endPos.x - startPos.x) * progress;
        const interpY = startPos.y + (endPos.y - startPos.y) * progress;
        
        playerDrawX = interpX * cellSize + cellSize / 2;
        playerDrawY = interpY * cellSize + cellSize / 2;

        if (progress >= 1) {
            setIsAnimating(false);
            setPlayerPos(endPos);
            animationState.current = null;
        }
    } else {
        playerDrawX = playerPos.x * cellSize + cellSize / 2;
        playerDrawY = playerPos.y * cellSize + cellSize / 2;
    }
    
    ctx.fillStyle = playerColor;
    ctx.shadowColor = playerColor;
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.arc(playerDrawX, playerDrawY, cellSize / 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    
    animationFrameId.current = requestAnimationFrame(drawMaze);
  }, [maze, playerPos, goalPos, decoys, teleporters, levelConfig.size, isMazeVisible, door, hasKey, keyPos, crumbled, crumblingFloors, isAnimating, setPlayerPos]);
  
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
    if (!maze || maze.length === 0 || isAnimating || isFrozen) return;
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
        const isCrumbling = crumblingFloors.some(c => c.x === newPos.x && c.y === newPos.y);
        if (isCrumbling && crumbled.has(`${newPos.x},${newPos.y}`)) {
             gameSounds.playThud();
             onLifeLost();
             return;
        }

        let finalPos = newPos;
        const teleporter = teleporters.find(t => t.from.x === newPos.x && t.from.y === newPos.y);
        if (teleporter) {
            finalPos = teleporter.to;
            gameSounds.playSuccess();
        }
        
        animationState.current = {
            startPos: playerPos,
            endPos: finalPos,
            startTime: performance.now(),
            duration: 150,
        };
        setIsAnimating(true);
    } else {
      switch (gameMode) {
        case GameMode.Classic:
          gameSounds.playStrongThud();
          break;
        case GameMode.TimeAttack:
          gameSounds.playUrgentThud();
          break;
        default:
          gameSounds.playThud();
          break;
      }
      
      onLifeLost();
    }
  };
  
  const handleNavButtonClick = (direction: 'up' | 'down' | 'left' | 'right') => {
      if (isAnimating || isFrozen) return;
      let { x, y } = playerPos;
      switch (direction) {
          case 'up': y--; break;
          case 'down': y++; break;
          case 'left': x--; break;
          case 'right': x++; break;
      }
      handleMove({x, y});
  };

  usePlayerMovement(handleMove, isFrozen || isAnimating, playerPos);

  useEffect(() => {
    if (isFrozen || isAnimating) return;

    const isCrumbling = crumblingFloors.some(c => c.x === playerPos.x && c.y === playerPos.y);
    if(isCrumbling) {
        setCrumbled(prev => new Set(prev).add(`${playerPos.x},${playerPos.y}`));
    }

    // Key pickup
    if (keyPos && !hasKey && playerPos.x === keyPos.x && playerPos.y === keyPos.y) {
        setHasKey(true);
        gameSounds.playKeyPickup();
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
            gameSounds.playThud();
            if (gameMode !== GameMode.Endless) {
                setIsFrozen(true);
                onLifeLost();
            }
        }
    });
  }, [playerPos, goalPos, decoys, isFrozen, onLevelComplete, onLifeLost, startTime, gameSounds, hasKey, keyPos, gameMode, crumblingFloors, isAnimating]);

  return (
    <div className="relative w-full aspect-square max-w-xl mx-auto border-2" style={{borderColor: 'var(--primary-glow-color)', boxShadow: '0 0 20px var(--primary-glow-color)'}}>
      <canvas ref={canvasRef} width="800" height="800" className="w-full h-full"></canvas>
      {isFrozen && !isAccessibilityMode && isMazeVisible &&
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center pointer-events-none">
            <h2 className="text-4xl font-bold text-white glow animate-pulse">Memorize...</h2>
        </div>
      }
      {gameMode === GameMode.TimeAttack && !isFrozen && (
          <div className="absolute top-2 right-2 bg-black/50 p-2 rounded">
              <span className="text-2xl font-bold glow">{timer}s</span>
          </div>
      )}
      {isTouchDevice && !isFrozen && <NavigationControls onMove={handleNavButtonClick} />}
    </div>
  );
};

export default Maze;
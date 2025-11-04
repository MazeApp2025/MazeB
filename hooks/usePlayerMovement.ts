import { useEffect, useRef } from 'react';
import type { PlayerPosition } from '../types';

/**
 * Custom hook to handle player movement via keyboard arrow keys and touch swipes.
 * @param onMove A callback function that receives the new potential position.
 * @param isFrozen A boolean to disable movement.
 * @param currentPos The player's current position.
 */
// FIX: Added currentPos parameter to calculate the next position.
export const usePlayerMovement = (onMove: (newPos: PlayerPosition) => void, isFrozen: boolean, currentPos: PlayerPosition) => {
  const touchStartRef = useRef<{ x: number, y: number } | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isFrozen) return;

      // FIX: The onMove callback expects a PlayerPosition object, not a function.
      // We now use currentPos to calculate the new position and pass it to onMove.
      let { x, y } = currentPos;
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
          y -= 1;
          break;
        case 'ArrowDown':
        case 's':
          y += 1;
          break;
        case 'ArrowLeft':
        case 'a':
          x -= 1;
          break;
        case 'ArrowRight':
        case 'd':
          x += 1;
          break;
        default:
          return; // No change
      }
      onMove({ x, y });
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (isFrozen) return;
      touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (isFrozen || !touchStartRef.current) return;
      
      const touchEnd = { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY };
      const dx = touchEnd.x - touchStartRef.current.x;
      const dy = touchEnd.y - touchStartRef.current.y;
      
      if (Math.abs(dx) > 30 || Math.abs(dy) > 30) { // Threshold to prevent accidental swipes
        // FIX: The onMove callback expects a PlayerPosition object, not a function.
        // We now use currentPos to calculate the new position and pass it to onMove.
        let { x, y } = currentPos;
        if (Math.abs(dx) > Math.abs(dy)) { // Horizontal swipe
          if (dx > 0) x += 1; // Right
          else x -= 1; // Left
        } else { // Vertical swipe
          if (dy > 0) y += 1; // Down
          else y -= 1; // Up
        }
        onMove({ x, y });
      }

      touchStartRef.current = null;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('touchstart', handleTouchStart);
    window.addEventListener('touchend', handleTouchEnd);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  // FIX: Added currentPos to dependency array to ensure the correct position is used for movement calculations.
  }, [onMove, isFrozen, currentPos]);
};

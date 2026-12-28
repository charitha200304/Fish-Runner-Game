import { useEffect, useRef } from 'react';
import { useGameStore } from '../store/useGameStore';
import { LANE_X } from './config';

const SWIPE_THRESHOLD_PX = 30;
const CENTER_LANE = Math.floor(LANE_X.length / 2);

export function useRunnerControls() {
  const controls = useRef({ targetLane: CENTER_LANE, jumpQueued: false });

  useEffect(() => {
    const shiftLane = (direction) => {
      const next = controls.current.targetLane + direction;
      controls.current.targetLane = Math.min(LANE_X.length - 1, Math.max(0, next));
    };
    const queueJump = () => { controls.current.jumpQueued = true; };
    const inputBlocked = () => useGameStore.getState().puzzleOpen;

    const onKeyDown = (event) => {
      if (inputBlocked()) return;
      switch (event.code) {
        case 'ArrowLeft': case 'KeyA': shiftLane(-1); break;
        case 'ArrowRight': case 'KeyD': shiftLane(1); break;
        case 'ArrowUp': case 'KeyW': case 'Space': event.preventDefault(); queueJump(); break;
        default:
      }
    };

    let touchStart = null;
    const onTouchStart = (event) => {
      touchStart = { x: event.touches[0].clientX, y: event.touches[0].clientY };
    };
    const onTouchEnd = (event) => {
      if (!touchStart || inputBlocked()) return;
      const dx = event.changedTouches[0].clientX - touchStart.x;
      const dy = event.changedTouches[0].clientY - touchStart.y;
      touchStart = null;
      if (Math.abs(dx) > Math.abs(dy)) {
        if (Math.abs(dx) > SWIPE_THRESHOLD_PX) shiftLane(dx > 0 ? 1 : -1);
      } else if (dy < -SWIPE_THRESHOLD_PX) {
        queueJump();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, []);

  return controls;
}

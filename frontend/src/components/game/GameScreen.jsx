import { useGameStore } from '../../store/useGameStore';
import RunnerScene from '../../game/RunnerScene';
import GameHud from './GameHud';
import FishPuzzleModal from './FishPuzzleModal';

export default function GameScreen() {
  const puzzleOpen = useGameStore((s) => s.puzzleOpen);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-slate-950">
      <RunnerScene paused={puzzleOpen} />
      <GameHud />
      {puzzleOpen && <FishPuzzleModal />}
    </div>
  );
}

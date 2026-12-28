import { useEffect, useRef, useState } from 'react';
import { gameService } from '../../services/gameService';
import { calculateScore, useGameStore } from '../../store/useGameStore';
import Button from '../ui/Button';

const SAVE_MESSAGES = {
  saving: 'Saving your score…',
  saved: 'Score saved to the leaderboard.',
  failed: 'Your score could not be saved.',
};

function Stat({ label, value }) {
  return (
    <div className="rounded-2xl bg-white/5 p-4">
      <p className="text-xs text-slate-400">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
    </div>
  );
}

export default function GameOver() {
  const run = useGameStore((s) => s.run);
  const startRun = useGameStore((s) => s.startRun);
  const goToDashboard = useGameStore((s) => s.goToDashboard);
  const [saveState, setSaveState] = useState('saving');
  const alreadySubmitted = useRef(false);
  const finalScore = calculateScore(run);

  useEffect(() => {
    if (alreadySubmitted.current) return;
    alreadySubmitted.current = true;
    gameService
      .submitScore({ score: finalScore, distance: run.distance, puzzlesSolved: run.puzzlesSolved })
      .then(() => setSaveState('saved'))
      .catch(() => setSaveState('failed'));
  }, [finalScore, run.distance, run.puzzlesSolved]);

  return (
    <main className="grid min-h-screen place-items-center p-4">
      <section className="glass-card w-full max-w-md p-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight">Game over</h1>
        <p className="mt-4 text-6xl font-bold tabular-nums text-cyan-300">{finalScore}</p>
        <p className="text-sm text-slate-400">final score</p>

        <div className="mt-6 grid grid-cols-3 gap-3 text-left">
          <Stat label="Distance" value={`${run.distance} m`} />
          <Stat label="Pearls" value={run.pearls} />
          <Stat label="Puzzles" value={run.puzzlesSolved} />
        </div>

        <p role="status" className="mt-4 text-xs text-slate-400">{SAVE_MESSAGES[saveState]}</p>

        <div className="mt-6 flex gap-3">
          <Button onClick={startRun} className="flex-1">Play again</Button>
          <Button variant="glass" onClick={goToDashboard} className="flex-1">Main menu</Button>
        </div>
      </section>
    </main>
  );
}

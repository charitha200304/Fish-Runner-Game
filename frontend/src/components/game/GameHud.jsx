import { calculateScore, useGameStore } from '../../store/useGameStore';

function Stat({ label, value }) {
  return (
    <div>
      <p className="text-xs text-slate-400">{label}</p>
      <p className="text-lg font-semibold tabular-nums">{value}</p>
    </div>
  );
}

export default function GameHud() {
  const run = useGameStore((s) => s.run);

  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-4 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="glass-card px-5 py-3">
          <p className="text-xs text-slate-400">Score</p>
          <p className="text-3xl font-bold tabular-nums text-cyan-300">{calculateScore(run)}</p>
        </div>
        <div className="glass-card flex gap-6 px-5 py-3">
          <Stat label="Distance" value={`${run.distance} m`} />
          <Stat label="Pearls" value={run.pearls} />
          <Stat label="Puzzles" value={run.puzzlesSolved} />
        </div>
      </div>

      <p className="mx-auto rounded-full bg-slate-950/50 px-4 py-1.5 text-xs text-slate-300 backdrop-blur">
        Arrow keys switch lanes. Space jumps. On touch, swipe.
      </p>
    </div>
  );
}

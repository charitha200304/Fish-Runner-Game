import { useState } from 'react';
import { useFishPuzzle } from '../../hooks/useFishPuzzle';
import { useGameStore } from '../../store/useGameStore';
import Button from '../ui/Button';
import ModalShell from '../ui/ModalShell';

const VERDICTS = {
  correct: { text: 'Correct. Back in the water.', style: 'text-emerald-300' },
  wrong: { text: 'Wrong count. Your run ends here.', style: 'text-rose-300' },
};

export default function FishPuzzleModal() {
  const resolvePuzzle = useGameStore((s) => s.resolvePuzzle);
  const { puzzle, status, error, reload, submitAnswer } = useFishPuzzle(resolvePuzzle);
  const [answer, setAnswer] = useState('');

  const inputLocked = status !== 'ready';
  const verdict = VERDICTS[status];

  const handleSubmit = (event) => {
    event.preventDefault();
    if (answer.trim()) submitAnswer(answer);
  };

  return (
    <ModalShell title="Fish puzzle">
      <h2 className="text-xl font-semibold">You hit a fin</h2>
      <p className="mt-1 text-sm text-slate-300">How many fish are in the picture? Answer correctly to keep running.</p>

      <div className="mt-4 grid aspect-video place-items-center overflow-hidden rounded-2xl bg-slate-900/70">
        {status === 'loading' && <p className="text-sm text-slate-400">Loading puzzle…</p>}
        {puzzle && status !== 'loading' && status !== 'error' && (
          <img src={puzzle.imageUrl} alt="Fish puzzle" className="h-full w-full object-contain" />
        )}
        {status === 'error' && <p className="px-4 text-center text-sm text-rose-300">{error}</p>}
      </div>

      {status === 'error' ? (
        <Button onClick={reload} className="mt-4 w-full">Try another puzzle</Button>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 flex gap-3">
          <input
            className="input-field"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={3}
            placeholder="Your answer"
            aria-label="Number of fish"
            value={answer}
            onChange={(event) => setAnswer(event.target.value.replace(/\D/g, ''))}
            disabled={inputLocked}
            autoFocus
          />
          <Button type="submit" disabled={inputLocked || !answer}>
            {status === 'checking' ? 'Checking…' : 'Submit'}
          </Button>
        </form>
      )}

      {verdict && <p role="status" className={`mt-3 text-sm font-medium ${verdict.style}`}>{verdict.text}</p>}
    </ModalShell>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { gameService } from '../services/gameService';

const FEEDBACK_DELAY_MS = 800;

export function useFishPuzzle(onResolved) {
  const [puzzle, setPuzzle] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    gameService
      .fetchPuzzle()
      .then((loaded) => {
        if (cancelled) return;
        setPuzzle(loaded);
        setStatus('ready');
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message);
        setStatus('error');
      });
    return () => { cancelled = true; };
  }, [attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  const submitAnswer = useCallback(
    async (answer) => {
      setStatus('checking');
      try {
        const { correct } = await gameService.checkAnswer(puzzle.puzzleId, answer);
        setStatus(correct ? 'correct' : 'wrong');
        setTimeout(() => onResolved(correct), FEEDBACK_DELAY_MS);
      } catch (err) {
        setError(err.message);
        setStatus('error');
      }
    },
    [puzzle, onResolved]
  );

  return { puzzle, status, error, reload, submitAnswer };
}

import { useEffect, useState } from 'react';
import { gameService } from '../../services/gameService';
import Button from '../ui/Button';
import ModalShell from '../ui/ModalShell';

export default function LeaderboardModal({ onClose }) {
  const [entries, setEntries] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    gameService.fetchLeaderboard().then(setEntries).catch((err) => setError(err.message));
  }, []);

  return (
    <ModalShell title="Leaderboard" onClose={onClose}>
      <h2 className="text-xl font-semibold">Top runs</h2>

      <div className="mt-4 min-h-24">
        {error && <p className="text-sm text-rose-300">{error}</p>}
        {!error && entries === null && <p className="text-sm text-slate-400">Loading scores…</p>}
        {entries?.length === 0 && <p className="text-sm text-slate-400">No runs yet. Be the first on the board.</p>}
        {entries?.length > 0 && (
          <ol className="space-y-2">
            {entries.map((entry, index) => (
              <li key={`${entry.displayName}-${index}`}
                className="flex items-center gap-3 rounded-xl bg-white/5 px-4 py-2.5 text-sm">
                <span className="w-6 text-slate-400 tabular-nums">{index + 1}</span>
                <span className="flex-1 truncate">{entry.displayName}</span>
                <span className="text-slate-400 tabular-nums">{entry.distance} m</span>
                <span className="w-16 text-right font-semibold text-cyan-300 tabular-nums">{entry.score}</span>
              </li>
            ))}
          </ol>
        )}
      </div>

      <Button variant="glass" onClick={onClose} className="mt-5 w-full">Close</Button>
    </ModalShell>
  );
}

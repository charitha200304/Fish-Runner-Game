import { useState } from 'react';
import { authService } from '../../services/authService';
import { useGameStore } from '../../store/useGameStore';
import Button from '../ui/Button';
import LeaderboardModal from './LeaderboardModal';
import DashboardBackground3D from './DashboardBackground3D';

export default function Dashboard() {
  const user = useGameStore((s) => s.user);
  const startRun = useGameStore((s) => s.startRun);
  const signOut = useGameStore((s) => s.signOut);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);

  const handleLogout = () => {
    authService.logout();
    signOut();
  };

  return (
    <main className="relative min-h-screen overflow-hidden p-4 sm:p-8">
      <DashboardBackground3D />

      <div className="relative mx-auto flex min-h-[calc(100vh-4rem)] max-w-3xl flex-col justify-center gap-5">
        <header>
          <p className="text-sm text-slate-400">Welcome back</p>
          <h1 className="text-4xl font-bold tracking-tight">{user.displayName}</h1>
        </header>

        <section className="glass-card p-8">
          <h2 className="text-2xl font-semibold">Ready for another run?</h2>
          <p className="mt-2 max-w-md text-sm text-slate-300">
            Swim as far as you can, collect pearls and dodge the fins. Hit one and you must count the
            fish to keep going.
          </p>
          <Button onClick={startRun} className="mt-6 px-8 py-3.5 text-base">Play game</Button>
        </section>

        <div className="grid gap-5 sm:grid-cols-2">
          <section className="glass-card flex flex-col items-start gap-4 p-6">
            <div>
              <h2 className="text-lg font-semibold">Leaderboard</h2>
              <p className="mt-1 text-sm text-slate-400">See the ten best runs so far.</p>
            </div>
            <Button variant="glass" onClick={() => setLeaderboardOpen(true)}>View leaderboard</Button>
          </section>

          <section className="glass-card flex flex-col items-start gap-4 p-6">
            <div>
              <h2 className="text-lg font-semibold">Signed in as</h2>
              <p className="mt-1 truncate text-sm text-slate-400">{user.email}</p>
            </div>
            <Button variant="danger" onClick={handleLogout}>Log out</Button>
          </section>
        </div>
      </div>

      {leaderboardOpen && <LeaderboardModal onClose={() => setLeaderboardOpen(false)} />}
    </main>
  );
}

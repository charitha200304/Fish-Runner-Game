import { useEffect } from 'react';
import { useGameStore } from './store/useGameStore';
import { authService } from './services/authService';
import { setSessionExpiredHandler } from './services/apiClient';
import LoginPage from './components/auth/LoginPage';
import Dashboard from './components/dashboard/Dashboard';
import GameScreen from './components/game/GameScreen';
import GameOver from './components/game/GameOver';

const SCREENS = {
  login: LoginPage,
  dashboard: Dashboard,
  playing: GameScreen,
  gameover: GameOver,
};

export default function App() {
  const screen = useGameStore((s) => s.screen);

  useEffect(() => {
    const { signIn, signOut, showLogin } = useGameStore.getState();
    setSessionExpiredHandler(signOut);
    authService.restoreSession().then((user) => (user ? signIn(user) : showLogin()));
  }, []);

  const Screen = SCREENS[screen];
  if (!Screen) {
    return (
      <div className="grid min-h-screen place-items-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-cyan-400/30 border-t-cyan-300" />
      </div>
    );
  }

  return (
    <div key={screen} className="animate-screen-in">
      <Screen />
    </div>
  );
}

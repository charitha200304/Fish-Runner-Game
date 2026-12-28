import { create } from 'zustand';

const PEARL_VALUE = 10;
const PUZZLE_BONUS = 50;

const emptyRun = () => ({ pearls: 0, distance: 0, puzzlesSolved: 0 });

export const calculateScore = ({ pearls, distance, puzzlesSolved }) =>
  distance + pearls * PEARL_VALUE + puzzlesSolved * PUZZLE_BONUS;

export const useGameStore = create((set) => ({
  screen: 'booting',
  user: null,
  run: emptyRun(),
  puzzleOpen: false,

  showLogin: () => set({ screen: 'login' }),
  signIn: (user) => set({ user, screen: 'dashboard' }),
  signOut: () => set({ user: null, screen: 'login', run: emptyRun(), puzzleOpen: false }),

  startRun: () => set({ screen: 'playing', run: emptyRun(), puzzleOpen: false }),
  goToDashboard: () => set({ screen: 'dashboard', run: emptyRun() }),

  collectPearl: () => set((s) => ({ run: { ...s.run, pearls: s.run.pearls + 1 } })),
  updateDistance: (distance) => set((s) => ({ run: { ...s.run, distance } })),

  openPuzzle: () => set({ puzzleOpen: true }),
  resolvePuzzle: (correct) =>
    set((s) =>
      correct
        ? { puzzleOpen: false, run: { ...s.run, puzzlesSolved: s.run.puzzlesSolved + 1 } }
        : { puzzleOpen: false, screen: 'gameover' }
    ),
}));

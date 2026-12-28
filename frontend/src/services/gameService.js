import { request } from './apiClient';

export const gameService = {
  fetchPuzzle: () => request('/game/puzzle'),

  checkAnswer: (puzzleId, answer) =>
    request('/game/puzzle/answer', { method: 'POST', body: { puzzleId, answer } }),

  submitScore: (result) => request('/scores', { method: 'POST', body: result }),

  fetchLeaderboard: () => request('/scores/leaderboard'),
};

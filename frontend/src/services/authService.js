import { request, tokenStorage } from './apiClient';

const startSession = ({ token, user }) => {
  tokenStorage.set(token);
  return user;
};

export const authService = {
  register: async ({ displayName, email, password }) =>
    startSession(await request('/auth/register', { method: 'POST', body: { displayName, email, password } })),

  login: async ({ email, password }) =>
    startSession(await request('/auth/login', { method: 'POST', body: { email, password } })),

  loginWithGoogle: async (accessToken) =>
    startSession(await request('/auth/google', { method: 'POST', body: { accessToken } })),

  restoreSession: async () => {
    if (!tokenStorage.get()) return null;
    try {
      return await request('/auth/me');
    } catch {
      tokenStorage.clear();
      return null;
    }
  },

  logout: () => tokenStorage.clear(),
};

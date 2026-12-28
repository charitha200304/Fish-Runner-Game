const TOKEN_KEY = 'fishrunner.token';

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

let onSessionExpired = () => {};
export const setSessionExpiredHandler = (handler) => { onSessionExpired = handler; };

export async function request(path, { method = 'GET', body } = {}) {
  const token = tokenStorage.get();
  const response = await fetch(`/api${path}`, {
    method,
    headers: {
      ...(body && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    if (response.status === 401 && token) onSessionExpired();
    const details = await response.json().catch(() => ({}));
    throw new ApiError(response.status, details.message || 'Something went wrong. Please try again.');
  }
  return response.status === 204 ? null : response.json().catch(() => null);
}

import { apiClient, responseData, TOKEN_KEY } from './apiClient.js';

const publicUser = (user) => ({
  ...user,
  role: user.role,
});

export const authService = {
  getToken() {
    try { return sessionStorage.getItem(TOKEN_KEY); } catch { return null; }
  },

  clearToken() {
    try { sessionStorage.removeItem(TOKEN_KEY); } catch { /* storage unavailable */ }
  },

  async register({ name, email, password,role}) {
    const data = responseData(await apiClient.post('/auth/register', { name, email, password,role }));
    return publicUser(data.user);
  },

  async login(email, password) {
    const data = responseData(await apiClient.post('/auth/login', { email: email.trim().toLowerCase(), password }));
    try { sessionStorage.setItem(TOKEN_KEY, data.token); }
    catch { throw new Error('This browser blocked storage, so the session could not be saved.'); }
    return publicUser(data.user);
  },

  async currentUser() {
    return publicUser(responseData(await apiClient.get('/auth/me')));
  },

  async logout() {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      this.clearToken();
    }
  },
};

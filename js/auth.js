// Authentication module — integrates with backend API
const Auth = {
  async register(name, email, password) {
    try {
      const res = await API.post('/auth/register', { name, email, password });
      return res;
    } catch (err) {
      return { success: false, message: 'Gagal terhubung ke server.' };
    }
  },

  async login(email, password) {
    try {
      const res = await API.post('/auth/login', { email, password });
      if (res.success) {
        // Store token + user info in session
        const session = { ...res.data.user, token: res.data.token };
        Storage.saveSession(session);
      }
      return res;
    } catch (err) {
      return { success: false, message: 'Gagal terhubung ke server.' };
    }
  },

  logout() {
    Storage.clearSession();
    Storage.clearCart();
    window.location.href = getBasePath() + 'pages/login.html';
  },

  isLoggedIn() {
    return !!Storage.getSession();
  },

  requireAuth() {
    if (!this.isLoggedIn()) {
      window.location.href = getBasePath() + 'pages/login.html';
      return false;
    }
    return true;
  },

  getCurrentUser() {
    return Storage.getSession();
  }
};

function getBasePath() {
  const path = window.location.pathname;
  if (path.includes('/pages/')) return '../';
  return '';
}

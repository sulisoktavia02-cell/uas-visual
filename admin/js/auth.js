const AdminAuth = {
  getSession() {
    return JSON.parse(localStorage.getItem('admin_session') || 'null');
  },
  requireAuth() {
    const session = this.getSession();
    if (!session || !session.token || session.role !== 'admin') {
      window.location.href = 'login.html';
      return false;
    }
    return true;
  },
  logout() {
    localStorage.removeItem('admin_session');
    window.location.href = 'login.html';
  }
};

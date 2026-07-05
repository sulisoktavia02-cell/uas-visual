// ─── API Helper ───────────────────────────────────────────────────────────────
const API = {
  getToken() {
    const session = JSON.parse(localStorage.getItem('admin_session') || 'null');
    return session ? session.token : null;
  },

  async request(method, endpoint, body = null, auth = true) {
    const headers = { 'Content-Type': 'application/json' };
    if (auth) {
      const token = this.getToken();
      if (token) headers['Authorization'] = `Bearer ${token}`;
    }

    const options = { method, headers };
    if (body) options.body = JSON.stringify(body);

    const response = await fetch(API_BASE_URL + endpoint, options);
    const data     = await response.json();

    if (response.status === 401) {
      localStorage.removeItem('admin_session');
      window.location.href = 'login.html';
      return;
    }

    return data;
  },

  get(endpoint)             { return this.request('GET',    endpoint); },
  post(endpoint, body)      { return this.request('POST',   endpoint, body); },
  put(endpoint, body)       { return this.request('PUT',    endpoint, body); },
  patch(endpoint, body)     { return this.request('PATCH',  endpoint, body); },
  delete(endpoint)          { return this.request('DELETE', endpoint); }
};

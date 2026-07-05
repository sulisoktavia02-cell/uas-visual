// ─── API Configuration ────────────────────────────────────────────────────────
// Change to Railway URL after deployment
const API_BASE_URL = 'https://backend-production-ed66.up.railway.app/api';

const API = {
  getToken() {
    const session = JSON.parse(localStorage.getItem('session') || 'null');
    return session ? session.token : null;
  },

  async request(method, endpoint, body = null, auth = false) {
    const headers = { 'Content-Type': 'application/json' };
    const token = this.getToken();
    if (auth && token) headers['Authorization'] = `Bearer ${token}`;

    const options = { method, headers };
    if (body) options.body = JSON.stringify(body);

    const response = await fetch(API_BASE_URL + endpoint, options);
    const data     = await response.json();

    if (response.status === 401) {
      Storage.clearSession();
      Storage.clearCart();
      window.location.href = getBasePath() + 'pages/login.html';
      return;
    }

    return data;
  },

  get(endpoint, auth = false)        { return this.request('GET',    endpoint, null, auth); },
  post(endpoint, body, auth = false)  { return this.request('POST',   endpoint, body, auth); },
  put(endpoint, body, auth = true)    { return this.request('PUT',    endpoint, body, auth); },
  patch(endpoint, body, auth = true)  { return this.request('PATCH',  endpoint, body, auth); },
  delete(endpoint, auth = true)       { return this.request('DELETE', endpoint, null, auth); }
};

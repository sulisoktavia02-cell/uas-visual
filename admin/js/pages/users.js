const UsersPage = {
  async render() {
    document.getElementById('page-title').textContent = 'Manajemen Pengguna';
    document.getElementById('page-content').innerHTML = `
      <div class="flex items-center gap-3 mb-5">
        <input type="text" id="user-search" placeholder="Cari nama / email..." class="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 w-64"/>
      </div>
      <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead class="bg-gray-50 dark:bg-gray-700/50">
              <tr class="text-left text-gray-500 dark:text-gray-400">
                <th class="px-4 py-3 font-semibold">ID</th>
                <th class="px-4 py-3 font-semibold">Nama</th>
                <th class="px-4 py-3 font-semibold">Email</th>
                <th class="px-4 py-3 font-semibold">Role</th>
                <th class="px-4 py-3 font-semibold">Bergabung</th>
              </tr>
            </thead>
            <tbody id="users-table-body">
              <tr><td colspan="5" class="text-center py-10 text-gray-400">Memuat...</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    `;

    await this.loadUsers();

    let timer;
    document.getElementById('user-search').addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(() => this.loadUsers(), 300);
    });
  },

  async loadUsers() {
    const search = document.getElementById('user-search')?.value || '';
    const body   = document.getElementById('users-table-body');
    if (!body) return;

    body.innerHTML = `<tr><td colspan="5" class="text-center py-10 text-gray-400">Memuat...</td></tr>`;

    try {
      const params = new URLSearchParams({ limit: 50 });
      if (search) params.append('search', search);

      const res = await API.get(`/admin/users?${params}`);
      if (!res.success) { Toast.show('Gagal memuat pengguna.', 'error'); return; }

      body.innerHTML = res.data.length === 0
        ? `<tr><td colspan="5" class="text-center py-10 text-gray-400">Tidak ada pengguna</td></tr>`
        : res.data.map(u => `
            <tr class="border-t border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/30">
              <td class="px-4 py-3 text-gray-500 dark:text-gray-400 text-xs">#${u.id}</td>
              <td class="px-4 py-3">
                <div class="flex items-center gap-2">
                  <div class="w-8 h-8 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-sm">${u.name.charAt(0).toUpperCase()}</div>
                  <span class="font-medium text-gray-800 dark:text-white">${u.name}</span>
                </div>
              </td>
              <td class="px-4 py-3 text-gray-600 dark:text-gray-300">${u.email}</td>
              <td class="px-4 py-3">
                <span class="text-xs px-2 py-1 rounded-full font-medium ${u.role === 'admin' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'}">${u.role}</span>
              </td>
              <td class="px-4 py-3 text-xs text-gray-500 dark:text-gray-400">
                ${new Date(u.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
              </td>
            </tr>`).join('');
    } catch (err) {
      Toast.show('Gagal memuat pengguna.', 'error');
    }
  }
};

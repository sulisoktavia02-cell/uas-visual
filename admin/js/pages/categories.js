const CategoriesPage = {
  async render() {
    document.getElementById('page-title').textContent = 'Manajemen Kategori';
    document.getElementById('page-content').innerHTML = `
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-5">
          <h2 class="font-bold text-gray-800 dark:text-white mb-4">Tambah Kategori</h2>
          <form id="add-cat-form" class="flex gap-3">
            <input type="text" id="cat-name" placeholder="Nama kategori baru..." required
              class="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"/>
            <button type="submit" class="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-4 py-2.5 rounded-xl transition-colors text-sm whitespace-nowrap">
              Tambah
            </button>
          </form>
        </div>
        <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-5">
          <h2 class="font-bold text-gray-800 dark:text-white mb-4">Daftar Kategori</h2>
          <div id="categories-list" class="space-y-2">
            <div class="text-center py-4 text-gray-400">Memuat...</div>
          </div>
        </div>
      </div>
    `;

    await this.loadCategories();

    document.getElementById('add-cat-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('cat-name').value.trim();
      if (!name) return;

      const res = await API.post('/admin/categories', { name });
      if (res.success) {
        Toast.show('Kategori ditambahkan.', 'success');
        document.getElementById('cat-name').value = '';
        await this.loadCategories();
      } else {
        Toast.show(res.message || 'Gagal menambah kategori.', 'error');
      }
    });
  },

  async loadCategories() {
    const container = document.getElementById('categories-list');
    if (!container) return;

    try {
      const res = await API.get('/products/categories');
      if (!res.success) { Toast.show('Gagal memuat kategori.', 'error'); return; }

      container.innerHTML = res.data.length === 0
        ? '<p class="text-gray-400 text-center py-4">Belum ada kategori</p>'
        : res.data.map(c => `
            <div class="flex items-center justify-between px-4 py-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
              <div class="flex items-center gap-3">
                <span class="w-7 h-7 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg flex items-center justify-center text-sm">🏷️</span>
                <span class="font-medium text-gray-800 dark:text-white text-sm">${c.name}</span>
              </div>
              <button class="delete-cat-btn text-xs text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 px-2 py-1 rounded-lg transition-colors" data-id="${c.id}" data-name="${c.name}">
                Hapus
              </button>
            </div>`).join('');

      container.querySelectorAll('.delete-cat-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          if (!confirm(`Hapus kategori "${btn.dataset.name}"?`)) return;
          const res = await API.delete(`/admin/categories/${btn.dataset.id}`);
          if (res.success) {
            Toast.show('Kategori dihapus.', 'success');
            await this.loadCategories();
          } else {
            Toast.show(res.message || 'Gagal menghapus.', 'error');
          }
        });
      });
    } catch (err) {
      Toast.show('Gagal memuat kategori.', 'error');
    }
  }
};

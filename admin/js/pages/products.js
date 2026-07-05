const ProductsPage = {
  categories: [],

  async render() {
    document.getElementById('page-title').textContent = 'Manajemen Produk';
    document.getElementById('page-content').innerHTML = `
      <div class="flex items-center justify-between mb-5">
        <div class="flex gap-3">
          <input type="text" id="prod-search" placeholder="Cari produk..." class="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 w-56"/>
          <select id="prod-category" class="px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
            <option value="">Semua Kategori</option>
          </select>
        </div>
        <button id="add-product-btn" class="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
          Tambah Produk
        </button>
      </div>
      <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead class="bg-gray-50 dark:bg-gray-700/50">
              <tr class="text-left text-gray-500 dark:text-gray-400">
                <th class="px-4 py-3 font-semibold">Produk</th>
                <th class="px-4 py-3 font-semibold">Kategori</th>
                <th class="px-4 py-3 font-semibold">Harga</th>
                <th class="px-4 py-3 font-semibold">Stok</th>
                <th class="px-4 py-3 font-semibold">Rating</th>
                <th class="px-4 py-3 font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody id="products-table-body">
              <tr><td colspan="6" class="text-center py-10 text-gray-400">Memuat produk...</td></tr>
            </tbody>
          </table>
        </div>
        <div id="products-pagination" class="flex justify-center gap-2 p-4"></div>
      </div>
    `;

    await this.loadCategories();
    await this.loadProducts();

    document.getElementById('add-product-btn').addEventListener('click', () => this.showForm());

    let searchTimer;
    document.getElementById('prod-search').addEventListener('input', () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => this.loadProducts(), 300);
    });
    document.getElementById('prod-category').addEventListener('change', () => this.loadProducts());
  },

  async loadCategories() {
    try {
      const res = await API.get('/products/categories');
      if (res.success) {
        this.categories = res.data;
        const select = document.getElementById('prod-category');
        if (select) {
          res.data.forEach(c => {
            const opt = document.createElement('option');
            opt.value = c.name;
            opt.textContent = c.name;
            select.appendChild(opt);
          });
        }
      }
    } catch {}
  },

  async loadProducts(page = 1) {
    const search   = document.getElementById('prod-search')?.value || '';
    const category = document.getElementById('prod-category')?.value || '';
    const body     = document.getElementById('products-table-body');
    if (!body) return;

    body.innerHTML = `<tr><td colspan="6" class="text-center py-10 text-gray-400">Memuat...</td></tr>`;

    try {
      const params = new URLSearchParams({ page, limit: 10 });
      if (search)   params.append('search', search);
      if (category) params.append('category', category);

      const res = await API.get(`/products?${params}`);
      if (!res.success) { Toast.show('Gagal memuat produk.', 'error'); return; }

      const fmt = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);

      body.innerHTML = res.data.length === 0
        ? `<tr><td colspan="6" class="text-center py-10 text-gray-400">Tidak ada produk</td></tr>`
        : res.data.map(p => `
            <tr class="border-t border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/30">
              <td class="px-4 py-3">
                <div class="flex items-center gap-3">
                  <img src="${p.image}" alt="${p.name}" class="w-10 h-10 object-cover rounded-xl" onerror="this.src='https://via.placeholder.com/40'"/>
                  <div class="min-w-0">
                    <p class="font-medium text-gray-800 dark:text-white truncate max-w-[180px]">${p.name}</p>
                    <p class="text-xs text-gray-400">#${p.id}</p>
                  </div>
                </div>
              </td>
              <td class="px-4 py-3 text-gray-600 dark:text-gray-300">${p.category || '-'}</td>
              <td class="px-4 py-3 font-semibold text-gray-800 dark:text-white">${fmt(p.price)}</td>
              <td class="px-4 py-3">
                <span class="font-medium ${p.stock <= 5 ? 'text-red-500' : p.stock <= 20 ? 'text-yellow-500' : 'text-green-600'}">${p.stock}</span>
              </td>
              <td class="px-4 py-3 text-yellow-500">★ ${p.rating}</td>
              <td class="px-4 py-3">
                <div class="flex gap-2">
                  <button class="edit-btn text-xs bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition-colors font-medium" data-id="${p.id}">Edit</button>
                  <button class="delete-btn text-xs bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 px-3 py-1.5 rounded-lg hover:bg-red-100 transition-colors font-medium" data-id="${p.id}" data-name="${p.name}">Hapus</button>
                </div>
              </td>
            </tr>`).join('');

      body.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', () => this.showForm(parseInt(btn.dataset.id)));
      });
      body.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', () => this.deleteProduct(parseInt(btn.dataset.id), btn.dataset.name));
      });

      // Pagination
      const pg = res.pagination;
      const pContainer = document.getElementById('products-pagination');
      if (pContainer && pg.total_pages > 1) {
        pContainer.innerHTML = Array.from({ length: pg.total_pages }, (_, i) => i + 1).map(p =>
          `<button class="w-8 h-8 rounded-lg text-sm font-medium transition-colors ${p === page ? 'bg-indigo-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-indigo-50'}" data-page="${p}">${p}</button>`
        ).join('');
        pContainer.querySelectorAll('button').forEach(btn => {
          btn.addEventListener('click', () => this.loadProducts(parseInt(btn.dataset.page)));
        });
      }
    } catch (err) {
      Toast.show('Gagal memuat produk.', 'error');
    }
  },

  async showForm(productId = null) {
    let product = null;
    if (productId) {
      const res = await API.get(`/products/${productId}`);
      if (res.success) product = res.data;
    }

    document.getElementById('modal-title').textContent = product ? 'Edit Produk' : 'Tambah Produk';
    document.getElementById('modal-body').innerHTML = `
      <form id="product-form" class="space-y-4">
        <div class="grid grid-cols-2 gap-4">
          <div class="col-span-2">
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nama Produk *</label>
            <input type="text" name="name" value="${product?.name || ''}" required
              class="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"/>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Harga *</label>
            <input type="number" name="price" value="${product?.price || ''}" min="0" required
              class="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"/>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Stok</label>
            <input type="number" name="stock" value="${product?.stock ?? 0}" min="0"
              class="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"/>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Kategori</label>
            <select name="category_id"
              class="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option value="">-- Pilih Kategori --</option>
              ${this.categories.map(c => `<option value="${c.id}" ${product?.category_id === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Rating (0-5)</label>
            <input type="number" name="rating" value="${product?.rating || 0}" min="0" max="5" step="0.1"
              class="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"/>
          </div>
          <div class="col-span-2">
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">URL Gambar</label>
            <input type="url" name="image" value="${product?.image || ''}" placeholder="https://..."
              class="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"/>
          </div>
          <div class="col-span-2">
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Deskripsi</label>
            <textarea name="description" rows="3"
              class="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none">${product?.description || ''}</textarea>
          </div>
        </div>
        <div class="flex gap-3 pt-2">
          <button type="submit" class="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-xl transition-colors text-sm">
            ${product ? 'Simpan Perubahan' : 'Tambah Produk'}
          </button>
          <button type="button" id="cancel-form" class="flex-1 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-semibold py-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-sm">
            Batal
          </button>
        </div>
      </form>
    `;

    document.getElementById('modal').classList.remove('hidden');
    document.getElementById('cancel-form').addEventListener('click', () => App.closeModal());

    document.getElementById('product-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const payload = {
        name:        fd.get('name'),
        description: fd.get('description'),
        price:       Number(fd.get('price')),
        stock:       Number(fd.get('stock')),
        image:       fd.get('image') || null,
        category_id: fd.get('category_id') ? Number(fd.get('category_id')) : null,
        rating:      Number(fd.get('rating')) || 0
      };

      const res = product
        ? await API.put(`/products/${product.id}`, payload)
        : await API.post('/products', payload);

      if (res.success) {
        Toast.show(product ? 'Produk diperbarui.' : 'Produk ditambahkan.', 'success');
        App.closeModal();
        await this.loadProducts();
      } else {
        Toast.show(res.message || 'Gagal menyimpan.', 'error');
      }
    });
  },

  async deleteProduct(id, name) {
    if (!confirm(`Hapus produk "${name}"?`)) return;
    const res = await API.delete(`/products/${id}`);
    if (res.success) {
      Toast.show('Produk dihapus.', 'success');
      await this.loadProducts();
    } else {
      Toast.show(res.message || 'Gagal menghapus.', 'error');
    }
  }
};

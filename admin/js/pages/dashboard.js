const DashboardPage = {
  async render() {
    document.getElementById('page-title').textContent = 'Dashboard';
    document.getElementById('page-content').innerHTML = `
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 mb-8">
        ${['total_products','total_users','total_orders','total_revenue','pending_orders','low_stock'].map(k => `
          <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-5 stat-card" id="stat-${k}">
            <div class="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse mb-3"></div>
            <div class="h-8 w-24 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mb-1"></div>
            <div class="h-4 w-32 bg-gray-100 dark:bg-gray-600 rounded animate-pulse"></div>
          </div>`).join('')}
      </div>
      <div class="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-5">
          <h2 class="font-bold text-gray-800 dark:text-white mb-4">Pesanan Terbaru</h2>
          <div id="recent-orders-list"><div class="text-center py-8 text-gray-400">Memuat...</div></div>
        </div>
        <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-5">
          <h2 class="font-bold text-gray-800 dark:text-white mb-4">Produk Terlaris</h2>
          <div id="top-products-list"><div class="text-center py-8 text-gray-400">Memuat...</div></div>
        </div>
      </div>
    `;

    try {
      const res = await API.get('/admin/stats');
      if (!res.success) { Toast.show('Gagal memuat statistik.', 'error'); return; }

      const d = res.data;
      const fmt = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);

      const stats = [
        { key: 'total_products', value: d.total_products, label: 'Total Produk',    icon: '📦', color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' },
        { key: 'total_users',    value: d.total_users,    label: 'Total Pelanggan', icon: '👥', color: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400' },
        { key: 'total_orders',   value: d.total_orders,   label: 'Total Pesanan',   icon: '🛍️', color: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400' },
        { key: 'total_revenue',  value: fmt(d.total_revenue), label: 'Total Revenue', icon: '💰', color: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400' },
        { key: 'pending_orders', value: d.pending_orders, label: 'Pesanan Diproses', icon: '⏳', color: 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400' },
        { key: 'low_stock',      value: d.low_stock,      label: 'Stok Menipis',    icon: '⚠️', color: 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400' }
      ];

      stats.forEach(s => {
        document.getElementById(`stat-${s.key}`).innerHTML = `
          <div class="flex items-start justify-between">
            <div>
              <p class="text-3xl font-bold text-gray-800 dark:text-white">${s.value}</p>
              <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">${s.label}</p>
            </div>
            <div class="text-2xl p-2 rounded-xl ${s.color}">${s.icon}</div>
          </div>
        `;
      });

      // Recent orders
      const statusColor = { 'Diproses': 'text-yellow-600 bg-yellow-50', 'Dikirim': 'text-blue-600 bg-blue-50', 'Selesai': 'text-green-600 bg-green-50', 'Dibatalkan': 'text-red-600 bg-red-50' };
      document.getElementById('recent-orders-list').innerHTML = d.recent_orders.length === 0
        ? '<p class="text-gray-400 text-center py-4">Belum ada pesanan</p>'
        : `<div class="overflow-x-auto"><table class="w-full text-sm">
            <thead><tr class="text-left text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-700">
              <th class="pb-2 font-medium">ID</th><th class="pb-2 font-medium">Pelanggan</th><th class="pb-2 font-medium">Total</th><th class="pb-2 font-medium">Status</th>
            </tr></thead>
            <tbody>
              ${d.recent_orders.map(o => `
                <tr class="border-b border-gray-50 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/30">
                  <td class="py-2 text-indigo-600 dark:text-indigo-400 font-mono text-xs">${o.id}</td>
                  <td class="py-2 text-gray-700 dark:text-gray-300">${o.user_name || 'N/A'}</td>
                  <td class="py-2 font-semibold text-gray-800 dark:text-white">${fmt(o.total)}</td>
                  <td class="py-2"><span class="text-xs px-2 py-0.5 rounded-full font-medium ${statusColor[o.status] || ''} dark:bg-opacity-20">${o.status}</span></td>
                </tr>`).join('')}
            </tbody>
          </table></div>`;

      // Top products
      document.getElementById('top-products-list').innerHTML = d.top_products.length === 0
        ? '<p class="text-gray-400 text-center py-4">Belum ada data</p>'
        : d.top_products.map((p, i) => `
            <div class="flex items-center gap-3 py-2 border-b border-gray-50 dark:border-gray-700/50 last:border-0">
              <span class="w-6 h-6 flex items-center justify-center rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-xs font-bold">${i+1}</span>
              <img src="${p.image}" alt="${p.name}" class="w-10 h-10 object-cover rounded-lg" onerror="this.src='https://via.placeholder.com/40'"/>
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium text-gray-800 dark:text-white truncate">${p.name}</p>
                <p class="text-xs text-gray-500 dark:text-gray-400">${p.sold} terjual</p>
              </div>
            </div>`).join('');

    } catch (err) {
      Toast.show('Gagal terhubung ke server.', 'error');
    }
  }
};

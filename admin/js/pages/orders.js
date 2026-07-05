const OrdersPage = {
  async render() {
    document.getElementById('page-title').textContent = 'Manajemen Pesanan';
    document.getElementById('page-content').innerHTML = `
      <div class="flex items-center gap-3 mb-5">
        <select id="order-status-filter" class="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
          <option value="">Semua Status</option>
          <option value="Diproses">Diproses</option>
          <option value="Dikirim">Dikirim</option>
          <option value="Selesai">Selesai</option>
          <option value="Dibatalkan">Dibatalkan</option>
        </select>
        <button id="refresh-orders" class="px-4 py-2 text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
          🔄 Refresh
        </button>
      </div>
      <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead class="bg-gray-50 dark:bg-gray-700/50">
              <tr class="text-left text-gray-500 dark:text-gray-400">
                <th class="px-4 py-3 font-semibold">ID Transaksi</th>
                <th class="px-4 py-3 font-semibold">Pelanggan</th>
                <th class="px-4 py-3 font-semibold">Total</th>
                <th class="px-4 py-3 font-semibold">Pembayaran</th>
                <th class="px-4 py-3 font-semibold">Status</th>
                <th class="px-4 py-3 font-semibold">Tanggal</th>
                <th class="px-4 py-3 font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody id="orders-table-body">
              <tr><td colspan="7" class="text-center py-10 text-gray-400">Memuat...</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    `;

    await this.loadOrders();

    document.getElementById('order-status-filter').addEventListener('change', () => this.loadOrders());
    document.getElementById('refresh-orders').addEventListener('click', () => this.loadOrders());
  },

  async loadOrders() {
    const status = document.getElementById('order-status-filter')?.value || '';
    const body   = document.getElementById('orders-table-body');
    if (!body) return;

    body.innerHTML = `<tr><td colspan="7" class="text-center py-10 text-gray-400">Memuat...</td></tr>`;

    try {
      const params = new URLSearchParams({ limit: 50 });
      if (status) params.append('status', status);

      const res = await API.get(`/orders?${params}`);
      if (!res.success) { Toast.show('Gagal memuat pesanan.', 'error'); return; }

      const fmt = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);
      const statusClass = {
        'Diproses':  'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
        'Dikirim':   'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
        'Selesai':   'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
        'Dibatalkan':'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
      };

      body.innerHTML = res.data.length === 0
        ? `<tr><td colspan="7" class="text-center py-10 text-gray-400">Tidak ada pesanan</td></tr>`
        : res.data.map(o => `
            <tr class="border-t border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/30">
              <td class="px-4 py-3 font-mono text-xs text-indigo-600 dark:text-indigo-400">${o.id}</td>
              <td class="px-4 py-3">
                <p class="font-medium text-gray-800 dark:text-white">${o.user_name || 'N/A'}</p>
                <p class="text-xs text-gray-400">${o.user_email || ''}</p>
              </td>
              <td class="px-4 py-3 font-semibold text-gray-800 dark:text-white">${fmt(o.total)}</td>
              <td class="px-4 py-3 text-gray-600 dark:text-gray-300">${o.payment_method}</td>
              <td class="px-4 py-3">
                <span class="text-xs px-2 py-1 rounded-full font-medium ${statusClass[o.status] || ''}">${o.status}</span>
              </td>
              <td class="px-4 py-3 text-xs text-gray-500 dark:text-gray-400">
                ${new Date(o.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
              </td>
              <td class="px-4 py-3">
                <div class="flex gap-2">
                  <button class="detail-btn text-xs bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-2 py-1.5 rounded-lg hover:bg-gray-200 transition-colors" data-id="${o.id}">Detail</button>
                  <select class="status-select text-xs border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg px-2 py-1 focus:outline-none" data-id="${o.id}">
                    <option value="">Ubah Status</option>
                    <option value="Diproses">Diproses</option>
                    <option value="Dikirim">Dikirim</option>
                    <option value="Selesai">Selesai</option>
                    <option value="Dibatalkan">Dibatalkan</option>
                  </select>
                </div>
              </td>
            </tr>`).join('');

      body.querySelectorAll('.detail-btn').forEach(btn => {
        btn.addEventListener('click', () => this.showDetail(btn.dataset.id));
      });
      body.querySelectorAll('.status-select').forEach(sel => {
        sel.addEventListener('change', async function() {
          if (!this.value) return;
          const res = await API.patch(`/orders/${this.dataset.id}/status`, { status: this.value });
          if (res.success) {
            Toast.show(`Status diperbarui: ${this.value}`, 'success');
            OrdersPage.loadOrders();
          } else {
            Toast.show(res.message || 'Gagal update status.', 'error');
          }
        });
      });
    } catch (err) {
      Toast.show('Gagal memuat pesanan.', 'error');
    }
  },

  async showDetail(orderId) {
    const res = await API.get(`/orders/${orderId}`);
    if (!res.success) { Toast.show('Gagal memuat detail.', 'error'); return; }
    const o = res.data;
    const fmt = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);

    document.getElementById('modal-title').textContent = `Detail Pesanan: ${o.id}`;
    document.getElementById('modal-body').innerHTML = `
      <div class="space-y-4 text-sm">
        <div class="grid grid-cols-2 gap-3">
          <div class="bg-gray-50 dark:bg-gray-700 rounded-xl p-3"><p class="text-xs text-gray-500 mb-1">Pelanggan</p><p class="font-semibold text-gray-800 dark:text-white">${o.user_name}</p><p class="text-xs text-gray-400">${o.user_email}</p></div>
          <div class="bg-gray-50 dark:bg-gray-700 rounded-xl p-3"><p class="text-xs text-gray-500 mb-1">Pembayaran</p><p class="font-semibold text-gray-800 dark:text-white">${o.payment_method}</p></div>
        </div>
        <div class="bg-gray-50 dark:bg-gray-700 rounded-xl p-3">
          <p class="text-xs text-gray-500 mb-1">Alamat Pengiriman</p>
          <p class="font-semibold text-gray-800 dark:text-white">${o.recipient_name}</p>
          <p class="text-gray-600 dark:text-gray-300 text-xs">${o.recipient_phone}</p>
          <p class="text-gray-600 dark:text-gray-300 text-xs">${o.recipient_address}</p>
        </div>
        ${o.notes ? `<div class="bg-yellow-50 dark:bg-yellow-900/20 rounded-xl p-3 text-xs text-yellow-700 dark:text-yellow-400">📝 ${o.notes}</div>` : ''}
        <div>
          <p class="font-semibold text-gray-800 dark:text-white mb-2">Item Pesanan</p>
          <div class="space-y-2">
            ${(o.items || []).map(item => `
              <div class="flex gap-3 items-center border-b border-gray-100 dark:border-gray-700 pb-2 last:border-0">
                <img src="${item.image}" class="w-10 h-10 object-cover rounded-lg" onerror="this.src='https://via.placeholder.com/40'"/>
                <div class="flex-1 min-w-0">
                  <p class="font-medium text-gray-800 dark:text-white truncate">${item.name}</p>
                  <p class="text-xs text-gray-500">${fmt(item.price)} × ${item.quantity}</p>
                </div>
                <p class="font-bold text-gray-800 dark:text-white">${fmt(item.price * item.quantity)}</p>
              </div>`).join('')}
          </div>
        </div>
        <div class="border-t border-gray-100 dark:border-gray-700 pt-3 space-y-1">
          <div class="flex justify-between text-gray-500"><span>Subtotal</span><span>${fmt(o.subtotal)}</span></div>
          <div class="flex justify-between text-gray-500"><span>Ongkir</span><span class="${o.shipping == 0 ? 'text-green-600' : ''}">${o.shipping == 0 ? 'GRATIS' : fmt(o.shipping)}</span></div>
          <div class="flex justify-between font-bold text-gray-800 dark:text-white text-base pt-1 border-t border-gray-100 dark:border-gray-700"><span>Total</span><span class="text-indigo-600 dark:text-indigo-400">${fmt(o.total)}</span></div>
        </div>
      </div>
    `;
    document.getElementById('modal').classList.remove('hidden');
  }
};

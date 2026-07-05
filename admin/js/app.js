// ─── Admin App Router ─────────────────────────────────────────────────────────
const App = {
  currentPage: 'dashboard',

  init() {
    Theme.init();
    if (!AdminAuth.requireAuth()) return;

    const session = AdminAuth.getSession();
    document.getElementById('admin-name').textContent   = session.name  || 'Admin';
    document.getElementById('admin-email').textContent  = session.email || '';
    document.getElementById('admin-avatar').textContent = (session.name || 'A').charAt(0).toUpperCase();

    document.getElementById('logout-btn').addEventListener('click', () => AdminAuth.logout());
    document.getElementById('theme-toggle').addEventListener('click', () => Theme.toggle());
    document.getElementById('modal-close').addEventListener('click', () => this.closeModal());
    document.getElementById('modal').addEventListener('click', (e) => {
      if (e.target === document.getElementById('modal')) this.closeModal();
    });

    // Nav links
    document.querySelectorAll('.nav-item').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        this.navigate(link.dataset.page);
      });
    });

    // Style
    const style = document.createElement('style');
    style.textContent = `
      .nav-item { display:flex; align-items:center; gap:0.75rem; padding:0.625rem 0.75rem; border-radius:0.75rem; font-size:0.875rem; font-weight:500; color:#c7d2fe; transition:all 0.15s; text-decoration:none; }
      .nav-item:hover { background:rgba(255,255,255,0.1); color:#fff; }
      .nav-item.active { background:rgba(255,255,255,0.2); color:#fff; }
    `;
    document.head.appendChild(style);

    this.navigate('dashboard');
  },

  navigate(page) {
    this.currentPage = page;
    document.querySelectorAll('.nav-item').forEach(link => {
      link.classList.toggle('active', link.dataset.page === page);
    });

    const pageMap = {
      dashboard:  DashboardPage,
      products:   ProductsPage,
      orders:     OrdersPage,
      users:      UsersPage,
      categories: CategoriesPage
    };

    const pageObj = pageMap[page];
    if (pageObj) pageObj.render();
  },

  closeModal() {
    document.getElementById('modal').classList.add('hidden');
  }
};

document.addEventListener('DOMContentLoaded', () => App.init());

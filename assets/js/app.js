window.App = window.App || {};

window.App.init = () => {
    const auth = window.App.auth;
    auth.requireAuth();

    const user = auth.currentUser;
    const isClient = user.role === 'user';

    // DOM Elements
    const appDiv = document.getElementById('app');
    const pageTitle = document.getElementById('pageTitle');
    const logoutBtn = document.getElementById('logoutBtn');
    const sidebar = document.getElementById('sidebar');
    const sidebarToggle = document.getElementById('sidebarToggle');

    // Dynamic Sidebar Generation
    const renderSidebar = () => {
        const adminMenu = `
            <li><a href="#dashboard" class="sidebar-link flex items-center px-6 py-3 text-gray-100" data-page="dashboard"><i class="fas fa-chart-line w-6 text-center mr-2"></i> Dashboard</a></li>
            <li><a href="#perfumes" class="sidebar-link flex items-center px-6 py-3 text-gray-100" data-page="perfumes"><i class="fas fa-spray-can w-6 text-center mr-2"></i> Parfums</a></li>
            <li><a href="#brands" class="sidebar-link flex items-center px-6 py-3 text-gray-100" data-page="brands"><i class="fas fa-tags w-6 text-center mr-2"></i> Marques</a></li>
            <li><a href="#clients" class="sidebar-link flex items-center px-6 py-3 text-gray-100" data-page="clients"><i class="fas fa-users w-6 text-center mr-2"></i> Clients</a></li>
            <li><a href="#orders" class="sidebar-link flex items-center px-6 py-3 text-gray-100" data-page="orders"><i class="fas fa-shopping-cart w-6 text-center mr-2"></i> Commandes</a></li>
            <li><a href="#suppliers" class="sidebar-link flex items-center px-6 py-3 text-gray-100" data-page="suppliers"><i class="fas fa-truck w-6 text-center mr-2"></i> Fournisseurs</a></li>
        `;

        const clientMenu = `
            <li><a href="#shop" class="sidebar-link flex items-center px-6 py-3 text-gray-100" data-page="shop"><i class="fas fa-store w-6 text-center mr-2"></i> Boutique</a></li>
        `;

        const userInfo = `
            <div class="p-4 border-t border-indigo-800">
                <div class="flex items-center mb-3">
                    <div class="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-xs font-bold">${isClient ? 'CL' : 'AD'}</div>
                    <div class="ml-3">
                        <p class="text-sm font-medium">${user.name}</p>
                        <p class="text-xs text-indigo-300 capitalize">${user.role}</p>
                    </div>
                </div>
                <button id="resetDataBtn" class="w-full text-xs bg-indigo-800 hover:bg-indigo-700 text-indigo-200 py-1 px-2 rounded border border-indigo-700 transition">
                    <i class="fas fa-sync-alt mr-1"></i> Réinitialiser Données
                </button>
            </div>
        `;

        sidebar.innerHTML = `
            <div class="p-6 text-center border-b border-indigo-800">
                <h1 class="text-2xl font-bold">Parfumerie</h1>
                <p class="text-indigo-300 text-sm">${isClient ? 'Espace Client' : 'Manager'}</p>
            </div>
            <nav class="flex-1 overflow-y-auto py-4">
                <ul class="space-y-1">
                    ${isClient ? clientMenu : adminMenu}
                </ul>
            </nav>
            ${userInfo}
        `;
    };

    renderSidebar();

    const loadPage = (pageName) => {
        // Access Control
        if (isClient && pageName !== 'shop') {
            // Block client from admin pages
            pageName = 'shop';
            window.location.hash = 'shop';
            return;
        }
        if (!isClient && pageName === 'shop') {
            // Optional: Admin can see shop? Let's allow it or redirect. 
            // For strict separation:
            // pageName = 'dashboard';
        }

        appDiv.innerHTML = '<div class="flex justify-center items-center h-full"><div class="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-900"></div></div>';

        // Update Sidebar Active State
        document.querySelectorAll('.sidebar-link').forEach(link => {
            link.classList.remove('active', 'border-l-4');
            if (link.dataset.page === pageName) {
                link.classList.add('active', 'border-l-4');
            }
        });

        pageTitle.textContent = pageName === 'shop' ? 'Boutique' : pageName.charAt(0).toUpperCase() + pageName.slice(1);

        setTimeout(() => {
            const pageModule = window.App.pages[pageName];
            if (pageModule) {
                appDiv.innerHTML = pageModule.render();
                if (pageModule.init) pageModule.init();
            } else {
                appDiv.innerHTML = `<div class="text-red-500 p-4">Page non trouvée: ${pageName}</div>`;
            }
        }, 100);
    };

    window.addEventListener('hashchange', () => loadPage(location.hash.replace('#', '') || (isClient ? 'shop' : 'dashboard')));
    logoutBtn.addEventListener('click', () => auth.logout());

    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', () => {
            sidebar.classList.toggle('-translate-x-full');
            sidebar.classList.toggle('absolute');
            sidebar.classList.toggle('z-50');
            sidebar.classList.toggle('h-full');
        });
    }

    const resetDataBtn = document.getElementById('resetDataBtn');
    if (resetDataBtn) {
        resetDataBtn.addEventListener('click', () => {
            if (confirm('Attention: Cela va effacer toutes les commandes et modifications et restaurer les données de démonstration (avec les nouvelles images). Continuer ?')) {
                localStorage.removeItem('perfume_app_db_v1');
                window.location.reload();
            }
        });
    }

    // Initial routing
    let initialPage = location.hash.replace('#', '');
    if (!initialPage) initialPage = isClient ? 'shop' : 'dashboard';
    loadPage(initialPage);
};

// Start App when DOM is ready
document.addEventListener('DOMContentLoaded', window.App.init);

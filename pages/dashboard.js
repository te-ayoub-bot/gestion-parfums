window.App = window.App || {};
window.App.pages = window.App.pages || {};

// Dashboard
window.App.pages.dashboard = {
    render: () => {
        return `
        <div class="space-y-6">
            <!-- Stats -->
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div class="bg-white rounded-lg shadow p-6 flex items-center">
                    <div class="p-4 bg-indigo-100 rounded-full text-indigo-600"><i class="fas fa-spray-can fa-2x"></i></div>
                    <div class="ml-4"><h3 class="text-gray-500 font-medium">Total Parfums</h3><p class="text-2xl font-bold" id="stat-perfumes">0</p></div>
                </div>
                <div class="bg-white rounded-lg shadow p-6 flex items-center">
                    <div class="p-4 bg-red-100 rounded-full text-red-600"><i class="fas fa-exclamation-triangle fa-2x"></i></div>
                    <div class="ml-4"><h3 class="text-gray-500 font-medium">Rupture de Stock</h3><p class="text-2xl font-bold" id="stat-out-stock">0</p></div>
                </div>
                <div class="bg-white rounded-lg shadow p-6 flex items-center">
                    <div class="p-4 bg-green-100 rounded-full text-green-600"><i class="fas fa-shopping-cart fa-2x"></i></div>
                    <div class="ml-4"><h3 class="text-gray-500 font-medium">Commandes</h3><p class="text-2xl font-bold" id="stat-orders">0</p></div>
                </div>
                <div class="bg-white rounded-lg shadow p-6 flex items-center">
                    <div class="p-4 bg-yellow-100 rounded-full text-yellow-600"><i class="fas fa-dollar-sign fa-2x"></i></div>
                    <div class="ml-4"><h3 class="text-gray-500 font-medium">Revenus</h3><p class="text-2xl font-bold" id="stat-revenue">0 DH</p></div>
                </div>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div class="bg-white rounded-lg shadow p-6"><h4 class="text-lg font-semibold mb-4 text-gray-700">Ventes par Marque (Top 5)</h4><div class="h-64 relative"><canvas id="barChart"></canvas></div></div>
                <div class="bg-white rounded-lg shadow p-6"><h4 class="text-lg font-semibold mb-4 text-gray-700">Répartition par Catégorie</h4><div class="h-64 flex justify-center"><canvas id="pieChart"></canvas></div></div>
            </div>
             <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div class="bg-white rounded-lg shadow p-6 col-span-2"><h4 class="text-lg font-semibold mb-4 text-gray-700">Évolution des Ventes</h4><div class="h-72 relative"><canvas id="lineChart"></canvas></div></div>
                <div class="bg-white rounded-lg shadow p-6"><h4 class="text-lg font-semibold mb-4 text-gray-700">Statuts des Commandes</h4><div class="h-64 flex justify-center"><canvas id="donutChart"></canvas></div></div>
            </div>
             <div class="bg-white rounded-lg shadow p-6"><h4 class="text-lg font-semibold mb-4 text-gray-700">Prix vs Stock</h4><div class="h-80 relative"><canvas id="scatterChart"></canvas></div></div>
        </div>`;
    },
    init: () => {
        const perfumes = window.App.db.get('perfumes');
        const orders = window.App.db.get('orders');

        document.getElementById('stat-perfumes').textContent = perfumes.length;
        document.getElementById('stat-out-stock').textContent = perfumes.filter(p => p.stock === 0).length;
        document.getElementById('stat-orders').textContent = orders.length;
        const revenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);
        document.getElementById('stat-revenue').textContent = new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD' }).format(revenue);

        // Chart Data Prep
        const brandCounts = {};
        perfumes.forEach(p => brandCounts[p.brandName] = (brandCounts[p.brandName] || 0) + 1);
        const topBrands = Object.entries(brandCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);

        const categoryCounts = {};
        perfumes.forEach(p => categoryCounts[p.category] = (categoryCounts[p.category] || 0) + 1);

        const salesByDate = {};
        orders.forEach(o => {
            const date = new Date(o.date).toLocaleDateString('fr-FR');
            salesByDate[date] = (salesByDate[date] || 0) + o.totalAmount;
        });
        const lineLabels = Object.keys(salesByDate).slice(-7);
        const lineData = Object.values(salesByDate).slice(-7);

        const statusCounts = {};
        orders.forEach(o => statusCounts[o.status] = (statusCounts[o.status] || 0) + 1);

        const scatterData = perfumes.map(p => ({ x: p.price, y: p.stock }));
        const commonOptions = { responsive: true, maintainAspectRatio: false };

        new Chart(document.getElementById('barChart'), {
            type: 'bar',
            data: { labels: topBrands.map(b => b[0]), datasets: [{ label: 'Références', data: topBrands.map(b => b[1]), backgroundColor: '#4f46e5' }] },
            options: commonOptions
        });
        new Chart(document.getElementById('pieChart'), {
            type: 'pie',
            data: { labels: Object.keys(categoryCounts), datasets: [{ data: Object.values(categoryCounts), backgroundColor: ['#10b981', '#f59e0b', '#6366f1'] }] },
            options: commonOptions
        });
        new Chart(document.getElementById('lineChart'), {
            type: 'line',
            data: { labels: lineLabels, datasets: [{ label: 'Revenus (DH)', data: lineData, borderColor: '#10b981', tension: 0.4, fill: false }] },
            options: commonOptions
        });
        new Chart(document.getElementById('donutChart'), {
            type: 'doughnut',
            data: { labels: Object.keys(statusCounts), datasets: [{ data: Object.values(statusCounts), backgroundColor: ['#fbbf24', '#3b82f6', '#10b981', '#ef4444'] }] },
            options: commonOptions
        });
        new Chart(document.getElementById('scatterChart'), {
            type: 'scatter',
            data: { datasets: [{ label: 'Prix vs Stock', data: scatterData, backgroundColor: '#ec4899' }] },
            options: { ...commonOptions, scales: { x: { title: { display: true, text: 'Prix (DH)' } }, y: { title: { display: true, text: 'Stock' } } } }
        });
    }
};

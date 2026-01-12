window.App = window.App || {};
window.App.pages = window.App.pages || {};

window.App.pages.perfumes = {
    render: () => {
        return `
    <div class="bg-white rounded-lg shadow p-6">
        <div class="flex flex-col md:flex-row justify-between items-center mb-6">
            <h2 class="text-xl font-semibold text-gray-800 mb-4 md:mb-0">Gestion Des Parfums</h2>
            <div class="flex space-x-2 w-full md:w-auto">
                <input type="text" id="searchInput" placeholder="Rechercher..." class="border border-gray-300 rounded-md px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 flex-1 md:w-64">
                <button id="addBtn" class="bg-indigo-600 text-white px-4 py-2 rounded-md text-sm hover:bg-indigo-700 flex items-center">
                    <i class="fas fa-plus mr-2"></i> Ajouter
                </button>
                 <button id="exportCsvBtn" class="bg-green-600 text-white px-4 py-2 rounded-md text-sm hover:bg-green-700 flex items-center">
                    <i class="fas fa-file-csv mr-2"></i> CSV
                </button>
            </div>
        </div>
        
        <div id="tableContainer"></div>

        <!-- Add/Edit Modal -->
        <div id="modal" class="fixed inset-0 bg-gray-600 bg-opacity-50 hidden overflow-y-auto h-full w-full z-50">
            <div class="relative top-20 mx-auto p-5 border w-full max-w-lg shadow-lg rounded-md bg-white">
                <div class="flex justify-between items-center mb-4">
                     <h3 class="text-lg font-medium text-gray-900" id="modalTitle">Ajouter un Parfum</h3>
                     <button id="closeModal" class="text-gray-400 hover:text-gray-500"><i class="fas fa-times"></i></button>
                </div>
                <form id="perfumeForm" class="space-y-4">
                    <input type="hidden" id="perfumeId">
                    <div>
                        <label class="block text-sm font-medium text-gray-700">Nom</label>
                        <input type="text" id="name" required class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700">Marque</label>
                        <select id="brandId" required class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"></select>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700">Catégorie</label>
                        <select id="category" required class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2">
                            <option value="Homme">Homme</option>
                            <option value="Femme">Femme</option>
                            <option value="Mixte">Mixte</option>
                        </select>
                    </div>
                    <div class="grid grid-cols-2 gap-4">
                         <div>
                            <label class="block text-sm font-medium text-gray-700">Prix (DH)</label>
                            <input type="number" id="price" required min="0" step="0.01" class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700">Stock</label>
                            <input type="number" id="stock" required min="0" class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2">
                        </div>
                    </div>
                     <div>
                        <label class="block text-sm font-medium text-gray-700">Description</label>
                        <textarea id="description" rows="3" class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"></textarea>
                    </div>
                    <div class="flex justify-end pt-4">
                        <button type="button" id="cancelBtn" class="mr-2 px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">Annuler</button>
                        <button type="submit" class="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">Sauvegarder</button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Details/PDF Modal -->
        <div id="detailsModal" class="fixed inset-0 bg-gray-600 bg-opacity-75 hidden overflow-y-auto h-full w-full z-50 flex items-center justify-center">
            <div class="bg-white p-8 rounded-lg shadow-2xl w-full max-w-2xl m-4 print-container">
                <div class="flex justify-between items-start mb-6 no-print">
                    <h2 class="text-2xl font-bold text-gray-900">Fiche Parfum</h2>
                    <div class="space-x-2">
                        <button id="printBtn" class="bg-gray-800 text-white px-4 py-2 rounded-md hover:bg-gray-900"><i class="fas fa-print mr-2"></i> Imprimer / PDF</button>
                        <button id="closeDetails" class="text-gray-500 hover:text-gray-700"><i class="fas fa-times fa-lg"></i></button>
                    </div>
                </div>
                <div id="detailsContent" class="space-y-6 border p-8 rounded-md border-gray-200"></div>
            </div>
        </div>
    </div>`;
    },
    init: () => {
        const db = window.App.db;
        let currentFilter = '';

        const tableContainer = document.getElementById('tableContainer');
        const searchInput = document.getElementById('searchInput');
        const addBtn = document.getElementById('addBtn');
        const modal = document.getElementById('modal');
        const closeModal = document.getElementById('closeModal');
        const cancelBtn = document.getElementById('cancelBtn');
        const form = document.getElementById('perfumeForm');
        const brandSelect = document.getElementById('brandId');
        const exportCsvBtn = document.getElementById('exportCsvBtn');

        const detailsModal = document.getElementById('detailsModal');
        const detailsContent = document.getElementById('detailsContent');
        const closeDetails = document.getElementById('closeDetails');
        const printBtn = document.getElementById('printBtn');

        // CRUD Logic ...
        const loadData = () => {
            const result = db.query('perfumes', { filter: currentFilter, limit: 100 });
            const headers = ['Nom', 'Marque', 'Catégorie', 'Prix', 'Stock'];
            const rows = result.items.map(p => ({
                id: p.id,
                data: [
                    p.name, p.brandName,
                    `<span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${p.category === 'Homme' ? 'bg-blue-100 text-blue-800' : p.category === 'Femme' ? 'bg-pink-100 text-pink-800' : 'bg-purple-100 text-purple-800'}">${p.category}</span>`,
                    `${p.price} DH`, p.stock === 0 ? '<span class="text-red-500 font-bold">Rupture</span>' : p.stock
                ]
            }));

            const rowsHtml = rows.map(row => {
                const cells = row.data.map(cell => `<td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${cell}</td>`).join('');
                return `<tr>${cells}<td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium"><button class="text-blue-600 hover:text-blue-900 mr-3 btn-details" data-id="${row.id}"><i class="fas fa-eye"></i></button><button class="text-indigo-600 hover:text-indigo-900 mr-3 btn-edit" data-id="${row.id}"><i class="fas fa-edit"></i></button><button class="text-red-600 hover:text-red-900 btn-delete" data-id="${row.id}"><i class="fas fa-trash"></i></button></td></tr>`;
            }).join('');

            const headerHtml = headers.map(h => `<th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">${h}</th>`).join('');
            tableContainer.innerHTML = `<div class="bg-white shadow overflow-hidden sm:rounded-lg"><table class="min-w-full divide-y divide-gray-200"><thead class="bg-gray-50"><tr>${headerHtml}<th class="relative px-6 py-3"></th></tr></thead><tbody class="bg-white divide-y divide-gray-200">${rowsHtml}</tbody></table></div>`;

            document.querySelectorAll('.btn-edit').forEach(btn => btn.addEventListener('click', (e) => openModal(e.currentTarget.dataset.id)));
            document.querySelectorAll('.btn-delete').forEach(btn => btn.addEventListener('click', (e) => deleteItem(e.currentTarget.dataset.id)));
            document.querySelectorAll('.btn-details').forEach(btn => btn.addEventListener('click', (e) => openDetails(e.currentTarget.dataset.id)));
        };

        const openModal = (id = null) => {
            const brands = db.get('brands');
            brandSelect.innerHTML = brands.map(b => `<option value="${b.id}">${b.name}</option>`).join('');
            if (id) {
                const item = db.getById('perfumes', id);
                document.getElementById('modalTitle').textContent = 'Modifier';
                document.getElementById('perfumeId').value = item.id;
                document.getElementById('name').value = item.name;
                document.getElementById('brandId').value = item.brandId;
                document.getElementById('category').value = item.category;
                document.getElementById('price').value = item.price;
                document.getElementById('stock').value = item.stock;
                document.getElementById('description').value = item.description || '';
            } else {
                document.getElementById('modalTitle').textContent = 'Ajouter';
                form.reset();
                document.getElementById('perfumeId').value = '';
            }
            modal.classList.remove('hidden');
        };

        const deleteItem = (id) => { if (confirm('Supprimer ?')) { db.delete('perfumes', id); loadData(); } };
        const openDetails = (id) => {
            const item = db.getById('perfumes', id);
            const imageHtml = item.image ? `<div class="mb-6 h-64 w-full overflow-hidden rounded-lg shadow-inner"><img src="${item.image}" class="w-full h-full object-cover" alt="${item.name}"></div>` : '';

            detailsContent.innerHTML = `
                ${imageHtml}
                <div class="text-center mb-8">
                    <h1 class="text-3xl font-bold text-gray-800">${item.name}</h1>
                    <p class="text-indigo-600 text-lg">${item.brandName}</p>
                </div>
                <div class="grid grid-cols-2 gap-8 mb-8">
                    <div><p class="text-xs uppercase text-gray-500">Catégorie</p><p class="font-medium text-lg">${item.category}</p></div>
                    <div><p class="text-xs uppercase text-gray-500">Prix</p><p class="font-medium text-lg">${item.price} €</p></div>
                    <div><p class="text-xs uppercase text-gray-500">Stock</p><p class="font-medium text-lg ${item.stock === 0 ? 'text-red-500' : ''}">${item.stock}</p></div>
                    <div><p class="text-xs uppercase text-gray-500">ID</p><p class="font-mono text-sm text-gray-600">${item.id.substring(0, 8)}...</p></div>
                </div>
                <div><p class="text-xs uppercase text-gray-500 mb-2">Description</p><p class="text-gray-700 leading-relaxed">${item.description || '-'}</p></div>
             `;
            detailsModal.classList.remove('hidden');
        };

        searchInput.addEventListener('input', (e) => { currentFilter = e.target.value; loadData(); });
        addBtn.addEventListener('click', () => openModal());
        closeModal.addEventListener('click', () => modal.classList.add('hidden'));
        cancelBtn.addEventListener('click', () => modal.classList.add('hidden'));
        closeDetails.addEventListener('click', () => detailsModal.classList.add('hidden'));

        printBtn.addEventListener('click', () => {
            const printContent = detailsContent.innerHTML;
            const originalContent = document.body.innerHTML;
            document.body.innerHTML = `<div class="p-10">${printContent}</div>`;
            window.print();
            document.body.innerHTML = originalContent;
            window.location.reload();
        });

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('perfumeId').value;
            const data = {
                name: document.getElementById('name').value,
                brandId: brandSelect.value,
                brandName: brandSelect.options[brandSelect.selectedIndex].text,
                category: document.getElementById('category').value,
                price: parseFloat(document.getElementById('price').value),
                stock: parseInt(document.getElementById('stock').value),
                description: document.getElementById('description').value
            };
            if (id) db.update('perfumes', id, data); else {
                data.id = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'id-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
                db.add('perfumes', data);
            }
            modal.classList.add('hidden');
            loadData();
        });

        exportCsvBtn.addEventListener('click', () => {
            const items = db.query('perfumes', { filter: currentFilter }).items;
            const csvContent = "data:text/csv;charset=utf-8," + ["ID,Nom,Marque,Categorie,Prix,Stock"].join(",") + "\n" + items.map(e => `${e.id},"${e.name}",${e.brandName},${e.category},${e.price},${e.stock}`).join("\n");
            const encodedUri = encodeURI(csvContent);
            const link = document.createElement("a");
            link.setAttribute("href", encodedUri);
            link.setAttribute("download", "parfums.csv");
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        });

        loadData();
    }
};

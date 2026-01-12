window.App = window.App || {};
window.App.pages = window.App.pages || {};

window.App.pages.brands = {
    render: () => {
        return `
    <div class="bg-white rounded-lg shadow p-6">
        <div class="flex flex-col md:flex-row justify-between items-center mb-6">
            <h2 class="text-xl font-semibold text-gray-800 mb-4 md:mb-0">Gestion Des Marques</h2>
            <div class="flex space-x-2 w-full md:w-auto">
                <input type="text" id="searchInput" placeholder="Rechercher..." class="border border-gray-300 rounded-md px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 flex-1 md:w-64">
                <button id="addBtn" class="bg-indigo-600 text-white px-4 py-2 rounded-md text-sm hover:bg-indigo-700 flex items-center">
                    <i class="fas fa-plus mr-2"></i> Ajouter
                </button>
            </div>
        </div>
        <div id="tableContainer"></div>
        <div id="modal" class="fixed inset-0 bg-gray-600 bg-opacity-50 hidden overflow-y-auto h-full w-full z-50">
            <div class="relative top-20 mx-auto p-5 border w-full max-w-lg shadow-lg rounded-md bg-white">
                <div class="flex justify-between items-center mb-4"><h3 class="text-lg font-medium text-gray-900" id="modalTitle">Ajouter une Marque</h3><button id="closeModal" class="text-gray-400 hover:text-gray-500"><i class="fas fa-times"></i></button></div>
                <form id="brandForm" class="space-y-4">
                    <input type="hidden" id="brandId">
                    <div><label class="block text-sm font-medium text-gray-700">Nom</label><input type="text" id="name" required class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"></div>
                    <div><label class="block text-sm font-medium text-gray-700">Pays</label><input type="text" id="country" required class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"></div>
                     <div><label class="block text-sm font-medium text-gray-700">Email Contact</label><input type="email" id="contactEmail" required class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"></div>
                    <div class="flex justify-end pt-4"><button type="button" id="cancelBtn" class="mr-2 px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">Annuler</button><button type="submit" class="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">Sauvegarder</button></div>
                </form>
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
        const form = document.getElementById('brandForm');

        const loadData = () => {
            const result = db.query('brands', { filter: currentFilter });
            const headers = ['Nom', 'Pays', 'Email'];
            const rows = result.items.map(i => ({ id: i.id, data: [i.name, i.country, i.contactEmail] }));
            tableContainer.innerHTML = window.App.renderTable(headers, rows);
            document.querySelectorAll('.btn-edit').forEach(btn => btn.addEventListener('click', (e) => openModal(e.target.closest('button').dataset.id)));
            document.querySelectorAll('.btn-delete').forEach(btn => btn.addEventListener('click', (e) => deleteItem(e.target.closest('button').dataset.id)));
        };

        const openModal = (id = null) => {
            if (id) {
                const item = db.getById('brands', id);
                document.getElementById('modalTitle').textContent = 'Modifier Marque';
                document.getElementById('brandId').value = item.id;
                document.getElementById('name').value = item.name;
                document.getElementById('country').value = item.country;
                document.getElementById('contactEmail').value = item.contactEmail;
            } else {
                document.getElementById('modalTitle').textContent = 'Ajouter Marque';
                form.reset();
                document.getElementById('brandId').value = '';
            }
            modal.classList.remove('hidden');
        };

        const deleteItem = (id) => { if (confirm('Supprimer ?')) { db.delete('brands', id); loadData(); } };

        searchInput.addEventListener('input', (e) => { currentFilter = e.target.value; loadData(); });
        addBtn.addEventListener('click', () => openModal());
        closeModal.addEventListener('click', () => modal.classList.add('hidden'));
        cancelBtn.addEventListener('click', () => modal.classList.add('hidden'));

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('brandId').value;
            const data = {
                name: document.getElementById('name').value,
                country: document.getElementById('country').value,
                contactEmail: document.getElementById('contactEmail').value
            };
            if (id) db.update('brands', id, data); else { data.id = crypto.randomUUID(); db.add('brands', data); }
            modal.classList.add('hidden');
            loadData();
        });

        loadData();
    }
};

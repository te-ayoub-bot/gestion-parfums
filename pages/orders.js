window.App = window.App || {};
window.App.pages = window.App.pages || {};

window.App.pages.orders = {
    render: () => {
        return `
    <div class="bg-white rounded-lg shadow p-6">
        <div class="flex flex-col md:flex-row justify-between items-center mb-6">
            <h2 class="text-xl font-semibold text-gray-800 mb-4 md:mb-0">Gestion Des Commandes</h2>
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
                <div class="flex justify-between items-center mb-4"><h3 class="text-lg font-medium text-gray-900" id="modalTitle">Ajouter une Commande</h3><button id="closeModal" class="text-gray-400 hover:text-gray-500"><i class="fas fa-times"></i></button></div>
                <form id="orderForm" class="space-y-4">
                    <input type="hidden" id="orderId">
                    <div><label class="block text-sm font-medium text-gray-700">Client</label><select id="clientId" required class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"></select></div>
                     <div><label class="block text-sm font-medium text-gray-700">Date</label><input type="date" id="date" required class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"></div>
                    <div><label class="block text-sm font-medium text-gray-700">Montant Total (DH)</label><input type="number" id="totalAmount" required min="0" step="0.01" class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"></div>
                     <div><label class="block text-sm font-medium text-gray-700">Status</label><select id="status" required class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"><option value="Pending">Pending</option><option value="Shipped">Shipped</option><option value="Delivered">Delivered</option><option value="Cancelled">Cancelled</option></select></div>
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
        const form = document.getElementById('orderForm');
        const clientSelect = document.getElementById('clientId');

        const loadData = () => {
            const result = db.query('orders', { filter: currentFilter });
            const headers = ['Ref', 'Client', 'Date', 'Total', 'Status'];
            const rows = result.items.map(i => {
                let statusColor = 'bg-gray-100 text-gray-800';
                if (i.status === 'Pending') statusColor = 'bg-yellow-100 text-yellow-800';
                else if (i.status === 'Shipped') statusColor = 'bg-blue-100 text-blue-800';
                else if (i.status === 'Delivered') statusColor = 'bg-green-100 text-green-800';
                else if (i.status === 'Cancelled') statusColor = 'bg-red-100 text-red-800';
                return { id: i.id, data: [i.id.substring(0, 8).toUpperCase(), i.clientName || 'Inconnu', new Date(i.date).toLocaleDateString(), `${i.totalAmount} DH`, `<span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColor}">${i.status}</span>`] };
            });
            tableContainer.innerHTML = window.App.renderTable(headers, rows);
            document.querySelectorAll('.btn-edit').forEach(btn => btn.addEventListener('click', (e) => openModal(e.target.closest('button').dataset.id)));
            document.querySelectorAll('.btn-delete').forEach(btn => btn.addEventListener('click', (e) => deleteItem(e.target.closest('button').dataset.id)));
        };

        const openModal = (id = null) => {
            const clients = db.get('clients');
            clientSelect.innerHTML = clients.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
            if (id) {
                const item = db.getById('orders', id);
                document.getElementById('modalTitle').textContent = 'Modifier Commande';
                document.getElementById('orderId').value = item.id;
                document.getElementById('clientId').value = item.clientId;
                document.getElementById('date').value = new Date(item.date).toISOString().split('T')[0];
                document.getElementById('totalAmount').value = item.totalAmount;
                document.getElementById('status').value = item.status;
            } else {
                document.getElementById('modalTitle').textContent = 'Ajouter Commande';
                form.reset();
                document.getElementById('orderId').value = '';
                document.getElementById('date').valueAsDate = new Date();
            }
            modal.classList.remove('hidden');
        };

        const deleteItem = (id) => { if (confirm('Supprimer ?')) { db.delete('orders', id); loadData(); } };
        searchInput.addEventListener('input', (e) => { currentFilter = e.target.value; loadData(); });
        addBtn.addEventListener('click', () => openModal());
        document.getElementById('closeModal').addEventListener('click', () => modal.classList.add('hidden'));
        document.getElementById('cancelBtn').addEventListener('click', () => modal.classList.add('hidden'));

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('orderId').value;
            const data = {
                clientId: clientSelect.value,
                clientName: clientSelect.options[clientSelect.selectedIndex].text,
                date: new Date(document.getElementById('date').value).toISOString(),
                totalAmount: parseFloat(document.getElementById('totalAmount').value),
                status: document.getElementById('status').value,
                itemsCount: 1
            };
            if (id) db.update('orders', id, data); else { data.id = crypto.randomUUID(); db.add('orders', data); }
            modal.classList.add('hidden');
            loadData();
        });
        loadData();
    }
};

window.App = window.App || {};
window.App.pages = window.App.pages || {};

window.App.pages.shop = {
    render: () => {
        return `
    <div class="flex flex-col h-full">
        <div class="flex justify-between items-center mb-6">
            <h2 class="text-2xl font-bold text-gray-800">Catalogue des Parfums</h2>
            <button id="cartBtn" class="relative bg-white p-2 rounded-full shadow hover:bg-gray-50 text-indigo-600">
                <i class="fas fa-shopping-basket fa-lg"></i>
                <span id="cartBadge" class="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full hidden">0</span>
            </button>
        </div>

        <!-- Products Grid -->
        <div id="shopGrid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-20">
            <!-- Items injected here -->
        </div>

        <!-- Cart Modal -->
        <div id="cartModal" class="fixed inset-0 bg-black bg-opacity-50 hidden z-50 justify-end flex">
            <div class="bg-white w-full max-w-md h-full shadow-xl flex flex-col animate-slide-in">
                <div class="p-4 border-b flex justify-between items-center bg-indigo-50">
                    <h3 class="font-bold text-lg text-indigo-900">Mon Panier</h3>
                    <button id="closeCart" class="text-gray-500 hover:text-gray-700"><i class="fas fa-times"></i></button>
                </div>
                
                <div id="cartItems" class="flex-1 overflow-y-auto p-4 space-y-4">
                    <p class="text-center text-gray-500 mt-10">Votre panier est vide.</p>
                </div>

                <div class="p-4 border-t bg-gray-50">
                    <div class="flex justify-between mb-4 font-bold text-lg">
                        <span>Total</span>
                        <span id="cartTotal">0.00 DH</span>
                    </div>
                    <button id="checkoutBtn" class="w-full bg-indigo-600 text-white py-3 rounded-md font-bold hover:bg-indigo-700 transition" disabled>
                        Valider la Commande
                    </button>
                </div>
            </div>
        </div>

        <!-- Quantity Selection Modal -->
        <div id="quantityModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 hidden z-50 flex items-center justify-center">
             <div class="bg-white rounded-lg shadow-xl p-6 w-full max-w-sm mx-4 transform transition-all scale-100">
                <h3 class="text-lg font-bold text-gray-900 mb-4" id="qtyModalTitle">Combien d'articles ?</h3>
                <div class="flex items-center justify-center space-x-4 mb-6">
                    <button id="qtyMinus" class="w-10 h-10 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center text-lg font-bold text-gray-700 transition">-</button>
                    <input type="number" id="qtyInput" value="1" min="1" max="99" class="w-16 text-center text-xl font-bold border-b-2 border-indigo-500 focus:outline-none" readonly>
                    <button id="qtyPlus" class="w-10 h-10 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center text-lg font-bold text-gray-700 transition">+</button>
                </div>
                <div class="flex space-x-3">
                    <button id="cancelQty" class="flex-1 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-md font-medium transition">Annuler</button>
                    <button id="confirmQty" class="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md font-medium transition">Ajouter</button>
                </div>
             </div>
        </div>
    </div>`;
    },
    init: () => {
        const db = window.App.db;
        const auth = window.App.auth;

        let cart = [];
        const shopGrid = document.getElementById('shopGrid');
        const cartModal = document.getElementById('cartModal');
        const cartBtn = document.getElementById('cartBtn');
        const closeCart = document.getElementById('closeCart');
        const cartItemsContainer = document.getElementById('cartItems');
        const cartTotalEl = document.getElementById('cartTotal');
        const cartBadge = document.getElementById('cartBadge');
        const checkoutBtn = document.getElementById('checkoutBtn');

        // Quantity Modal Elements
        const quantityModal = document.getElementById('quantityModal');
        const qtyModalTitle = document.getElementById('qtyModalTitle');
        const qtyMinus = document.getElementById('qtyMinus');
        const qtyPlus = document.getElementById('qtyPlus');
        const qtyInput = document.getElementById('qtyInput');
        const cancelQty = document.getElementById('cancelQty');
        const confirmQty = document.getElementById('confirmQty');

        // Logic
        const perfumes = db.get('perfumes');
        let selectedProductForCart = null;

        // Render Products
        shopGrid.innerHTML = perfumes.map(p => `
            <div class="bg-white rounded-lg shadow hover:shadow-lg transition-shadow overflow-hidden flex flex-col group">
                <div class="h-64 overflow-hidden relative">
                    <img src="${p.image || 'https://via.placeholder.com/500x500?text=No+Image'}" alt="${p.name}" class="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-300">
                    ${p.stock === 0 ? '<div class="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">Rupture</div>' : ''}
                </div>
                <div class="p-4 flex-1 flex flex-col">
                    <div class="text-xs font-bold text-indigo-500 uppercase tracking-wide mb-1">${p.brandName}</div>
                    <h3 class="text-lg font-semibold text-gray-800 mb-2 truncate" title="${p.name}">${p.name}</h3>
                    <div class="flex justify-between items-center mt-auto">
                        <span class="text-xl font-bold text-gray-900">${p.price} DH</span>
                        ${p.stock > 0
                ? `<button class="open-qty-modal bg-indigo-600 text-white w-10 h-10 rounded-full flex items-center justify-center hover:bg-indigo-700 transition shadow-md" data-id="${p.id}" title="Ajouter au panier"><i class="fas fa-plus"></i></button>`
                : `<button class="bg-gray-300 text-gray-500 w-10 h-10 rounded-full flex items-center justify-center cursor-not-allowed" disabled><i class="fas fa-ban"></i></button>`
            }
                    </div>
                </div>
            </div>
        `).join('');

        // Cart Functions
        const updateCartUI = () => {
            cartBadge.textContent = cart.reduce((acc, item) => acc + item.quantity, 0);
            cartBadge.classList.toggle('hidden', cart.length === 0);

            const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            cartTotalEl.textContent = total.toFixed(2) + ' DH';
            checkoutBtn.disabled = cart.length === 0;
            checkoutBtn.classList.toggle('opacity-50', cart.length === 0);

            if (cart.length === 0) {
                cartItemsContainer.innerHTML = '<p class="text-center text-gray-500 mt-10">Votre panier est vide.</p>';
            } else {
                cartItemsContainer.innerHTML = cart.map(item => `
                    <div class="flex justify-between items-center border-b pb-2">
                        <div>
                            <p class="font-medium text-gray-800">${item.name}</p>
                            <p class="text-xs text-gray-500">${item.brandName}</p>
                            <div class="text-sm font-bold text-indigo-600">${item.price} DH x ${item.quantity}</div>
                        </div>
                        <button class="text-red-400 hover:text-red-600 remove-item" data-id="${item.id}">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                `).join('');
            }

            // Reattach listeners inside cart
            document.querySelectorAll('.remove-item').forEach(btn =>
                btn.addEventListener('click', (e) => {
                    const id = e.currentTarget.dataset.id;
                    cart = cart.filter(i => i.id !== id);
                    updateCartUI();
                })
            );
        };

        const openQuantityModal = (id) => {
            const product = perfumes.find(p => p.id === id);
            if (!product) return;
            selectedProductForCart = product;
            qtyModalTitle.textContent = `Ajouter "${product.name}"`;
            qtyInput.value = 1;
            quantityModal.classList.remove('hidden');
        };

        // Qty Modal Listeners
        qtyMinus.addEventListener('click', () => {
            let val = parseInt(qtyInput.value);
            if (val > 1) qtyInput.value = val - 1;
        });

        qtyPlus.addEventListener('click', () => {
            let val = parseInt(qtyInput.value);
            if (val < (selectedProductForCart?.stock || 99)) qtyInput.value = val + 1;
        });

        cancelQty.addEventListener('click', () => quantityModal.classList.add('hidden'));

        confirmQty.addEventListener('click', () => {
            if (!selectedProductForCart) return;
            const quantity = parseInt(qtyInput.value);

            const existing = cart.find(i => i.id === selectedProductForCart.id);
            if (existing) {
                existing.quantity += quantity;
            } else {
                cart.push({ ...selectedProductForCart, quantity: quantity });
            }

            updateCartUI();
            quantityModal.classList.add('hidden');
            cartBtn.click(); // Open cart to show user
        });

        // Event Listeners
        document.querySelectorAll('.open-qty-modal').forEach(btn =>
            btn.addEventListener('click', (e) => openQuantityModal(e.currentTarget.dataset.id))
        );

        cartBtn.addEventListener('click', () => cartModal.classList.remove('hidden'));
        closeCart.addEventListener('click', () => cartModal.classList.add('hidden'));

        checkoutBtn.addEventListener('click', () => {
            if (cart.length === 0) return;

            const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            const order = {
                id: crypto.randomUUID(),
                clientId: auth.currentUser.id,
                clientName: auth.currentUser.name || 'Client Web',
                date: new Date().toISOString(),
                totalAmount: total,
                status: 'Pending',
                items: cart.map(i => ({ id: i.id, name: i.name, quantity: i.quantity, price: i.price }))
            };

            db.add('orders', order);

            alert('Votre commande a été validée avec succès !');
            cart = [];
            updateCartUI();
            cartModal.classList.add('hidden');
        });
    }
};

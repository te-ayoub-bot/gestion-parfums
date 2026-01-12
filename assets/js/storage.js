window.App = window.App || {};

const STORAGE_KEY = 'perfume_app_db_v1';

class StorageService {
    constructor() {
        this.data = this._loadData();
    }

    _loadData() {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            return JSON.parse(stored);
        }
        // Initialize with mock data if empty
        const initialData = window.App.generateMockData();
        this._saveData(initialData);
        return initialData;
    }

    _saveData(data) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        this.data = data;
    }

    get(collection) {
        return this.data[collection] || [];
    }

    getById(collection, id) {
        return this.data[collection].find(item => item.id === id);
    }

    add(collection, item) {
        if (!this.data[collection]) this.data[collection] = [];
        this.data[collection].push(item);
        this._saveData(this.data);
        return item;
    }

    update(collection, id, updates) {
        if (!this.data[collection]) return null;
        const index = this.data[collection].findIndex(item => item.id === id);
        if (index === -1) return null;

        this.data[collection][index] = { ...this.data[collection][index], ...updates };
        this._saveData(this.data);
        return this.data[collection][index];
    }

    delete(collection, id) {
        if (!this.data[collection]) return false;
        const initialLength = this.data[collection].length;
        this.data[collection] = this.data[collection].filter(item => item.id !== id);
        if (this.data[collection].length !== initialLength) {
            this._saveData(this.data);
            return true;
        }
        return false;
    }

    // Advanced query helper
    query(collection, { filter = null, sort = null, page = 1, limit = 10 } = {}) {
        let items = this.get(collection);

        // Filtering
        if (filter) {
            const searchTerm = filter.toLowerCase();
            items = items.filter(item =>
                Object.values(item).some(val =>
                    String(val).toLowerCase().includes(searchTerm)
                )
            );
        }

        // Sorting (basic implementation)
        if (sort && sort.field) {
            items.sort((a, b) => {
                const valA = a[sort.field];
                const valB = b[sort.field];
                if (valA < valB) return sort.direction === 'asc' ? -1 : 1;
                if (valA > valB) return sort.direction === 'asc' ? 1 : -1;
                return 0;
            });
        }

        // Pagination
        const total = items.length;
        const start = (page - 1) * limit;
        const end = start + limit;
        const paginatedItems = items.slice(start, end);

        return {
            items: paginatedItems,
            total,
            page,
            totalPages: Math.ceil(total / limit)
        };
    }

    reset() {
        localStorage.removeItem(STORAGE_KEY);
        this.data = this._loadData();
    }
}

window.App.db = new StorageService();

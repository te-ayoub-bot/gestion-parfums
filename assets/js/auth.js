window.App = window.App || {};

class AuthService {
    constructor() {
        this.currentUser = JSON.parse(localStorage.getItem('current_user'));
    }

    login(username, password) {
        // Mock login - as per requirements: admin / admin OR client / client
        if (username === 'admin' && password === 'admin') {
            const user = { id: '1', username: 'admin', role: 'admin', name: 'Administrator' };
            this.currentUser = user;
            localStorage.setItem('current_user', JSON.stringify(user));
            return { success: true, user };
        }

        if (username === 'client' && password === 'client') {
            const user = { id: '999', username: 'client', role: 'user', name: 'Client Test' };
            this.currentUser = user;
            localStorage.setItem('current_user', JSON.stringify(user));
            return { success: true, user };
        }

        return { success: false, message: 'Identifiants invalides' };
    }

    logout() {
        this.currentUser = null;
        localStorage.removeItem('current_user');
        window.location.href = 'login.html';
    }

    isAuthenticated() {
        return !!this.currentUser;
    }

    requireAuth() {
        if (!this.isAuthenticated()) {
            window.location.href = 'login.html';
        }
    }
}

window.App.auth = new AuthService();

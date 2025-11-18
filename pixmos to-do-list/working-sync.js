// Working Cross-Device Sync System
class WorkingSync {
    constructor() {
        this.userID = null;
        this.userPassword = null;
        this.isLoggedIn = false;
        this.syncURL = 'https://api.jsonbin.io/v3/b';
        this.masterKey = '$2a$10$VQiS.Cl0ObU7O.lUiKABiOBjXzlHXiloqBSTifHiA5qEAg9S5.VGG';
        this.init();
    }

    init() {
        // Check if user is already logged in
        const savedID = localStorage.getItem('userID');
        const savedPassword = localStorage.getItem('userPassword');
        
        if (savedID && savedPassword) {
            this.userID = savedID;
            this.userPassword = savedPassword;
            this.isLoggedIn = true;
            this.hideLoginModal();
            this.showUserInfo();
            this.loadUserData();
        } else {
            this.showLoginModal();
        }

        this.setupEventListeners();
    }

    setupEventListeners() {
        const loginForm = document.getElementById('simple-login-form');
        const logoutBtn = document.getElementById('simple-logout-btn');

        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }

        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                this.handleLogout();
            });
        }
    }

    async handleLogin() {
        const id = document.getElementById('user-id').value.trim();
        const password = document.getElementById('user-password').value.trim();
        const errorDiv = document.getElementById('login-error');

        if (!id || !password) {
            this.showError(errorDiv, 'Please enter both ID and Password');
            return;
        }

        if (id.length < 3) {
            this.showError(errorDiv, 'ID must be at least 3 characters');
            return;
        }

        if (password.length < 4) {
            this.showError(errorDiv, 'Password must be at least 4 characters');
            return;
        }

        // Save credentials
        this.userID = id;
        this.userPassword = password;
        this.isLoggedIn = true;

        // Save to localStorage for auto-login
        localStorage.setItem('userID', id);
        localStorage.setItem('userPassword', password);

        this.clearError(errorDiv);
        this.hideLoginModal();
        this.showUserInfo();
        
        // Try to load data from cloud first, then local
        try {
            await this.loadFromCloud();
            this.showSuccessMessage('Welcome back! Data synced from cloud 🌐');
        } catch (error) {
            console.log('Cloud load failed, loading local data:', error);
            this.loadFromLocal();
            this.showSuccessMessage('Welcome back! Using local data 📱');
        }
    }

    async loadFromCloud() {
        const binId = this.getBinId();
        
        if (!binId) {
            throw new Error('No cloud data found');
        }

        try {
            const response = await fetch(`${this.syncURL}/${binId}`, {
                method: 'GET',
                headers: {
                    'X-Master-Key': this.masterKey
                }
            });

            if (response.ok) {
                const result = await response.json();
                const data = result.record;
                
                // Verify this is the correct user's data
                if (data.userID === this.userID && data.userPassword === this.userPassword) {
                    this.applyDataToApp(data);
                    this.saveToLocal(data); // Backup locally
                    console.log('✅ Data loaded from cloud');
                    this.showCloudStatus('synced');
                } else {
                    throw new Error('Invalid user data');
                }
            } else {
                throw new Error('Failed to load from cloud');
            }
        } catch (error) {
            console.error('Cloud load error:', error);
            throw error;
        }
    }

    async saveToCloud(data) {
        const cloudData = {
            userID: this.userID,
            userPassword: this.userPassword,
            ...data,
            lastSaved: new Date().toISOString()
        };

        try {
            const binId = this.getBinId();
            
            if (binId) {
                // Update existing bin
                await this.updateCloudData(binId, cloudData);
            } else {
                // Create new bin
                await this.createCloudData(cloudData);
            }
            
            console.log('☁️ Data saved to cloud');
            this.showCloudStatus('synced');
        } catch (error) {
            console.error('Cloud save error:', error);
            this.showCloudStatus('error');
        }
    }

    async createCloudData(data) {
        const response = await fetch(this.syncURL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Master-Key': this.masterKey,
                'X-Bin-Name': `TodoApp_${this.userID}`
            },
            body: JSON.stringify(data)
        });

        if (response.ok) {
            const result = await response.json();
            this.setBinId(result.metadata.id);
            this.showSuccessMessage('Cloud sync enabled! 🌐');
        } else {
            throw new Error('Failed to create cloud storage');
        }
    }

    async updateCloudData(binId, data) {
        const response = await fetch(`${this.syncURL}/${binId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'X-Master-Key': this.masterKey
            },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            throw new Error('Failed to update cloud storage');
        }
    }

    getBinId() {
        return localStorage.getItem(`binId_${this.userID}_${this.userPassword}`);
    }

    setBinId(binId) {
        localStorage.setItem(`binId_${this.userID}_${this.userPassword}`, binId);
    }

    loadFromLocal() {
        const storageKey = `userData_${this.userID}_${this.userPassword}`;
        const savedData = localStorage.getItem(storageKey);

        if (savedData) {
            try {
                const data = JSON.parse(savedData);
                this.applyDataToApp(data);
                console.log('📱 Data loaded from local storage');
            } catch (error) {
                console.error('Error loading local data:', error);
            }
        }
    }

    saveToLocal(data = null) {
        if (!data && window.app) {
            data = {
                todos: window.app.todos,
                dreams: window.app.dreams,
                userData: window.app.userData,
                weeklyData: window.app.weeklyData,
                monthlyData: window.app.monthlyData,
                categories: window.app.categories,
                notes: window.app.notes,
                customSubmitTime: window.app.customSubmitTime,
                lastCheckDate: window.app.lastCheckDate
            };
        }

        if (data) {
            const storageKey = `userData_${this.userID}_${this.userPassword}`;
            localStorage.setItem(storageKey, JSON.stringify(data));
        }
    }

    applyDataToApp(data) {
        if (window.app) {
            window.app.todos = data.todos || [];
            window.app.dreams = data.dreams || [];
            window.app.userData = data.userData || { totalCompleted: 0, currentStreak: 0, longestStreak: 0 };
            window.app.weeklyData = data.weeklyData || [0, 0, 0, 0, 0, 0, 0];
            window.app.monthlyData = data.monthlyData || {};
            window.app.categories = data.categories || [];
            window.app.notes = data.notes || '';
            window.app.customSubmitTime = data.customSubmitTime || { hour: 12, minute: 0, ampm: 'AM' };
            window.app.lastCheckDate = data.lastCheckDate || null;
            
            window.app.updateUI();
        }
    }

    async saveUserData() {
        if (!this.isLoggedIn || !window.app) return;

        const data = {
            todos: window.app.todos,
            dreams: window.app.dreams,
            userData: window.app.userData,
            weeklyData: window.app.weeklyData,
            monthlyData: window.app.monthlyData,
            categories: window.app.categories,
            notes: window.app.notes,
            customSubmitTime: window.app.customSubmitTime,
            lastCheckDate: window.app.lastCheckDate
        };

        // Save locally first (immediate)
        this.saveToLocal(data);
        
        // Then save to cloud (async)
        await this.saveToCloud(data);
    }

    handleLogout() {
        // Clear credentials
        this.userID = null;
        this.userPassword = null;
        this.isLoggedIn = false;

        // Clear localStorage
        localStorage.removeItem('userID');
        localStorage.removeItem('userPassword');

        // Clear app data
        if (window.app) {
            window.app.todos = [];
            window.app.dreams = [];
            window.app.userData = { totalCompleted: 0, currentStreak: 0, longestStreak: 0 };
            window.app.weeklyData = [0, 0, 0, 0, 0, 0, 0];
            window.app.monthlyData = {};
            window.app.categories = [];
            window.app.notes = '';
            window.app.updateUI();
        }

        this.hideUserInfo();
        this.showLoginModal();
        this.showSuccessMessage('Logged out successfully!');
    }

    // UI Helper Methods
    showLoginModal() {
        const modal = document.getElementById('simple-login-modal');
        if (modal) modal.style.display = 'flex';
    }

    hideLoginModal() {
        const modal = document.getElementById('simple-login-modal');
        if (modal) modal.style.display = 'none';
    }

    showUserInfo() {
        const userInfo = document.getElementById('simple-user-info');
        const userIdSpan = document.getElementById('current-user-id');
        
        if (userInfo && userIdSpan && this.userID) {
            userIdSpan.textContent = this.userID;
            userInfo.style.display = 'flex';
        }
    }

    hideUserInfo() {
        const userInfo = document.getElementById('simple-user-info');
        if (userInfo) userInfo.style.display = 'none';
    }

    showError(errorDiv, message) {
        if (errorDiv) {
            errorDiv.textContent = message;
            errorDiv.style.display = 'block';
        }
    }

    clearError(errorDiv) {
        if (errorDiv) errorDiv.style.display = 'none';
    }

    showCloudStatus(status) {
        const userInfo = document.getElementById('simple-user-info');
        if (!userInfo) return;

        let existingStatus = userInfo.querySelector('.cloud-status');
        if (existingStatus) existingStatus.remove();

        const statusDiv = document.createElement('div');
        statusDiv.className = 'cloud-status';
        
        if (status === 'synced') {
            statusDiv.innerHTML = '<i class="fas fa-cloud-upload-alt" style="color: #00E676;"></i>';
            statusDiv.title = 'Data synced to cloud';
        } else if (status === 'error') {
            statusDiv.innerHTML = '<i class="fas fa-cloud-exclamation" style="color: #FFA726;"></i>';
            statusDiv.title = 'Cloud sync failed - data saved locally';
        }

        statusDiv.style.cssText = 'font-size: 0.8rem; margin-left: 0.3rem;';

        const userDetails = userInfo.querySelector('.simple-user-details');
        if (userDetails) userDetails.appendChild(statusDiv);
    }

    showSuccessMessage(message) {
        const successDiv = document.createElement('div');
        successDiv.className = 'success-message';
        successDiv.textContent = message;
        successDiv.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: linear-gradient(45deg, #00E676, #4CAF50);
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 12px;
            box-shadow: 0 0 20px rgba(0, 230, 118, 0.3);
            z-index: 10000;
            font-weight: 600;
            animation: slideIn 0.3s ease;
            text-align: center;
        `;

        document.body.appendChild(successDiv);
        setTimeout(() => successDiv.remove(), 3000);
    }

    isUserLoggedIn() {
        return this.isLoggedIn;
    }
}

// Initialize working sync system
window.workingSync = new WorkingSync();

// Auto-save integration
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        if (window.app) {
            const originalSaveData = window.app.saveData;
            window.app.saveData = function() {
                originalSaveData.call(this);
                
                if (window.workingSync && window.workingSync.isUserLoggedIn()) {
                    window.workingSync.saveUserData().catch(error => {
                        console.log('Sync save failed:', error);
                    });
                }
            };
        }
    }, 1000);
});

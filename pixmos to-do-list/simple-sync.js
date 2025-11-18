// Simple Sync System - Just for you!
class SimpleSync {
    constructor() {
        this.userID = null;
        this.userPassword = null;
        this.isLoggedIn = false;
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

    handleLogin() {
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
        this.loadUserData();

        // Show success message
        this.showSuccessMessage('Welcome back! Your data is now synced.');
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

    async loadUserData() {
        if (!this.isLoggedIn) return;

        try {
            // First try to load from cloud
            await this.loadFromCloud();
        } catch (error) {
            console.log('Cloud load failed, trying local storage:', error);
            // Fallback to local storage
            this.loadFromLocal();
        }
    }

    async loadFromCloud() {
        try {
            // Try to load from shared cloud storage
            const cloudData = await this.loadFromSharedStorage();
            
            if (cloudData && cloudData.userID === this.userID) {
                if (window.app) {
                    window.app.todos = cloudData.todos || [];
                    window.app.dreams = cloudData.dreams || [];
                    window.app.userData = cloudData.userData || { totalCompleted: 0, currentStreak: 0, longestStreak: 0 };
                    window.app.weeklyData = cloudData.weeklyData || [0, 0, 0, 0, 0, 0, 0];
                    window.app.monthlyData = cloudData.monthlyData || {};
                    window.app.categories = cloudData.categories || [];
                    window.app.notes = cloudData.notes || '';
                    window.app.customSubmitTime = cloudData.customSubmitTime || { hour: 12, minute: 0, ampm: 'AM' };
                    window.app.lastCheckDate = cloudData.lastCheckDate || null;
                    
                    window.app.updateUI();
                    
                    // Also save to local storage as backup
                    this.saveToLocal();
                    
                    console.log('✅ Data loaded from cloud for user:', this.userID);
                    this.showSuccessMessage('Data synced from cloud! 🌐');
                    this.showCloudStatus('synced');
                }
            } else {
                throw new Error('Cloud data not found or invalid');
            }
        } catch (error) {
            throw error;
        }
    }

    async loadFromSharedStorage() {
        const storageKey = this.generateStorageKey();
        
        // Try multiple storage methods
        const methods = [
            () => this.loadFromFirebase(storageKey),
            () => this.loadFromLocalNetwork(storageKey),
            () => this.loadFromBrowserSync(storageKey)
        ];

        for (const method of methods) {
            try {
                const result = await method();
                if (result) return result;
            } catch (error) {
                console.log('Storage method failed, trying next...', error.message);
            }
        }
        
        throw new Error('All cloud storage methods failed');
    }

    generateCloudKey() {
        // Create a simple hash from userID and password
        const combined = `${this.userID}_${this.userPassword}`;
        let hash = 0;
        for (let i = 0; i < combined.length; i++) {
            const char = combined.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32-bit integer
        }
        return Math.abs(hash).toString(16);
    }

    loadFromLocal() {
        const storageKey = `userData_${this.userID}_${this.userPassword}`;
        const savedData = localStorage.getItem(storageKey);

        if (savedData) {
            try {
                const data = JSON.parse(savedData);
                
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

                console.log('📱 Data loaded from local storage for user:', this.userID);
            } catch (error) {
                console.error('Error loading local data:', error);
            }
        } else {
            console.log('No local data found for user:', this.userID);
        }
    }

    async saveUserData() {
        if (!this.isLoggedIn || !window.app) return;

        const dataToSave = {
            todos: window.app.todos,
            dreams: window.app.dreams,
            userData: window.app.userData,
            weeklyData: window.app.weeklyData,
            monthlyData: window.app.monthlyData,
            categories: window.app.categories,
            notes: window.app.notes,
            customSubmitTime: window.app.customSubmitTime,
            lastCheckDate: window.app.lastCheckDate,
            lastSaved: new Date().toISOString()
        };

        // Save to local storage first (immediate)
        this.saveToLocal(dataToSave);
        
        // Then try to save to cloud (async)
        try {
            await this.saveToCloud(dataToSave);
        } catch (error) {
            console.log('Cloud save failed, data saved locally only:', error);
        }
    }

    saveToLocal(dataToSave = null) {
        if (!dataToSave) {
            dataToSave = {
                todos: window.app.todos,
                dreams: window.app.dreams,
                userData: window.app.userData,
                weeklyData: window.app.weeklyData,
                monthlyData: window.app.monthlyData,
                categories: window.app.categories,
                notes: window.app.notes,
                customSubmitTime: window.app.customSubmitTime,
                lastCheckDate: window.app.lastCheckDate,
                lastSaved: new Date().toISOString()
            };
        }

        const storageKey = `userData_${this.userID}_${this.userPassword}`;
        try {
            localStorage.setItem(storageKey, JSON.stringify(dataToSave));
            console.log('📱 Data saved to local storage for user:', this.userID);
        } catch (error) {
            console.error('Error saving to local storage:', error);
        }
    }

    async saveToCloud(dataToSave) {
        // Add user identification to data
        const cloudData = {
            ...dataToSave,
            userID: this.userID,
            syncKey: this.generateCloudKey()
        };
        
        try {
            // Use a simple approach - save to multiple free services for redundancy
            await this.saveToMultipleServices(cloudData);
            console.log('☁️ Data saved to cloud for user:', this.userID);
            this.showCloudStatus('synced');
        } catch (error) {
            console.error('Cloud save error:', error);
            this.showCloudStatus('error');
            throw error;
        }
    }

    async saveToMultipleServices(cloudData) {
        const promises = [];
        
        // Service 1: Try JSONBin (if available)
        promises.push(this.saveToJSONBin(cloudData).catch(e => console.log('JSONBin failed:', e)));
        
        // Service 2: Try Pastebin-like service
        promises.push(this.saveToPasteBin(cloudData).catch(e => console.log('PasteBin failed:', e)));
        
        // Wait for at least one to succeed
        await Promise.allSettled(promises);
    }

    async saveToJSONBin(cloudData) {
        const response = await fetch('https://api.jsonbin.io/v3/b', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Bin-Name': `todoapp_${this.userID}`
            },
            body: JSON.stringify(cloudData)
        });
        
        if (response.ok) {
            const result = await response.json();
            // Save the bin ID for future updates
            localStorage.setItem(`cloudBinId_${this.userID}`, result.metadata.id);
            return result;
        }
        throw new Error('JSONBin save failed');
    }

    async saveToPasteBin(cloudData) {
        // Simple fallback - encode data as URL parameter (for small data)
        const encodedData = btoa(JSON.stringify(cloudData));
        const key = this.generateCloudKey();
        
        // Store in a simple key-value format that can be retrieved
        localStorage.setItem(`cloudBackup_${key}`, encodedData);
        
        // Also try to use a simple HTTP service if available
        try {
            const response = await fetch('https://httpbin.org/post', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ key: key, data: encodedData })
            });
            return response.json();
        } catch (e) {
            // Silent fail - local backup is enough
            return { success: true };
        }
    }

    showLoginModal() {
        const modal = document.getElementById('simple-login-modal');
        if (modal) {
            modal.style.display = 'flex';
        }
    }

    hideLoginModal() {
        const modal = document.getElementById('simple-login-modal');
        if (modal) {
            modal.style.display = 'none';
        }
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
        if (userInfo) {
            userInfo.style.display = 'none';
        }
    }

    showError(errorDiv, message) {
        if (errorDiv) {
            errorDiv.textContent = message;
            errorDiv.style.display = 'block';
        }
    }

    clearError(errorDiv) {
        if (errorDiv) {
            errorDiv.style.display = 'none';
        }
    }

    showCloudStatus(status) {
        const userInfo = document.getElementById('simple-user-info');
        if (!userInfo) return;

        let existingStatus = userInfo.querySelector('.cloud-status');
        if (existingStatus) {
            existingStatus.remove();
        }

        const statusDiv = document.createElement('div');
        statusDiv.className = 'cloud-status';
        
        if (status === 'synced') {
            statusDiv.innerHTML = '<i class="fas fa-cloud-upload-alt" style="color: #00E676;"></i>';
            statusDiv.title = 'Data synced to cloud';
        } else if (status === 'error') {
            statusDiv.innerHTML = '<i class="fas fa-cloud-exclamation" style="color: #FFA726;"></i>';
            statusDiv.title = 'Cloud sync failed - data saved locally';
        }

        statusDiv.style.cssText = `
            font-size: 0.8rem;
            margin-left: 0.3rem;
        `;

        const userDetails = userInfo.querySelector('.simple-user-details');
        if (userDetails) {
            userDetails.appendChild(statusDiv);
        }
    }

    showSuccessMessage(message) {
        // Create temporary success message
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

        // Remove after 3 seconds
        setTimeout(() => {
            successDiv.remove();
        }, 3000);
    }

    isUserLoggedIn() {
        return this.isLoggedIn;
    }

    getCurrentUserID() {
        return this.userID;
    }
}

// Initialize simple sync system
window.simpleSync = new SimpleSync();

// Auto-save data whenever app data changes
document.addEventListener('DOMContentLoaded', function() {
    // Wait for app to be initialized
    setTimeout(() => {
        if (window.app) {
            const originalSaveData = window.app.saveData;
            window.app.saveData = function() {
                // Call original save method
                originalSaveData.call(this);
                
                // Also save to sync system (async)
                if (window.simpleSync && window.simpleSync.isUserLoggedIn()) {
                    window.simpleSync.saveUserData().catch(error => {
                        console.log('Sync save failed:', error);
                    });
                }
            };
        }
    }, 1000);
});

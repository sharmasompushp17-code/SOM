// Authentication Manager
class AuthManager {
    constructor() {
        this.currentUser = null;
        this.onAuthStateChanged = null;
        this.init();
    }

    init() {
        // Listen for authentication state changes
        firebaseAuth.onAuthStateChanged((user) => {
            this.currentUser = user;
            if (user) {
                console.log('User signed in:', user.email);
                this.hideAuthModal();
                this.showUserInfo();
                // Load user data from Firestore
                this.loadUserData();
            } else {
                console.log('User signed out');
                this.showAuthModal();
                this.hideUserInfo();
                // Clear local data when signed out
                this.clearLocalData();
            }
            
            if (this.onAuthStateChanged) {
                this.onAuthStateChanged(user);
            }
        });

        this.setupEventListeners();
    }

    setupEventListeners() {
        // Login form
        const loginForm = document.getElementById('login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }

        // Signup form
        const signupForm = document.getElementById('signup-form');
        if (signupForm) {
            signupForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleSignup();
            });
        }

        // Switch between login/signup
        const showSignup = document.getElementById('show-signup');
        const showLogin = document.getElementById('show-login');
        
        if (showSignup) {
            showSignup.addEventListener('click', (e) => {
                e.preventDefault();
                this.showSignupForm();
            });
        }

        if (showLogin) {
            showLogin.addEventListener('click', (e) => {
                e.preventDefault();
                this.showLoginForm();
            });
        }

        // Logout button
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                this.handleLogout();
            });
        }
    }

    async handleLogin() {
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        const errorDiv = document.getElementById('login-error');

        try {
            this.showLoading('login-submit-btn', 'Signing in...');
            await firebaseAuth.signInWithEmailAndPassword(email, password);
            this.clearError(errorDiv);
        } catch (error) {
            this.showError(errorDiv, this.getErrorMessage(error.code));
        } finally {
            this.hideLoading('login-submit-btn', 'Sign In');
        }
    }

    async handleSignup() {
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;
        const confirmPassword = document.getElementById('signup-confirm-password').value;
        const errorDiv = document.getElementById('signup-error');

        // Validate passwords match
        if (password !== confirmPassword) {
            this.showError(errorDiv, 'Passwords do not match');
            return;
        }

        if (password.length < 6) {
            this.showError(errorDiv, 'Password must be at least 6 characters');
            return;
        }

        try {
            this.showLoading('signup-submit-btn', 'Creating account...');
            const userCredential = await firebaseAuth.createUserWithEmailAndPassword(email, password);
            
            // Initialize user data in Firestore
            await this.initializeUserData(userCredential.user.uid);
            
            this.clearError(errorDiv);
        } catch (error) {
            this.showError(errorDiv, this.getErrorMessage(error.code));
        } finally {
            this.hideLoading('signup-submit-btn', 'Create Account');
        }
    }

    async handleLogout() {
        try {
            await firebaseAuth.signOut();
        } catch (error) {
            console.error('Logout error:', error);
        }
    }

    async initializeUserData(userId) {
        const initialData = {
            todos: [],
            dreams: [],
            userData: {
                totalCompleted: 0,
                currentStreak: 0,
                longestStreak: 0
            },
            weeklyData: [0, 0, 0, 0, 0, 0, 0],
            monthlyData: {},
            categories: [],
            notes: '',
            customSubmitTime: { hour: 12, minute: 0, ampm: 'AM' },
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            lastUpdated: firebase.firestore.FieldValue.serverTimestamp()
        };

        await firebaseDb.collection('users').doc(userId).set(initialData);
    }

    async loadUserData() {
        if (!this.currentUser) return;

        try {
            const doc = await firebaseDb.collection('users').doc(this.currentUser.uid).get();
            
            if (doc.exists) {
                const data = doc.data();
                
                // Update the app with user data
                if (window.app) {
                    window.app.todos = data.todos || [];
                    window.app.dreams = data.dreams || [];
                    window.app.userData = data.userData || { totalCompleted: 0, currentStreak: 0, longestStreak: 0 };
                    window.app.weeklyData = data.weeklyData || [0, 0, 0, 0, 0, 0, 0];
                    window.app.monthlyData = data.monthlyData || {};
                    window.app.categories = data.categories || [];
                    window.app.notes = data.notes || '';
                    window.app.customSubmitTime = data.customSubmitTime || { hour: 12, minute: 0, ampm: 'AM' };
                    
                    // Update UI
                    window.app.updateUI();
                }
            }
        } catch (error) {
            console.error('Error loading user data:', error);
        }
    }

    async saveUserData(data) {
        if (!this.currentUser) return;

        try {
            await firebaseDb.collection('users').doc(this.currentUser.uid).update({
                ...data,
                lastUpdated: firebase.firestore.FieldValue.serverTimestamp()
            });
        } catch (error) {
            console.error('Error saving user data:', error);
        }
    }

    clearLocalData() {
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
    }

    showAuthModal() {
        const modal = document.getElementById('auth-modal');
        if (modal) {
            modal.style.display = 'flex';
            this.showLoginForm();
        }
    }

    hideAuthModal() {
        const modal = document.getElementById('auth-modal');
        if (modal) {
            modal.style.display = 'none';
        }
    }

    showLoginForm() {
        document.getElementById('login-container').style.display = 'block';
        document.getElementById('signup-container').style.display = 'none';
        document.getElementById('auth-title').textContent = 'Welcome Back';
    }

    showSignupForm() {
        document.getElementById('login-container').style.display = 'none';
        document.getElementById('signup-container').style.display = 'block';
        document.getElementById('auth-title').textContent = 'Create Account';
    }

    showUserInfo() {
        const userInfo = document.getElementById('user-info');
        const userEmail = document.getElementById('user-email');
        
        if (userInfo && userEmail && this.currentUser) {
            userEmail.textContent = this.currentUser.email;
            userInfo.style.display = 'flex';
        }
    }

    hideUserInfo() {
        const userInfo = document.getElementById('user-info');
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

    showLoading(buttonId, text) {
        const button = document.getElementById(buttonId);
        if (button) {
            button.disabled = true;
            button.innerHTML = `<i class="fas fa-spinner fa-spin"></i> ${text}`;
        }
    }

    hideLoading(buttonId, originalText) {
        const button = document.getElementById(buttonId);
        if (button) {
            button.disabled = false;
            button.innerHTML = originalText;
        }
    }

    getErrorMessage(errorCode) {
        switch (errorCode) {
            case 'auth/user-not-found':
                return 'No account found with this email address.';
            case 'auth/wrong-password':
                return 'Incorrect password. Please try again.';
            case 'auth/email-already-in-use':
                return 'An account with this email already exists.';
            case 'auth/weak-password':
                return 'Password should be at least 6 characters.';
            case 'auth/invalid-email':
                return 'Please enter a valid email address.';
            case 'auth/too-many-requests':
                return 'Too many failed attempts. Please try again later.';
            default:
                return 'An error occurred. Please try again.';
        }
    }

    isAuthenticated() {
        return !!this.currentUser;
    }

    getCurrentUser() {
        return this.currentUser;
    }
}

// Initialize authentication manager
window.authManager = new AuthManager();

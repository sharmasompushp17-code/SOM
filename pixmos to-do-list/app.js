// PinMe - Motivational Todo & Dream Tracker
// Main Application JavaScript

class PinMeApp {
    constructor() {
        this.currentPage = 'home';
        this.todos = [];
        this.dreams = [];
        this.userData = {
            streak: 0,
            bestStreak: 0,
            totalCompleted: 0,
            totalDays: 0,
            badges: [],
            completionHistory: []
        };
        
        this.motivationalQuotes = [
            { text: "The future depends on what you do today.", author: "Mahatma Gandhi" },
            { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" },
            { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
            { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
            { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
            { text: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius" },
            { text: "Everything you've ever wanted is on the other side of fear.", author: "George Addair" },
            { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" }
        ];

        this.badges = [
            { id: 'first-task', name: 'First Steps', icon: '🎯', description: 'Complete your first task' },
            { id: 'streak-3', name: '3 Day Streak', icon: '🔥', description: 'Complete tasks for 3 days in a row' },
            { id: 'streak-7', name: 'Week Warrior', icon: '⚡', description: 'Complete tasks for 7 days in a row' },
            { id: 'streak-30', name: 'Monthly Master', icon: '👑', description: 'Complete tasks for 30 days in a row' },
            { id: 'perfect-day', name: 'Perfect Day', icon: '⭐', description: 'Complete all tasks in a day' },
            { id: 'dream-keeper', name: 'Dream Keeper', icon: '💫', description: 'Add your first dream' },
            { id: 'early-bird', name: 'Early Bird', icon: '🌅', description: 'Submit tasks before 8 AM' },
            { id: 'consistent', name: 'Consistent', icon: '📈', description: 'Complete tasks 5 days in a row' }
        ];

        this.currentDreamIndex = 0;
        this.topDreams = [null, null, null]; // Top 3 dreams for home display
        
        this.init();
    }

    init() {
        this.loadData();
        this.setupEventListeners();
        this.createParticles();
        this.updateDateTime();
        this.updateUI();
        this.checkSubmissionStatus();
        this.displayDailyQuote();
        this.initChart();
        
        // Hide loading screen
        setTimeout(() => {
            const loadingScreen = document.getElementById('loading-screen');
            if (loadingScreen) {
                loadingScreen.classList.add('fade-out');
                setTimeout(() => {
                    loadingScreen.style.display = 'none';
                }, 500);
            }
        }, 2000);

        // Update time every minute
        setInterval(() => {
            this.updateDateTime();
            this.checkSubmissionStatus();
        }, 60000);
    }

    createParticles() {
        const container = document.getElementById('particles-container');
        const particleCount = 50;
        
        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            
            // Random position
            particle.style.left = Math.random() * 100 + '%';
            particle.style.top = Math.random() * 100 + '%';
            
            // Random animation delay and duration
            particle.style.animationDelay = Math.random() * 6 + 's';
            particle.style.animationDuration = (Math.random() * 4 + 4) + 's';
            
            // Random size
            const size = Math.random() * 4 + 2;
            particle.style.width = size + 'px';
            particle.style.height = size + 'px';
            
            container.appendChild(particle);
        }
    }

    initChart() {
        const canvas = document.getElementById('progress-chart');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        this.chartCtx = ctx;
        this.drawChart();
    }

    drawChart() {
        if (!this.chartCtx) return;
        
        const canvas = this.chartCtx.canvas;
        const width = canvas.width;
        const height = canvas.height;
        
        // Clear canvas
        this.chartCtx.clearRect(0, 0, width, height);
        
        // Sample data for weekly progress (last 7 days)
        const weekData = this.getWeeklyData();
        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        
        // Chart dimensions
        const padding = 40;
        const chartWidth = width - padding * 2;
        const chartHeight = height - padding * 2;
        
        // Draw grid lines
        this.chartCtx.strokeStyle = 'rgba(156, 39, 255, 0.2)';
        this.chartCtx.lineWidth = 1;
        
        for (let i = 0; i <= 4; i++) {
            const y = padding + (chartHeight / 4) * i;
            this.chartCtx.beginPath();
            this.chartCtx.moveTo(padding, y);
            this.chartCtx.lineTo(width - padding, y);
            this.chartCtx.stroke();
        }
        
        // Draw progress line
        this.chartCtx.strokeStyle = '#9C27FF';
        this.chartCtx.lineWidth = 3;
        this.chartCtx.lineCap = 'round';
        this.chartCtx.lineJoin = 'round';
        
        this.chartCtx.beginPath();
        weekData.forEach((value, index) => {
            const x = padding + (chartWidth / 6) * index;
            const y = padding + chartHeight - (value / 100) * chartHeight;
            
            if (index === 0) {
                this.chartCtx.moveTo(x, y);
            } else {
                this.chartCtx.lineTo(x, y);
            }
        });
        this.chartCtx.stroke();
        
        // Draw data points
        this.chartCtx.fillStyle = '#CF42FF';
        weekData.forEach((value, index) => {
            const x = padding + (chartWidth / 6) * index;
            const y = padding + chartHeight - (value / 100) * chartHeight;
            
            this.chartCtx.beginPath();
            this.chartCtx.arc(x, y, 4, 0, Math.PI * 2);
            this.chartCtx.fill();
            
            // Add glow effect
            this.chartCtx.shadowColor = '#CF42FF';
            this.chartCtx.shadowBlur = 10;
            this.chartCtx.fill();
            this.chartCtx.shadowBlur = 0;
        });
        
        // Draw day labels
        this.chartCtx.fillStyle = '#B39DDB';
        this.chartCtx.font = '12px Space Grotesk';
        this.chartCtx.textAlign = 'center';
        
        days.forEach((day, index) => {
            const x = padding + (chartWidth / 6) * index;
            this.chartCtx.fillText(day, x, height - 10);
        });
    }

    getWeeklyData() {
        // Generate sample weekly completion data
        // In a real app, this would come from stored completion history
        const today = new Date().getDay();
        const data = [65, 80, 45, 90, 75, 85, 70]; // Sample completion percentages
        
        // Rotate array to start from Monday
        const mondayStart = today === 0 ? 6 : today - 1;
        return [...data.slice(mondayStart), ...data.slice(0, mondayStart)];
    }

    loadData() {
        const savedTodos = localStorage.getItem('pinme-todos');
        const savedDreams = localStorage.getItem('pinme-dreams');
        const savedUserData = localStorage.getItem('pinme-userdata');
        const savedSettings = localStorage.getItem('pinme-settings');

        if (savedTodos) {
            this.todos = JSON.parse(savedTodos);
        }

        if (savedDreams) {
            this.dreams = JSON.parse(savedDreams);
        }

        if (savedUserData) {
            this.userData = { ...this.userData, ...JSON.parse(savedUserData) };
        }

        if (savedSettings) {
            this.settings = JSON.parse(savedSettings);
        }

        // Check if it's a new day and reset todos if needed
        this.checkNewDay();
    }

    saveData() {
        localStorage.setItem('pinme-todos', JSON.stringify(this.todos));
        localStorage.setItem('pinme-dreams', JSON.stringify(this.dreams));
        localStorage.setItem('pinme-userdata', JSON.stringify(this.userData));
        
        if (this.settings) {
            localStorage.setItem('pinme-settings', JSON.stringify(this.settings));
        }
    }

    checkNewDay() {
        const today = new Date().toDateString();
        const lastActiveDate = localStorage.getItem('pinme-last-active');
        
        if (lastActiveDate !== today) {
            // New day - reset todos and update streak
            if (lastActiveDate) {
                this.processEndOfDay();
            }
            this.todos = [];
            localStorage.setItem('pinme-last-active', today);
            this.saveData();
        }
    }

    processEndOfDay() {
        const completedTodos = this.todos.filter(todo => todo.completed).length;
        const totalTodos = this.todos.length;
        const completionRate = totalTodos > 0 ? (completedTodos / totalTodos) * 100 : 0;

        // Update completion history
        this.userData.completionHistory.push({
            date: new Date().toDateString(),
            completed: completedTodos,
            total: totalTodos,
            rate: completionRate
        });

        // Update streak
        if (completionRate === 100 && totalTodos > 0) {
            this.userData.streak += 1;
            this.userData.bestStreak = Math.max(this.userData.bestStreak, this.userData.streak);
        } else {
            this.userData.streak = 0;
        }

        this.userData.totalCompleted += completedTodos;
        this.userData.totalDays += 1;

        // Check for new badges
        this.checkBadges();
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const page = e.currentTarget.dataset.page;
                this.switchPage(page);
            });
        });

        // Theme toggle
        document.getElementById('theme-toggle').addEventListener('click', () => {
            this.toggleTheme();
        });

        // Settings
        document.getElementById('settings-btn').addEventListener('click', () => {
            this.showSettings();
        });

        // Todo functionality
        document.getElementById('add-todo-btn').addEventListener('click', () => {
            this.addTodo();
        });

        document.getElementById('todo-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addTodo();
            }
        });

        // Quick add buttons
        document.querySelectorAll('.quick-add').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const task = e.currentTarget.dataset.task;
                this.addTodo(task);
            });
        });

        // Submit todos
        document.getElementById('submit-todos-btn').addEventListener('click', () => {
            this.submitTodos();
        });

        // Dream functionality
        document.getElementById('save-dream-btn').addEventListener('click', () => {
            this.saveDream();
        });

        document.getElementById('dream-photo').addEventListener('change', (e) => {
            this.handlePhotoUpload(e);
        });

        document.getElementById('remove-photo').addEventListener('click', () => {
            this.removePhoto();
        });

        // Modal handlers
        document.getElementById('close-success-modal').addEventListener('click', () => {
            this.hideModal('success-modal');
        });

        document.getElementById('close-settings').addEventListener('click', () => {
            this.hideModal('settings-modal');
        });

        // Settings handlers
        document.getElementById('reset-data-btn').addEventListener('click', () => {
            this.resetAllData();
        });

        // New cyber UI event listeners
        document.getElementById('add-todo-main')?.addEventListener('click', () => {
            this.addTodoFromMain();
        });

        document.getElementById('todo-input-main')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addTodoFromMain();
            }
        });

        document.getElementById('submit-todos-main')?.addEventListener('click', () => {
            this.submitTodos();
        });

        // Dream modal handlers
        document.getElementById('close-dream-modal')?.addEventListener('click', () => {
            this.closeDreamModal();
        });

        document.getElementById('save-dream-modal')?.addEventListener('click', () => {
            this.saveDreamFromModal();
        });

        document.getElementById('dream-photo-modal')?.addEventListener('change', (e) => {
            this.handleDreamPhotoUpload(e);
        });

        document.getElementById('remove-photo-modal')?.addEventListener('click', () => {
            this.removeDreamPhoto();
        });
    }

    openDreamModal(index) {
        this.currentDreamIndex = index;
        const modal = document.getElementById('dream-modal');
        const inputSection = document.getElementById('dream-input-section-modal');
        const displaySection = document.getElementById('existing-dream-display');
        
        // Check if dream exists at this index
        const existingDream = this.topDreams[index];
        
        if (existingDream) {
            // Show existing dream
            inputSection.style.display = 'none';
            displaySection.style.display = 'block';
            
            document.getElementById('dream-text-full').textContent = existingDream.text;
            const imageContainer = document.getElementById('dream-image-full');
            
            if (existingDream.photo) {
                imageContainer.innerHTML = `<img src="${existingDream.photo}" alt="Dream vision" style="width: 100%; max-height: 300px; object-fit: cover; border-radius: 12px;">`;
            } else {
                imageContainer.innerHTML = '<div style="padding: 2rem; text-align: center; color: var(--text-muted);">No image added</div>';
            }
        } else {
            // Show input form
            inputSection.style.display = 'block';
            displaySection.style.display = 'none';
            
            // Clear form
            document.getElementById('dream-input-modal').value = '';
            this.removeDreamPhoto();
        }
        
        modal.style.display = 'flex';
    }

    closeDreamModal() {
        document.getElementById('dream-modal').style.display = 'none';
    }

    saveDreamFromModal() {
        const dreamText = document.getElementById('dream-input-modal').value.trim();
        const photoInput = document.getElementById('dream-photo-modal');
        
        if (!dreamText) {
            alert('Please enter your dream or vision!');
            return;
        }

        const dream = {
            id: Date.now().toString(),
            text: dreamText,
            createdAt: new Date().toISOString(),
            photo: null
        };

        // Handle photo if uploaded
        if (photoInput.files[0]) {
            const reader = new FileReader();
            reader.onload = (e) => {
                dream.photo = e.target.result;
                this.topDreams[this.currentDreamIndex] = dream;
                this.dreams.push(dream);
                this.saveData();
                this.updateDreamCards();
                this.closeDreamModal();
                
                if (this.dreams.length === 1) {
                    this.awardBadge('dream-keeper');
                }
            };
            reader.readAsDataURL(photoInput.files[0]);
        } else {
            this.topDreams[this.currentDreamIndex] = dream;
            this.dreams.push(dream);
            this.saveData();
            this.updateDreamCards();
            this.closeDreamModal();
            
            if (this.dreams.length === 1) {
                this.awardBadge('dream-keeper');
            }
        }
    }

    handleDreamPhotoUpload(event) {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const preview = document.getElementById('photo-preview-modal');
                const previewImage = document.getElementById('preview-image-modal');
                previewImage.src = e.target.result;
                preview.style.display = 'block';
            };
            reader.readAsDataURL(file);
        }
    }

    removeDreamPhoto() {
        document.getElementById('dream-photo-modal').value = '';
        document.getElementById('photo-preview-modal').style.display = 'none';
    }

    addTodoFromMain() {
        const input = document.getElementById('todo-input-main');
        const text = input.value.trim();
        
        if (!text) return;

        const todo = {
            id: Date.now().toString(),
            text: text,
            completed: false,
            createdAt: new Date().toISOString(),
            priority: 'normal'
        };

        this.todos.push(todo);
        this.saveData();
        this.renderTodosMain();
        this.updateHomeStats();
        input.value = '';
    }

    renderTodosMain() {
        const todoList = document.getElementById('todo-list-main');
        
        if (this.todos.length === 0) {
            todoList.innerHTML = '<p style="text-align: center; color: var(--text-muted); padding: 2rem;">No quests for today. Add some tasks to begin your journey!</p>';
            return;
        }

        todoList.innerHTML = this.todos.map(todo => `
            <div class="todo-item-cyber ${todo.completed ? 'completed' : ''}">
                <div class="todo-checkbox-cyber ${todo.completed ? 'checked' : ''}" onclick="app.toggleTodo('${todo.id}')">
                </div>
                <div class="todo-text-cyber ${todo.completed ? 'completed' : ''}">${todo.text}</div>
                <div class="todo-actions-cyber">
                    <button class="todo-btn-cyber" onclick="app.deleteTodo('${todo.id}')" title="Delete quest">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    updateDreamCards() {
        for (let i = 0; i < 3; i++) {
            const dream = this.topDreams[i];
            const imageElement = document.getElementById(`dream-image-${i + 1}`);
            const titleElement = document.getElementById(`dream-title-${i + 1}`);
            
            if (dream) {
                if (dream.photo) {
                    imageElement.innerHTML = `<img src="${dream.photo}" alt="Dream ${i + 1}" style="width: 100%; height: 100%; object-fit: cover;">`;
                } else {
                    imageElement.innerHTML = `<div style="display: flex; align-items: center; justify-content: center; height: 100%; background: var(--primary-neon); color: white; font-size: 1.5rem;">💫</div>`;
                }
                titleElement.textContent = dream.text.length > 20 ? dream.text.substring(0, 20) + '...' : dream.text;
            } else {
                imageElement.innerHTML = '<i class="fas fa-plus-circle add-dream-icon"></i>';
                titleElement.textContent = 'Add Dream';
            }
        }
    }

    switchPage(page) {
        // Update navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-page="${page}"]`).classList.add('active');

        // Update pages
        document.querySelectorAll('.page').forEach(p => {
            p.classList.remove('active');
        });
        document.getElementById(`${page}-page`).classList.add('active');

        this.currentPage = page;
        this.updatePageContent();
    }

    updatePageContent() {
        switch (this.currentPage) {
            case 'home':
                this.updateHomeStats();
                break;
            case 'todos':
                this.renderTodos();
                break;
            case 'dreams':
                this.renderDreams();
                break;
            case 'progress':
                this.updateProgressPage();
                break;
        }
    }

    updateDateTime() {
        const now = new Date();
        const dateStr = now.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
        const timeStr = now.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
        });
        const weekdayStr = now.toLocaleDateString('en-US', {
            weekday: 'long'
        });

        // Update HUD elements
        const timeHud = document.getElementById('current-time-hud');
        const dateHud = document.getElementById('current-date-hud');
        const weekdayHud = document.getElementById('weekday-hud');
        const dateDisplayMain = document.getElementById('date-display-main');
        
        if (timeHud) timeHud.textContent = timeStr;
        if (dateHud) dateHud.textContent = dateStr;
        if (weekdayHud) weekdayHud.textContent = weekdayStr;
        if (dateDisplayMain) dateDisplayMain.textContent = `${dateStr} ${weekdayStr}`;

        // Update legacy elements if they exist
        const currentDate = document.getElementById('current-date');
        const currentTime = document.getElementById('current-time');
        if (currentDate) currentDate.textContent = dateStr;
        if (currentTime) currentTime.textContent = timeStr;
    }

    checkSubmissionStatus() {
        const now = new Date();
        const currentHour = now.getHours();
        const isSubmissionOpen = currentHour < 12;
        
        const statusElement = document.getElementById('submission-status');
        const statusText = document.getElementById('status-text');
        const submitBtn = document.getElementById('submit-todos-btn');
        const warningMessage = document.getElementById('warning-message');
        const todoInputSection = document.getElementById('todo-input-section');

        if (isSubmissionOpen) {
            statusElement.classList.remove('closed');
            statusText.textContent = `Submissions open until 12:00 PM (${12 - currentHour} hours left)`;
            submitBtn.disabled = false;
            warningMessage.style.display = 'none';
            todoInputSection.style.display = 'block';
        } else {
            statusElement.classList.add('closed');
            statusText.textContent = 'Submissions closed for today';
            submitBtn.disabled = true;
            warningMessage.style.display = 'block';
            todoInputSection.style.display = 'none';
        }
    }

    displayDailyQuote() {
        const today = new Date().toDateString();
        const savedQuote = localStorage.getItem('pinme-daily-quote');
        const savedDate = localStorage.getItem('pinme-quote-date');

        let quote;
        if (savedDate === today && savedQuote) {
            quote = JSON.parse(savedQuote);
        } else {
            quote = this.motivationalQuotes[Math.floor(Math.random() * this.motivationalQuotes.length)];
            localStorage.setItem('pinme-daily-quote', JSON.stringify(quote));
            localStorage.setItem('pinme-quote-date', today);
        }

        document.getElementById('quote-text').textContent = quote.text;
        document.getElementById('quote-author').textContent = `- ${quote.author}`;
    }

    addTodo(taskText = null) {
        const input = document.getElementById('todo-input');
        const text = taskText || input.value.trim();
        
        if (!text) return;

        const todo = {
            id: Date.now().toString(),
            text: text,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.todos.push(todo);
        this.saveData();
        this.renderTodos();
        
        if (!taskText) {
            input.value = '';
        }
    }

    toggleTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveData();
            this.renderTodos();
            this.updateHomeStats();
            
            // Check if all todos are completed
            if (this.todos.every(t => t.completed) && this.todos.length > 0) {
                this.showSuccessModal();
            }
        }
    }

    deleteTodo(id) {
        this.todos = this.todos.filter(t => t.id !== id);
        this.saveData();
        this.renderTodos();
        this.updateHomeStats();
    }

    renderTodos() {
        const todoList = document.getElementById('todo-list');
        
        if (this.todos.length === 0) {
            todoList.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 2rem;">No tasks for today. Add some tasks to get started!</p>';
            return;
        }

        todoList.innerHTML = this.todos.map(todo => `
            <div class="todo-item ${todo.completed ? 'completed' : ''}">
                <div class="todo-checkbox ${todo.completed ? 'checked' : ''}" onclick="app.toggleTodo('${todo.id}')">
                    ${todo.completed ? '<i class="fas fa-check"></i>' : ''}
                </div>
                <div class="todo-text ${todo.completed ? 'completed' : ''}">${todo.text}</div>
                <div class="todo-actions">
                    <button class="todo-btn" onclick="app.deleteTodo('${todo.id}')" title="Delete task">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    submitTodos() {
        if (this.todos.length === 0) {
            alert('Please add some tasks before submitting!');
            return;
        }

        // Mark todos as submitted
        localStorage.setItem('pinme-todos-submitted', 'true');
        localStorage.setItem('pinme-submission-date', new Date().toDateString());
        
        // Show success message
        alert('Tasks submitted successfully! You can now track your progress throughout the day.');
        
        // Check for early bird badge
        const now = new Date();
        if (now.getHours() < 8) {
            this.awardBadge('early-bird');
        }
    }

    saveDream() {
        const dreamText = document.getElementById('dream-input').value.trim();
        const photoInput = document.getElementById('dream-photo');
        
        if (!dreamText) {
            alert('Please enter your dream or goal!');
            return;
        }

        const dream = {
            id: Date.now().toString(),
            text: dreamText,
            createdAt: new Date().toISOString(),
            photo: null
        };

        // Handle photo if uploaded
        if (photoInput.files[0]) {
            const reader = new FileReader();
            reader.onload = (e) => {
                dream.photo = e.target.result;
                this.dreams.push(dream);
                this.saveData();
                this.renderDreams();
                this.clearDreamForm();
                
                // Award dream keeper badge
                if (this.dreams.length === 1) {
                    this.awardBadge('dream-keeper');
                }
            };
            reader.readAsDataURL(photoInput.files[0]);
        } else {
            this.dreams.push(dream);
            this.saveData();
            this.renderDreams();
            this.clearDreamForm();
            
            if (this.dreams.length === 1) {
                this.awardBadge('dream-keeper');
            }
        }
    }

    handlePhotoUpload(event) {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const preview = document.getElementById('photo-preview');
                const previewImage = document.getElementById('preview-image');
                previewImage.src = e.target.result;
                preview.style.display = 'block';
            };
            reader.readAsDataURL(file);
        }
    }

    removePhoto() {
        document.getElementById('dream-photo').value = '';
        document.getElementById('photo-preview').style.display = 'none';
    }

    clearDreamForm() {
        document.getElementById('dream-input').value = '';
        this.removePhoto();
    }

    renderDreams() {
        const dreamsGrid = document.getElementById('dreams-grid');
        
        if (this.dreams.length === 0) {
            dreamsGrid.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 2rem; grid-column: 1 / -1;">No dreams added yet. Start by adding your first dream or goal!</p>';
            return;
        }

        dreamsGrid.innerHTML = this.dreams.map(dream => `
            <div class="dream-card">
                ${dream.photo ? `<img src="${dream.photo}" alt="Dream photo" class="dream-image">` : ''}
                <div class="dream-content">
                    <div class="dream-text">${dream.text}</div>
                    <div class="dream-date">${new Date(dream.createdAt).toLocaleDateString()}</div>
                </div>
            </div>
        `).join('');
    }

    updateHomeStats() {
        const completedTodos = this.todos.filter(t => t.completed).length;
        const totalTodos = this.todos.length;
        const completionRate = totalTodos > 0 ? Math.round((completedTodos / totalTodos) * 100) : 0;

        // Update new layout elements
        const progressPercentageMain = document.getElementById('progress-percentage-main');
        const progressCircleMain = document.getElementById('progress-circle-main');
        const dayStreakMain = document.getElementById('day-streak-main');
        const consistencyStreakMain = document.getElementById('consistency-streak-main');

        if (progressPercentageMain) {
            progressPercentageMain.textContent = `${completionRate}%`;
        }

        if (progressCircleMain) {
            const degree = (completionRate / 100) * 360;
            progressCircleMain.style.background = `conic-gradient(var(--primary-purple) ${degree}deg, #333 ${degree}deg)`;
        }

        if (dayStreakMain) {
            dayStreakMain.textContent = this.userData.streak;
        }

        if (consistencyStreakMain) {
            consistencyStreakMain.textContent = this.userData.bestStreak;
        }

        // Update legacy cyber UI elements
        const completionBadge = document.getElementById('completion-badge');
        const taskSummaryCyber = document.getElementById('task-summary-cyber');
        const personalStreak = document.getElementById('personal-streak');
        const consistencyStreak = document.getElementById('consistency-streak');
        const statusMini = document.getElementById('submission-status-mini');
        const statusTextMini = document.getElementById('status-text-mini');

        if (completionBadge) {
            completionBadge.textContent = `${completionRate}%`;
        }

        if (taskSummaryCyber) {
            if (totalTodos === 0) {
                taskSummaryCyber.innerHTML = '<span class="summary-text">No quests for today</span>';
            } else {
                taskSummaryCyber.innerHTML = `<span class="summary-text">${completedTodos} of ${totalTodos} quests completed</span>`;
            }
        }

        if (personalStreak) {
            personalStreak.textContent = `${this.userData.streak} Days`;
        }

        if (consistencyStreak) {
            consistencyStreak.textContent = `${this.userData.bestStreak} Days`;
        }

        // Update submission status
        const now = new Date();
        const currentHour = now.getHours();
        const isSubmissionOpen = currentHour < 12;
        
        if (statusMini && statusTextMini) {
            if (isSubmissionOpen) {
                statusMini.classList.remove('closed');
                statusTextMini.textContent = `Open until 12:00 PM`;
            } else {
                statusMini.classList.add('closed');
                statusTextMini.textContent = 'Submissions closed';
            }
        }

        // Update legacy elements if they exist
        const streakCount = document.getElementById('streak-count');
        const badgesCount = document.getElementById('badges-count');
        const completionRateEl = document.getElementById('completion-rate');
        
        if (streakCount) streakCount.textContent = this.userData.streak;
        if (badgesCount) badgesCount.textContent = this.userData.badges.length;
        if (completionRateEl) completionRateEl.textContent = `${completionRate}%`;

        // Update progress circle if it exists
        const progressCircle = document.getElementById('progress-circle');
        const progressPercentage = document.getElementById('progress-percentage');
        if (progressCircle && progressPercentage) {
            const circumference = 2 * Math.PI * 50;
            const offset = circumference - (completionRate / 100) * circumference;
            
            progressCircle.style.strokeDasharray = circumference;
            progressCircle.style.strokeDashoffset = offset;
            progressPercentage.textContent = `${completionRate}%`;
        }

        // Update task summary
        const taskSummary = document.getElementById('task-summary');
        if (taskSummary) {
            if (totalTodos === 0) {
                taskSummary.innerHTML = '<p>No tasks for today</p>';
            } else {
                taskSummary.innerHTML = `<p>${completedTodos} of ${totalTodos} tasks completed</p>`;
            }
        }

        // Redraw chart with updated data
        this.drawChart();
    }

    updateProgressPage() {
        // Update statistics
        document.getElementById('total-days').textContent = this.userData.totalDays;
        document.getElementById('total-completed').textContent = this.userData.totalCompleted;
        document.getElementById('best-streak').textContent = this.userData.bestStreak;
        document.getElementById('dreams-count').textContent = this.dreams.length;

        // Render badges
        this.renderBadges();
        
        // Render history chart (simplified)
        this.renderHistoryChart();
    }

    renderBadges() {
        const badgesGrid = document.getElementById('badges-grid');
        
        badgesGrid.innerHTML = this.badges.map(badge => {
            const isEarned = this.userData.badges.includes(badge.id);
            return `
                <div class="badge-item ${isEarned ? 'earned' : ''}" title="${badge.description}">
                    <div class="badge-icon">${badge.icon}</div>
                    <div class="badge-name">${badge.name}</div>
                </div>
            `;
        }).join('');
    }

    renderHistoryChart() {
        const historyChart = document.getElementById('history-chart');
        
        if (this.userData.completionHistory.length === 0) {
            historyChart.innerHTML = '<p>No completion history yet. Complete some tasks to see your progress!</p>';
            return;
        }

        // Simple text-based history for now
        const recentHistory = this.userData.completionHistory.slice(-7);
        historyChart.innerHTML = `
            <div style="text-align: left;">
                <h4 style="margin-bottom: 1rem;">Last 7 Days</h4>
                ${recentHistory.map(day => `
                    <div style="margin-bottom: 0.5rem; display: flex; justify-content: space-between;">
                        <span>${new Date(day.date).toLocaleDateString()}</span>
                        <span>${day.completed}/${day.total} (${Math.round(day.rate)}%)</span>
                    </div>
                `).join('')}
            </div>
        `;
    }

    checkBadges() {
        // First task badge
        if (this.userData.totalCompleted >= 1 && !this.userData.badges.includes('first-task')) {
            this.awardBadge('first-task');
        }

        // Streak badges
        if (this.userData.streak >= 3 && !this.userData.badges.includes('streak-3')) {
            this.awardBadge('streak-3');
        }
        if (this.userData.streak >= 7 && !this.userData.badges.includes('streak-7')) {
            this.awardBadge('streak-7');
        }
        if (this.userData.streak >= 30 && !this.userData.badges.includes('streak-30')) {
            this.awardBadge('streak-30');
        }

        // Perfect day badge
        const completedTodos = this.todos.filter(t => t.completed).length;
        const totalTodos = this.todos.length;
        if (totalTodos > 0 && completedTodos === totalTodos && !this.userData.badges.includes('perfect-day')) {
            this.awardBadge('perfect-day');
        }
    }

    awardBadge(badgeId) {
        if (!this.userData.badges.includes(badgeId)) {
            this.userData.badges.push(badgeId);
            this.saveData();
            
            const badge = this.badges.find(b => b.id === badgeId);
            if (badge) {
                this.showBadgeNotification(badge);
            }
        }
    }

    showBadgeNotification(badge) {
        // Simple notification for now
        setTimeout(() => {
            alert(`🎉 Badge Earned: ${badge.name}\n${badge.description}`);
        }, 500);
    }

    showSuccessModal() {
        const modal = document.getElementById('success-modal');
        const successMessage = document.getElementById('success-message');
        const dreamHighlight = document.getElementById('dream-highlight');
        const highlightedDream = document.getElementById('highlighted-dream');

        successMessage.textContent = 'Congratulations! You\'ve completed all your tasks for today! 🎉';

        // Show a random dream if available
        if (this.dreams.length > 0) {
            const randomDream = this.dreams[Math.floor(Math.random() * this.dreams.length)];
            highlightedDream.innerHTML = `
                <div style="font-style: italic; margin-bottom: 0.5rem;">"${randomDream.text}"</div>
                ${randomDream.photo ? `<img src="${randomDream.photo}" style="max-width: 100%; border-radius: 8px;">` : ''}
            `;
            dreamHighlight.style.display = 'block';
        } else {
            dreamHighlight.style.display = 'none';
        }

        modal.style.display = 'flex';
    }

    showSettings() {
        document.getElementById('settings-modal').style.display = 'flex';
    }

    hideModal(modalId) {
        document.getElementById(modalId).style.display = 'none';
    }

    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('pinme-theme', newTheme);
        
        const themeIcon = document.querySelector('#theme-toggle i');
        themeIcon.className = newTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }

    resetAllData() {
        if (confirm('Are you sure you want to reset all data? This action cannot be undone.')) {
            localStorage.clear();
            location.reload();
        }
    }

    updateUI() {
        // Load theme (cyber theme is default, no toggle needed)
        
        this.updateHomeStats();
        this.renderTodos();
        this.renderTodosMain();
        this.renderDreams();
        this.updateDreamCards();
        this.updateProgressPage();
    }
}

// Initialize the app
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new PinMeApp();
});

// PWA install prompt
let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    
    // Show install button or notification
    console.log('PWA install prompt available');
});

// Handle PWA install
window.addEventListener('appinstalled', () => {
    console.log('PWA was installed');
    deferredPrompt = null;
});

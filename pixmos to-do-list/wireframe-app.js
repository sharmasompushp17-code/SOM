/* ===============================
   WIREFRAME APP - EXACT FUNCTIONALITY
   Dream Tracker PWA
   =============================== */

class DreamTrackerApp {
    constructor() {
        this.todos = [];
        this.dreams = [];
        this.userData = {
            streak: 0,
            bestStreak: 0,
            totalDays: 0,
            totalCompleted: 0,
            lastSubmission: null
        };
        this.currentDreamIndex = 0;
        this.weeklyData = [0, 0, 0, 0, 0, 0, 0]; // Mon-Sun completion rates
        this.lastCheckDate = null;
        this.currentMonth = new Date().getMonth();
        this.currentYear = new Date().getFullYear();
        this.monthlyData = {}; // Store monthly task data
        this.customSubmitTime = { hour: 12, minute: 0, ampm: 'AM' }; // Default 12:00 AM
        this.categories = []; // Store custom categories
        this.notes = ''; // Store notes content
        this.autoSaveTimer = null; // Auto-save timer
        
        this.init();
    }

    init() {
        this.loadData();
        this.createParticles();
        this.setupEventListeners();
        this.updateUI();
        this.checkSubmissionStatus();
        this.initWeeklyChart();
        this.updateDateTime();
        this.checkAutoFail();
        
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

        // Update time every minute and check auto-fail
        setInterval(() => {
            this.updateDateTime();
            this.checkSubmissionStatus();
            this.checkAutoFail();
        }, 60000);
    }

    createParticles() {
        const container = document.getElementById('particles-container');
        if (!container) return;

        // Create 40 floating particles
        for (let i = 0; i < 40; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            
            // Random positioning
            particle.style.left = Math.random() * 100 + '%';
            particle.style.top = Math.random() * 100 + '%';
            
            // Random animation delay
            particle.style.animationDelay = Math.random() * 12 + 's';
            particle.style.animationDuration = (8 + Math.random() * 8) + 's';
            
            // Random size
            const size = 1 + Math.random() * 3;
            particle.style.width = size + 'px';
            particle.style.height = size + 'px';
            
            container.appendChild(particle);
        }
    }

    setupEventListeners() {
        // Todo input and add button
        const todoInput = document.getElementById('todo-input');
        const addTodoBtn = document.getElementById('add-todo-btn');
        const submitBtn = document.getElementById('submit-btn');

        if (todoInput) {
            todoInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.addTodo();
                }
            });
        }

        if (addTodoBtn) {
            addTodoBtn.addEventListener('click', () => {
                this.addTodo();
            });
        }

        if (submitBtn) {
            submitBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Submit button event triggered');
                this.submitTodos();
            });
            console.log('Submit button event listener attached');
        } else {
            console.log('Submit button not found!');
        }

        // Dream modal handlers
        const closeDreamModal = document.getElementById('close-dream-modal');
        const saveDreamBtn = document.getElementById('save-dream-btn');
        const dreamPhoto = document.getElementById('dream-photo');
        const removePhoto = document.getElementById('remove-photo');

        if (closeDreamModal) {
            closeDreamModal.addEventListener('click', () => {
                this.closeDreamModal();
            });
        }

        if (saveDreamBtn) {
            saveDreamBtn.addEventListener('click', () => {
                this.saveDream();
            });
        }

        if (dreamPhoto) {
            dreamPhoto.addEventListener('change', (e) => {
                this.handlePhotoUpload(e);
            });
        }

        if (removePhoto) {
            removePhoto.addEventListener('click', () => {
                this.removePhoto();
            });
        }

        // Warning modal handlers
        const closeWarningModal = document.getElementById('close-warning-modal');
        const acknowledgeWarning = document.getElementById('acknowledge-warning');

        if (closeWarningModal) {
            closeWarningModal.addEventListener('click', () => {
                this.closeWarningModal();
            });
        }

        if (acknowledgeWarning) {
            acknowledgeWarning.addEventListener('click', () => {
                this.closeWarningModal();
            });
        }

        // Tab switching handlers
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                this.switchTab(e.target.dataset.tab);
            });
        });

        // Monthly calendar handlers
        const prevMonth = document.getElementById('prev-month');
        const nextMonth = document.getElementById('next-month');

        if (prevMonth) {
            prevMonth.addEventListener('click', () => {
                this.changeMonth(-1);
            });
        }

        if (nextMonth) {
            nextMonth.addEventListener('click', () => {
                this.changeMonth(1);
            });
        }

        // Filter handlers
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setFilter(e.target.dataset.filter);
            });
        });

        // Date detail modal handlers
        const closeDateDetail = document.getElementById('close-date-detail');
        const saveDateNotes = document.getElementById('save-date-notes');

        if (closeDateDetail) {
            closeDateDetail.addEventListener('click', () => {
                this.closeDateDetailModal();
            });
        }

        if (saveDateNotes) {
            saveDateNotes.addEventListener('click', () => {
                this.saveDateNotes();
            });
        }

        // Time settings handlers
        const timeSettingsBtn = document.getElementById('time-settings-btn');
        const closeTimeSettings = document.getElementById('close-time-settings');
        const saveTimeSettings = document.getElementById('save-time-settings');
        const resetTimeSettings = document.getElementById('reset-time-settings');

        if (timeSettingsBtn) {
            timeSettingsBtn.addEventListener('click', () => {
                this.openTimeSettingsModal();
            });
        }

        if (closeTimeSettings) {
            closeTimeSettings.addEventListener('click', () => {
                this.closeTimeSettingsModal();
            });
        }

        if (saveTimeSettings) {
            saveTimeSettings.addEventListener('click', () => {
                this.saveTimeSettings();
            });
        }

        if (resetTimeSettings) {
            resetTimeSettings.addEventListener('click', () => {
                this.resetTimeSettings();
            });
        }

        // Preset buttons
        document.querySelectorAll('.preset-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setPresetTime(e.target.dataset.time);
            });
        });

        // Category handlers
        const addCategoryBtn = document.getElementById('add-category-btn');
        const closeCategoryModal = document.getElementById('close-category-modal');
        const saveCategoryBtn = document.getElementById('save-category-btn');

        if (addCategoryBtn) {
            addCategoryBtn.addEventListener('click', () => {
                this.openCategoryModal();
            });
        }

        if (closeCategoryModal) {
            closeCategoryModal.addEventListener('click', () => {
                this.closeCategoryModal();
            });
        }

        if (saveCategoryBtn) {
            saveCategoryBtn.addEventListener('click', () => {
                this.saveCategory();
            });
        }

        // Notes handlers
        const saveNotesBtn = document.getElementById('save-notes-btn');
        const notesEditor = document.getElementById('notes-editor');
        const notesSearch = document.getElementById('notes-search');
        const clearSearch = document.getElementById('clear-search');

        if (saveNotesBtn) {
            saveNotesBtn.addEventListener('click', () => {
                this.saveNotes();
            });
        }

        if (notesEditor) {
            notesEditor.addEventListener('input', () => {
                this.onNotesChange();
            });
        }

        if (notesSearch) {
            notesSearch.addEventListener('input', (e) => {
                this.searchNotes(e.target.value);
            });
        }

        if (clearSearch) {
            clearSearch.addEventListener('click', () => {
                this.clearSearch();
            });
        }

        // Formatting buttons
        document.querySelectorAll('.format-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.formatText(e.target.closest('.format-btn').dataset.command);
            });
        });
    }

    addTodo() {
        const input = document.getElementById('todo-input');
        const text = input.value.trim();
        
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
        this.updateStats();
        input.value = '';
    }

    toggleTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveData();
            this.renderTodos();
            this.updateStats();
            
            if (todo.completed) {
                this.showSuccessAnimation();
            }
        }
    }

    deleteTodo(id) {
        this.todos = this.todos.filter(t => t.id !== id);
        this.saveData();
        this.renderTodos();
        this.updateStats();
    }

    renderTodos() {
        const todoList = document.getElementById('todo-list');
        if (!todoList) return;

        if (this.todos.length === 0) {
            todoList.innerHTML = `
                <div class="empty-state">
                    <p>No tasks for today. Add some tasks to get started!</p>
                </div>
            `;
            return;
        }

        todoList.innerHTML = this.todos.map(todo => `
            <div class="todo-item ${todo.completed ? 'completed' : ''}">
                <div class="todo-checkbox ${todo.completed ? 'checked' : ''}" 
                     onclick="app.toggleTodo('${todo.id}')">
                </div>
                <div class="todo-text ${todo.completed ? 'completed' : ''}">${todo.text}</div>
                <button class="todo-delete" onclick="app.deleteTodo('${todo.id}')" title="Delete task">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `).join('');
    }

    submitTodos() {
        console.log('Submit button clicked!');
        console.log('Number of todos:', this.todos.length);

        if (this.todos.length === 0) {
            alert('Add some tasks before submitting!');
            return;
        }

        // Calculate completion rate
        const completedTodos = this.todos.filter(t => t.completed).length;
        const completionRate = Math.round((completedTodos / this.todos.length) * 100);
        
        console.log('Completed todos:', completedTodos);
        console.log('Completion rate:', completionRate);

        // Update user data
        this.userData.totalDays++;
        this.userData.totalCompleted += completedTodos;
        this.userData.lastSubmission = new Date().toISOString();

        // Update streak
        if (completionRate >= 80) {
            this.userData.streak++;
            if (this.userData.streak > this.userData.bestStreak) {
                this.userData.bestStreak = this.userData.streak;
            }
        } else {
            this.userData.streak = 0; // Reset streak
        }

        // Update weekly data (for chart)
        const today = new Date().getDay(); // 0 = Sunday, 1 = Monday, etc.
        const mondayIndex = today === 0 ? 6 : today - 1; // Convert to Monday = 0 index
        this.weeklyData[mondayIndex] = completionRate;

        // SAVE MONTHLY DATA
        const now = new Date();
        const dateKey = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
        
        console.log('Saving monthly data for date:', dateKey);
        
        // Create monthly record
        this.monthlyData[dateKey] = {
            tasks: [...this.todos], // Copy current todos
            completed: completedTodos,
            total: this.todos.length,
            completionRate: completionRate,
            status: completionRate >= 80 ? 'completed' : (completionRate > 0 ? 'pending' : 'missed'),
            submissionDate: now.toISOString(),
            notes: ''
        };
        
        console.log('Monthly data saved:', this.monthlyData[dateKey]);
        console.log('All monthly data:', this.monthlyData);

        // Save data to localStorage
        this.saveData();
        
        // Show success message
        alert(`Tasks submitted successfully! Completion rate: ${completionRate}%`);

        // Clear todos for next day
        this.todos = [];
        
        // Update UI
        this.updateStats();
        this.renderTodos();
        this.updateWeeklyChart();
        this.generateCalendar(); // Refresh calendar to show new data
    }

    updateDateTime() {
        const now = new Date();
        
        // Format time (12-hour format)
        const timeStr = now.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });
        
        // Format date
        const dateStr = now.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
        
        // Update DOM elements
        const currentTime = document.getElementById('current-time');
        const currentDate = document.getElementById('current-date');
        
        if (currentTime) {
            currentTime.textContent = timeStr;
        }
        
        if (currentDate) {
            currentDate.textContent = dateStr;
        }
    }

    checkSubmissionStatus() {
        // TEMPORARILY DISABLE TIME CHECK - ALWAYS ALLOW SUBMISSION
        const submitBtn = document.getElementById('submit-btn');
        const warningMessage = document.getElementById('warning-message');
        
        console.log('checkSubmissionStatus called - always allowing submission for now');
        
        if (submitBtn) {
            submitBtn.disabled = false; // Always enable
            submitBtn.style.display = 'block';
            submitBtn.style.opacity = '1';
            console.log('Submit button enabled');
        }
        
        if (warningMessage) {
            warningMessage.style.display = 'none'; // Always hide warning
            console.log('Warning message hidden');
        }
    }

    checkAutoFail() {
        const now = new Date();
        const currentDate = now.toDateString();
        const currentHour = now.getHours();
        
        // Check if it's past midnight (12:00 AM) and we haven't checked today
        if (currentHour === 0 && this.lastCheckDate !== currentDate) {
            this.lastCheckDate = currentDate;
            
            // If there are incomplete todos from yesterday
            if (this.todos.length > 0) {
                const completedTodos = this.todos.filter(t => t.completed).length;
                const allCompleted = completedTodos === this.todos.length;
                
                if (allCompleted) {
                    // All tasks completed - show success message
                    this.showAutoFailModal(
                        "🎉 Perfect Day!",
                        "Tum sa nhi hoga! You completed all tasks perfectly! 🏆"
                    );
                } else {
                    // Some tasks incomplete - mark as failed
                    this.userData.streak = 0; // Reset streak
                    this.showAutoFailModal(
                        "❌ Tum sa nhi hoga!",
                        "Tum sa nhi hoga kar ka! Tasks not completed by 12:00 AM have been marked as failed! 😤"
                    );
                }
                
                // Clear todos for new day
                this.todos = [];
                this.saveData();
                this.renderTodos();
                this.updateStats();
            }
        }
    }

    showAutoFailModal(title, message) {
        const modal = document.getElementById('auto-fail-modal');
        const titleElement = document.getElementById('warning-title');
        const textElement = document.getElementById('warning-text');
        
        if (modal && titleElement && textElement) {
            titleElement.textContent = title;
            textElement.textContent = message;
            modal.style.display = 'flex';
        }
    }

    closeWarningModal() {
        const modal = document.getElementById('auto-fail-modal');
        if (modal) {
            modal.style.display = 'none';
        }
    }

    showWarning() {
        const warningMessage = document.getElementById('warning-message');
        if (warningMessage) {
            warningMessage.style.display = 'block';
            setTimeout(() => {
                warningMessage.style.display = 'none';
            }, 5000);
        }
    }

    showSuccessAnimation() {
        // Add a subtle success effect
        const completionBox = document.querySelector('.completion-box');
        if (completionBox) {
            completionBox.style.animation = 'success-pulse 0.6s ease';
            setTimeout(() => {
                completionBox.style.animation = '';
            }, 600);
        }
    }

    updateStats() {
        const completedTodos = this.todos.filter(t => t.completed).length;
        const totalTodos = this.todos.length;
        const completionRate = totalTodos > 0 ? Math.round((completedTodos / totalTodos) * 100) : 0;

        // Update progress circle
        const progressCircle = document.getElementById('progress-circle');
        const progressPercentage = document.getElementById('progress-percentage');
        
        if (progressCircle && progressPercentage) {
            const degree = (completionRate / 100) * 360;
            progressCircle.style.background = `conic-gradient(var(--primary-purple) ${degree}deg, #333 ${degree}deg)`;
            progressPercentage.textContent = `${completionRate}%`;
        }

        // Update completion box
        const completionText = document.getElementById('completion-text');
        if (completionText) {
            completionText.textContent = `${completionRate}% Completion`;
        }

        // Update streak boxes
        const streak1 = document.getElementById('streak-1');
        const streak2 = document.getElementById('streak-2');
        
        if (streak1) {
            streak1.textContent = `${this.userData.streak} Day Streak`;
        }
        
        if (streak2) {
            streak2.textContent = `${this.userData.bestStreak} Day Streak`;
        }
    }

    initWeeklyChart() {
        const canvas = document.getElementById('weekly-chart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        this.drawWeeklyChart(ctx, canvas.width, canvas.height);
    }

    drawWeeklyChart(ctx, width, height) {
        // Clear canvas
        ctx.clearRect(0, 0, width, height);
        
        // Chart settings
        const padding = 30;
        const chartWidth = width - (padding * 2);
        const chartHeight = height - (padding * 2);
        const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
        
        // Draw grid lines
        ctx.strokeStyle = 'rgba(156, 39, 255, 0.2)';
        ctx.lineWidth = 1;
        
        // Horizontal grid lines
        for (let i = 0; i <= 4; i++) {
            const y = padding + (chartHeight / 4) * i;
            ctx.beginPath();
            ctx.moveTo(padding, y);
            ctx.lineTo(width - padding, y);
            ctx.stroke();
        }
        
        // Draw data line
        ctx.strokeStyle = '#9C27FF';
        ctx.lineWidth = 3;
        ctx.shadowColor = '#9C27FF';
        ctx.shadowBlur = 10;
        
        ctx.beginPath();
        
        for (let i = 0; i < this.weeklyData.length; i++) {
            const x = padding + (chartWidth / (this.weeklyData.length - 1)) * i;
            const y = padding + chartHeight - (this.weeklyData[i] / 100) * chartHeight;
            
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
            
            // Draw data points
            ctx.save();
            ctx.shadowBlur = 5;
            ctx.fillStyle = '#CF42FF';
            ctx.beginPath();
            ctx.arc(x, y, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
        
        ctx.stroke();
        
        // Draw day labels
        ctx.fillStyle = '#B39DDB';
        ctx.font = '12px Inter';
        ctx.textAlign = 'center';
        
        for (let i = 0; i < days.length; i++) {
            const x = padding + (chartWidth / (days.length - 1)) * i;
            ctx.fillText(days[i], x, height - 10);
        }
        
        // Reset shadow
        ctx.shadowBlur = 0;
    }

    updateWeeklyChart() {
        const canvas = document.getElementById('weekly-chart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        this.drawWeeklyChart(ctx, canvas.width, canvas.height);
    }

    // Dream functionality
    openDreamModal(index) {
        this.currentDreamIndex = index;
        const modal = document.getElementById('dream-modal');
        const dreamInput = document.getElementById('dream-input-modal');
        
        if (modal) {
            modal.style.display = 'flex';
        }
        
        // Clear form
        if (dreamInput) {
            dreamInput.value = '';
        }
        this.removePhoto();
    }

    closeDreamModal() {
        const modal = document.getElementById('dream-modal');
        if (modal) {
            modal.style.display = 'none';
        }
    }

    saveDream() {
        const dreamInput = document.getElementById('dream-input-modal');
        const dreamText = dreamInput.value.trim();
        
        if (!dreamText) {
            alert('Please enter your dream or goal!');
            return;
        }

        const photoInput = document.getElementById('dream-photo');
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
                this.dreams[this.currentDreamIndex] = dream;
                this.saveData();
                this.updateDreamCards();
                this.closeDreamModal();
            };
            reader.readAsDataURL(photoInput.files[0]);
        } else {
            this.dreams[this.currentDreamIndex] = dream;
            this.saveData();
            this.updateDreamCards();
            this.closeDreamModal();
        }
    }

    handlePhotoUpload(event) {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const preview = document.getElementById('photo-preview');
                const previewImage = document.getElementById('preview-image');
                
                if (preview && previewImage) {
                    previewImage.src = e.target.result;
                    preview.style.display = 'block';
                }
            };
            reader.readAsDataURL(file);
        }
    }

    removePhoto() {
        const photoInput = document.getElementById('dream-photo');
        const preview = document.getElementById('photo-preview');
        
        if (photoInput) {
            photoInput.value = '';
        }
        
        if (preview) {
            preview.style.display = 'none';
        }
    }

    updateDreamCards() {
        for (let i = 0; i < 3; i++) {
            const dream = this.dreams[i];
            const imageElement = document.getElementById(`dream-image-${i + 1}`);
            const titleElement = document.getElementById(`dream-title-${i + 1}`);
            
            if (imageElement) {
                if (dream && dream.photo) {
                    imageElement.innerHTML = `<img src="${dream.photo}" alt="Dream ${i + 1}">`;
                } else if (dream) {
                    imageElement.innerHTML = `<div style="color: var(--primary-purple); font-size: 1.2rem;">✨</div>`;
                } else {
                    imageElement.innerHTML = `<i class="fas fa-plus"></i>`;
                }
            }
            
            if (titleElement) {
                if (dream && dream.text) {
                    // Show first 20 characters of dream text
                    const shortText = dream.text.length > 20 ? dream.text.substring(0, 20) + '...' : dream.text;
                    titleElement.textContent = shortText;
                } else {
                    titleElement.textContent = `Add Dream ${i + 1}`;
                }
            }
        }
    }

    saveData() {
        const data = {
            todos: this.todos,
            dreams: this.dreams,
            userData: this.userData,
            weeklyData: this.weeklyData,
            lastCheckDate: this.lastCheckDate,
            monthlyData: this.monthlyData,
            customSubmitTime: this.customSubmitTime,
            categories: this.categories,
            notes: this.notes
        };
        localStorage.setItem('dreamTracker', JSON.stringify(data));
    }

    loadData() {
        const saved = localStorage.getItem('dreamTracker');
        if (saved) {
            const data = JSON.parse(saved);
            this.todos = data.todos || [];
            this.dreams = data.dreams || [];
            this.userData = { ...this.userData, ...data.userData };
            this.weeklyData = data.weeklyData || [0, 0, 0, 0, 0, 0, 0];
            this.lastCheckDate = data.lastCheckDate || null;
            this.monthlyData = data.monthlyData || {};
            this.customSubmitTime = data.customSubmitTime || { hour: 12, minute: 0, ampm: 'AM' };
            this.categories = data.categories || [];
            this.notes = data.notes || '';
        }
    }

    updateUI() {
        this.renderTodos();
        this.updateStats();
        this.updateDreamCards();
        this.updateWeeklyChart();
        this.checkSubmissionStatus();
        this.generateCalendar();
        this.renderCategories();
        this.loadNotesContent();
    }

    // Tab switching functionality
    switchTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Update tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(`${tabName}-tab`).classList.add('active');

        if (tabName === 'monthly') {
            this.generateCalendar();
            this.drawMonthlyChart();
        }
    }

    // Monthly calendar functionality
    changeMonth(direction) {
        this.currentMonth += direction;
        if (this.currentMonth > 11) {
            this.currentMonth = 0;
            this.currentYear++;
        } else if (this.currentMonth < 0) {
            this.currentMonth = 11;
            this.currentYear--;
        }
        this.generateCalendar();
        this.updateMonthDisplay();
    }

    updateMonthDisplay() {
        const monthNames = [
            'January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'
        ];
        const monthYearElement = document.getElementById('current-month-year');
        if (monthYearElement) {
            monthYearElement.textContent = `${monthNames[this.currentMonth]} ${this.currentYear}`;
        }
    }

    generateCalendar() {
        const calendarGrid = document.getElementById('calendar-grid');
        if (!calendarGrid) return;

        const firstDay = new Date(this.currentYear, this.currentMonth, 1);
        const lastDay = new Date(this.currentYear, this.currentMonth + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startingDayOfWeek = firstDay.getDay();

        let calendarHTML = '';

        // Add empty cells for days before the first day of the month
        for (let i = 0; i < startingDayOfWeek; i++) {
            calendarHTML += '<div class="calendar-date empty"></div>';
        }

        // Add days of the month
        for (let day = 1; day <= daysInMonth; day++) {
            const dateKey = `${this.currentYear}-${this.currentMonth + 1}-${day}`;
            const dayData = this.monthlyData[dateKey] || { tasks: 0, completed: 0, status: 'pending' };
            
            const today = new Date();
            const isToday = (
                day === today.getDate() && 
                this.currentMonth === today.getMonth() && 
                this.currentYear === today.getFullYear()
            );

            let statusClass = '';
            if (dayData.status === 'completed') statusClass = 'completed';
            else if (dayData.status === 'missed') statusClass = 'missed';
            else if (dayData.status === 'pending') statusClass = 'pending';

            calendarHTML += `
                <div class="calendar-date ${isToday ? 'today' : ''} ${statusClass}" data-date="${dateKey}" onclick="app.openDateDetail('${dateKey}')">
                    <div class="date-number">${day}</div>
                    <div class="task-indicators">
                        ${this.generateTaskDots(dayData.tasks)}
                    </div>
                </div>
            `;
        }

        calendarGrid.innerHTML = calendarHTML;
        this.updateMonthDisplay();
    }

    generateTaskDots(taskCount) {
        let dots = '';
        const maxDots = 5;
        const dotsToShow = Math.min(taskCount, maxDots);
        
        for (let i = 0; i < dotsToShow; i++) {
            dots += '<div class="task-dot"></div>';
        }
        
        return dots;
    }

    setFilter(filter) {
        // Update filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-filter="${filter}"]`).classList.add('active');

        // Apply filter to calendar
        document.querySelectorAll('.calendar-date').forEach(date => {
            if (filter === 'all') {
                date.style.display = 'flex';
            } else {
                if (date.classList.contains(filter)) {
                    date.style.display = 'flex';
                } else {
                    date.style.display = 'none';
                }
            }
        });
    }

    drawMonthlyChart() {
        const canvas = document.getElementById('monthly-chart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;

        // Clear canvas
        ctx.clearRect(0, 0, width, height);

        // Sample monthly data for demonstration
        const monthlyStats = [65, 70, 80, 75, 85, 90, 88, 92, 78, 85, 95, 88];
        const padding = 40;
        const chartWidth = width - (padding * 2);
        const chartHeight = height - (padding * 2);

        // Draw grid
        ctx.strokeStyle = 'rgba(156, 39, 255, 0.2)';
        ctx.lineWidth = 1;

        // Horizontal grid lines
        for (let i = 0; i <= 4; i++) {
            const y = padding + (chartHeight / 4) * i;
            ctx.beginPath();
            ctx.moveTo(padding, y);
            ctx.lineTo(width - padding, y);
            ctx.stroke();
        }

        // Draw bars
        const barWidth = chartWidth / monthlyStats.length;
        ctx.fillStyle = 'rgba(156, 39, 255, 0.6)';

        monthlyStats.forEach((value, index) => {
            const barHeight = (value / 100) * chartHeight;
            const x = padding + (index * barWidth) + (barWidth * 0.1);
            const y = padding + chartHeight - barHeight;
            const width = barWidth * 0.8;

            ctx.fillRect(x, y, width, barHeight);
        });

        // Draw line chart overlay
        ctx.strokeStyle = '#CF42FF';
        ctx.lineWidth = 3;
        ctx.shadowColor = '#CF42FF';
        ctx.shadowBlur = 10;

        ctx.beginPath();
        monthlyStats.forEach((value, index) => {
            const x = padding + (index * barWidth) + (barWidth * 0.5);
            const y = padding + chartHeight - (value / 100) * chartHeight;

            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }

            // Draw data points
            ctx.save();
            ctx.shadowBlur = 5;
            ctx.fillStyle = '#00E5FF';
            ctx.beginPath();
            ctx.arc(x, y, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });

        ctx.stroke();
        ctx.shadowBlur = 0;
    }

    // Date Detail Modal Functions
    openDateDetail(dateKey) {
        const modal = document.getElementById('date-detail-modal');
        const titleElement = document.getElementById('date-detail-title');
        
        // Parse date key (YYYY-M-D format)
        const [year, month, day] = dateKey.split('-');
        const date = new Date(year, month - 1, day);
        
        // Format date for display
        const formattedDate = date.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        
        if (titleElement) {
            titleElement.textContent = formattedDate;
        }
        
        // Load and display date data
        this.loadDateData(dateKey);
        
        if (modal) {
            modal.style.display = 'flex';
        }
    }

    closeDateDetailModal() {
        const modal = document.getElementById('date-detail-modal');
        if (modal) {
            modal.style.display = 'none';
        }
    }

    loadDateData(dateKey) {
        // Get data for this specific date
        const dayData = this.monthlyData[dateKey] || { 
            tasks: [], 
            completed: 0, 
            status: 'pending',
            notes: '',
            completionRate: 0,
            streakImpact: 'No Impact'
        };

        // Update completion rate
        const completionRateElement = document.getElementById('date-completion-rate');
        if (completionRateElement) {
            completionRateElement.textContent = `${dayData.completionRate || 0}%`;
        }

        // Update streak impact
        const streakImpactElement = document.getElementById('date-streak-impact');
        if (streakImpactElement) {
            let impact = 'No Impact';
            if (dayData.completionRate >= 80) impact = 'Maintained';
            else if (dayData.completionRate > 0) impact = 'At Risk';
            else impact = 'Broken';
            
            streakImpactElement.textContent = impact;
        }

        // Load tasks for this date
        this.renderDateTasks(dayData.tasks || []);

        // Update task summary counts
        const tasks = dayData.tasks || [];
        const completed = tasks.filter(t => t.completed).length;
        const pending = tasks.filter(t => !t.completed).length;
        const missed = 0; // Calculate based on your logic

        document.getElementById('completed-count').textContent = completed;
        document.getElementById('pending-count').textContent = pending;
        document.getElementById('missed-count').textContent = missed;

        // Load notes
        const notesElement = document.getElementById('date-notes');
        if (notesElement) {
            notesElement.value = dayData.notes || '';
        }

        // Store current date key for saving
        this.currentDateKey = dateKey;
    }

    renderDateTasks(tasks) {
        const tasksList = document.getElementById('date-tasks-list');
        if (!tasksList) return;

        if (tasks.length === 0) {
            tasksList.innerHTML = `
                <div class="empty-state">
                    <p>No tasks recorded for this day.</p>
                </div>
            `;
            return;
        }

        tasksList.innerHTML = tasks.map(task => `
            <div class="date-task-item">
                <div class="date-task-checkbox ${task.completed ? 'completed' : ''}"></div>
                <div class="date-task-text ${task.completed ? 'completed' : ''}">${task.text}</div>
            </div>
        `).join('');
    }

    saveDateNotes() {
        if (!this.currentDateKey) return;

        const notesElement = document.getElementById('date-notes');
        const notes = notesElement ? notesElement.value : '';

        // Initialize day data if it doesn't exist
        if (!this.monthlyData[this.currentDateKey]) {
            this.monthlyData[this.currentDateKey] = {
                tasks: [],
                completed: 0,
                status: 'pending',
                completionRate: 0,
                notes: ''
            };
        }

        // Save notes
        this.monthlyData[this.currentDateKey].notes = notes;
        this.saveData();

        // Show success feedback
        const saveBtn = document.getElementById('save-date-notes');
        if (saveBtn) {
            const originalText = saveBtn.innerHTML;
            saveBtn.innerHTML = '<i class="fas fa-check"></i> Saved!';
            saveBtn.style.background = '#00E676';
            
            setTimeout(() => {
                saveBtn.innerHTML = originalText;
                saveBtn.style.background = '';
            }, 2000);
        }
    }

    // Time Settings Functions
    openTimeSettingsModal() {
        const modal = document.getElementById('time-settings-modal');
        if (modal) {
            modal.style.display = 'flex';
            this.loadTimeSettings();
        }
    }

    closeTimeSettingsModal() {
        const modal = document.getElementById('time-settings-modal');
        if (modal) {
            modal.style.display = 'none';
        }
    }

    loadTimeSettings() {
        // Load current settings into the form
        document.getElementById('submit-hour').value = this.customSubmitTime.hour;
        document.getElementById('submit-minute').value = this.customSubmitTime.minute;
        document.getElementById('submit-ampm').value = this.customSubmitTime.ampm;
        
        // Update current deadline display
        const timeStr = this.formatTime(this.customSubmitTime);
        document.getElementById('current-deadline').textContent = timeStr;
    }

    saveTimeSettings() {
        // Get values from form
        const hour = parseInt(document.getElementById('submit-hour').value);
        const minute = parseInt(document.getElementById('submit-minute').value);
        const ampm = document.getElementById('submit-ampm').value;

        // Update custom time
        this.customSubmitTime = { hour, minute, ampm };
        
        // Save to localStorage
        this.saveData();
        
        // Update UI
        this.checkSubmissionStatus();
        
        // Show success feedback
        const saveBtn = document.getElementById('save-time-settings');
        if (saveBtn) {
            const originalText = saveBtn.innerHTML;
            saveBtn.innerHTML = '<i class="fas fa-check"></i> Saved!';
            saveBtn.style.background = '#00E676';
            
            setTimeout(() => {
                saveBtn.innerHTML = originalText;
                saveBtn.style.background = '';
            }, 2000);
        }
        
        // Close modal after a delay
        setTimeout(() => {
            this.closeTimeSettingsModal();
        }, 1500);
    }

    resetTimeSettings() {
        // Reset to default (12:00 AM)
        this.customSubmitTime = { hour: 12, minute: 0, ampm: 'AM' };
        this.saveData();
        this.loadTimeSettings();
        this.checkSubmissionStatus();
        
        // Show feedback
        const resetBtn = document.getElementById('reset-time-settings');
        if (resetBtn) {
            const originalText = resetBtn.innerHTML;
            resetBtn.innerHTML = '<i class="fas fa-check"></i> Reset!';
            
            setTimeout(() => {
                resetBtn.innerHTML = originalText;
            }, 2000);
        }
    }

    setPresetTime(timeStr) {
        // Parse preset time string (e.g., "12:00 AM")
        const [time, ampm] = timeStr.split(' ');
        const [hour, minute] = time.split(':');
        
        this.customSubmitTime = {
            hour: parseInt(hour),
            minute: parseInt(minute),
            ampm: ampm
        };
        
        this.loadTimeSettings();
    }

    formatTime(timeObj) {
        const hour = timeObj.hour;
        const minute = timeObj.minute.toString().padStart(2, '0');
        const ampm = timeObj.ampm;
        return `${hour}:${minute} ${ampm}`;
    }

    // Categories Functions
    openCategoryModal() {
        const modal = document.getElementById('category-modal');
        if (modal) {
            modal.style.display = 'flex';
            document.getElementById('category-name').value = '';
            document.getElementById('category-name').focus();
        }
    }

    closeCategoryModal() {
        const modal = document.getElementById('category-modal');
        if (modal) {
            modal.style.display = 'none';
        }
    }

    saveCategory() {
        const nameInput = document.getElementById('category-name');
        const name = nameInput.value.trim();

        if (!name) {
            alert('Please enter a category name!');
            return;
        }

        // Check if category already exists
        if (this.categories.find(cat => cat.name.toLowerCase() === name.toLowerCase())) {
            alert('Category already exists!');
            return;
        }

        // Create new category
        const category = {
            id: Date.now().toString(),
            name: name,
            tasks: [],
            expanded: true,
            createdAt: new Date().toISOString()
        };

        this.categories.push(category);
        this.saveData();
        this.renderCategories();
        this.closeCategoryModal();

        // Show success feedback
        const saveBtn = document.getElementById('save-category-btn');
        if (saveBtn) {
            const originalText = saveBtn.innerHTML;
            saveBtn.innerHTML = '<i class="fas fa-check"></i> Created!';
            saveBtn.style.background = '#00E676';
            
            setTimeout(() => {
                saveBtn.innerHTML = originalText;
                saveBtn.style.background = '';
            }, 2000);
        }
    }

    renderCategories() {
        const container = document.getElementById('categories-container');
        if (!container) return;

        if (this.categories.length === 0) {
            container.innerHTML = `
                <div class="empty-categories">
                    <p>No custom categories yet. Click "Add Category" to create one!</p>
                </div>
            `;
            return;
        }

        container.innerHTML = this.categories.map(category => `
            <div class="category-card" data-category-id="${category.id}">
                <div class="category-header" onclick="app.toggleCategory('${category.id}')">
                    <div class="category-title">${category.name}</div>
                    <div class="category-actions">
                        <button class="category-toggle">
                            <i class="fas fa-chevron-${category.expanded ? 'up' : 'down'}"></i>
                        </button>
                        <button class="category-delete" onclick="app.deleteCategory('${category.id}')" title="Delete Category">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                <div class="category-content ${category.expanded ? 'expanded' : ''}">
                    <div class="category-input-container">
                        <input type="text" class="category-task-input" placeholder="Add task to ${category.name}..." 
                               onkeypress="if(event.key==='Enter') app.addCategoryTask('${category.id}', this.value)">
                        <button class="add-category-task-btn" onclick="app.addCategoryTask('${category.id}', this.previousElementSibling.value)">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                    <div class="category-tasks-list">
                        ${this.renderCategoryTasks(category.tasks, category.id)}
                    </div>
                </div>
            </div>
        `).join('');
    }

    renderCategoryTasks(tasks, categoryId) {
        if (tasks.length === 0) {
            return '<div class="empty-state"><p>No tasks in this category yet.</p></div>';
        }

        return tasks.map(task => `
            <div class="category-task-item ${task.completed ? 'completed' : ''}">
                <div class="todo-checkbox ${task.completed ? 'checked' : ''}" 
                     onclick="app.toggleCategoryTask('${categoryId}', '${task.id}')">
                </div>
                <div class="todo-text ${task.completed ? 'completed' : ''}">${task.text}</div>
                <button class="todo-delete" onclick="app.deleteCategoryTask('${categoryId}', '${task.id}')" title="Delete task">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `).join('');
    }

    toggleCategory(categoryId) {
        const category = this.categories.find(cat => cat.id === categoryId);
        if (category) {
            category.expanded = !category.expanded;
            this.saveData();
            this.renderCategories();
        }
    }

    deleteCategory(categoryId) {
        if (confirm('Are you sure you want to delete this category and all its tasks?')) {
            this.categories = this.categories.filter(cat => cat.id !== categoryId);
            this.saveData();
            this.renderCategories();
        }
    }

    addCategoryTask(categoryId, taskText) {
        const text = taskText.trim();
        if (!text) return;

        const category = this.categories.find(cat => cat.id === categoryId);
        if (!category) return;

        const task = {
            id: Date.now().toString(),
            text: text,
            completed: false,
            createdAt: new Date().toISOString()
        };

        category.tasks.push(task);
        this.saveData();
        this.renderCategories();

        // Clear input
        const input = document.querySelector(`[data-category-id="${categoryId}"] .category-task-input`);
        if (input) input.value = '';
    }

    toggleCategoryTask(categoryId, taskId) {
        const category = this.categories.find(cat => cat.id === categoryId);
        if (!category) return;

        const task = category.tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            this.saveData();
            this.renderCategories();
        }
    }

    deleteCategoryTask(categoryId, taskId) {
        const category = this.categories.find(cat => cat.id === categoryId);
        if (!category) return;

        category.tasks = category.tasks.filter(t => t.id !== taskId);
        this.saveData();
        this.renderCategories();
    }

    // Notes Functions
    loadNotesContent() {
        const editor = document.getElementById('notes-editor');
        if (editor) {
            editor.innerHTML = this.notes;
        }
    }

    saveNotes() {
        const editor = document.getElementById('notes-editor');
        if (editor) {
            this.notes = editor.innerHTML;
            this.saveData();
            this.updateSaveStatus('Saved!');

            // Show success feedback
            const saveBtn = document.getElementById('save-notes-btn');
            if (saveBtn) {
                const originalText = saveBtn.innerHTML;
                saveBtn.innerHTML = '<i class="fas fa-check"></i> Saved!';
                saveBtn.style.background = '#00E676';
                
                setTimeout(() => {
                    saveBtn.innerHTML = originalText;
                    saveBtn.style.background = '';
                }, 2000);
            }
        }
    }

    onNotesChange() {
        // Clear existing auto-save timer
        if (this.autoSaveTimer) {
            clearTimeout(this.autoSaveTimer);
        }

        this.updateSaveStatus('Typing...');

        // Set new auto-save timer (5 seconds)
        this.autoSaveTimer = setTimeout(() => {
            const editor = document.getElementById('notes-editor');
            if (editor) {
                this.notes = editor.innerHTML;
                this.saveData();
                this.updateSaveStatus('Auto-saved');
            }
        }, 5000);
    }

    updateSaveStatus(status) {
        const statusElement = document.getElementById('save-status');
        if (statusElement) {
            statusElement.textContent = `Auto-save: ${status}`;
        }
    }

    formatText(command) {
        document.execCommand(command, false, null);
        
        // Update button states
        this.updateFormatButtons();
        
        // Trigger change event for auto-save
        this.onNotesChange();
    }

    updateFormatButtons() {
        document.querySelectorAll('.format-btn').forEach(btn => {
            const command = btn.dataset.command;
            if (command && document.queryCommandState(command)) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    searchNotes(query) {
        const editor = document.getElementById('notes-editor');
        if (!editor || !query.trim()) {
            this.clearSearch();
            return;
        }

        // Simple text highlighting
        const content = editor.textContent;
        const regex = new RegExp(`(${query})`, 'gi');
        
        if (content.match(regex)) {
            // Highlight matches (basic implementation)
            const highlightedContent = content.replace(regex, '<mark>$1</mark>');
            editor.innerHTML = highlightedContent;
        }
    }

    clearSearch() {
        const searchInput = document.getElementById('notes-search');
        const editor = document.getElementById('notes-editor');
        
        if (searchInput) {
            searchInput.value = '';
        }
        
        if (editor) {
            // Remove highlights and restore original content
            editor.innerHTML = this.notes;
        }
    }
}

// Global functions for onclick handlers
function openDreamModal(index) {
    if (window.app) {
        window.app.openDreamModal(index);
    }
}

// Initialize the app
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new DreamTrackerApp();
    window.app = app; // Make it globally accessible
});

// PWA Installation
let deferredPrompt;

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    
    // Show install button or banner
    console.log('PWA install prompt available');
});

window.addEventListener('appinstalled', () => {
    console.log('PWA was installed');
    deferredPrompt = null;
});

// Offline detection
window.addEventListener('online', () => {
    console.log('Back online');
});

window.addEventListener('offline', () => {
    console.log('Gone offline');
});

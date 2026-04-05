document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const form = document.getElementById('task-form');
    const titleInput = document.getElementById('task-title');
    const priorityInput = document.getElementById('task-priority');
    const timeInput = document.getElementById('task-time');
    const searchInput = document.getElementById('search-task');
    const filterInput = document.getElementById('filter-priority');
    const taskContainer = document.getElementById('task-container');
    const loadingOverlay = document.getElementById('loading-overlay');
    const themeToggle = document.getElementById('theme-toggle');
    const toast = document.getElementById('toast');

    // Insight Elements
    const countTotal = document.getElementById('count-total');
    const countCompleted = document.getElementById('count-completed');
    const scorePercentage = document.getElementById('score-percentage');
    const scoreStatus = document.getElementById('score-status');
    const scoreProgress = document.getElementById('score-progress');

    // State Management
    let tasks = JSON.parse(localStorage.getItem('taskiq_tasks')) || [];
    let currentTheme = localStorage.getItem('taskiq_theme') || 'light';

    // Initialize App
    function init() {
        setTheme(currentTheme);
        renderTasks();
        updateInsights();
    }

    // Theme Management (Dark Mode Toggle)
    themeToggle.addEventListener('click', () => {
        currentTheme = currentTheme === 'light' ? 'dark' : 'light';
        setTheme(currentTheme);
        localStorage.setItem('taskiq_theme', currentTheme);
    });

    function setTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
    }

    // Helper: Save tasks
    function saveTasks() {
        localStorage.setItem('taskiq_tasks', JSON.stringify(tasks));
        updateInsights();
    }

    // Form Submit handling with Async Simulation
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const title = titleInput.value.trim();
        const priority = priorityInput.value;
        const estimatedTime = parseFloat(timeInput.value);

        if (!title || isNaN(estimatedTime)) return;

        // Async Simulation (Requirement 4)
        showLoading(true);
        
        try {
            await simulateApiDelay(1000, 2000); // random delay between 1-2s
            
            const newTask = {
                id: Date.now().toString(),
                title,
                priority,
                estimatedTime,
                completed: false,
                createdAt: new Date().toISOString()
            };

            tasks.unshift(newTask); // add to top
            saveTasks();
            renderTasks();
            
            form.reset();
            priorityInput.value = 'Medium'; // default
            showToast('Task added successfully!');
        } catch (error) {
            showToast('Failed to add task.', true);
        } finally {
            showLoading(false);
        }
    });

    // Simulate Network Delay
    function simulateApiDelay(minMs, maxMs) {
        const delay = Math.floor(Math.random() * (maxMs - minMs + 1)) + minMs;
        return new Promise(resolve => setTimeout(resolve, delay));
    }

    function showLoading(isLoading) {
        if (isLoading) {
            loadingOverlay.classList.remove('hidden');
            form.querySelector('button[type="submit"]').disabled = true;
        } else {
            loadingOverlay.classList.add('hidden');
            form.querySelector('button[type="submit"]').disabled = false;
        }
    }

    // Smart Categorization (Requirement 2)
    function getTaskCategory(hours) {
        return hours <= 2 ? 'Quick Task' : 'Long Task';
    }

    // Render Tasks with Search & Filter
    function renderTasks() {
        const searchTerm = searchInput.value.toLowerCase();
        const filterVal = filterInput.value;

        // Filter & Search logic
        const filteredTasks = tasks.filter(task => {
            const matchesSearch = task.title.toLowerCase().includes(searchTerm);
            const matchesPriority = filterVal === 'All' || task.priority === filterVal;
            return matchesSearch && matchesPriority;
        });

        if (filteredTasks.length === 0) {
            taskContainer.innerHTML = `
                <div class="empty-state">
                    <p>No tasks match your criteria.</p>
                </div>
            `;
            return;
        }

        taskContainer.innerHTML = filteredTasks.map(task => {
            const category = getTaskCategory(task.estimatedTime);
            const categoryClass = category === 'Quick Task' ? 'category-quick' : 'category-long';
            
            return `
                <div class="task-card ${task.completed ? 'completed' : ''}" data-id="${task.id}">
                    <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
                    
                    <div class="task-content">
                        <h4 class="task-title">${escapeHTML(task.title)}</h4>
                        <div class="task-meta">
                            <span class="tag priority-${task.priority}">
                                ${task.priority} Priority
                            </span>
                            <span class="tag ${categoryClass}">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
                                ${task.estimatedTime}h - ${category}
                            </span>
                        </div>
                    </div>

                    <div class="task-actions">
                        <button class="btn-icon delete-btn" aria-label="Delete Task">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                        </button>
                    </div>
                </div>
            `;
        }).join('');

        attachTaskListeners();
    }

    function attachTaskListeners() {
        // Toggle Completion
        document.querySelectorAll('.task-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                const card = e.target.closest('.task-card');
                const id = card.dataset.id;
                const task = tasks.find(t => t.id === id);
                if (task) {
                    task.completed = e.target.checked;
                    saveTasks();
                    renderTasks();
                }
            });
        });

        // Delete Task
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const card = e.target.closest('.task-card');
                const id = card.dataset.id;
                tasks = tasks.filter(t => t.id !== id);
                saveTasks();
                renderTasks();
                showToast('Task deleted');
            });
        });
    }

    // Calculate Insights (Requirement 3)
    function updateInsights() {
        const totalTasks = tasks.length;
        const completedTasksCount = tasks.filter(t => t.completed).length;
        
        let totalTaskTime = 0;
        let completedTaskTime = 0;

        tasks.forEach(task => {
            totalTaskTime += task.estimatedTime;
            if (task.completed) {
                completedTaskTime += task.estimatedTime;
            }
        });

        // Productivity Score Formula
        let score = 0;
        if (totalTaskTime > 0) {
            score = Math.round((completedTaskTime / totalTaskTime) * 100);
        }

        // Determine Status
        let status = 'Poor';
        let statusColor = 'var(--score-poor)';
        
        if (totalTasks === 0) {
            status = 'Start adding tasks';
            statusColor = 'var(--text-secondary)';
        } else if (score < 40) {
            status = 'Poor 📉';
            statusColor = 'var(--score-poor)';
        } else if (score < 70) {
            status = 'Average 😐';
            statusColor = 'var(--score-average)';
        } else {
            status = 'Excellent 🎯';
            statusColor = 'var(--score-excellent)';
        }

        // Update UI
        countTotal.textContent = totalTasks;
        countCompleted.textContent = completedTasksCount;
        scorePercentage.textContent = `${score}%`;
        
        scoreStatus.textContent = status;
        scoreStatus.style.backgroundColor = `${statusColor}20`; // 20% opacity background
        scoreStatus.style.color = statusColor;

        scoreProgress.style.width = `${score}%`;
        scoreProgress.style.backgroundColor = statusColor;
    }

    // Search and Filter Listeners
    searchInput.addEventListener('input', renderTasks);
    filterInput.addEventListener('change', renderTasks);

    // Utilities
    function showToast(message, isError = false) {
        toast.textContent = message;
        toast.style.background = isError ? 'var(--priority-high)' : 'var(--text-primary)';
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3000);
    }

    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }

    // Boot
    init();
});

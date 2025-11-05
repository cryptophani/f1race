// Marketing Focus App - JavaScript

let tasks = [];
let reminderInterval = 30; // minutes
let reminderEnabled = true;
let reminderTimer = null;
let currentFilter = 'all';

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    loadTasks();
    loadSettings();
    renderTasks();
    updateStats();
    startReminderTimer();
});

// Load tasks from localStorage
function loadTasks() {
    const savedTasks = localStorage.getItem('marketingTasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    }
}

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem('marketingTasks', JSON.stringify(tasks));
}

// Load settings
function loadSettings() {
    const savedInterval = localStorage.getItem('reminderInterval');
    const savedEnabled = localStorage.getItem('reminderEnabled');

    if (savedInterval) {
        reminderInterval = parseInt(savedInterval);
        document.getElementById('reminderInterval').value = reminderInterval;
    }

    if (savedEnabled !== null) {
        reminderEnabled = savedEnabled === 'true';
        document.getElementById('reminderEnabled').checked = reminderEnabled;
    }
}

// Add new task
function addTask() {
    const input = document.getElementById('taskInput');
    const taskText = input.value.trim();

    if (!taskText) {
        alert('Please enter a task!');
        return;
    }

    const priority = document.querySelector('input[name="priority"]:checked').value;

    const task = {
        id: Date.now(),
        text: taskText,
        priority: priority,
        completed: false,
        createdAt: new Date().toISOString()
    };

    tasks.unshift(task);
    saveTasks();
    renderTasks();
    updateStats();

    input.value = '';

    // Show success feedback
    if (priority === 'money-maker') {
        showNotification('💰 Money Maker added! This should be your priority!');
    }
}

// Toggle task completion
function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        if (task.completed) {
            task.completedAt = new Date().toISOString();
        } else {
            delete task.completedAt;
        }
        saveTasks();
        renderTasks();
        updateStats();
    }
}

// Delete task
function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    renderTasks();
    updateStats();
}

// Filter tasks
function filterTasks(filter) {
    currentFilter = filter;

    // Update active tab
    const tabs = document.querySelectorAll('.filter-tab');
    tabs.forEach(tab => tab.classList.remove('active'));
    event.target.classList.add('active');

    renderTasks();
}

// Render tasks
function renderTasks() {
    const moneyMakersList = document.getElementById('moneyMakerTasksList');
    const regularTasksList = document.getElementById('regularTasksList');

    moneyMakersList.innerHTML = '';
    regularTasksList.innerHTML = '';

    const moneyMakers = tasks.filter(t => t.priority === 'money-maker');
    const regularTasks = tasks.filter(t => t.priority === 'regular');

    // Apply filter
    const filteredMoneyMakers = currentFilter === 'regular' ? [] : moneyMakers;
    const filteredRegular = currentFilter === 'money-maker' ? [] : regularTasks;

    // Render money makers
    if (filteredMoneyMakers.length === 0) {
        moneyMakersList.innerHTML = '<div class="empty-state">No money maker tasks yet. Add one to get started!</div>';
    } else {
        filteredMoneyMakers.forEach(task => {
            moneyMakersList.appendChild(createTaskElement(task));
        });
    }

    // Render regular tasks
    if (filteredRegular.length === 0) {
        regularTasksList.innerHTML = '<div class="empty-state">No regular tasks.</div>';
    } else {
        filteredRegular.forEach(task => {
            regularTasksList.appendChild(createTaskElement(task));
        });
    }

    // Show/hide sections based on filter
    const moneyMakerSection = document.getElementById('moneyMakerTasks');
    const regularSection = document.getElementById('regularTasks');

    if (currentFilter === 'regular') {
        moneyMakerSection.style.display = 'none';
    } else {
        moneyMakerSection.style.display = 'block';
    }

    if (currentFilter === 'money-maker') {
        regularSection.style.display = 'none';
    } else {
        regularSection.style.display = 'block';
    }
}

// Create task element
function createTaskElement(task) {
    const taskDiv = document.createElement('div');
    taskDiv.className = `task-item ${task.priority} ${task.completed ? 'completed' : ''}`;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-checkbox';
    checkbox.checked = task.completed;
    checkbox.onchange = () => toggleTask(task.id);

    const taskText = document.createElement('span');
    taskText.className = 'task-text';
    taskText.textContent = task.text;

    const badge = document.createElement('span');
    badge.className = `task-badge ${task.priority === 'money-maker' ? 'badge-money-maker' : 'badge-regular'}`;
    badge.textContent = task.priority === 'money-maker' ? '💰 Money Maker' : '📋 Regular';

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'task-delete';
    deleteBtn.textContent = 'Delete';
    deleteBtn.onclick = () => deleteTask(task.id);

    taskDiv.appendChild(checkbox);
    taskDiv.appendChild(taskText);
    taskDiv.appendChild(badge);
    taskDiv.appendChild(deleteBtn);

    return taskDiv;
}

// Update statistics
function updateStats() {
    const moneyMakers = tasks.filter(t => t.priority === 'money-maker' && !t.completed).length;
    const completedToday = tasks.filter(t => {
        if (!t.completed || !t.completedAt) return false;
        const completedDate = new Date(t.completedAt);
        const today = new Date();
        return completedDate.toDateString() === today.toDateString();
    }).length;

    document.getElementById('moneyMakers').textContent = moneyMakers;
    document.getElementById('completed').textContent = completedToday;
}

// Reminder system
function startReminderTimer() {
    if (reminderTimer) {
        clearInterval(reminderTimer);
    }

    if (reminderEnabled) {
        reminderTimer = setInterval(() => {
            showFocusReminder();
        }, reminderInterval * 60 * 1000);
    }
}

function showFocusReminder() {
    const reminder = document.getElementById('focusReminder');
    reminder.classList.add('show');

    // Auto-dismiss after 10 seconds if not clicked
    setTimeout(() => {
        reminder.classList.remove('show');
    }, 10000);
}

function dismissReminder() {
    const reminder = document.getElementById('focusReminder');
    reminder.classList.remove('show');
}

function updateReminderInterval() {
    reminderInterval = parseInt(document.getElementById('reminderInterval').value);
    localStorage.setItem('reminderInterval', reminderInterval);
    startReminderTimer();
    showNotification(`Reminder set to every ${reminderInterval} minutes`);
}

function toggleReminder() {
    reminderEnabled = document.getElementById('reminderEnabled').checked;
    localStorage.setItem('reminderEnabled', reminderEnabled);
    startReminderTimer();
    showNotification(reminderEnabled ? 'Focus reminders enabled' : 'Focus reminders disabled');
}

// Notification helper
function showNotification(message) {
    // Simple alert for now - could be enhanced with better UI
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #10b981;
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        z-index: 2000;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Allow Enter key to add task
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('taskInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTask();
        }
    });
});

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Global variables
let clients = [];
const API_BASE_URL = 'http://localhost:5000/api';

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    loadDashboardData();
});

// Mobile menu toggle
function initializeApp() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');

    if (hamburger) {
        hamburger.addEventListener('click', function() {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
    }

    // Close mobile menu when clicking on a link
    document.querySelectorAll('.nav-link').forEach(n => n.addEventListener('click', () => {
        if (hamburger) {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        }
    }));
}

// API functions
async function apiRequest(endpoint, options = {}) {
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        return await response.json();
    } catch (error) {
        console.error('API request failed:', error);
        showAlert('An error occurred. Please try again.', 'error');
        throw error;
    }
}

// Load dashboard data
async function loadDashboardData() {
    try {
        const data = await apiRequest('/dashboard');
        updateDashboardStats(data);
        updateRecentActivity(data.recent_activity);
    } catch (error) {
        console.error('Failed to load dashboard data:', error);
        // Use demo data as fallback
        updateDashboardStats({
            total_clients: 25,
            active_projects: 12,
            total_revenue: 45000
        });
    }
}

// Update dashboard statistics
function updateDashboardStats(data) {
    const totalClientsEl = document.getElementById('totalClients');
    const activeProjectsEl = document.getElementById('activeProjects');
    const totalRevenueEl = document.getElementById('totalRevenue');

    if (totalClientsEl) totalClientsEl.textContent = data.total_clients || 0;
    if (activeProjectsEl) activeProjectsEl.textContent = data.active_projects || 0;
    if (totalRevenueEl) totalRevenueEl.textContent = `${(data.total_revenue || 0).toLocaleString()}`;
}

// Update recent activity
function updateRecentActivity(activities) {
    const activityList = document.getElementById('recentActivity');
    if (!activityList || !activities) return;

    activityList.innerHTML = '';
    activities.slice(0, 5).forEach(activity => {
        const activityItem = document.createElement('div');
        activityItem.className = 'activity-item';
        activityItem.innerHTML = `
            <div class="activity-icon">
                <i class="${activity.icon || 'fas fa-info'}"></i>
            </div>
            <div class="activity-content">
                <h4>${activity.title}</h4>
                <p>${activity.description}</p>
                <small>${formatDate(activity.timestamp)}</small>
            </div>
        `;
        activityList.appendChild(activityItem);
    });
}

// Utility functions
function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    
    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours} hours ago`;
    if (hours < 48) return 'Yesterday';
    return date.toLocaleDateString();
}

function showAlert(message, type = 'info') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.textContent = message;
    
    document.body.insertBefore(alertDiv, document.body.firstChild);
    
    setTimeout(() => {
        alertDiv.remove();
    }, 5000);
}

// Generate sample data for demo
function generateSampleData() {
    return [
        {
            id: 1,
            name: 'John Doe',
            email: 'john@example.com',
            company: 'Tech Corp',
            phone: '+1-555-0123',
            status: 'active',
            notes: 'Important client for Q4',
            created_at: '2024-01-15'
        },
        {
            id: 2,
            name: 'Jane Smith',
            email: 'jane@example.com',
            company: 'Design Studio',
            phone: '+1-555-0456',
            status: 'active',
            notes: 'Web design project',
            created_at: '2024-02-20'
        },
        {
            id: 3,
            name: 'Bob Johnson',
            email: 'bob@example.com',
            company: 'Marketing Inc',
            phone: '+1-555-0789',
            status: 'inactive',
            notes: 'Project completed',
            created_at: '2024-01-10'
        }
    ];
}
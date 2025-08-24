// Analytics page JavaScript
let charts = {};

// Initialize analytics page
document.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('analytics.html')) {
        loadAnalyticsData();
        initializeCharts();
    }
});

// Load analytics data
async function loadAnalyticsData() {
    try {
        const timeRange = document.getElementById('timeRange')?.value || 30;
        const data = await apiRequest(`/analytics?days=${timeRange}`);
        updateAnalyticsMetrics(data);
        updateCharts(data);
        updateTopCompanies(data.top_companies);
        updateActivityTrends(data.activity_trends);
    } catch (error) {
        console.error('Failed to load analytics data:', error);
        // Use demo data as fallback
        const demoData = generateDemoAnalyticsData();
        updateAnalyticsMetrics(demoData);
        updateCharts(demoData);
        updateTopCompanies(demoData.top_companies);
        updateActivityTrends(demoData.activity_trends);
    }
}

// Update analytics metrics
function updateAnalyticsMetrics(data) {
    const elements = {
        totalClientsAnalytics: data.total_clients || 25,
        newClients: data.new_clients || 5,
        activeRate: `${data.active_rate || 85}%`,
        avgRevenue: `${(data.avg_revenue || 1800).toLocaleString()}`
    };

    Object.entries(elements).forEach(([id, value]) => {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
    });
}

// Initialize charts
function initializeCharts() {
    // Client Growth Chart
    const growthCtx = document.getElementById('clientGrowthChart');
    if (growthCtx) {
        charts.growth = new Chart(growthCtx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'New Clients',
                    data: [],
                    borderColor: '#007bff',
                    backgroundColor: 'rgba(0, 123, 255, 0.1)',
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    // Client Status Chart
    const statusCtx = document.getElementById('clientStatusChart');
    if (statusCtx) {
        charts.status = new Chart(statusCtx, {
            type: 'doughnut',
            data: {
                labels: ['Active', 'Inactive'],
                datasets: [{
                    data: [0, 0],
                    backgroundColor: ['#28a745', '#dc3545'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }
}

// Update charts with new data
function updateCharts(data) {
    // Update growth chart
    if (charts.growth && data.growth_data) {
        charts.growth.data.labels = data.growth_data.labels;
        charts.growth.data.datasets[0].data = data.growth_data.data;
        charts.growth.update();
    }

    // Update status chart
    if (charts.status && data.status_data) {
        charts.status.data.datasets[0].data = [
            data.status_data.active,
            data.status_data.inactive
        ];
        charts.status.update();
    }
}

// Update top companies
function updateTopCompanies(companies) {
    const container = document.getElementById('topCompanies');
    if (!container || !companies) return;

    container.innerHTML = '';
    companies.forEach(company => {
        const item = document.createElement('div');
        item.className = 'company-item';
        item.innerHTML = `
            <span>${company.name}</span>
            <span>${company.client_count} clients</span>
        `;
        container.appendChild(item);
    });
}

// Update activity trends
function updateActivityTrends(trends) {
    const container = document.getElementById('activityTrends');
    if (!container || !trends) return;

    container.innerHTML = '';
    trends.forEach(trend => {
        const item = document.createElement('div');
        item.className = 'trend-item';
        item.innerHTML = `
            <span>${trend.activity}</span>
            <span class="metric-change ${trend.change >= 0 ? 'positive' : 'negative'}">
                ${trend.change >= 0 ? '+' : ''}${trend.change}%
            </span>
        `;
        container.appendChild(item);
    });
}

// Update analytics when time range changes
function updateAnalytics() {
    loadAnalyticsData();
}

// Generate demo analytics data
function generateDemoAnalyticsData() {
    return {
        total_clients: 25,
        new_clients: 5,
        active_rate: 85,
        avg_revenue: 1800,
        growth_data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            data: [2, 5, 3, 8, 6, 4]
        },
        status_data: {
            active: 20,
            inactive: 5
        },
        top_companies: [
            { name: 'Tech Corp', client_count: 5 },
            { name: 'Design Studio', client_count: 3 },
            { name: 'Marketing Inc', client_count: 2 }
        ],
        activity_trends: [
            { activity: 'New Signups', change: 12 },
            { activity: 'Client Meetings', change: 8 },
            { activity: 'Project Completions', change: -5 }
        ]
    };
}
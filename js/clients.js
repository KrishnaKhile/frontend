// Client management specific JavaScript
let currentPage = 1;
const itemsPerPage = 10;
let filteredClients = [];
let editingClientId = null;

// Initialize clients page
document.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('clients.html')) {
        loadClients();
        setupClientForm();
    }
});

// Load clients from API
async function loadClients() {
    try {
        const response = await apiRequest('/clients');
        clients = response.clients || generateSampleData();
        filteredClients = [...clients];
        displayClients();
        updatePagination();
    } catch (error) {
        console.error('Failed to load clients:', error);
        clients = generateSampleData();
        filteredClients = [...clients];
        displayClients();
        updatePagination();
    }
}

// Display clients in table
function displayClients() {
    const tableBody = document.getElementById('clientsTableBody');
    if (!tableBody) return;

    tableBody.innerHTML = '';

    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedClients = filteredClients.slice(startIndex, endIndex);

    if (paginatedClients.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; padding: 2rem; color: #666;">
                    No clients found
                </td>
            </tr>
        `;
        return;
    }

    paginatedClients.forEach(client => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${client.name}</td>
            <td>${client.email}</td>
            <td>${client.company || 'N/A'}</td>
            <td>${client.phone || 'N/A'}</td>
            <td>
                <span class="status-badge status-${client.status}">
                    ${client.status.charAt(0).toUpperCase() + client.status.slice(1)}
                </span>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="btn-sm btn-edit" onclick="editClient(${client.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-sm btn-delete" onclick="deleteClient(${client.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// Search clients
function searchClients() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    filteredClients = clients.filter(client => 
        client.name.toLowerCase().includes(searchTerm) ||
        client.email.toLowerCase().includes(searchTerm) ||
        (client.company && client.company.toLowerCase().includes(searchTerm))
    );
    currentPage = 1;
    displayClients();
    updatePagination();
}

// Filter clients by status
function filterClients() {
    const statusFilter = document.getElementById('statusFilter').value;
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    
    filteredClients = clients.filter(client => {
        const matchesSearch = client.name.toLowerCase().includes(searchTerm) ||
                            client.email.toLowerCase().includes(searchTerm) ||
                            (client.company && client.company.toLowerCase().includes(searchTerm));
        const matchesStatus = statusFilter === '' || client.status === statusFilter;
        return matchesSearch && matchesStatus;
    });
    
    currentPage = 1;
    displayClients();
    updatePagination();
}

// Sort clients
function sortClients() {
    const sortBy = document.getElementById('sortBy').value;
    
    filteredClients.sort((a, b) => {
        switch (sortBy) {
            case 'name':
                return a.name.localeCompare(b.name);
            case 'date':
                return new Date(b.created_at) - new Date(a.created_at);
            case 'company':
                return (a.company || '').localeCompare(b.company || '');
            default:
                return 0;
        }
    });
    
    displayClients();
}

// Update pagination
function updatePagination() {
    const pagination = document.getElementById('pagination');
    if (!pagination) return;

    const totalPages = Math.ceil(filteredClients.length / itemsPerPage);
    pagination.innerHTML = '';

    if (totalPages <= 1) return;

    // Previous button
    const prevBtn = document.createElement('button');
    prevBtn.textContent = 'Previous';
    prevBtn.disabled = currentPage === 1;
    prevBtn.onclick = () => changePage(currentPage - 1);
    pagination.appendChild(prevBtn);

    // Page numbers
    for (let i = 1; i <= totalPages; i++) {
        const pageBtn = document.createElement('button');
        pageBtn.textContent = i;
        pageBtn.className = currentPage === i ? 'active' : '';
        pageBtn.onclick = () => changePage(i);
        pagination.appendChild(pageBtn);
    }

    // Next button
    const nextBtn = document.createElement('button');
    nextBtn.textContent = 'Next';
    nextBtn.disabled = currentPage === totalPages;
    nextBtn.onclick = () => changePage(currentPage + 1);
    pagination.appendChild(nextBtn);
}

// Change page
function changePage(page) {
    currentPage = page;
    displayClients();
    updatePagination();
}

// Modal functions
function openAddClientModal() {
    editingClientId = null;
    document.getElementById('modalTitle').textContent = 'Add New Client';
    document.getElementById('clientForm').reset();
    document.getElementById('clientModal').style.display = 'block';
}

function editClient(clientId) {
    editingClientId = clientId;
    const client = clients.find(c => c.id === clientId);
    if (!client) return;

    document.getElementById('modalTitle').textContent = 'Edit Client';
    document.getElementById('clientName').value = client.name;
    document.getElementById('clientEmail').value = client.email;
    document.getElementById('clientCompany').value = client.company || '';
    document.getElementById('clientPhone').value = client.phone || '';
    document.getElementById('clientStatus').value = client.status;
    document.getElementById('clientNotes').value = client.notes || '';
    document.getElementById('clientModal').style.display = 'block';
}

function closeModal() {
    document.getElementById('clientModal').style.display = 'none';
    editingClientId = null;
}

// Setup client form
function setupClientForm() {
    const form = document.getElementById('clientForm');
    if (!form) return;

    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = {
            name: document.getElementById('clientName').value,
            email: document.getElementById('clientEmail').value,
            company: document.getElementById('clientCompany').value,
            phone: document.getElementById('clientPhone').value,
            status: document.getElementById('clientStatus').value,
            notes: document.getElementById('clientNotes').value
        };

        try {
            if (editingClientId) {
                await updateClient(editingClientId, formData);
            } else {
                await addClient(formData);
            }
            closeModal();
            loadClients();
            showAlert('Client saved successfully!', 'success');
        } catch (error) {
            showAlert('Failed to save client. Please try again.', 'error');
        }
    });
}

// Add new client
async function addClient(clientData) {
    try {
        await apiRequest('/clients', {
            method: 'POST',
            body: JSON.stringify(clientData)
        });
    } catch (error) {
        // Fallback: add to local array for demo
        const newClient = {
            id: Date.now(),
            ...clientData,
            created_at: new Date().toISOString()
        };
        clients.push(newClient);
    }
}

// Update client
async function updateClient(clientId, clientData) {
    try {
        await apiRequest(`/clients/${clientId}`, {
            method: 'PUT',
            body: JSON.stringify(clientData)
        });
    } catch (error) {
        // Fallback: update local array for demo
        const index = clients.findIndex(c => c.id === clientId);
        if (index !== -1) {
            clients[index] = { ...clients[index], ...clientData };
        }
    }
}

// Delete client
async function deleteClient(clientId) {
    if (!confirm('Are you sure you want to delete this client?')) return;

    try {
        await apiRequest(`/clients/${clientId}`, {
            method: 'DELETE'
        });
        loadClients();
        showAlert('Client deleted successfully!', 'success');
    } catch (error) {
        // Fallback: remove from local array for demo
        clients = clients.filter(c => c.id !== clientId);
        filteredClients = filteredClients.filter(c => c.id !== clientId);
        displayClients();
        updatePagination();
        showAlert('Client deleted successfully!', 'success');
    }
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('clientModal');
    if (event.target === modal) {
        closeModal();
    }
}
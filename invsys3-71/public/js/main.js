// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize the application
    initApp();
    
    // Set up event listeners
    setupEventListeners();
});

// Initialize the application
function initApp() {
    // Check if sidebar state is stored in localStorage
    const sidebarCollapsed = localStorage.getItem('sidebarCollapsed') === 'true';
    if (sidebarCollapsed) {
        document.body.classList.add('sidebar-collapsed');
    }
    
    // Initialize any components or plugins
    initTooltips();
    
    console.log('InvSys3-71 initialized successfully!');
}

// Initialize Bootstrap tooltips
function initTooltips() {
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });
}

// Set up all event listeners
function setupEventListeners() {
    // Sidebar toggle
    const sidebarToggle = document.getElementById('sidebarToggle');
    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', toggleSidebar);
    }
    
    // Add item button
    const addItemBtn = document.getElementById('addItemBtn');
    if (addItemBtn) {
        addItemBtn.addEventListener('click', showAddItemModal);
    }
    
    // Add location button
    const addLocationBtn = document.getElementById('addLocationBtn');
    if (addLocationBtn) {
        addLocationBtn.addEventListener('click', showAddLocationModal);
    }
    
    // Save item button
    const saveItemBtn = document.getElementById('saveItemBtn');
    if (saveItemBtn) {
        saveItemBtn.addEventListener('click', saveItem);
    }
    
    // Save location button
    const saveLocationBtn = document.getElementById('saveLocationBtn');
    if (saveLocationBtn) {
        saveLocationBtn.addEventListener('click', saveLocation);
    }
    
    // Edit and delete buttons for items
    setupItemActionButtons();
    
    // Edit and delete buttons for locations
    setupLocationActionButtons();
    
    // Navigation menu links
    setupNavigationLinks();
}

// Toggle sidebar expanded/collapsed state
function toggleSidebar() {
    const body = document.body;
    body.classList.toggle('sidebar-collapsed');
    
    // Store sidebar state in localStorage
    const isCollapsed = body.classList.contains('sidebar-collapsed');
    localStorage.setItem('sidebarCollapsed', isCollapsed);
}

// Show add item modal
function showAddItemModal() {
    // Reset the form
    document.getElementById('itemForm').reset();
    document.getElementById('itemId').value = '';
    
    // Update modal title
    document.getElementById('itemModalLabel').textContent = 'Add New Item';
    
    // Show the modal
    const modal = new bootstrap.Modal(document.getElementById('itemModal'));
    modal.show();
}

// Show add location modal
function showAddLocationModal() {
    // Reset the form
    document.getElementById('locationForm').reset();
    document.getElementById('locationId').value = '';
    
    // Update modal title
    document.getElementById('locationModalLabel').textContent = 'Add New Location';
    
    // Show the modal
    const modal = new bootstrap.Modal(document.getElementById('locationModal'));
    modal.show();
}

// Save item (create or update)
function saveItem() {
    // Get form values
    const itemId = document.getElementById('itemId').value;
    const name = document.getElementById('itemName').value;
    const description = document.getElementById('itemDescription').value;
    const quantity = document.getElementById('itemQuantity').value;
    const price = document.getElementById('itemPrice').value;
    const category = document.getElementById('itemCategory').value;
    const locationId = document.getElementById('itemLocation').value;
    
    // Validate required fields
    if (!name || !quantity || !locationId) {
        showToast('Please fill in all required fields', 'danger');
        return;
    }
    
    // Prepare item data
    const itemData = {
        name,
        description,
        quantity: parseInt(quantity),
        price: parseFloat(price),
        category,
        locationId
    };
    
    // Determine if this is a create or update operation
    const isUpdate = !!itemId;
    const url = isUpdate ? `/api/items/${itemId}` : '/api/items';
    const method = isUpdate ? 'PUT' : 'POST';
    
    // Send request to the server
    fetch(url, {
        method: method,
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(itemData)
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Failed to save item');
        }
        return response.json();
    })
    .then(data => {
        // Close the modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('itemModal'));
        modal.hide();
        
        // Show success message
        showToast(`Item ${isUpdate ? 'updated' : 'added'} successfully!`, 'success');
        
        // Reload the page to reflect changes
        window.location.reload();
    })
    .catch(error => {
        console.error('Error:', error);
        showToast(error.message, 'danger');
    });
}

// Save location (create or update)
function saveLocation() {
    // Get form values
    const locationId = document.getElementById('locationId').value;
    const name = document.getElementById('locationName').value;
    
    // Validate required fields
    if (!name) {
        showToast('Please enter a location name', 'danger');
        return;
    }
    
    // Prepare location data
    const locationData = {
        name
    };
    
    // Determine if this is a create or update operation
    const isUpdate = !!locationId;
    const url = isUpdate ? `/api/locations/${locationId}` : '/api/locations';
    const method = isUpdate ? 'PUT' : 'POST';
    
    // Send request to the server
    fetch(url, {
        method: method,
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(locationData)
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Failed to save location');
        }
        return response.json();
    })
    .then(data => {
        // Close the modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('locationModal'));
        modal.hide();
        
        // Show success message
        showToast(`Location ${isUpdate ? 'updated' : 'added'} successfully!`, 'success');
        
        // Reload the page to reflect changes
        window.location.reload();
    })
    .catch(error => {
        console.error('Error:', error);
        showToast(error.message, 'danger');
    });
}

// Set up edit and delete buttons for items
function setupItemActionButtons() {
    // Edit item buttons
    const editItemBtns = document.querySelectorAll('.edit-item-btn');
    editItemBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const itemId = this.closest('tr').dataset.itemId;
            editItem(itemId);
        });
    });
    
    // Delete item buttons
    const deleteItemBtns = document.querySelectorAll('.delete-item-btn');
    deleteItemBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const itemId = this.closest('tr').dataset.itemId;
            const itemName = this.closest('tr').cells[0].textContent;
            confirmDeleteItem(itemId, itemName);
        });
    });
}

// Set up edit and delete buttons for locations
function setupLocationActionButtons() {
    // Edit location buttons
    const editLocationBtns = document.querySelectorAll('.edit-location-btn');
    editLocationBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const locationId = this.closest('tr').dataset.locationId;
            editLocation(locationId);
        });
    });
    
    // Delete location buttons
    const deleteLocationBtns = document.querySelectorAll('.delete-location-btn');
    deleteLocationBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const locationId = this.closest('tr').dataset.locationId;
            const locationName = this.closest('tr').cells[0].textContent;
            confirmDeleteLocation(locationId, locationName);
        });
    });
}

// Edit an item
function editItem(itemId) {
    // Fetch item data from the server
    fetch(`/api/items/${itemId}`)
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to fetch item data');
            }
            return response.json();
        })
        .then(item => {
            // Populate the form with item data
            document.getElementById('itemId').value = item.id;
            document.getElementById('itemName').value = item.name;
            document.getElementById('itemDescription').value = item.description || '';
            document.getElementById('itemQuantity').value = item.quantity;
            document.getElementById('itemPrice').value = item.price || '';
            document.getElementById('itemCategory').value = item.category || '';
            document.getElementById('itemLocation').value = item.locationId;
            
            // Update modal title
            document.getElementById('itemModalLabel').textContent = 'Edit Item';
            
            // Show the modal
            const modal = new bootstrap.Modal(document.getElementById('itemModal'));
            modal.show();
        })
        .catch(error => {
            console.error('Error:', error);
            showToast(error.message, 'danger');
        });
}

// Edit a location
function editLocation(locationId) {
    // Fetch location data from the server
    fetch(`/api/locations/${locationId}`)
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to fetch location data');
            }
            return response.json();
        })
        .then(location => {
            // Populate the form with location data
            document.getElementById('locationId').value = location.id;
            document.getElementById('locationName').value = location.name;
            
            // Update modal title
            document.getElementById('locationModalLabel').textContent = 'Edit Location';
            
            // Show the modal
            const modal = new bootstrap.Modal(document.getElementById('locationModal'));
            modal.show();
        })
        .catch(error => {
            console.error('Error:', error);
            showToast(error.message, 'danger');
        });
}

// Confirm deletion of an item
function confirmDeleteItem(itemId, itemName) {
    // Set up confirmation modal
    document.getElementById('confirmTitle').textContent = 'Delete Item';
    document.getElementById('confirmMessage').textContent = `Are you sure you want to delete "${itemName}"?`;
    
    // Set up confirm button action
    const confirmBtn = document.getElementById('confirmActionBtn');
    confirmBtn.onclick = function() {
        deleteItem(itemId);
    };
    
    // Show the modal
    const modal = new bootstrap.Modal(document.getElementById('confirmModal'));
    modal.show();
}

// Confirm deletion of a location
function confirmDeleteLocation(locationId, locationName) {
    // Set up confirmation modal
    document.getElementById('confirmTitle').textContent = 'Delete Location';
    document.getElementById('confirmMessage').textContent = `Are you sure you want to delete "${locationName}"?`;
    
    // Set up confirm button action
    const confirmBtn = document.getElementById('confirmActionBtn');
    confirmBtn.onclick = function() {
        deleteLocation(locationId);
    };
    
    // Show the modal
    const modal = new bootstrap.Modal(document.getElementById('confirmModal'));
    modal.show();
}

// Delete an item
function deleteItem(itemId) {
    // Send delete request to the server
    fetch(`/api/items/${itemId}`, {
        method: 'DELETE'
    })
    .then(response => {
        if (!response.ok) {
            if (response.status === 404) {
                throw new Error('Item not found');
            } else {
                throw new Error('Failed to delete item');
            }
        }
        
        // Close the confirmation modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('confirmModal'));
        modal.hide();
        
        // Show success message
        showToast('Item deleted successfully!', 'success');
        
        // Reload the page to reflect changes
        window.location.reload();
    })
    .catch(error => {
        console.error('Error:', error);
        showToast(error.message, 'danger');
    });
}

// Delete a location
function deleteLocation(locationId) {
    // Send delete request to the server
    fetch(`/api/locations/${locationId}`, {
        method: 'DELETE'
    })
    .then(response => {
        if (!response.ok) {
            if (response.status === 404) {
                throw new Error('Location not found');
            } else if (response.status === 400) {
                return response.json().then(data => {
                    throw new Error(`Cannot delete location: ${data.error}`);
                });
            } else {
                throw new Error('Failed to delete location');
            }
        }
        
        // Close the confirmation modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('confirmModal'));
        modal.hide();
        
        // Show success message
        showToast('Location deleted successfully!', 'success');
        
        // Reload the page to reflect changes
        window.location.reload();
    })
    .catch(error => {
        console.error('Error:', error);
        
        // Close the confirmation modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('confirmModal'));
        modal.hide();
        
        showToast(error.message, 'danger');
    });
}

// Set up navigation links
function setupNavigationLinks() {
    // Inventory link
    const inventoryLink = document.getElementById('inventory-link');
    if (inventoryLink) {
        inventoryLink.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Switch to inventory tab
            const inventoryTab = document.getElementById('inventory-tab');
            if (inventoryTab) {
                const tab = new bootstrap.Tab(inventoryTab);
                tab.show();
            }
        });
    }
    
    // Location link
    const locationLink = document.getElementById('location-link');
    if (locationLink) {
        locationLink.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Switch to locations tab
            const locationsTab = document.getElementById('locations-tab');
            if (locationsTab) {
                const tab = new bootstrap.Tab(locationsTab);
                tab.show();
            }
        });
    }
}

// Show toast notification
function showToast(message, type = 'success') {
    const toast = document.getElementById('notificationToast');
    const toastMessage = document.getElementById('toastMessage');
    
    // Set message
    toastMessage.textContent = message;
    
    // Set toast type (success, danger, warning, etc.)
    toast.classList.remove('bg-success', 'bg-danger', 'bg-warning', 'bg-info');
    toast.classList.add(`bg-${type}`);
    
    // Show the toast
    const bsToast = new bootstrap.Toast(toast);
    bsToast.show();
}
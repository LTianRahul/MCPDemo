const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const Location = require('./location');

const dataFilePath = path.join(__dirname, '../data/inventory.json');

// Ensure the data directory exists
try {
  if (!fs.existsSync(path.join(__dirname, '../data'))) {
    fs.mkdirSync(path.join(__dirname, '../data'));
  }
} catch (err) {
  console.error('Error creating data directory:', err);
}

// Initialize inventory with some default data if file doesn't exist
const defaultItems = [
  { 
    id: 'item-001', 
    name: 'Laptop', 
    description: 'Business laptop', 
    quantity: 10, 
    locationId: 'loc-001',
    category: 'Electronics',
    unitPrice: 999.99,
    sku: 'LAP-001',
    lastUpdated: new Date().toISOString()
  },
  { 
    id: 'item-002', 
    name: 'Office Chair', 
    description: 'Ergonomic office chair', 
    quantity: 15, 
    locationId: 'loc-003',
    category: 'Furniture',
    unitPrice: 199.99,
    sku: 'CHR-001',
    lastUpdated: new Date().toISOString()
  },
  { 
    id: 'item-003', 
    name: 'Smartphone', 
    description: 'Latest model smartphone', 
    quantity: 25, 
    locationId: 'loc-002',
    category: 'Electronics',
    unitPrice: 699.99,
    sku: 'PHN-001',
    lastUpdated: new Date().toISOString()
  }
];

// Load inventory from file or use defaults
let inventory = [];
try {
  if (fs.existsSync(dataFilePath)) {
    const data = fs.readFileSync(dataFilePath, 'utf8');
    inventory = JSON.parse(data);
  } else {
    inventory = defaultItems;
    saveInventory();
  }
} catch (err) {
  console.error('Error loading inventory data:', err);
  inventory = defaultItems;
  saveInventory();
}

// Save inventory to file
function saveInventory() {
  try {
    fs.writeFileSync(dataFilePath, JSON.stringify(inventory, null, 2));
  } catch (err) {
    console.error('Error saving inventory data:', err);
  }
}

// Inventory model functions
const Inventory = {
  getAll: () => {
    return inventory;
  },
  
  getById: (id) => {
    return inventory.find(item => item.id === id) || null;
  },
  
  getByLocation: (locationId) => {
    return inventory.filter(item => item.locationId === locationId);
  },
  
  create: (itemData) => {
    const newItem = {
      id: `item-${uuidv4().slice(0, 8)}`,
      name: itemData.name,
      description: itemData.description || '',
      quantity: parseInt(itemData.quantity) || 0,
      locationId: itemData.locationId,
      category: itemData.category || 'Uncategorized',
      unitPrice: parseFloat(itemData.unitPrice) || 0,
      sku: itemData.sku || `SKU-${Date.now().toString().slice(-6)}`,
      lastUpdated: new Date().toISOString()
    };
    
    inventory.push(newItem);
    saveInventory();
    return newItem;
  },
  
  update: (id, itemData) => {
    const index = inventory.findIndex(item => item.id === id);
    if (index === -1) return null;
    
    inventory[index] = {
      ...inventory[index],
      name: itemData.name,
      description: itemData.description || inventory[index].description,
      quantity: parseInt(itemData.quantity) !== undefined ? parseInt(itemData.quantity) : inventory[index].quantity,
      locationId: itemData.locationId || inventory[index].locationId,
      category: itemData.category || inventory[index].category,
      unitPrice: parseFloat(itemData.unitPrice) !== undefined ? parseFloat(itemData.unitPrice) : inventory[index].unitPrice,
      sku: itemData.sku || inventory[index].sku,
      lastUpdated: new Date().toISOString()
    };
    
    saveInventory();
    return inventory[index];
  },
  
  delete: (id) => {
    const index = inventory.findIndex(item => item.id === id);
    if (index === -1) return false;
    
    inventory.splice(index, 1);
    saveInventory();
    return true;
  },
  
  transferItem: (id, newLocationId, quantity) => {
    const item = Inventory.getById(id);
    if (!item) return null;
    
    const transferQty = parseInt(quantity);
    if (isNaN(transferQty) || transferQty <= 0 || transferQty > item.quantity) {
      return null;
    }
    
    // Check if the new location exists
    const newLocation = Location.getById(newLocationId);
    if (!newLocation) return null;
    
    // Check if the same item already exists at the destination location
    const existingItemAtDestination = inventory.find(i => 
      i.name === item.name && 
      i.sku === item.sku && 
      i.locationId === newLocationId
    );
    
    if (existingItemAtDestination) {
      // Update existing item at destination
      Inventory.update(existingItemAtDestination.id, {
        quantity: existingItemAtDestination.quantity + transferQty
      });
      
      // Update source item
      Inventory.update(id, {
        quantity: item.quantity - transferQty
      });
      
      return {
        sourceItem: Inventory.getById(id),
        destinationItem: Inventory.getById(existingItemAtDestination.id)
      };
    } else {
      // Create new item at destination
      const newItem = Inventory.create({
        name: item.name,
        description: item.description,
        quantity: transferQty,
        locationId: newLocationId,
        category: item.category,
        unitPrice: item.unitPrice,
        sku: item.sku
      });
      
      // Update source item
      Inventory.update(id, {
        quantity: item.quantity - transferQty
      });
      
      return {
        sourceItem: Inventory.getById(id),
        destinationItem: newItem
      };
    }
  },
  
  getItemsWithLocationDetails: () => {
    const locations = Location.getAll();
    return inventory.map(item => {
      const location = locations.find(loc => loc.id === item.locationId) || { name: 'Unknown Location' };
      return {
        ...item,
        locationName: location.name
      };
    });
  },
  
  getInventorySummary: () => {
    const totalItems = inventory.reduce((sum, item) => sum + item.quantity, 0);
    const totalValue = inventory.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    const itemsByCategory = {};
    const itemsByLocation = {};
    
    inventory.forEach(item => {
      // Count by category
      if (!itemsByCategory[item.category]) {
        itemsByCategory[item.category] = 0;
      }
      itemsByCategory[item.category] += item.quantity;
      
      // Count by location
      if (!itemsByLocation[item.locationId]) {
        itemsByLocation[item.locationId] = 0;
      }
      itemsByLocation[item.locationId] += item.quantity;
    });
    
    return {
      totalItems,
      totalValue,
      itemsByCategory,
      itemsByLocation
    };
  }
};

module.exports = Inventory;
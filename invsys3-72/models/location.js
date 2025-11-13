const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const dataFilePath = path.join(__dirname, '../data/locations.json');

// Ensure the data directory exists
try {
  if (!fs.existsSync(path.join(__dirname, '../data'))) {
    fs.mkdirSync(path.join(__dirname, '../data'));
  }
} catch (err) {
  console.error('Error creating data directory:', err);
}

// Initialize locations with some default data if file doesn't exist
const defaultLocations = [
  { id: 'loc-001', name: 'Main Warehouse', description: 'Primary storage facility' },
  { id: 'loc-002', name: 'Retail Store', description: 'Front of house inventory' },
  { id: 'loc-003', name: 'Office Storage', description: 'Office supplies and equipment' }
];

// Load locations from file or use defaults
let locations = [];
try {
  if (fs.existsSync(dataFilePath)) {
    const data = fs.readFileSync(dataFilePath, 'utf8');
    locations = JSON.parse(data);
  } else {
    locations = defaultLocations;
    saveLocations();
  }
} catch (err) {
  console.error('Error loading locations data:', err);
  locations = defaultLocations;
  saveLocations();
}

// Save locations to file
function saveLocations() {
  try {
    fs.writeFileSync(dataFilePath, JSON.stringify(locations, null, 2));
  } catch (err) {
    console.error('Error saving locations data:', err);
  }
}

// Location model functions
const Location = {
  getAll: () => {
    return locations;
  },
  
  getById: (id) => {
    return locations.find(loc => loc.id === id) || null;
  },
  
  create: (locationData) => {
    const newLocation = {
      id: `loc-${uuidv4().slice(0, 8)}`,
      name: locationData.name,
      description: locationData.description || ''
    };
    
    locations.push(newLocation);
    saveLocations();
    return newLocation;
  },
  
  update: (id, locationData) => {
    const index = locations.findIndex(loc => loc.id === id);
    if (index === -1) return null;
    
    locations[index] = {
      ...locations[index],
      name: locationData.name,
      description: locationData.description || locations[index].description
    };
    
    saveLocations();
    return locations[index];
  },
  
  delete: (id) => {
    const index = locations.findIndex(loc => loc.id === id);
    if (index === -1) return false;
    
    locations.splice(index, 1);
    saveLocations();
    return true;
  }
};

module.exports = Location;
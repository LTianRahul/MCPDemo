const fs = require('fs');
const path = require('path');

// Path to the inventory data file
const dataFilePath = path.join(__dirname, '..', 'data', 'inventory.json');

// Create data directory if it doesn't exist
const ensureDataDirectoryExists = () => {
  const dataDir = path.join(__dirname, '..', 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
};

// Initialize the inventory file if it doesn't exist
const initializeInventoryFile = () => {
  ensureDataDirectoryExists();
  
  if (!fs.existsSync(dataFilePath)) {
    fs.writeFileSync(dataFilePath, JSON.stringify([], null, 2), 'utf8');
  }
};

// Read inventory data from file
const readInventory = () => {
  try {
    initializeInventoryFile();
    const data = fs.readFileSync(dataFilePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading inventory data:', error);
    return [];
  }
};

// Write inventory data to file
const writeInventory = (data) => {
  try {
    ensureDataDirectoryExists();
    fs.writeFileSync(dataFilePath, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error('Error writing inventory data:', error);
    return false;
  }
};

module.exports = {
  readInventory,
  writeInventory,
  initializeInventoryFile
};
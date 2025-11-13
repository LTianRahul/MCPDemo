const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { readInventory, writeInventory, initializeInventoryFile } = require('./utils/fileOperations');

// Initialize Express app
const app = express();
const PORT = 4500;

// Initialize inventory data file
initializeInventoryFile();

// Set up view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Routes
// Home page - Display inventory list
app.get('/', (req, res) => {
  const inventoryItems = readInventory();
  res.render('index', { 
    title: 'Inventory Management System',
    items: inventoryItems
  });
});

// Display add item form
app.get('/add', (req, res) => {
  res.render('add', { 
    title: 'Add New Item'
  });
});

// Process add item form
app.post('/add', (req, res) => {
  const { name, description, category, quantity, price } = req.body;
  
  const newItem = {
    id: uuidv4(),
    name,
    description: description || '',
    category,
    quantity: parseInt(quantity),
    price: parseFloat(price)
  };
  
  const inventoryItems = readInventory();
  inventoryItems.push(newItem);
  writeInventory(inventoryItems);
  
  res.redirect('/');
});

// Display edit item form
app.get('/edit/:id', (req, res) => {
  const inventoryItems = readInventory();
  const item = inventoryItems.find(item => item.id === req.params.id);
  
  if (!item) {
    return res.redirect('/');
  }
  
  res.render('edit', { 
    title: 'Edit Item',
    item
  });
});

// Process edit item form
app.post('/edit/:id', (req, res) => {
  const { name, description, category, quantity, price } = req.body;
  const inventoryItems = readInventory();
  const itemIndex = inventoryItems.findIndex(item => item.id === req.params.id);
  
  if (itemIndex !== -1) {
    inventoryItems[itemIndex] = {
      ...inventoryItems[itemIndex],
      name,
      description: description || inventoryItems[itemIndex].description || '',
      category,
      quantity: parseInt(quantity),
      price: parseFloat(price)
    };
    
    writeInventory(inventoryItems);
  }
  
  res.redirect('/');
});

// Delete item
app.get('/delete/:id', (req, res) => {
  const inventoryItems = readInventory();
  const updatedInventory = inventoryItems.filter(item => item.id !== req.params.id);
  writeInventory(updatedInventory);
  
  res.redirect('/');
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
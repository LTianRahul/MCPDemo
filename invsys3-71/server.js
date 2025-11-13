const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Set up EJS as the view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Custom middleware to handle EJS layouts
app.use((req, res, next) => {
    res.locals.layout = 'layout';
    const originalRender = res.render;
    res.render = function(view, options, callback) {
        if (!options) options = {};
        options.body = view;
        originalRender.call(this, 'layout', options, callback);
    };
    next();
});

// Data storage paths
const DATA_DIR = path.join(__dirname, 'data');
const ITEMS_FILE = path.join(DATA_DIR, 'items.json');
const LOCATIONS_FILE = path.join(DATA_DIR, 'locations.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initialize data files if they don't exist
if (!fs.existsSync(ITEMS_FILE)) {
    fs.writeFileSync(ITEMS_FILE, JSON.stringify([]));
}

if (!fs.existsSync(LOCATIONS_FILE)) {
    fs.writeFileSync(LOCATIONS_FILE, JSON.stringify([
        { id: uuidv4(), name: 'Warehouse A' },
        { id: uuidv4(), name: 'Warehouse B' },
        { id: uuidv4(), name: 'Retail Store' }
    ]));
}

// Helper functions for data operations
function readData(filePath) {
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data);
}

function writeData(filePath, data) {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

// Routes
app.get('/', (req, res) => {
    const items = readData(ITEMS_FILE);
    const locations = readData(LOCATIONS_FILE);
    res.render('index', { items, locations });
});

// API Routes for Items
app.get('/api/items', (req, res) => {
    const items = readData(ITEMS_FILE);
    res.json(items);
});

app.get('/api/items/:id', (req, res) => {
    const items = readData(ITEMS_FILE);
    const id = req.params.id;
    const item = items.find(item => item.id === id);
    
    if (!item) {
        return res.status(404).json({ error: 'Item not found' });
    }
    
    res.json(item);
});

app.post('/api/items', (req, res) => {
    const items = readData(ITEMS_FILE);
    const newItem = {
        id: uuidv4(),
        name: req.body.name,
        description: req.body.description,
        quantity: parseInt(req.body.quantity),
        locationId: req.body.locationId,
        category: req.body.category,
        price: parseFloat(req.body.price),
        createdAt: new Date().toISOString()
    };
    
    items.push(newItem);
    writeData(ITEMS_FILE, items);
    
    res.status(201).json(newItem);
});

app.put('/api/items/:id', (req, res) => {
    const items = readData(ITEMS_FILE);
    const id = req.params.id;
    const itemIndex = items.findIndex(item => item.id === id);
    
    if (itemIndex === -1) {
        return res.status(404).json({ error: 'Item not found' });
    }
    
    const updatedItem = {
        ...items[itemIndex],
        name: req.body.name,
        description: req.body.description,
        quantity: parseInt(req.body.quantity),
        locationId: req.body.locationId,
        category: req.body.category,
        price: parseFloat(req.body.price),
        updatedAt: new Date().toISOString()
    };
    
    items[itemIndex] = updatedItem;
    writeData(ITEMS_FILE, items);
    
    res.json(updatedItem);
});

app.delete('/api/items/:id', (req, res) => {
    const items = readData(ITEMS_FILE);
    const id = req.params.id;
    const itemIndex = items.findIndex(item => item.id === id);
    
    if (itemIndex === -1) {
        return res.status(404).json({ error: 'Item not found' });
    }
    
    items.splice(itemIndex, 1);
    writeData(ITEMS_FILE, items);
    
    res.status(204).send();
});

// API Routes for Locations
app.get('/api/locations', (req, res) => {
    const locations = readData(LOCATIONS_FILE);
    res.json(locations);
});

app.get('/api/locations/:id', (req, res) => {
    const locations = readData(LOCATIONS_FILE);
    const id = req.params.id;
    const location = locations.find(location => location.id === id);
    
    if (!location) {
        return res.status(404).json({ error: 'Location not found' });
    }
    
    res.json(location);
});

app.post('/api/locations', (req, res) => {
    const locations = readData(LOCATIONS_FILE);
    const newLocation = {
        id: uuidv4(),
        name: req.body.name,
    };
    
    locations.push(newLocation);
    writeData(LOCATIONS_FILE, locations);
    
    res.status(201).json(newLocation);
});

app.put('/api/locations/:id', (req, res) => {
    const locations = readData(LOCATIONS_FILE);
    const id = req.params.id;
    const locationIndex = locations.findIndex(location => location.id === id);
    
    if (locationIndex === -1) {
        return res.status(404).json({ error: 'Location not found' });
    }
    
    locations[locationIndex].name = req.body.name;
    writeData(LOCATIONS_FILE, locations);
    
    res.json(locations[locationIndex]);
});

app.delete('/api/locations/:id', (req, res) => {
    const locations = readData(LOCATIONS_FILE);
    const items = readData(ITEMS_FILE);
    const id = req.params.id;
    
    // Check if location is in use
    const itemsInLocation = items.filter(item => item.locationId === id);
    if (itemsInLocation.length > 0) {
        return res.status(400).json({ 
            error: 'Cannot delete location that contains items',
            count: itemsInLocation.length
        });
    }
    
    const locationIndex = locations.findIndex(location => location.id === id);
    if (locationIndex === -1) {
        return res.status(404).json({ error: 'Location not found' });
    }
    
    locations.splice(locationIndex, 1);
    writeData(LOCATIONS_FILE, locations);
    
    res.status(204).send();
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
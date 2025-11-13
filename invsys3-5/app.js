const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const port = 3000;

// In-memory storage for inventory items
let inventory = [
    { id: 1, name: 'Laptop', quantity: 10, price: 999.99, dateAdded: new Date() },
    { id: 2, name: 'Mouse', quantity: 20, price: 24.99, dateAdded: new Date() },
    { id: 3, name: 'Keyboard', quantity: 15, price: 59.99, dateAdded: new Date() }
];

// In-memory storage for inventory history
let inventoryHistory = [];

// Set EJS as templating engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// Calculate inventory totals
const calculateTotals = () => {
    return inventory.reduce((totals, item) => {
        totals.totalUnits += item.quantity;
        totals.totalValue += item.quantity * item.price;
        return totals;
    }, { totalUnits: 0, totalValue: 0 });
};

// Add to history
const addToHistory = (action, item) => {
    inventoryHistory.unshift({
        date: new Date(),
        action,
        item: { ...item }
    });
};

// Routes
app.get('/', (req, res) => {
    const totals = calculateTotals();
    res.render('index', { inventory, totals });
});

app.get('/history', (req, res) => {
    res.render('history', { history: inventoryHistory });
});

// Add new item
app.post('/add', (req, res) => {
    const { name, quantity, price } = req.body;
    const id = inventory.length > 0 ? Math.max(...inventory.map(item => item.id)) + 1 : 1;
    
    const newItem = {
        id,
        name,
        quantity: parseInt(quantity),
        price: parseFloat(price),
        dateAdded: new Date()
    };
    
    inventory.push(newItem);
    addToHistory('Added', newItem);
    
    res.redirect('/');
});

// Update item
app.post('/update/:id', (req, res) => {
    const { id } = req.params;
    const { name, quantity, price } = req.body;
    
    const index = inventory.findIndex(item => item.id === parseInt(id));
    if (index !== -1) {
        const oldItem = { ...inventory[index] };
        inventory[index] = {
            ...oldItem,
            name,
            quantity: parseInt(quantity),
            price: parseFloat(price)
        };
        addToHistory('Updated', inventory[index]);
    }
    
    res.redirect('/');
});

// Delete item
app.post('/delete/:id', (req, res) => {
    const { id } = req.params;
    const deletedItem = inventory.find(item => item.id === parseInt(id));
    if (deletedItem) {
        addToHistory('Deleted', deletedItem);
    }
    inventory = inventory.filter(item => item.id !== parseInt(id));
    res.redirect('/');
});

app.listen(port, () => {
    console.log(`Inventory system running at http://localhost:${port}`);
});
const express = require('express');
const router = express.Router();
const Inventory = require('../models/inventory');
const Location = require('../models/location');

// Get all inventory items
router.get('/inventory', (req, res) => {
  const items = Inventory.getItemsWithLocationDetails();
  const locations = Location.getAll();
  const summary = Inventory.getInventorySummary();
  res.render('inventory/index', { 
    items, 
    locations, 
    summary,
    title: 'Inventory Dashboard'
  });
});

// Show form to create new item
router.get('/inventory/new', (req, res) => {
  const locations = Location.getAll();
  res.render('inventory/new', { 
    locations,
    title: 'Add New Item'
  });
});

// Create new inventory item
router.post('/inventory', (req, res) => {
  const item = Inventory.create(req.body);
  res.redirect('/inventory');
});

// Show single inventory item
router.get('/inventory/:id', (req, res) => {
  const item = Inventory.getById(req.params.id);
  const locations = Location.getAll();
  
  if (!item) {
    return res.status(404).render('error', { 
      message: 'Item not found',
      title: 'Error'
    });
  }
  
  const location = locations.find(loc => loc.id === item.locationId);
  
  res.render('inventory/show', { 
    item, 
    location,
    locations,
    title: `Item: ${item.name}`
  });
});

// Show edit form for inventory item
router.get('/inventory/:id/edit', (req, res) => {
  const item = Inventory.getById(req.params.id);
  const locations = Location.getAll();
  
  if (!item) {
    return res.status(404).render('error', { 
      message: 'Item not found',
      title: 'Error'
    });
  }
  
  res.render('inventory/edit', { 
    item, 
    locations,
    title: `Edit: ${item.name}`
  });
});

// Update inventory item
router.put('/inventory/:id', (req, res) => {
  const updatedItem = Inventory.update(req.params.id, req.body);
  
  if (!updatedItem) {
    return res.status(404).render('error', { 
      message: 'Item not found',
      title: 'Error'
    });
  }
  
  res.redirect(`/inventory/${updatedItem.id}`);
});

// Delete inventory item
router.delete('/inventory/:id', (req, res) => {
  const deleted = Inventory.delete(req.params.id);
  
  if (!deleted) {
    return res.status(404).render('error', { 
      message: 'Item not found',
      title: 'Error'
    });
  }
  
  res.redirect('/inventory');
});

// Show transfer form
router.get('/inventory/:id/transfer', (req, res) => {
  const item = Inventory.getById(req.params.id);
  const locations = Location.getAll();
  
  if (!item) {
    return res.status(404).render('error', { 
      message: 'Item not found',
      title: 'Error'
    });
  }
  
  // Filter out current location
  const availableLocations = locations.filter(loc => loc.id !== item.locationId);
  
  res.render('inventory/transfer', { 
    item, 
    locations: availableLocations,
    title: `Transfer: ${item.name}`
  });
});

// Process transfer
router.post('/inventory/:id/transfer', (req, res) => {
  const { newLocationId, quantity } = req.body;
  const result = Inventory.transferItem(req.params.id, newLocationId, quantity);
  
  if (!result) {
    return res.status(400).render('error', { 
      message: 'Transfer failed. Please check quantity and location.',
      title: 'Error'
    });
  }
  
  res.redirect('/inventory');
});

// Filter inventory by location
router.get('/inventory/location/:locationId', (req, res) => {
  const locationId = req.params.locationId;
  const location = Location.getById(locationId);
  
  if (!location) {
    return res.status(404).render('error', { 
      message: 'Location not found',
      title: 'Error'
    });
  }
  
  const items = Inventory.getByLocation(locationId);
  const locations = Location.getAll();
  const summary = Inventory.getInventorySummary();
  
  res.render('inventory/index', { 
    items: items.map(item => ({
      ...item,
      locationName: location.name
    })),
    locations,
    summary,
    currentLocation: location,
    title: `Inventory: ${location.name}`
  });
});

module.exports = router;
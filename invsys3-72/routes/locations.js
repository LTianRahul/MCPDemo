const express = require('express');
const router = express.Router();
const Location = require('../models/location');
const Inventory = require('../models/inventory');

// Get all locations
router.get('/', (req, res) => {
  const locations = Location.getAll();
  res.render('locations/index', { 
    locations,
    title: 'Locations'
  });
});

// Show form to create new location
router.get('/new', (req, res) => {
  res.render('locations/new', { 
    title: 'Add New Location'
  });
});

// Create new location
router.post('/', (req, res) => {
  const location = Location.create(req.body);
  res.redirect('/locations');
});

// Show single location
router.get('/:id', (req, res) => {
  const location = Location.getById(req.params.id);
  
  if (!location) {
    return res.status(404).render('error', { 
      message: 'Location not found',
      title: 'Error'
    });
  }
  
  const items = Inventory.getByLocation(location.id);
  
  res.render('locations/show', { 
    location, 
    items,
    title: `Location: ${location.name}`
  });
});

// Show edit form for location
router.get('/:id/edit', (req, res) => {
  const location = Location.getById(req.params.id);
  
  if (!location) {
    return res.status(404).render('error', { 
      message: 'Location not found',
      title: 'Error'
    });
  }
  
  res.render('locations/edit', { 
    location,
    title: `Edit: ${location.name}`
  });
});

// Update location
router.put('/:id', (req, res) => {
  const updatedLocation = Location.update(req.params.id, req.body);
  
  if (!updatedLocation) {
    return res.status(404).render('error', { 
      message: 'Location not found',
      title: 'Error'
    });
  }
  
  res.redirect(`/locations/${updatedLocation.id}`);
});

// Delete location
router.delete('/:id', (req, res) => {
  // Check if there are items in this location
  const items = Inventory.getByLocation(req.params.id);
  
  if (items.length > 0) {
    return res.status(400).render('error', { 
      message: 'Cannot delete location with items. Please transfer or remove items first.',
      title: 'Error'
    });
  }
  
  const deleted = Location.delete(req.params.id);
  
  if (!deleted) {
    return res.status(404).render('error', { 
      message: 'Location not found',
      title: 'Error'
    });
  }
  
  res.redirect('/locations');
});

module.exports = router;
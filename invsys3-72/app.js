const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const methodOverride = require('method-override');
const inventoryRoutes = require('./routes/inventory');
const locationRoutes = require('./routes/locations');
const fs = require('fs');

// Simple express-ejs-layouts middleware
const expressLayouts = (req, res, next) => {
  const originalRender = res.render;
  res.render = function(view, options, callback) {
    options = options || {};
    
    // Capture the output of the original render
    originalRender.call(this, view, options, function(err, str) {
      if (err) return callback ? callback(err) : next(err);
      
      // Render the layout with the captured output
      options.body = str;
      originalRender.call(res, 'layout', options, callback);
    });
  };
  next();
};

const app = express();
const PORT = process.env.PORT || 8080;

// Create data directory if it doesn't exist
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir);
}

// Set up EJS as the view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(methodOverride('_method'));
app.use(expressLayouts); // Use our custom layout middleware

// Routes
app.use('/', inventoryRoutes);
app.use('/locations', locationRoutes);

// Home route
app.get('/', (req, res) => {
  res.redirect('/inventory');
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).render('error', { 
    message: 'Something went wrong!', 
    title: 'Error' 
  });
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
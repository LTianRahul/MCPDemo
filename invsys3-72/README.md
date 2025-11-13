# Modern Inventory Management System

A sleek, modern inventory management system built with Node.js and EJS. This application allows you to manage inventory across multiple locations with a beautiful, responsive UI.

## Features

- 📦 Track inventory items across multiple locations
- 🔄 Transfer items between locations
- 📊 Dashboard with inventory statistics
- 🏷️ Categorize items for better organization
- 💰 Track item values and calculate total inventory worth
- 📱 Responsive, modern UI that works on all devices

## Tech Stack

- **Backend**: Node.js, Express
- **Frontend**: EJS templates, Bootstrap 5, Chart.js
- **Data Storage**: JSON files (no database required)
- **Styling**: Custom CSS with modern design principles

## Installation

1. Clone this repository
2. Install dependencies:
   ```
   npm install
   ```
3. Start the application:
   ```
   npm start
   ```
   
For development with auto-reload:
```
npm run dev
```

## Usage

### Managing Inventory

- **View Inventory**: The dashboard displays all inventory items with filtering options
- **Add Items**: Click "Add New Item" to add items to your inventory
- **Edit/Delete**: Each item has edit and delete options
- **Transfer**: Move items between locations with the transfer feature

### Managing Locations

- **View Locations**: See all available storage locations
- **Add Locations**: Create new storage locations as needed
- **Edit/Delete**: Modify location details or remove unused locations

## Data Persistence

All data is stored in JSON files in the `data` directory:
- `inventory.json`: Contains all inventory items
- `locations.json`: Contains all location information

## License

ISC
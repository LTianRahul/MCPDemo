document.addEventListener('DOMContentLoaded', function() {
  // Enable tooltips everywhere
  const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
  tooltipTriggerList.map(function (tooltipTriggerEl) {
    return new bootstrap.Tooltip(tooltipTriggerEl);
  });

  // Add animation class to cards
  const cards = document.querySelectorAll('.card');
  cards.forEach((card, index) => {
    setTimeout(() => {
      card.classList.add('fade-in');
    }, index * 100);
  });

  // Handle confirmation dialogs
  const confirmForms = document.querySelectorAll('form[data-confirm]');
  confirmForms.forEach(form => {
    form.addEventListener('submit', function(event) {
      const confirmMessage = form.getAttribute('data-confirm');
      if (!confirm(confirmMessage || 'Are you sure?')) {
        event.preventDefault();
      }
    });
  });

  // Initialize any charts if they exist
  initializeCharts();
});

function initializeCharts() {
  // Check if we have chart canvases
  const categoryChartCanvas = document.getElementById('categoryChart');
  const locationChartCanvas = document.getElementById('locationChart');
  
  // Category distribution chart
  if (categoryChartCanvas) {
    const categoryData = JSON.parse(categoryChartCanvas.getAttribute('data-categories'));
    const categoryLabels = Object.keys(categoryData);
    const categoryValues = Object.values(categoryData);
    
    new Chart(categoryChartCanvas, {
      type: 'doughnut',
      data: {
        labels: categoryLabels,
        datasets: [{
          data: categoryValues,
          backgroundColor: [
            '#3498db', '#2ecc71', '#f39c12', '#e74c3c', '#9b59b6', 
            '#1abc9c', '#f1c40f', '#34495e', '#e67e22', '#16a085'
          ],
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: 'right',
          },
          title: {
            display: true,
            text: 'Items by Category'
          }
        }
      }
    });
  }
  
  // Location distribution chart
  if (locationChartCanvas) {
    const locationData = JSON.parse(locationChartCanvas.getAttribute('data-locations'));
    const locationLabels = Object.keys(locationData);
    const locationValues = Object.values(locationData);
    
    new Chart(locationChartCanvas, {
      type: 'bar',
      data: {
        labels: locationLabels,
        datasets: [{
          label: 'Items per Location',
          data: locationValues,
          backgroundColor: '#3498db',
          borderColor: '#2980b9',
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        scales: {
          y: {
            beginAtZero: true
          }
        },
        plugins: {
          title: {
            display: true,
            text: 'Items by Location'
          }
        }
      }
    });
  }
}

// Search functionality
function filterTable() {
  const input = document.getElementById('tableSearch');
  const filter = input.value.toUpperCase();
  const table = document.querySelector('.table');
  const rows = table.getElementsByTagName('tr');

  for (let i = 1; i < rows.length; i++) {
    let showRow = false;
    const cells = rows[i].getElementsByTagName('td');
    
    for (let j = 0; j < cells.length; j++) {
      const cell = cells[j];
      if (cell) {
        const text = cell.textContent || cell.innerText;
        if (text.toUpperCase().indexOf(filter) > -1) {
          showRow = true;
          break;
        }
      }
    }
    
    rows[i].style.display = showRow ? '' : 'none';
  }
}
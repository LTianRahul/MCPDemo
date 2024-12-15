// Update time every second
function updateTime() {
    const now = new Date();
    const timeElement = document.getElementById('current-time');
    timeElement.textContent = now.toLocaleTimeString('en-US', { 
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}

// Update date
function updateDate() {
    const now = new Date();
    const dateElement = document.getElementById('current-date');
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    dateElement.textContent = now.toLocaleDateString('en-US', options);
}

// Get weather data from coordinates
async function getWeather(latitude, longitude) {
    try {
        const response = await fetch('/weather', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                lat: latitude,
                lon: longitude
            })
        });

        if (!response.ok) {
            throw new Error('Weather data fetch failed');
        }

        const data = await response.json();
        updateWeatherUI(data);
    } catch (error) {
        console.error('Error:', error);
        alert('Failed to fetch weather data. Please try again later.');
    }
}

// Update UI with weather data
function updateWeatherUI(data) {
    document.getElementById('city-name').textContent = data.city;
    document.getElementById('country-name').textContent = data.country;
    document.getElementById('temp').textContent = data.temp;
    document.getElementById('temp-details').textContent = `${data.temp}°C`;
    document.getElementById('humidity').textContent = `${data.humidity}%`;
    document.getElementById('weather-main').textContent = data.main;
    document.getElementById('weather-description').textContent = data.description;
    
    // Update weather icon
    const weatherIcon = document.getElementById('weather-icon');
    weatherIcon.setAttribute('type', data.icon);
}

// Get user's location
function getLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                getWeather(position.coords.latitude, position.coords.longitude);
            },
            (error) => {
                console.error('Error getting location:', error);
                // Default to a specific location (e.g., New York)
                getWeather(40.7128, -74.0060);
            }
        );
    } else {
        alert("Geolocation is not supported by this browser.");
        // Default to a specific location
        getWeather(40.7128, -74.0060);
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Start time updates
    updateTime();
    setInterval(updateTime, 1000);

    // Set date
    updateDate();

    // Get weather data
    getLocation();
});
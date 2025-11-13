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
        
        // Store weather data globally
        window.weatherData = data;
        
        // Update UI with the current unit
        const unitSelector = document.getElementById('temp-units');
        updateWeatherUI(data, unitSelector.value);
    } catch (error) {
        console.error('Error:', error);
        alert('Failed to fetch weather data. Please try again later.');
    }
}

// Convert temperature based on selected unit
function convertTemperature(temp, unit) {
    switch(unit) {
        case 'fahrenheit':
            return Math.round(temp * 1.8 + 32);
        case 'kelvin':
            return Math.round(temp + 273.15);
        case 'celsius':
        default:
            return temp;
    }
}

// Get unit symbol
function getUnitSymbol(unit) {
    switch(unit) {
        case 'fahrenheit':
            return 'F';
        case 'kelvin':
            return 'K';
        case 'celsius':
        default:
            return 'C';
    }
}

// Update UI with weather data
function updateWeatherUI(data, unit = 'celsius') {
    document.getElementById('city-name').textContent = data.city;
    document.getElementById('country-name').textContent = data.country;
    
    // Get temperature based on unit
    let mainTemp, feelsLikeTemp, unitSymbol;
    
    if (unit === 'fahrenheit') {
        mainTemp = data.tempF;
        feelsLikeTemp = data.feels_like_f;
        unitSymbol = 'F';
    } else if (unit === 'kelvin') {
        mainTemp = data.tempK;
        feelsLikeTemp = data.feels_like_k;
        unitSymbol = 'K';
    } else { // celsius
        mainTemp = data.temp;
        feelsLikeTemp = data.feels_like;
        unitSymbol = 'C';
    }
    
    // Update temperature displays
    document.getElementById('temp').textContent = mainTemp;
    document.getElementById('temp-unit').textContent = unitSymbol;
    document.getElementById('temp-details').textContent = `${mainTemp}°${unitSymbol}`;
    document.getElementById('feels-like').textContent = `${feelsLikeTemp}°${unitSymbol}`;
    
    // Update other weather details
    document.getElementById('humidity').textContent = `${data.humidity}%`;
    document.getElementById('pressure').textContent = `${data.pressure} hPa`;
    document.getElementById('wind-speed').textContent = `${data.wind_speed} m/s`;
    document.getElementById('wind-direction').textContent = `${data.wind_direction}°`;
    document.getElementById('visibility').textContent = `${data.visibility} km`;
    document.getElementById('sunrise').textContent = data.sunrise;
    document.getElementById('sunset').textContent = data.sunset;
    document.getElementById('weather-main').textContent = data.main;
    document.getElementById('weather-description').textContent = data.description;
    
    // Update weather icon
    const weatherIcon = document.getElementById('weather-icon');
    weatherIcon.setAttribute('type', data.icon);
}

// Handle temperature unit change
function handleUnitChange(e) {
    const selectedUnit = e.target.value;
    
    // Only update if we have weather data
    if (window.weatherData) {
        updateWeatherUI(window.weatherData, selectedUnit);
    }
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

    // Add event listener for unit change
    const unitSelector = document.getElementById('temp-units');
    unitSelector.addEventListener('change', handleUnitChange);

    // Get weather data
    getLocation();
});
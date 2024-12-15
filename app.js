require('dotenv').config();
const express = require('express');
const axios = require('axios');
const moment = require('moment');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(express.json());

// Helper functions
const getWeatherIcon = (weatherMain) => {
    const icons = {
        'Clear': 'clear-day',
        'Clouds': 'cloudy',
        'Rain': 'rain',
        'Snow': 'snow',
        'Drizzle': 'sleet',
        'Thunderstorm': 'thunder',
        'Fog': 'fog',
        'Mist': 'fog',
        'Smoke': 'fog',
        'Haze': 'fog',
        'Dust': 'wind',
        'Sand': 'wind',
        'Ash': 'wind',
        'Squall': 'wind',
        'Tornado': 'wind'
    };
    return icons[weatherMain] || 'clear-day';
};

// Routes
app.get('/', (req, res) => {
    res.render('index');
});

app.post('/weather', async (req, res) => {
    try {
        const { lat, lon } = req.body;
        const apiKey = process.env.OPENWEATHER_API_KEY;
        const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`;
        
        const response = await axios.get(url);
        const data = response.data;

        const weatherData = {
            city: data.name,
            country: data.sys.country,
            temp: Math.round(data.main.temp),
            tempF: Math.round(data.main.temp * 1.8 + 32),
            humidity: data.main.humidity,
            main: data.weather[0].main,
            description: data.weather[0].description,
            icon: getWeatherIcon(data.weather[0].main),
            date: moment().format('dddd, D MMMM YYYY'),
            time: moment().format('HH:mm:ss')
        };

        res.json(weatherData);
    } catch (error) {
        console.error('Error fetching weather:', error);
        res.status(500).json({ error: 'Failed to fetch weather data' });
    }
});

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});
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

// Billing API endpoint to check user's plan
app.get('/api/billing/check', async (req, res) => {
    try {
        const { workspaceId } = req.query;
        const authToken = req.headers.authorization?.replace('Bearer ', '');
        
        if (!workspaceId) {
            return res.status(400).json({ error: 'workspaceId is required' });
        }

        // Call the billing-java microservice
        // Replace with your actual billing service URL
        const billingServiceUrl = process.env.BILLING_SERVICE_URL || 'http://localhost:8080';
        
        // Example endpoints from billing-java service:
        // GET /billing/subscription/{workspaceId} - Get subscription details
        // GET /billing/plan/features/{workspaceId} - Get plan features and limits
        
        const response = await axios.get(
            `${billingServiceUrl}/billing/subscription/${workspaceId}`,
            {
                headers: {
                    'Authorization': `Bearer ${authToken}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        const subscriptionData = response.data;
        
        // Transform the response to match your frontend expectations
        const billingInfo = {
            plan: subscriptionData.planName || 'free',
            isPaid: subscriptionData.isPaidPlan || false,
            limits: {
                apiCalls: subscriptionData.limits?.apiCallsPerDay || 100,
                features: subscriptionData.features || []
            },
            status: subscriptionData.status || 'active'
        };

        res.json(billingInfo);
    } catch (error) {
        console.error('Error fetching billing info:', error.message);
        
        // Default to free plan on error
        res.json({
            plan: 'free',
            isPaid: false,
            limits: {
                apiCalls: 100,
                features: ['basic-weather']
            },
            status: 'unknown'
        });
    }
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
            tempK: Math.round(data.main.temp + 273.15),
            feels_like: Math.round(data.main.feels_like),
            feels_like_f: Math.round(data.main.feels_like * 1.8 + 32),
            feels_like_k: Math.round(data.main.feels_like + 273.15),
            humidity: data.main.humidity,
            pressure: data.main.pressure,
            wind_speed: data.wind.speed,
            wind_direction: data.wind.deg,
            visibility: data.visibility / 1000, // Convert to km
            sunrise: moment.unix(data.sys.sunrise).format('HH:mm'),
            sunset: moment.unix(data.sys.sunset).format('HH:mm'),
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
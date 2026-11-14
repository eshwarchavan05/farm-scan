const axios = require('axios');

const BASE = 'https://api.openweathermap.org/data/2.5';

// lat/lon came straight from the query string into the URL; validate and send as params
const readCoords = (query) => {
  const lat = Number(query.lat);
  const lon = Number(query.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
  return { lat, lon };
};

const getCurrentWeather = async (req, res) => {
  try {
    const coords = readCoords(req.query);
    if (!coords) return res.status(400).json({ error: 'Valid lat and lon are required' });
    const key = process.env.OPENWEATHER_API_KEY;
    if (!key) return res.status(500).json({ error: 'OPENWEATHER_API_KEY is not set in .env' });
    const response = await axios.get(`${BASE}/weather`, { params: { ...coords, appid: key, units: 'metric' }, timeout: 10000 });
    res.json(response.data);
  } catch (err) {
    console.error('Weather error:', err.message);
    const status = err.response?.status;
    if (status === 401) return res.status(401).json({ error: 'Invalid OpenWeatherMap API key. Check OPENWEATHER_API_KEY in .env' });
    res.status(500).json({ error: 'Could not fetch weather: ' + (err.response?.data?.message || err.message) });
  }
};

const getForecast = async (req, res) => {
  try {
    const coords = readCoords(req.query);
    if (!coords) return res.status(400).json({ error: 'Valid lat and lon are required' });
    const key = process.env.OPENWEATHER_API_KEY;
    if (!key) return res.status(500).json({ error: 'OPENWEATHER_API_KEY is not set in .env' });
    const response = await axios.get(`${BASE}/forecast`, { params: { ...coords, appid: key, units: 'metric' }, timeout: 10000 });
    res.json(response.data);
  } catch (err) {
    console.error('Forecast error:', err.message);
    const status = err.response?.status;
    if (status === 401) return res.status(401).json({ error: 'Invalid OpenWeatherMap API key. Check OPENWEATHER_API_KEY in .env' });
    res.status(500).json({ error: 'Could not fetch forecast: ' + (err.response?.data?.message || err.message) });
  }
};

module.exports = { getCurrentWeather, getForecast };

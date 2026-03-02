const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.static("public"));

app.get('/api/places', async (req, res) => {
    const { lat, lon, type } = req.query;
    try {
        const query = `[out:json];nwr["amenity"="${type}"](around:10000,${lat},${lon});out center;`;
        const response = await axios.post('https://overpass-api.de/api/interpreter', query, {
            headers: { "Content-Type": "text/plain" }
        });
        res.json(response.data);
    } catch (error) {
        console.error('Overpass API error:', error.message);
        res.status(500).json({ error: 'Failed to fetch places' });
    }
});

app.listen(process.env.PORT || 3000, () => {
    console.log('Server is running');
});
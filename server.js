const express = require('express');
const axios = require('axios');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const CLIENT_ID = 'Ox7qOI5aGaDCiKuIvGSamfYQ6C4KB8Zo';

app.use(cors());
app.use(express.static(__dirname));

// Рекомендованные треки (для главной страницы)
app.get('/api/recommended', async (req, res) => {
    try {
        const url = `https://api-v2.soundcloud.com/search?q=music&client_id=${CLIENT_ID}&limit=12`;
        const response = await axios.get(url);
        const collection = (response.data.collection || []).filter(
            x => x.kind === 'track' || (x.urn && x.urn.includes('track'))
        );
        res.json({ collection });
    } catch (error) {
        console.error('Ошибка recommended:', error.message);
        res.status(500).json({ collection: [] });
    }
});

// Поиск треков SoundCloud
app.get('/api/search', async (req, res) => {
    const query = req.query.q;
    
    if (!query || query.trim() === '') {
        return res.json({ collection: [] });
    }

    try {
        const url = `https://api-v2.soundcloud.com/search?q=${encodeURIComponent(query)}&client_id=${CLIENT_ID}&limit=20`;
        const response = await axios.get(url);
        res.json(response.data);
    } catch (error) {
        console.error('Ошибка поиска:', error.message);
        res.status(500).json({ error: 'Ошибка при поиске' });
    }
});

app.listen(PORT, () => {
    console.log(`Сервер запущен: http://localhost:${PORT}`);
    console.log('Открой empty.html в браузере');
});

const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;
const APP_ENV = process.env.APP_ENV || 'development';

app.use(cors());
app.use(express.json());

const destinations = [
  {
    id: 1,
    title: 'Hampi Heritage Ruins',
    location: 'Vijayanagara, Karnataka',
    category: 'heritage',
    duration: '3 - 4 Days Tour',
    rating: 4.9,
    reviews: '2.4k',
    description:
      'Explore boulder-strewn landscapes, ancient stone chariots, and timeless Vijayanagara temple architecture along the Tungabhadra River.',
    tags: ['UNESCO Site', 'Stone Chariot', 'Sunset Hills'],
    image: 'images/hampi.svg'
  },
  {
    id: 2,
    title: 'Munnar Tea Valleys',
    location: 'Idukki, Kerala',
    category: 'nature',
    duration: '4 - 5 Days Tour',
    rating: 4.8,
    reviews: '3.1k',
    description:
      'Wander through emerald mist-covered tea plantations, cascading waterfalls, and cool mountain trails in the Western Ghats.',
    tags: ['Tea Estates', 'Eravikulam Park', 'Mist Trails'],
    image: 'images/munnar.svg'
  },
  {
    id: 3,
    title: 'Andaman Coral Shores',
    location: 'Havelock Island, Andaman',
    category: 'beach',
    duration: '5 - 6 Days Tour',
    rating: 4.9,
    reviews: '1.9k',
    description:
      'Dive into turquoise lagoons, white-sand Radhanagar coastlines, and vibrant coral reefs surrounded by tropical palms.',
    tags: ['Scuba Diving', 'Radhanagar Beach', 'Island Hopping'],
    image: 'images/andaman.svg'
  }
];

const messages = [];

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'horizon-backend',
    environment: APP_ENV,
    timestamp: new Date().toISOString()
  });
});

app.get('/api/destinations', (req, res) => {
  const { category } = req.query;
  if (category && category !== 'all') {
    return res.json(destinations.filter((d) => d.category === category));
  }
  res.json(destinations);
});

app.post('/api/contact', (req, res) => {
  const { name, email, subject, message } = req.body || {};
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are required.' });
  }
  const entry = {
    id: messages.length + 1,
    name: String(name).trim(),
    email: String(email).trim(),
    subject: subject ? String(subject).trim() : 'General Inquiry',
    message: String(message).trim(),
    receivedAt: new Date().toISOString()
  };
  messages.push(entry);
  res.status(201).json({ status: 'received', entry });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Horizon backend listening on port ${PORT} (${APP_ENV})`);
  });
}

module.exports = app;

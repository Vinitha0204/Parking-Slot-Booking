const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/parking-booking';
mongoose.connect(MONGODB_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('Could not connect to MongoDB', err));

// Basic Route
app.get('/', (req, res) => {
    res.send('Parking Slot Booking API is running...');
});

// Import Routes (to be created)
const authRoutes = require('./routes/auth');
const slotRoutes = require('./routes/slots');

app.use('/api/auth', authRoutes);
app.use('/api/slots', slotRoutes);

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

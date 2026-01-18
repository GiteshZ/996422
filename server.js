const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, './'))); // Serve static files from root

// Data file paths
const DATA_DIR = path.join(__dirname, 'data');
const BOOKINGS_FILE = path.join(DATA_DIR, 'bookings.json');
const CONTACTS_FILE = path.join(DATA_DIR, 'contacts.json');

// Ensure data directory and files exist
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR);
}
if (!fs.existsSync(BOOKINGS_FILE)) {
    fs.writeFileSync(BOOKINGS_FILE, JSON.stringify([], null, 2));
}
if (!fs.existsSync(CONTACTS_FILE)) {
    fs.writeFileSync(CONTACTS_FILE, JSON.stringify([], null, 2));
}

// Helper to save data
const saveData = (file, data) => {
    try {
        const currentData = JSON.parse(fs.readFileSync(file, 'utf8'));
        currentData.push({
            id: Date.now().toString(),
            timestamp: new Date().toISOString(),
            ...data
        });
        fs.writeFileSync(file, JSON.stringify(currentData, null, 2));
        return true;
    } catch (error) {
        console.error(`Error saving data to ${file}:`, error);
        return false;
    }
};

// API Routes
app.post('/api/booking', (req, res) => {
    const bookingDetails = req.body;
    console.log('Received booking enquiry:', bookingDetails);

    if (saveData(BOOKINGS_FILE, bookingDetails)) {
        res.status(201).json({ success: true, message: 'Booking enquiry received successfully!' });
    } else {
        res.status(500).json({ success: false, message: 'Failed to save booking enquiry.' });
    }
});

app.post('/api/contact', (req, res) => {
    const contactMessage = req.body;
    console.log('Received contact message:', contactMessage);

    if (saveData(CONTACTS_FILE, contactMessage)) {
        res.status(201).json({ success: true, message: 'Message sent successfully!' });
    } else {
        res.status(500).json({ success: false, message: 'Failed to save message.' });
    }
});

// For demo purposes: GET routes to view submissions
app.get('/api/admin/bookings', (req, res) => {
    const data = JSON.parse(fs.readFileSync(BOOKINGS_FILE, 'utf8'));
    res.json(data);
});

app.get('/api/admin/contacts', (req, res) => {
    const data = JSON.parse(fs.readFileSync(CONTACTS_FILE, 'utf8'));
    res.json(data);
});

// Serve the app
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    console.log(`Open http://localhost:${PORT}/index.html to see the site.`);
});

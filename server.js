const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5500;

// Middleware
app.use(cors());
app.use(express.json()); // Parses JSON requests
app.use(express.static(path.join(__dirname))); // Serves the static HTML/CSS/JS

// MongoDB Connection
// Change this URI if you are using MongoDB Atlas!
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ironforge';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB (IronForge DB)'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// Mongoose Schema & Model for Contact Form
const contactSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, required: true },
  message: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const Contact = mongoose.model('Contact', contactSchema);

// API Endpoint to process form submissions
app.post('/api/contact', async (req, res) => {
  try {
    const { name, phone, email, message } = req.body;

    if (!name || !phone || !email || !message) {
      return res.status(400).json({ error: 'All fields are required.' });
    }

    const newContact = new Contact({ name, phone, email, message });
    await newContact.save();

    console.log('📝 New contact form submission saved:', newContact.name);
    res.status(201).json({ success: true, message: 'Contact saved successfully!' });
  } catch (error) {
    console.error('Error saving contact:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// API Endpoint to view all saved contacts in the browser
app.get('/api/contacts', async (req, res) => {
  try {
    const contacts = await Contact.find().sort({ createdAt: -1 });
    res.status(200).json(contacts);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch contacts' });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

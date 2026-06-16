// backend/server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Database connection string directly inside code
const MONGO_URI = "mongodb://127.0.0.1:27017/minicrm";

mongoose.connect(MONGO_URI)
  .then(() => console.log("MongoDB is connected successfully!"))
  .catch(err => console.log("Database connection error:", err));

// --- DATABASE BLUEPRINT (MODEL) ---
const LeadSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  source: { type: String, required: true },
  status: { type: String, default: 'new' }, // can be: new, contacted, converted
  createdAt: { type: Date, default: Date.now }
});

const Lead = mongoose.model('Lead', LeadSchema);

// --- API ENDPOINTS (ROUTES) ---

// 1. CREATE ENDPOINT: Saves a new lead from the client form submission
app.post('/api/leads', async (req, res) => {
  try {
    const newLead = new Lead(req.body);
    await newLead.save();
    res.status(201).json({ message: "Lead saved successfully!", lead: newLead });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 2. READ ENDPOINT: Fetches all leads from the database sorted newest first
app.get('/api/leads', async (req, res) => {
  try {
    const leads = await Lead.find().sort({ createdAt: -1 });
    res.json(leads);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 3. UPDATE ENDPOINT: Modifies the status of a specific lead using its unique id
app.put('/api/leads/:id', async (req, res) => {
  try {
    const { status } = req.body;
    const updatedLead = await Lead.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    res.json({ message: "Status updated successfully!", lead: updatedLead });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- SERVER INITIALIZATION ---
const PORT = 5000;
app.listen(PORT, () => console.log(`Server is running on port ${PORT}!`));
// 4. DELETE ENDPOINT: Removes a specific lead from the database using its unique id
app.delete('/api/leads/:id', async (req, res) => {
  try {
    await Lead.findByIdAndDelete(req.params.id);
    res.json({ message: "Lead deleted successfully!" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

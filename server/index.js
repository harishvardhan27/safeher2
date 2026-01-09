const express = require('express');
const cors = require('cors');
const axios = require('axios');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// In-memory storage (replace with database in production)
let unsafeZones = [
  {
    id: '1',
    lat: 28.6139,
    lng: 77.2090,
    radius: 500,
    riskLevel: 'HIGH',
    description: 'High crime area'
  },
  {
    id: '2',
    lat: 28.6129,
    lng: 77.2290,
    radius: 300,
    riskLevel: 'MEDIUM',
    description: 'Poorly lit area'
  }
];

let emergencyContacts = [];
let activeRoutes = new Map();

// Unsafe Zones API
app.get('/api/unsafe-zones', (req, res) => {
  res.json(unsafeZones);
});

app.post('/api/unsafe-zones', (req, res) => {
  const { lat, lng, radius, riskLevel, description } = req.body;
  const newZone = {
    id: uuidv4(),
    lat: parseFloat(lat),
    lng: parseFloat(lng),
    radius: parseInt(radius),
    riskLevel,
    description
  };
  unsafeZones.push(newZone);
  res.json(newZone);
});

app.put('/api/unsafe-zones/:id', (req, res) => {
  const { id } = req.params;
  const { lat, lng, radius, riskLevel, description } = req.body;
  
  const zoneIndex = unsafeZones.findIndex(zone => zone.id === id);
  if (zoneIndex === -1) {
    return res.status(404).json({ error: 'Zone not found' });
  }
  
  unsafeZones[zoneIndex] = {
    ...unsafeZones[zoneIndex],
    lat: parseFloat(lat),
    lng: parseFloat(lng),
    radius: parseInt(radius),
    riskLevel,
    description
  };
  
  res.json(unsafeZones[zoneIndex]);
});

app.delete('/api/unsafe-zones/:id', (req, res) => {
  const { id } = req.params;
  unsafeZones = unsafeZones.filter(zone => zone.id !== id);
  res.json({ success: true });
});

// Emergency Contacts API
app.get('/api/emergency-contacts', (req, res) => {
  res.json(emergencyContacts);
});

app.post('/api/emergency-contacts', (req, res) => {
  const { name, phone } = req.body;
  const contact = {
    id: uuidv4(),
    name,
    phone
  };
  emergencyContacts.push(contact);
  res.json(contact);
});

// Route Tracking API
app.post('/api/routes/start', (req, res) => {
  const { userId, route, expectedTime } = req.body;
  const routeId = uuidv4();
  
  activeRoutes.set(routeId, {
    userId,
    route,
    expectedTime,
    startTime: Date.now(),
    status: 'active'
  });
  
  res.json({ routeId });
});

app.post('/api/routes/:routeId/complete', (req, res) => {
  const { routeId } = req.params;
  const route = activeRoutes.get(routeId);
  
  if (route) {
    route.status = 'completed';
    route.endTime = Date.now();
  }
  
  res.json({ success: true });
});

// Emergency Alert API
app.post('/api/emergency/trigger', async (req, res) => {
  const { userId, location, routeInfo } = req.body;
  
  try {
    // Send SMS using TextBee API
    const smsData = {
      message: `EMERGENCY ALERT: User ${userId} may be in danger. Last location: ${location.lat}, ${location.lng}. Route: ${routeInfo}. Time: ${new Date().toISOString()}`
    };
    
    console.log('Emergency SMS would be sent:', smsData);
    
    // TextBee API integration
    for (const contact of emergencyContacts) {
      try {
        await axios.post('https://api.textbee.dev/api/v1/gateway/whatsapp/send-message', {
          phone: contact.phone,
          message: smsData.message,
          device_id: process.env.TEXTBEE_DEVICE_ID
        }, {
          headers: {
            'x-api-key': process.env.TEXTBEE_API_KEY,
            'Content-Type': 'application/json'
          }
        });
      } catch (error) {
        console.error(`Failed to send to ${contact.phone}:`, error.message);
      }
    }
    
    res.json({ success: true, message: 'Emergency alert sent' });
  } catch (error) {
    console.error('Emergency alert failed:', error);
    res.status(500).json({ error: 'Failed to send emergency alert' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
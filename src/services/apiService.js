import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const OPENROUTESERVICE_API_KEY = process.env.REACT_APP_ORS_API_KEY || 'eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6ImU4NTJhYWYzMTk5ZjQ5ZTk5NzFjOGZhODAwNmNiOGUzIiwiaCI6Im11cm11cjY0In0=';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000
});

export const apiService = {
  // Unsafe Zones
  async getUnsafeZones() {
    const response = await api.get('/unsafe-zones');
    return response.data;
  },

  async createUnsafeZone(zone) {
    const response = await api.post('/unsafe-zones', zone);
    return response.data;
  },

  async updateUnsafeZone(id, zone) {
    const response = await api.put(`/unsafe-zones/${id}`, zone);
    return response.data;
  },

  async deleteUnsafeZone(id) {
    const response = await api.delete(`/unsafe-zones/${id}`);
    return response.data;
  },

  // Emergency Contacts
  async getEmergencyContacts() {
    const response = await api.get('/emergency-contacts');
    return response.data;
  },

  async addEmergencyContact(contact) {
    const response = await api.post('/emergency-contacts', contact);
    return response.data;
  },

  // Route Tracking
  async startRoute(userId, route, expectedTime) {
    const response = await api.post('/routes/start', {
      userId,
      route,
      expectedTime
    });
    return response.data;
  },

  async completeRoute(routeId) {
    const response = await api.post(`/routes/${routeId}/complete`);
    return response.data;
  },

  // Emergency Alert
  async triggerEmergency(userId, location, routeInfo) {
    const response = await api.post('/emergency/trigger', {
      userId,
      location,
      routeInfo
    });
    return response.data;
  }
};

export const routingService = {
  async getRoutes(start, end) {
    try {
      const response = await axios.get(
        `https://api.openrouteservice.org/v2/directions/driving-car`,
        {
          params: {
            api_key: OPENROUTESERVICE_API_KEY,
            start: `${start.lng},${start.lat}`,
            end: `${end.lng},${end.lat}`,
            alternative_routes: {
              target_count: 3,
              weight_factor: 1.4,
              share_factor: 0.6
            },
            format: 'geojson'
          }
        }
      );

      return response.data.features.map((feature, index) => ({
        id: index,
        geometry: feature.geometry,
        distance: feature.properties.segments[0].distance,
        duration: feature.properties.segments[0].duration,
        coordinates: feature.geometry.coordinates.map(coord => [coord[1], coord[0]])
      }));
    } catch (error) {
      console.error('Routing service error:', error);
      throw new Error('Failed to fetch routes');
    }
  },

  async geocodeAddress(address) {
    try {
      const response = await axios.get(
        `https://api.openrouteservice.org/geocode/search`,
        {
          params: {
            api_key: OPENROUTESERVICE_API_KEY,
            text: address,
            size: 5
          }
        }
      );

      return response.data.features.map(feature => ({
        name: feature.properties.label,
        lat: feature.geometry.coordinates[1],
        lng: feature.geometry.coordinates[0]
      }));
    } catch (error) {
      console.error('Geocoding error:', error);
      throw new Error('Failed to geocode address');
    }
  }
};
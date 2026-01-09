import React, { useState, useRef } from 'react';
import { MapContainer, TileLayer, Circle, Popup, useMapEvents } from 'react-leaflet';
import { useApp } from '../context/AppContext';
import { apiService } from '../services/apiService';
import { Card, Button, Input, Badge, Modal } from './DesignSystem';
import 'leaflet/dist/leaflet.css';

function AdminMapClickHandler({ onMapClick }) {
  useMapEvents({
    click: (e) => {
      onMapClick(e.latlng);
    }
  });
  return null;
}

export default function AdminPanel({ toggleRole }) {
  const { state, dispatch } = useApp();
  const [isAddingZone, setIsAddingZone] = useState(false);
  const [editingZone, setEditingZone] = useState(null);
  const [newZone, setNewZone] = useState({
    lat: '',
    lng: '',
    radius: 200,
    riskLevel: 'MEDIUM',
    description: ''
  });
  const [emergencyContact, setEmergencyContact] = useState({
    name: '',
    phone: ''
  });

  const handleMapClick = (latlng) => {
    if (isAddingZone) {
      setNewZone({
        ...newZone,
        lat: latlng.lat.toFixed(6),
        lng: latlng.lng.toFixed(6)
      });
    }
  };

  const handleAddZone = async () => {
    if (!newZone.lat || !newZone.lng || !newZone.description) {
      alert('Please fill all required fields');
      return;
    }

    try {
      const zone = await apiService.createUnsafeZone(newZone);
      dispatch({ type: 'ADD_UNSAFE_ZONE', payload: zone });
      
      // Reset form
      setNewZone({
        lat: '',
        lng: '',
        radius: 200,
        riskLevel: 'MEDIUM',
        description: ''
      });
      setIsAddingZone(false);
      
      alert('Unsafe zone added successfully');
    } catch (error) {
      console.error('Failed to add unsafe zone:', error);
      alert('Failed to add unsafe zone');
    }
  };

  const handleUpdateZone = async () => {
    if (!editingZone) return;

    try {
      const updatedZone = await apiService.updateUnsafeZone(editingZone.id, editingZone);
      dispatch({ type: 'UPDATE_UNSAFE_ZONE', payload: updatedZone });
      setEditingZone(null);
      alert('Unsafe zone updated successfully');
    } catch (error) {
      console.error('Failed to update unsafe zone:', error);
      alert('Failed to update unsafe zone');
    }
  };

  const handleDeleteZone = async (zoneId) => {
    if (!window.confirm('Are you sure you want to delete this unsafe zone?')) {
      return;
    }

    try {
      await apiService.deleteUnsafeZone(zoneId);
      dispatch({ type: 'DELETE_UNSAFE_ZONE', payload: zoneId });
      alert('Unsafe zone deleted successfully');
    } catch (error) {
      console.error('Failed to delete unsafe zone:', error);
      alert('Failed to delete unsafe zone');
    }
  };

  const handleAddEmergencyContact = async () => {
    if (!emergencyContact.name || !emergencyContact.phone) {
      alert('Please fill all fields');
      return;
    }

    try {
      const contact = await apiService.addEmergencyContact(emergencyContact);
      dispatch({ type: 'ADD_EMERGENCY_CONTACT', payload: contact });
      setEmergencyContact({ name: '', phone: '' });
      alert('Emergency contact added successfully');
    } catch (error) {
      console.error('Failed to add emergency contact:', error);
      alert('Failed to add emergency contact');
    }
  };

  const defaultCenter = state.currentLocation || { lat: 28.6139, lng: 77.2090 };

  return (
    <div className="h-screen flex bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Enhanced Sidebar */}
      <div className="w-1/3 bg-white/95 backdrop-blur-xl shadow-2xl overflow-y-auto border-r border-gray-200/50">
        <div className="p-6 space-y-6">
          <div className="text-center pb-4 border-b border-gray-200/50">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              🛡️ Admin Dashboard
            </h1>
            <p className="text-gray-600 text-sm mt-1">Manage safety zones and emergency contacts</p>
          </div>

          {/* Add Unsafe Zone Section */}
          <Card className="p-6 space-y-4">
            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <span>⚠️</span>
              Add Unsafe Zone
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  📍 Location (Click map or enter coordinates)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    type="number"
                    placeholder="Latitude"
                    value={newZone.lat}
                    onChange={(e) => setNewZone({ ...newZone, lat: e.target.value })}
                  />
                  <Input
                    type="number"
                    placeholder="Longitude"
                    value={newZone.lng}
                    onChange={(e) => setNewZone({ ...newZone, lng: e.target.value })}
                  />
                </div>
              </div>

              <Input
                type="number"
                placeholder="Radius (meters)"
                value={newZone.radius}
                onChange={(e) => setNewZone({ ...newZone, radius: parseInt(e.target.value) })}
                icon={<span>📏</span>}
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Risk Level</label>
                <select
                  value={newZone.riskLevel}
                  onChange={(e) => setNewZone({ ...newZone, riskLevel: e.target.value })}
                  className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 transition-all duration-300"
                >
                  <option value="LOW">🟡 Low Risk</option>
                  <option value="MEDIUM">🟠 Medium Risk</option>
                  <option value="HIGH">🔴 High Risk</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  value={newZone.description}
                  onChange={(e) => setNewZone({ ...newZone, description: e.target.value })}
                  placeholder="Describe the safety concern..."
                  className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 transition-all duration-300 resize-none"
                  rows="3"
                />
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={() => setIsAddingZone(!isAddingZone)}
                  variant={isAddingZone ? 'danger' : 'primary'}
                  icon={<span>{isAddingZone ? '✕' : '📍'}</span>}
                  className="flex-1"
                >
                  {isAddingZone ? 'Cancel' : 'Select on Map'}
                </Button>
                <Button
                  onClick={handleAddZone}
                  disabled={!newZone.lat || !newZone.lng}
                  variant="success"
                  icon={<span>✓</span>}
                  className="flex-1"
                >
                  Add Zone
                </Button>
              </div>
            </div>
          </Card>

          {/* Emergency Contacts Section */}
          <Card className="p-6 space-y-4">
            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <span>📞</span>
              Emergency Contacts
            </h2>
            
            <div className="space-y-3">
              <Input
                placeholder="Contact Name"
                value={emergencyContact.name}
                onChange={(e) => setEmergencyContact({ ...emergencyContact, name: e.target.value })}
                icon={<span>👤</span>}
              />
              <Input
                type="tel"
                placeholder="Phone Number"
                value={emergencyContact.phone}
                onChange={(e) => setEmergencyContact({ ...emergencyContact, phone: e.target.value })}
                icon={<span>📱</span>}
              />
              <Button
                onClick={handleAddEmergencyContact}
                variant="success"
                icon={<span>➕</span>}
                className="w-full"
              >
                Add Emergency Contact
              </Button>
            </div>

            {/* Contact List */}
            <div className="space-y-2">
              {state.emergencyContacts.map((contact) => (
                <Card key={contact.id} hover className="p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                        {contact.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-medium text-gray-800">{contact.name}</div>
                        <div className="text-sm text-gray-600">{contact.phone}</div>
                      </div>
                    </div>
                    <Badge variant="info" size="sm">Active</Badge>
                  </div>
                </Card>
              ))}
            </div>
          </Card>

          {/* Existing Zones List */}
          <Card className="p-6">
            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2 mb-4">
              <span>🗺️</span>
              Unsafe Zones ({state.unsafeZones.length})
            </h2>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {state.unsafeZones.map((zone) => (
                <Card key={zone.id} hover className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1">
                      <div className="font-medium text-gray-800 mb-1">{zone.description}</div>
                      <div className="text-sm text-gray-600 mb-2">
                        📍 {zone.lat.toFixed(4)}, {zone.lng.toFixed(4)} • 📏 {zone.radius}m
                      </div>
                      <Badge 
                        variant={zone.riskLevel === 'HIGH' ? 'danger' : zone.riskLevel === 'MEDIUM' ? 'warning' : 'info'}
                        size="sm"
                      >
                        {zone.riskLevel} Risk
                      </Badge>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <Button
                        onClick={() => setEditingZone({ ...zone })}
                        variant="ghost"
                        size="sm"
                        icon={<span>✏️</span>}
                      >
                        Edit
                      </Button>
                      <Button
                        onClick={() => handleDeleteZone(zone.id)}
                        variant="danger"
                        size="sm"
                        icon={<span>🗑️</span>}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Map */}
      <div className="flex-1 relative">
        {/* Admin/User Toggle Button */}
        <button
          onClick={toggleRole}
          className="absolute top-4 left-4 z-[1001] w-12 h-12 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg border border-gray-200/50 flex items-center justify-center text-gray-700 hover:bg-white transition-all duration-300 hover:scale-105"
          title="Switch to User Mode"
        >
          <span className="text-lg"><i className="fas fa-user"></i></span>
        </button>
        
        <MapContainer
          center={[defaultCenter.lat, defaultCenter.lng]}
          zoom={13}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <AdminMapClickHandler onMapClick={handleMapClick} />

          {/* Unsafe Zones */}
          {state.unsafeZones.map((zone) => (
            <Circle
              key={zone.id}
              center={[zone.lat, zone.lng]}
              radius={zone.radius}
              pathOptions={{
                color: zone.riskLevel === 'HIGH' ? '#ef4444' : zone.riskLevel === 'MEDIUM' ? '#f97316' : '#eab308',
                fillColor: zone.riskLevel === 'HIGH' ? '#ef4444' : zone.riskLevel === 'MEDIUM' ? '#f97316' : '#eab308',
                fillOpacity: 0.3
              }}
            >
              <Popup>
                <div>
                  <strong>{zone.description}</strong>
                  <br />
                  Risk Level: {zone.riskLevel}
                  <br />
                  Radius: {zone.radius}m
                  <br />
                  <button
                    onClick={() => setEditingZone({ ...zone })}
                    className="mt-2 px-2 py-1 bg-blue-500 text-white text-sm rounded mr-2"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteZone(zone.id)}
                    className="mt-2 px-2 py-1 bg-red-500 text-white text-sm rounded"
                  >
                    Delete
                  </button>
                </div>
              </Popup>
            </Circle>
          ))}

          {/* Preview new zone */}
          {isAddingZone && newZone.lat && newZone.lng && (
            <Circle
              center={[parseFloat(newZone.lat), parseFloat(newZone.lng)]}
              radius={newZone.radius}
              pathOptions={{
                color: '#6b7280',
                fillColor: '#6b7280',
                fillOpacity: 0.2,
                dashArray: '5, 5'
              }}
            >
              <Popup>
                <div>
                  <strong>New Zone Preview</strong>
                  <br />
                  Risk Level: {newZone.riskLevel}
                  <br />
                  Radius: {newZone.radius}m
                </div>
              </Popup>
            </Circle>
          )}
        </MapContainer>

        {/* Edit Zone Modal */}
        <Modal 
          isOpen={!!editingZone} 
          onClose={() => setEditingZone(null)}
          title="✏️ Edit Unsafe Zone"
        >
          {editingZone && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <Input
                  type="number"
                  placeholder="Latitude"
                  value={editingZone.lat}
                  onChange={(e) => setEditingZone({ ...editingZone, lat: parseFloat(e.target.value) })}
                />
                <Input
                  type="number"
                  placeholder="Longitude"
                  value={editingZone.lng}
                  onChange={(e) => setEditingZone({ ...editingZone, lng: parseFloat(e.target.value) })}
                />
              </div>

              <Input
                type="number"
                placeholder="Radius (meters)"
                value={editingZone.radius}
                onChange={(e) => setEditingZone({ ...editingZone, radius: parseInt(e.target.value) })}
                icon={<span>📏</span>}
              />

              <select
                value={editingZone.riskLevel}
                onChange={(e) => setEditingZone({ ...editingZone, riskLevel: e.target.value })}
                className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 transition-all duration-300"
              >
                <option value="LOW">🟡 Low Risk</option>
                <option value="MEDIUM">🟠 Medium Risk</option>
                <option value="HIGH">🔴 High Risk</option>
              </select>

              <textarea
                value={editingZone.description}
                onChange={(e) => setEditingZone({ ...editingZone, description: e.target.value })}
                placeholder="Description"
                className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 transition-all duration-300 resize-none"
                rows="3"
              />

              <div className="flex gap-2">
                <Button
                  onClick={handleUpdateZone}
                  variant="success"
                  icon={<span>✓</span>}
                  className="flex-1"
                >
                  Update Zone
                </Button>
                <Button
                  onClick={() => setEditingZone(null)}
                  variant="ghost"
                  icon={<span>✕</span>}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </div>
  );
}
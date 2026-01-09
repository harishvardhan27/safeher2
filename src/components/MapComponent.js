import React, { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, Circle, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { useApp } from '../context/AppContext';
import { routingService } from '../services/apiService';
import { SafetyScorer } from '../utils/safetyScorer';
import { emergencySystem } from '../utils/emergencySystem';
import { Card, Button, Input, Badge, LoadingSpinner, StatusIndicator, FloatingActionButton } from './DesignSystem';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet default markers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom icons
const sourceIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const destinationIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

function MapClickHandler() {
  const { state, dispatch } = useApp();
  
  useMapEvents({
    click: (e) => {
      if (state.user.role === 'admin') {
        // Admin can add unsafe zones by clicking
        return;
      }
      
      // Regular users can set destination by clicking
      if (!state.destination) {
        dispatch({
          type: 'SET_DESTINATION',
          payload: { lat: e.latlng.lat, lng: e.latlng.lng, name: 'Selected Location' }
        });
      }
    }
  });
  
  return null;
}

export default function MapComponent({ toggleRole }) {
  const { state, dispatch } = useApp();
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showControls, setShowControls] = useState(true);
  const mapRef = useRef();

  useEffect(() => {
    if (state.currentLocation && state.destination && !state.routes.length) {
      fetchRoutes();
    }
  }, [state.currentLocation, state.destination]);

  const fetchRoutes = async () => {
    if (!state.currentLocation || !state.destination) return;

    setIsLoading(true);
    try {
      const routes = await routingService.getRoutes(state.currentLocation, state.destination);
      const scoredRoutes = SafetyScorer.scoreRoutes(routes, state.unsafeZones);
      
      dispatch({ type: 'SET_ROUTES', payload: scoredRoutes });
      
      // Auto-select the safest route
      const safestRoute = SafetyScorer.getSafestRoute(scoredRoutes);
      dispatch({ type: 'SET_SELECTED_ROUTE', payload: safestRoute });
      
    } catch (error) {
      console.error('Failed to fetch routes:', error);
      alert('Failed to fetch routes. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    try {
      const results = await routingService.geocodeAddress(searchQuery);
      setSearchResults(results);
    } catch (error) {
      console.error('Search failed:', error);
      alert('Search failed. Please try again.');
    }
  };

  const selectDestination = (result) => {
    dispatch({
      type: 'SET_DESTINATION',
      payload: { lat: result.lat, lng: result.lng, name: result.name }
    });
    setSearchResults([]);
    setSearchQuery('');
  };

  const startNavigation = async () => {
    if (!state.selectedRoute) return;

    const expectedTime = state.selectedRoute.duration;
    
    try {
      // Start route tracking on backend
      await routingService.startRoute(state.user.id, state.selectedRoute, expectedTime);
      
      // Start emergency monitoring
      emergencySystem.startMonitoring(
        expectedTime,
        state.user.id,
        `From ${state.currentLocation.lat},${state.currentLocation.lng} to ${state.destination.lat},${state.destination.lng}`,
        (emergencyData) => {
          dispatch({ type: 'TRIGGER_EMERGENCY' });
          alert(`EMERGENCY ALERT TRIGGERED!\nLocation: ${emergencyData.location.lat}, ${emergencyData.location.lng}\nTime: ${emergencyData.timestamp}`);
        }
      );

      dispatch({ type: 'START_NAVIGATION', payload: { expectedTime } });
      
    } catch (error) {
      console.error('Failed to start navigation:', error);
      alert('Failed to start navigation. Please try again.');
    }
  };

  const stopNavigation = () => {
    emergencySystem.stopMonitoring();
    dispatch({ type: 'STOP_NAVIGATION' });
  };

  const clearRoute = () => {
    dispatch({ type: 'SET_DESTINATION', payload: null });
    dispatch({ type: 'SET_ROUTES', payload: [] });
    dispatch({ type: 'SET_SELECTED_ROUTE', payload: null });
  };

  if (!state.currentLocation) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-blue-400 via-purple-500 to-pink-500">
        <Card glass className="p-8 text-center max-w-sm mx-4">
          <div className="mb-6">
            <LoadingSpinner size="lg" color="white" />
          </div>
          <h3 className="text-white font-bold text-lg mb-2">Getting your location...</h3>
          <p className="text-white/80 text-sm">Please allow location access for safety features</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="relative h-screen">
      {/* Toggle Button */}
      <button
        onClick={() => setShowControls(!showControls)}
        className="absolute top-4 left-4 z-[1001] w-12 h-12 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg border border-gray-200/50 flex items-center justify-center text-gray-700 hover:bg-white transition-all duration-300 hover:scale-105"
      >
        <span className={`transform transition-transform duration-300 ${showControls ? 'rotate-180' : ''}`}>
          ▶
        </span>
      </button>

      {/* Admin/User Toggle Button */}
      <button
        onClick={toggleRole}
        className="absolute top-20 left-4 z-[1001] w-12 h-12 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg border border-gray-200/50 flex items-center justify-center text-gray-700 hover:bg-white transition-all duration-300 hover:scale-105"
        title={`Switch to ${state.user.role === 'admin' ? 'User' : 'Admin'} Mode`}
      >
        <span className="text-lg">
          {state.user.role === 'admin' ? <i className="fas fa-user"></i> : <i className="fas fa-user-tie"></i>}
        </span>
      </button>

      {/* Enhanced Search Interface */}
      {showControls && (
        <div className="absolute top-4 left-20 right-4 z-[1000] animate-fadeIn">
          <Card className="p-6 shadow-2xl">
          <div className="flex gap-3 mb-4">
            <Input
              placeholder="🔍 Search destination..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              icon={<span>📍</span>}
              className="flex-1"
            />
            <Button
              onClick={handleSearch}
              variant="primary"
              icon={<span>🔍</span>}
              loading={isLoading}
            >
              Search
            </Button>
          </div>

          {/* Enhanced Search Results */}
          {searchResults.length > 0 && (
            <Card className="max-h-48 overflow-y-auto animate-slideUp mb-4">
              {searchResults.map((result, index) => (
                <div
                  key={index}
                  onClick={() => selectDestination(result)}
                  className="p-4 hover:bg-blue-50/50 cursor-pointer border-b border-gray-100/50 last:border-b-0 transition-all duration-200 hover:transform hover:translate-x-2 flex items-center gap-3"
                >
                  <span className="text-blue-500">📍</span>
                  <div className="font-medium text-gray-800">{result.name}</div>
                </div>
              ))}
            </Card>
          )}

          {/* Enhanced Route Controls */}
          {state.destination && (
            <div className="flex gap-3 mb-4">
              {!state.isNavigating ? (
                <>
                  <Button
                    onClick={startNavigation}
                    disabled={!state.selectedRoute}
                    variant="success"
                    icon={<span>🛡️</span>}
                    loading={isLoading}
                    className="flex-1"
                  >
                    Start Safe Navigation
                  </Button>
                  <Button
                    onClick={clearRoute}
                    variant="ghost"
                    icon={<span>🗑️</span>}
                  >
                    Clear
                  </Button>
                </>
              ) : (
                <Button
                  onClick={stopNavigation}
                  variant="danger"
                  icon={<span>⏹️</span>}
                  className="flex-1"
                >
                  Stop Navigation
                </Button>
              )}
            </div>
          )}

          {/* Enhanced Route Information */}
          {state.selectedRoute && (
            <Card className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-lg">🗺️</span>
                  <span className="font-bold text-gray-800">Selected Route</span>
                </div>
                <Badge 
                  variant={state.selectedRoute.isSafe ? 'safe' : 'danger'}
                  size="md"
                >
                  {SafetyScorer.formatRouteInfo(state.selectedRoute).safety}
                </Badge>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mb-3">
                <div className="flex items-center gap-2 p-2 bg-white/50 rounded-lg">
                  <span>📏</span>
                  <div>
                    <div className="text-xs text-gray-500">Distance</div>
                    <div className="font-bold">{SafetyScorer.formatRouteInfo(state.selectedRoute).distance}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 p-2 bg-white/50 rounded-lg">
                  <span>⏱️</span>
                  <div>
                    <div className="text-xs text-gray-500">Duration</div>
                    <div className="font-bold">{SafetyScorer.formatRouteInfo(state.selectedRoute).duration}</div>
                  </div>
                </div>
              </div>
              
              {state.selectedRoute.warning && (
                <Card className="p-3 bg-red-50 border-red-200">
                  <div className="flex items-center gap-2 text-red-700">
                    <span className="text-lg">⚠️</span>
                    <div className="text-sm font-medium">{state.selectedRoute.warning}</div>
                  </div>
                </Card>
              )}
            </Card>
          )}
        </Card>
      </div>
    )}

      {/* Map */}
      <MapContainer
        center={[state.currentLocation.lat, state.currentLocation.lng]}
        zoom={13}
        style={{ height: '100%', width: '100%' }}
        ref={mapRef}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapClickHandler />

        {/* Current Location Marker */}
        <Marker position={[state.currentLocation.lat, state.currentLocation.lng]} icon={sourceIcon}>
          <Popup>Your Current Location</Popup>
        </Marker>

        {/* Destination Marker */}
        {state.destination && (
          <Marker position={[state.destination.lat, state.destination.lng]} icon={destinationIcon}>
            <Popup>{state.destination.name || 'Destination'}</Popup>
          </Marker>
        )}

        {/* Unsafe Zones */}
        {state.unsafeZones.map((zone) => (
          <Circle
            key={zone.id}
            center={[zone.lat, zone.lng]}
            radius={zone.radius}
            pathOptions={{
              color: zone.riskLevel === 'HIGH' ? '#ef4444' : zone.riskLevel === 'MEDIUM' ? '#f97316' : '#eab308',
              fillColor: zone.riskLevel === 'HIGH' ? '#ef4444' : zone.riskLevel === 'MEDIUM' ? '#f97316' : '#eab308',
              fillOpacity: 0.2
            }}
          >
            <Popup>
              <div>
                <strong>Unsafe Zone - {zone.riskLevel} Risk</strong>
                <br />
                {zone.description}
                <br />
                Radius: {zone.radius}m
              </div>
            </Popup>
          </Circle>
        ))}

        {/* Route Polylines */}
        {state.routes.map((route, index) => (
          <Polyline
            key={route.id}
            positions={route.coordinates}
            pathOptions={{
              color: SafetyScorer.getRouteColor(route),
              weight: state.selectedRoute?.id === route.id ? 6 : 3,
              opacity: state.selectedRoute?.id === route.id ? 1 : 0.6
            }}
          >
            <Popup>
              <div>
                <strong>Route {index + 1}</strong>
                <br />
                Distance: {SafetyScorer.formatRouteInfo(route).distance}
                <br />
                Duration: {SafetyScorer.formatRouteInfo(route).duration}
                <br />
                Safety: {SafetyScorer.formatRouteInfo(route).safety}
                <br />
                <button
                  onClick={() => dispatch({ type: 'SET_SELECTED_ROUTE', payload: route })}
                  className="mt-2 px-2 py-1 bg-blue-500 text-white text-sm rounded"
                >
                  Select This Route
                </button>
              </div>
            </Popup>
          </Polyline>
        ))}
      </MapContainer>

      {/* Enhanced Navigation Status */}
      {state.isNavigating && <NavigationStatus />}

      {/* Emergency FAB */}
      <FloatingActionButton
        onClick={() => {
          if (window.confirm('🚨 Trigger emergency alert now?')) {
            emergencySystem.triggerEmergency();
          }
        }}
        icon={<span className="text-xl">🚨</span>}
      />
    </div>
  );
}

function NavigationStatus() {
  const { state } = useApp();
  const [status, setStatus] = useState(emergencySystem.getStatus());

  useEffect(() => {
    const interval = setInterval(() => {
      setStatus(emergencySystem.getStatus());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  if (!status.isMonitoring) return null;

  return (
    <div className="absolute bottom-4 left-4 right-4 z-[1000] animate-slideUp">
      <Card glass className="p-6 text-white">
        <div className="text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <StatusIndicator status="active" label="" />
            <h3 className="font-bold text-lg">🛡️ Safe Navigation Active</h3>
          </div>
          
          <div className="grid grid-cols-2 gap-4 mb-4">
            <Card glass className="p-4">
              <div className="text-white/70 text-sm mb-1">Elapsed Time</div>
              <div className="font-bold text-xl">
                {Math.floor(status.elapsedTime / 60)}:{(status.elapsedTime % 60).toString().padStart(2, '0')}
              </div>
            </Card>
            <Card glass className="p-4">
              <div className="text-white/70 text-sm mb-1">Expected Time</div>
              <div className="font-bold text-xl">
                {Math.floor(status.expectedTime / 60)}:{(status.expectedTime % 60).toString().padStart(2, '0')}
              </div>
            </Card>
          </div>
          
          {status.isOverdue && (
            <Card className="p-4 bg-red-500/20 border-red-400 animate-pulse">
              <div className="flex items-center justify-center gap-2 text-white font-bold">
                <span>⚠️</span>
                <span>You are overdue! Emergency alert will trigger soon.</span>
              </div>
            </Card>
          )}
        </div>
      </Card>
    </div>
  );
}
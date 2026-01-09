import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { apiService } from '../services/apiService';

const AppContext = createContext();

const initialState = {
  user: { role: 'user', id: 'user123' }, // Default user
  currentLocation: null,
  destination: null,
  routes: [],
  selectedRoute: null,
  unsafeZones: [],
  emergencyContacts: [],
  isNavigating: false,
  routeStartTime: null,
  expectedTime: null,
  isEmergencyTriggered: false
};

function appReducer(state, action) {
  switch (action.type) {
    case 'SET_USER_ROLE':
      return { ...state, user: { ...state.user, role: action.payload } };
    case 'SET_CURRENT_LOCATION':
      return { ...state, currentLocation: action.payload };
    case 'SET_DESTINATION':
      return { ...state, destination: action.payload };
    case 'SET_ROUTES':
      return { ...state, routes: action.payload };
    case 'SET_SELECTED_ROUTE':
      return { ...state, selectedRoute: action.payload };
    case 'SET_UNSAFE_ZONES':
      return { ...state, unsafeZones: action.payload };
    case 'ADD_UNSAFE_ZONE':
      return { ...state, unsafeZones: [...state.unsafeZones, action.payload] };
    case 'UPDATE_UNSAFE_ZONE':
      return {
        ...state,
        unsafeZones: state.unsafeZones.map(zone =>
          zone.id === action.payload.id ? action.payload : zone
        )
      };
    case 'DELETE_UNSAFE_ZONE':
      return {
        ...state,
        unsafeZones: state.unsafeZones.filter(zone => zone.id !== action.payload)
      };
    case 'SET_EMERGENCY_CONTACTS':
      return { ...state, emergencyContacts: action.payload };
    case 'ADD_EMERGENCY_CONTACT':
      return { ...state, emergencyContacts: [...state.emergencyContacts, action.payload] };
    case 'START_NAVIGATION':
      return {
        ...state,
        isNavigating: true,
        routeStartTime: Date.now(),
        expectedTime: action.payload.expectedTime
      };
    case 'STOP_NAVIGATION':
      return {
        ...state,
        isNavigating: false,
        routeStartTime: null,
        expectedTime: null,
        isEmergencyTriggered: false
      };
    case 'TRIGGER_EMERGENCY':
      return { ...state, isEmergencyTriggered: true };
    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  useEffect(() => {
    // Load initial data
    loadUnsafeZones();
    loadEmergencyContacts();
    getCurrentLocation();
  }, []);

  const loadUnsafeZones = async () => {
    try {
      const zones = await apiService.getUnsafeZones();
      dispatch({ type: 'SET_UNSAFE_ZONES', payload: zones });
    } catch (error) {
      console.error('Failed to load unsafe zones:', error);
    }
  };

  const loadEmergencyContacts = async () => {
    try {
      const contacts = await apiService.getEmergencyContacts();
      dispatch({ type: 'SET_EMERGENCY_CONTACTS', payload: contacts });
    } catch (error) {
      console.error('Failed to load emergency contacts:', error);
    }
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          dispatch({
            type: 'SET_CURRENT_LOCATION',
            payload: {
              lat: position.coords.latitude,
              lng: position.coords.longitude
            }
          });
        },
        (error) => {
          console.error('Geolocation error:', error);
          // Fallback to Delhi coordinates
          dispatch({
            type: 'SET_CURRENT_LOCATION',
            payload: { lat: 28.6139, lng: 77.2090 }
          });
        }
      );
    }
  };

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};
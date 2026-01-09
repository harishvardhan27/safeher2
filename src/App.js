import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import MapComponent from './components/MapComponent';
import AdminPanel from './components/AdminPanel';
import './App.css';

function AppContent() {
  const { state, dispatch } = useApp();

  const toggleRole = () => {
    const newRole = state.user.role === 'admin' ? 'user' : 'admin';
    dispatch({ type: 'SET_USER_ROLE', payload: newRole });
  };

  return (
    <Router>
      <div className="App">
        {/* Header */}
        <header className="header-gradient text-white p-4 shadow-lg relative z-[1001]">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                <span className="text-lg font-bold">🛡️</span>
              </div>
              <h1 className="text-xl font-bold">SafeHer Navigation</h1>
            </div>
            <div className="flex items-center gap-4">
              <div className="glass-effect px-3 py-1 rounded-full">
                <span className="text-sm font-medium">
                  Mode: <span className="font-semibold capitalize">{state.user.role}</span>
                </span>
              </div>
              <button
                onClick={toggleRole}
                className="btn-primary px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 hover:scale-105"
              >
                Switch to {state.user.role === 'admin' ? 'User' : 'Admin'}
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="h-[calc(100vh-64px)]">
          <Routes>
            <Route 
              path="/" 
              element={
                state.user.role === 'admin' ? 
                <Navigate to="/admin" replace /> : 
                <MapComponent />
              } 
            />
            <Route 
              path="/admin" 
              element={
                state.user.role === 'admin' ? 
                <AdminPanel /> : 
                <Navigate to="/" replace />
              } 
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        {/* Emergency Status Indicator */}
        {state.isEmergencyTriggered && (
          <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-[2000] emergency-alert emergency-glow px-6 py-4 rounded-2xl shadow-2xl animate-bounce">
            <div className="flex items-center gap-3">
              <div className="text-3xl animate-pulse">🚨</div>
              <div>
                <div className="font-bold text-lg">EMERGENCY ALERT ACTIVE</div>
                <div className="text-sm opacity-90">Emergency contacts have been notified</div>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Status */}
        {state.isNavigating && (
          <div className="fixed top-20 right-4 z-[1001] navigation-active animate-slideUp">
            <div className="flex items-center gap-2">
              <div className="status-indicator"></div>
              <span className="text-sm font-medium">Navigation Active</span>
            </div>
          </div>
        )}
      </div>
    </Router>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
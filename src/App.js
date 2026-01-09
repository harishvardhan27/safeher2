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

  // Pass toggleRole to components that need it
  const componentProps = { toggleRole };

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
            <div className="flex items-center gap-2">
              <div className="glass-effect px-3 py-2 rounded-full flex items-center gap-2">
                <span className="text-sm font-medium">
                  {state.user.role === 'admin' ? '👩‍💼 Admin Mode' : '👤 User Mode'}
                </span>
                <button
                  onClick={toggleRole}
                  className="bg-white bg-opacity-20 hover:bg-opacity-30 p-1 rounded-full transition-all duration-300"
                  title={`Switch to ${state.user.role === 'admin' ? 'User' : 'Admin'} Mode`}
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M15.707 15.707a1 1 0 01-1.414 0l-5-5a1 1 0 010-1.414l5-5a1 1 0 111.414 1.414L11.414 9H17a1 1 0 110 2h-5.586l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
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
                <MapComponent toggleRole={toggleRole} />
              } 
            />
            <Route 
              path="/admin" 
              element={
                state.user.role === 'admin' ? 
                <AdminPanel toggleRole={toggleRole} /> : 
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
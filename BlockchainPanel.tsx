import React from 'react';
import Dashboard from './components/Dashboard';
import NeoDashboard from './components/NeoDashboard';
import CosmicExperience from './components/CosmicExperience';

export default function App() {
  const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  if (params?.get('classic') === '1') return <Dashboard />;
  if (params?.get('dashboard') === '1') return <NeoDashboard />;
  return <CosmicExperience />;
}



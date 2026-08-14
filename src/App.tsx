import React from 'react';
import { ClinicProvider } from './context/ClinicContext';
import { AppContent } from './AppContent';

export default function App() {
  return (
    <ClinicProvider>
      <AppContent />
    </ClinicProvider>
  );
}

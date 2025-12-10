// src/App.jsx
import React, { useState } from 'react';
import TripsPanel from './components/TripsPanel';
import ItineraryPanel from './components/ItineraryPanel';

export default function App() {
  const [selectedTrip, setSelectedTrip] = useState(null);

  return (
    <div className="app">
      <header className="app-header">
        <div className="logo">🌍 Travel Mate</div>
        <div className="header-subtitle">
          Plan your trips and itineraries with ease
        </div>
      </header>

      <main className="app-layout">
        <TripsPanel
          selectedTrip={selectedTrip}
          onSelectTrip={setSelectedTrip}
        />

        <ItineraryPanel
          selectedTrip={selectedTrip}
        />
      </main>

      <footer className="app-footer">
        <span>
          Travel Mate · Responsive React client for your Trips & Itinerary API
        </span>
      </footer>
    </div>
  );
}

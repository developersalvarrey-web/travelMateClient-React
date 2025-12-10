// src/App.jsx
import React, { useEffect, useState } from 'react';
import {
  getTrips,
  createTrip,
  updateTrip,
  deleteTrip,
  getItinerary,
  createItineraryItem,
  updateItineraryItem,
  deleteItineraryItem,
} from './api';

import TripForm from './components/TripForm';
import TripList from './components/TripList';
import ItineraryForm from './components/ItineraryForm';
import ItineraryList from './components/ItineraryList';

export default function App() {
  const [trips, setTrips] = useState([]);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [selectedTripForEdit, setSelectedTripForEdit] = useState(null);
  const [itinerary, setItinerary] = useState([]);
  const [selectedItemForEdit, setSelectedItemForEdit] = useState(null);
  const [loadingTrips, setLoadingTrips] = useState(false);
  const [loadingItinerary, setLoadingItinerary] = useState(false);
  const [error, setError] = useState(null);

  // NUEVO: controla si se muestra el formulario de creación
  const [showCreateTrip, setShowCreateTrip] = useState(false);

  const loadTrips = async () => {
    try {
      setLoadingTrips(true);
      setError(null);
      const data = await getTrips();
      const list = Array.isArray(data) ? data : [];
      setTrips(list);
      if (list.length && !selectedTrip) {
        setSelectedTrip(list[0]);
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error loading trips');
    } finally {
      setLoadingTrips(false);
    }
  };

  const loadItinerary = async (trip) => {
    if (!trip) {
      setItinerary([]);
      return;
    }
    try {
      setLoadingItinerary(true);
      setError(null);
      const data = await getItinerary(trip.id);
      setItinerary(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error loading itinerary');
    } finally {
      setLoadingItinerary(false);
    }
  };

  useEffect(() => {
    loadTrips();
  }, []);

  useEffect(() => {
    if (selectedTrip?.id) {
      loadItinerary(selectedTrip);
    } else {
      setItinerary([]);
    }
  }, [selectedTrip?.id]);

  const handleCreateTrip = async (form) => {
    try {
      setError(null);
      const created = await createTrip(form);
      await loadTrips();
      setSelectedTrip(created);
      setSelectedTripForEdit(null);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error creating trip');
    }
  };

  const handleUpdateTrip = async (form) => {
    if (!selectedTripForEdit) return;
    try {
      setError(null);
      const updated = await updateTrip(selectedTripForEdit.id, {
        ...selectedTripForEdit,
        ...form,
      });
      await loadTrips();
      setSelectedTrip(updated);
      setSelectedTripForEdit(null);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error updating trip');
    }
  };

  const handleDeleteTrip = async (trip) => {
    if (!window.confirm(`Delete trip "${trip.name}"?`)) return;
    try {
      setError(null);
      await deleteTrip(trip.id);
      const remaining = trips.filter((t) => t.id !== trip.id);
      setTrips(remaining);
      if (selectedTrip?.id === trip.id) {
        setSelectedTrip(remaining[0] || null);
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error deleting trip');
    }
  };

  const handleCreateItem = async (form) => {
    if (!selectedTrip) return;
    try {
      setError(null);
      await createItineraryItem(selectedTrip.id, form);
      await loadItinerary(selectedTrip);
      setSelectedItemForEdit(null);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error creating itinerary item');
    }
  };

  const handleUpdateItem = async (form) => {
    if (!selectedTrip || !selectedItemForEdit) return;
    try {
      setError(null);
      await updateItineraryItem(selectedTrip.id, selectedItemForEdit.id, {
        ...selectedItemForEdit,
        ...form,
      });
      await loadItinerary(selectedTrip);
      setSelectedItemForEdit(null);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error updating itinerary item');
    }
  };

  const handleDeleteItem = async (item) => {
    if (!selectedTrip) return;
    if (!window.confirm(`Delete itinerary item "${item.title}"?`)) return;
    try {
      setError(null);
      await deleteItineraryItem(selectedTrip.id, item.id);
      await loadItinerary(selectedTrip);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error deleting itinerary item');
    }
  };

  const isEditingTrip = !!selectedTripForEdit;
  const isEditingItem = !!selectedItemForEdit;

  const selectedLocationParts = [];
  if (selectedTrip?.destinationCity)
    selectedLocationParts.push(selectedTrip.destinationCity);
  if (selectedTrip?.destinationCountry)
    selectedLocationParts.push(selectedTrip.destinationCountry);
  const selectedLocation = selectedLocationParts.join(', ');

  return (
    <div className="app">
      <header className="app-header">
        <div className="logo">🌍 Travel Mate</div>
        <div className="header-subtitle">
          Plan your trips and itineraries with ease
        </div>
      </header>

      {error && (
        <div className="alert">
          <span>{error}</span>
          <button
            onClick={() => setError(null)}
            className="icon-btn small"
          >
            ✖
          </button>
        </div>
      )}

      <main className="app-layout">
        <section className="column">
          <div className="column-header">
            <h1>Trips</h1>
            {loadingTrips && <span className="tag">Loading...</span>}
            {/* Botón para mostrar/ocultar formulario de creación */}
            <button
              className="btn primary"
              style={{ marginLeft: 'auto' }}
              onClick={() => {
                setSelectedTripForEdit(null);
                setShowCreateTrip((prev) => !prev);
              }}
            >
              + Create trip
            </button>
          </div>

          <TripList
            trips={trips}
            selectedId={selectedTrip?.id}
            onSelect={(trip) => {
              setSelectedTrip(trip);
              setSelectedTripForEdit(null);
              setShowCreateTrip(false);
            }}
            onEdit={(trip) => {
              setShowCreateTrip(false);
              setSelectedTripForEdit(trip);
            }}
            onDelete={handleDeleteTrip}
          />

          {/* Formulario de edición de trip */}
          {isEditingTrip && (
            <TripForm
              initialValues={selectedTripForEdit}
              onSubmit={handleUpdateTrip}
              onCancel={() => setSelectedTripForEdit(null)}
            />
          )}

          {/* Formulario de creación de trip */}
          {showCreateTrip && !isEditingTrip && (
            <TripForm
              initialValues={null}
              onSubmit={async (data) => {
                await handleCreateTrip(data);
                setShowCreateTrip(false);
              }}
              onCancel={() => setShowCreateTrip(false)}
            />
          )}
        </section>

        <section className="column">
          <div className="column-header">
            <h1>Itinerary</h1>
            {selectedTrip && (
              <span className="tag">
                {selectedTrip.name}
                {selectedLocation && ` • ${selectedLocation}`}
              </span>
            )}
            {loadingItinerary && <span className="tag">Loading...</span>}
          </div>

          {selectedTrip ? (
            <>
              <ItineraryList
                items={itinerary}
                onEdit={(item) => setSelectedItemForEdit(item)}
                onDelete={handleDeleteItem}
              />

              <ItineraryForm
                initialValues={isEditingItem ? selectedItemForEdit : null}
                onSubmit={isEditingItem ? handleUpdateItem : handleCreateItem}
                onCancel={
                  isEditingItem ? () => setSelectedItemForEdit(null) : null
                }
              />
            </>
          ) : (
            <div className="card empty-card">
              <p>
                Select a trip on the left or create a new one to start planning
                your itinerary.
              </p>
            </div>
          )}
        </section>
      </main>

      <footer className="app-footer">
        <span>
          Travel Mate · Responsive React client for your Trips & Itinerary API
        </span>
      </footer>
    </div>
  );
}

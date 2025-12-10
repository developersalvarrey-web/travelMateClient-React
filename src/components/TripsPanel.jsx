// src/components/TripsPanel.jsx
import React, { useEffect, useState } from 'react';
import {
  getTrips,
  createTrip,
  updateTrip,
  deleteTrip,
  getItinerary,
} from '../api';
import TripForm from './TripForm';
import TripList from './TripList';

export default function TripsPanel({ selectedTrip, onSelectTrip }) {
  const [trips, setTrips] = useState([]);
  const [selectedTripForEdit, setSelectedTripForEdit] = useState(null);
  const [loadingTrips, setLoadingTrips] = useState(false);
  const [error, setError] = useState(null);
  const [showCreateTrip, setShowCreateTrip] = useState(false);

  // stats por tripId: { budget, totalItineraryCost, percentage }
  const [tripStats, setTripStats] = useState({});

  // -------- helpers --------
  const loadTripStats = async (list) => {
    const stats = {};

    for (const trip of list) {
      const budget = Number(trip.budget || 0);
      try {
        const data = await getItinerary(trip.id);
        const items = Array.isArray(data) ? data : [];
        const totalItineraryCost = items.reduce(
          (sum, item) => sum + (Number(item.cost) || 0),
          0
        );
        const percentage =
          budget > 0 ? (totalItineraryCost / budget) * 100 : 0;

        stats[trip.id] = {
          budget,
          totalItineraryCost,
          percentage,
        };
      } catch (e) {
        // si falla el itinerary, al menos mostramos el budget
        stats[trip.id] = {
          budget,
          totalItineraryCost: 0,
          percentage: 0,
        };
      }
    }

    setTripStats(stats);
  };

  // -------- load trips --------
  const loadTrips = async () => {
    try {
      setLoadingTrips(true);
      setError(null);

      const data = await getTrips();
      const list = Array.isArray(data) ? data : [];
      setTrips(list);

      // si el trip seleccionado ya no existe, lo limpiamos
      if (selectedTrip && !list.some((t) => t.id === selectedTrip.id)) {
        onSelectTrip(null);
      }

      await loadTripStats(list);
    } catch (err) {
      setError(err.message || 'Error loading trips');
    } finally {
      setLoadingTrips(false);
    }
  };

  useEffect(() => {
    loadTrips();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // -------- CRUD trips --------
  const handleCreateTrip = async (form) => {
    try {
      setError(null);
      const created = await createTrip(form);
      await loadTrips();
      onSelectTrip(created);
      setShowCreateTrip(false);
      setSelectedTripForEdit(null);
    } catch (err) {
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
      onSelectTrip(updated);
      setSelectedTripForEdit(null);
    } catch (err) {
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
        onSelectTrip(null);
      }

      await loadTripStats(remaining);
    } catch (err) {
      setError(err.message || 'Error deleting trip');
    }
  };

  const isEditingTrip = !!selectedTripForEdit;

  return (
    <section className="column">
      <div className="column-header">
        <h1>Trips</h1>
        {loadingTrips && <span className="tag">Loading...</span>}

        <button
          className="btn primary"
          style={{ marginLeft: 'auto' }}
          onClick={() => {
            setSelectedTripForEdit(null);
            setShowCreateTrip((v) => !v);
          }}
        >
          + Create trip
        </button>
      </div>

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

      <TripList
        trips={trips}
        selectedId={selectedTrip?.id}
        onSelect={(trip) => {
          onSelectTrip(trip);
          setSelectedTripForEdit(null);
          setShowCreateTrip(false);
        }}
        onEdit={(trip) => {
          setShowCreateTrip(false);
          setSelectedTripForEdit(trip);
        }}
        onDelete={handleDeleteTrip}
        budgetStats={tripStats}
      />

      {isEditingTrip && (
        <TripForm
          initialValues={selectedTripForEdit}
          onSubmit={handleUpdateTrip}
          onCancel={() => setSelectedTripForEdit(null)}
        />
      )}

      {showCreateTrip && !isEditingTrip && (
        <TripForm
          initialValues={null}
          onSubmit={handleCreateTrip}
          onCancel={() => setShowCreateTrip(false)}
        />
      )}
    </section>
  );
}

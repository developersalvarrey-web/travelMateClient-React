// src/components/ItineraryPanel.jsx
import React, { useEffect, useState } from 'react';
import {
  getItinerary,
  createItineraryItem,
  updateItineraryItem,
  deleteItineraryItem,
} from '../api';

import ItineraryForm from './ItineraryForm';
import ItineraryList from './ItineraryList';

// ---------------------- Helpers ----------------------
function mapApiItineraryToView(items, trip) {
  if (!Array.isArray(items)) return [];

  let tripStart = null;
  if (trip?.startDate) {
    tripStart = new Date(trip.startDate);
    tripStart.setHours(0, 0, 0, 0);
  }

  return items.map((apiItem) => {
    let day = null;

    if (tripStart && apiItem.date) {
      const itemDate = new Date(apiItem.date);
      itemDate.setHours(0, 0, 0, 0);
      const diffDays = Math.floor((itemDate - tripStart) / (1000 * 60 * 60 * 24));
      day = diffDays + 1;
    }

    return {
      id: apiItem.id,
      day,
      time: apiItem.startTime || '',
      endTime: apiItem.endTime || '',
      title: apiItem.title || '',
      location: apiItem.locationName || '',
      address: apiItem.address || '',
      description: apiItem.notes || '',
      cost: apiItem.cost ?? '',
      type: apiItem.type ?? 'activity',
      _api: apiItem,
    };
  });
}

function buildApiItineraryPayload(form, trip, existingApi) {
  const dayNumber = form.day ? Number(form.day) : 1;

  let date = existingApi?.date || null;
  if (trip?.startDate) {
    const base = new Date(trip.startDate);
    base.setHours(0, 0, 0, 0);
    base.setDate(base.getDate() + (dayNumber - 1));
    date = base.toISOString();
  }

  return {
    id: existingApi?.id ?? 0,
    tripId: existingApi?.tripId ?? trip.id,
    date,
    title: form.title,
    type: form.type || existingApi?.type || 'activity',
    locationName: form.location,
    address: form.address || existingApi?.address || null,
    startTime: form.time,
    endTime: form.endTime || existingApi?.endTime || null,
    cost: form.cost === '' ? existingApi?.cost ?? 0 : Number(form.cost),
    notes: form.description,
  };
}

// ---------------------- COMPONENT ----------------------
export default function ItineraryPanel({ selectedTrip }) {
  const [itinerary, setItinerary] = useState([]);
  const [selectedItemForEdit, setSelectedItemForEdit] = useState(null);
  const [showCreateItem, setShowCreateItem] = useState(false);

  const [loadingItinerary, setLoadingItinerary] = useState(false);
  const [error, setError] = useState(null);

  const loadItinerary = async (trip) => {
    if (!trip) return setItinerary([]);

    try {
      setLoadingItinerary(true);
      const data = await getItinerary(trip.id);
      setItinerary(mapApiItineraryToView(data, trip));
    } catch (err) {
      setError(err.message || 'Error loading itinerary');
    } finally {
      setLoadingItinerary(false);
    }
  };

  useEffect(() => {
    if (selectedTrip?.id) loadItinerary(selectedTrip);
    else setItinerary([]);

    setSelectedItemForEdit(null);
    setShowCreateItem(false);
  }, [selectedTrip]);

  const handleCreateItem = async (form) => {
    if (!selectedTrip) return;

    try {
      const payload = buildApiItineraryPayload(form, selectedTrip, null);
      await createItineraryItem(selectedTrip.id, payload);

      await loadItinerary(selectedTrip);
      setShowCreateItem(false);
      setSelectedItemForEdit(null);
    } catch (err) {
      setError(err.message || 'Error creating itinerary item');
    }
  };

  const handleUpdateItem = async (form) => {
    if (!selectedTrip || !selectedItemForEdit) return;

    try {
      const payload = buildApiItineraryPayload(
        form,
        selectedTrip,
        selectedItemForEdit._api
      );

      await updateItineraryItem(selectedTrip.id, selectedItemForEdit.id, payload);

      await loadItinerary(selectedTrip);
      setSelectedItemForEdit(null);
    } catch (err) {
      setError(err.message || 'Error updating itinerary item');
    }
  };

  const handleDeleteItem = async (item) => {
    if (!selectedTrip) return;
    if (!window.confirm(`Delete itinerary item "${item.title}"?`)) return;

    try {
      await deleteItineraryItem(selectedTrip.id, item.id);
      await loadItinerary(selectedTrip);
      setSelectedItemForEdit(null);
    } catch (err) {
      setError(err.message || 'Error deleting itinerary item');
    }
  };

  const isEditingItem = !!selectedItemForEdit;
  const formKey = isEditingItem
    ? `edit-${selectedItemForEdit.id}`
    : `create-${selectedTrip?.id || 'none'}`;

  const selectedLocation = selectedTrip
    ? [selectedTrip.destinationCity, selectedTrip.destinationCountry].filter(Boolean).join(', ')
    : '';

  // ---------------------- Budget logic ----------------------
  const tripBudget = selectedTrip ? Number(selectedTrip.budget || 0) : 0;

  const totalItineraryCost = itinerary.reduce(
    (sum, item) => sum + (Number(item.cost) || 0),
    0
  );

  const remainingBudget = tripBudget - totalItineraryCost;

  const percentageSpent =
    tripBudget > 0 ? (totalItineraryCost / tripBudget) * 100 : 0;

  return (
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

        {selectedTrip && (
          <button
            className="btn primary"
            style={{ marginLeft: 'auto' }}
            onClick={() => {
              setSelectedItemForEdit(null);
              setShowCreateItem(!showCreateItem);
            }}
          >
            + Add item
          </button>
        )}
      </div>

      {/* -------- Budget Summary + Progress Bar -------- */}
      {selectedTrip && (
        <div className="card" style={{ marginBottom: '1rem' }}>
          <div className="budget-summary">
            <span>
              Trip budget: <strong>${tripBudget.toLocaleString()}</strong>
            </span>
            <span>
              Planned cost:{' '}
              <strong>${totalItineraryCost.toLocaleString()}</strong>
            </span>
            <span>
              Remaining:{' '}
              <strong className={remainingBudget < 0 ? 'text-danger' : ''}>
                ${remainingBudget.toLocaleString()}
              </strong>
            </span>
          </div>

          {/* Barra de progreso */}
          <div className="budget-progress">
            <div
              className={`budget-progress-bar ${
                percentageSpent >= 100
                  ? 'danger'
                  : percentageSpent >= 90
                  ? 'warning-strong'
                  : percentageSpent >= 60
                  ? 'warning'
                  : 'safe'
              }`}
              style={{ width: `${Math.min(percentageSpent, 100)}%` }}
            />
          </div>

          <div className="budget-percent-text">
            {percentageSpent.toFixed(1)}% used
          </div>
        </div>
      )}

      {/* -------- Error message -------- */}
      {error && (
        <div className="alert">
          <span>{error}</span>
          <button className="icon-btn small" onClick={() => setError(null)}>
            ✖
          </button>
        </div>
      )}

      {/* -------- If no trip selected -------- */}
      {!selectedTrip ? (
        <div className="card empty-card">
          <p>Select a trip to manage its itinerary.</p>
        </div>
      ) : (
        <>
          <ItineraryList
            items={itinerary}
            onEdit={(item) => {
              setShowCreateItem(false);
              setSelectedItemForEdit(item);
            }}
            onDelete={handleDeleteItem}
          />

          {(showCreateItem || isEditingItem) && (
            <ItineraryForm
              key={formKey}
              initialValues={isEditingItem ? selectedItemForEdit : null}
              onSubmit={isEditingItem ? handleUpdateItem : handleCreateItem}
              onCancel={() => {
                setSelectedItemForEdit(null);
                setShowCreateItem(false);
              }}
            />
          )}
        </>
      )}
    </section>
  );
}

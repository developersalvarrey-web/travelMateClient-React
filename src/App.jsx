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

function TripForm({ onSubmit, initialValues, onCancel }) {
  const [form, setForm] = useState({
    name: '',
    destination: '',
    startDate: '',
    endDate: '',
    notes: '',
    ...initialValues,
  });

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      name: initialValues?.name || '',
      destination: initialValues?.destination || '',
      startDate: initialValues?.startDate ? initialValues.startDate.substring(0, 10) : '',
      endDate: initialValues?.endDate ? initialValues.endDate.substring(0, 10) : '',
      notes: initialValues?.notes || '',
    }));
  }, [initialValues]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form className="card form-card" onSubmit={handleSubmit}>
      <h2 className="card-title">{initialValues ? 'Edit trip' : 'New trip'}</h2>

      <label className="field">
        <span>Title</span>
        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Summer in Europe"
          required
        />
      </label>

      <label className="field">
        <span>Destination</span>
        <input
          name="destination"
          value={form.destination}
          onChange={handleChange}
          placeholder="Barcelona, Spain"
        />
      </label>

      <div className="field-row">
        <label className="field">
          <span>Start date</span>
          <input
            type="date"
            name="startDate"
            value={form.startDate}
            onChange={handleChange}
          />
        </label>
        <label className="field">
          <span>End date</span>
          <input
            type="date"
            name="endDate"
            value={form.endDate}
            onChange={handleChange}
          />
        </label>
      </div>

      <label className="field">
        <span>Notes</span>
        <textarea
          name="notes"
          value={form.notes}
          onChange={handleChange}
          rows={3}
          placeholder="Anything important to remember..."
        />
      </label>

      <div className="form-actions">
        {onCancel && (
          <button type="button" className="btn secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn primary">
          {initialValues ? 'Save changes' : 'Create trip'}
        </button>
      </div>
    </form>
  );
}

function TripList({ trips, selectedId, onSelect, onEdit, onDelete }) {
  if (!trips.length) {
    return (
      <div className="card empty-card">
        <p>No trips yet. Create your first one!</p>
      </div>
    );
  }

  return (
    <div className="card list-card">
      <h2 className="card-title">Your trips</h2>
      <ul className="trip-list">
        {trips.map((trip) => (
          <li
            key={trip.id}
            className={`trip-list-item ${trip.id === selectedId ? 'selected' : ''}`}
            onClick={() => onSelect(trip)}
          >
            <div className="trip-main">
              <div className="trip-title">{trip.name}</div>
              <div className="trip-subtitle">{trip.destination}</div>
              <div className="trip-dates">
                {trip.startDate && (
                  <span>
                    {new Date(trip.startDate).toLocaleDateString()} -{' '}
                    {trip.endDate
                      ? new Date(trip.endDate).toLocaleDateString()
                      : 'open'}
                  </span>
                )}
              </div>
            </div>
            <div className="trip-actions" onClick={(e) => e.stopPropagation()}>
              <button className="icon-btn" onClick={() => onEdit(trip)}>
                ✏️
              </button>
              <button className="icon-btn danger" onClick={() => onDelete(trip)}>
                🗑️
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ItineraryForm({ onSubmit, initialValues, onCancel }) {
  const [form, setForm] = useState({
    day: '',
    time: '',
    title: '',
    location: '',
    description: '',
    ...initialValues,
  });

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      day: initialValues?.day ?? '',
      time: initialValues?.time ?? '',
      title: initialValues?.title ?? '',
      location: initialValues?.location ?? '',
      description: initialValues?.description ?? '',
    }));
  }, [initialValues]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...form,
      day: form.day ? Number(form.day) : null,
    });
  };

  return (
    <form className="card form-card" onSubmit={handleSubmit}>
      <h3 className="card-title">{initialValues ? 'Edit item' : 'New itinerary item'}</h3>

      <div className="field-row">
        <label className="field">
          <span>Day</span>
          <input
            type="number"
            min="1"
            name="day"
            value={form.day}
            onChange={handleChange}
            placeholder="1"
          />
        </label>
        <label className="field">
          <span>Time</span>
          <input
            name="time"
            value={form.time}
            onChange={handleChange}
            placeholder="09:00"
          />
        </label>
      </div>

      <label className="field">
        <span>Title</span>
        <input
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="Flight to destination"
          required
        />
      </label>

      <label className="field">
        <span>Location</span>
        <input
          name="location"
          value={form.location}
          onChange={handleChange}
          placeholder="Airport, hotel, attraction..."
        />
      </label>

      <label className="field">
        <span>Description</span>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          rows={3}
          placeholder="Details, confirmation numbers, notes..."
        />
      </label>

      <div className="form-actions">
        {onCancel && (
          <button type="button" className="btn secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn primary">
          {initialValues ? 'Save changes' : 'Add item'}
        </button>
      </div>
    </form>
  );
}

function ItineraryList({ items, onEdit, onDelete }) {
  if (!items.length) {
    return (
      <div className="card empty-card">
        <p>No itinerary yet. Add activities, flights and plans here.</p>
      </div>
    );
  }

  const sorted = [...items].sort((a, b) => {
    const dayA = a.day ?? 0;
    const dayB = b.day ?? 0;
    if (dayA !== dayB) return dayA - dayB;
    return (a.time || '').localeCompare(b.time || '');
  });

  return (
    <div className="card list-card">
      <h3 className="card-title">Itinerary</h3>
      <ul className="itinerary-list">
        {sorted.map((item) => (
          <li key={item.id} className="itinerary-item">
            <div className="itinerary-main">
              <div className="itinerary-header">
                <span className="badge">
                  Day {item.day ?? '-'}
                  {item.time ? ` • ${item.time}` : ''}
                </span>
                <div className="itinerary-title">{item.title}</div>
              </div>
              {item.location && (
                <div className="itinerary-location">@ {item.location}</div>
              )}
              {item.description && (
                <div className="itinerary-description">{item.description}</div>
              )}
            </div>
            <div className="itinerary-actions">
              <button className="icon-btn" onClick={() => onEdit(item)}>
                ✏️
              </button>
              <button className="icon-btn danger" onClick={() => onDelete(item)}>
                🗑️
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function App() {
  const [trips, setTrips] = useState([]);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [selectedTripForEdit, setSelectedTripForEdit] = useState(null);
  const [itinerary, setItinerary] = useState([]);
  const [selectedItemForEdit, setSelectedItemForEdit] = useState(null);
  const [loadingTrips, setLoadingTrips] = useState(false);
  const [loadingItinerary, setLoadingItinerary] = useState(false);
  const [error, setError] = useState(null);

  const loadTrips = async () => {
    try {
      setLoadingTrips(true);
      setError(null);
      const data = await getTrips();
      setTrips(Array.isArray(data) ? data : []);
      if (Array.isArray(data) && data.length && !selectedTrip) {
        setSelectedTrip(data[0]);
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
    loadItinerary(selectedTrip);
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

  return (
    <div className="app">
      <header className="app-header">
        <div className="logo">🌍 Travel Mate</div>
        <div className="header-subtitle">Plan your trips and itineraries with ease</div>
      </header>

      {error && (
        <div className="alert">
          <span>{error}</span>
          <button onClick={() => setError(null)} className="icon-btn small">
            ✖
          </button>
        </div>
      )}

      <main className="app-layout">
        <section className="column">
          <div className="column-header">
            <h1>Trips</h1>
            {loadingTrips && <span className="tag">Loading...</span>}
          </div>

          <TripList
            trips={trips}
            selectedId={selectedTrip?.id}
            onSelect={(trip) => {
              setSelectedTrip(trip);
              setSelectedTripForEdit(null);
            }}
            onEdit={(trip) => {
              setSelectedTripForEdit(trip);
            }}
            onDelete={handleDeleteTrip}
          />

          <TripForm
            initialValues={isEditingTrip ? selectedTripForEdit : null}
            onSubmit={isEditingTrip ? handleUpdateTrip : handleCreateTrip}
            onCancel={isEditingTrip ? () => setSelectedTripForEdit(null) : null}
          />
        </section>

        <section className="column">
          <div className="column-header">
            <h1>Itinerary</h1>
            {selectedTrip && (
              <span className="tag">
                {selectedTrip.name} {selectedTrip.destination && `• ${selectedTrip.destination}`}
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
                onCancel={isEditingItem ? () => setSelectedItemForEdit(null) : null}
              />
            </>
          ) : (
            <div className="card empty-card">
              <p>Select a trip on the left or create a new one to start planning your itinerary.</p>
            </div>
          )}
        </section>
      </main>

      <footer className="app-footer">
        <span>Travel Mate · Responsive React client for your Trips & Itinerary API</span>
      </footer>
    </div>
  );
}

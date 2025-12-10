// src/components/TripList.jsx
import React from 'react';

export default function TripList({ trips, selectedId, onSelect, onEdit, onDelete }) {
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
        {trips.map((trip) => {
          const locationParts = [];
          if (trip.destinationCity) locationParts.push(trip.destinationCity);
          if (trip.destinationCountry) locationParts.push(trip.destinationCountry);
          const location = locationParts.join(', ');

          return (
            <li
              key={trip.id}
              className={`trip-list-item ${
                trip.id === selectedId ? 'selected' : ''
              }`}
              onClick={() => onSelect(trip)}
            >
              <div className="trip-main">
                <div className="trip-title">{trip.name}</div>
                <div className="trip-subtitle">{location}</div>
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
                <button
                  className="icon-btn danger"
                  onClick={() => onDelete(trip)}
                >
                  🗑️
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

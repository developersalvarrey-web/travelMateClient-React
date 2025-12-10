// src/components/ItineraryList.jsx
import React from 'react';

export default function ItineraryList({ items, onEdit, onDelete }) {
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
                <div className="itinerary-description">
                  {item.description}
                </div>
              )}
            </div>
            <div className="itinerary-actions">
              <button className="icon-btn" onClick={() => onEdit(item)}>
                ✏️
              </button>
              <button
                className="icon-btn danger"
                onClick={() => onDelete(item)}
              >
                🗑️
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

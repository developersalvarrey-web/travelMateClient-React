// src/components/ItineraryForm.jsx
import React, { useEffect, useState } from 'react';

export default function ItineraryForm({ onSubmit, initialValues, onCancel }) {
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
      <h3 className="card-title">
        {initialValues ? 'Edit item' : 'New itinerary item'}
      </h3>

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
          <button
            type="button"
            className="btn secondary"
            onClick={onCancel}
          >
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

// src/components/ItineraryForm.jsx
import React, { useEffect, useState } from 'react';

const EMPTY_FORM = {
  day: '',
  time: '',
  endTime: '',
  title: '',
  location: '',
  address: '',
  cost: '',
  type: 'activity',
  description: '',
};

export default function ItineraryForm({ initialValues, onSubmit, onCancel }) {
  const [form, setForm] = useState(EMPTY_FORM);

  // Cuando cambia initialValues:
  // - si es null => modo "nuevo" → formulario vacío
  // - si trae datos => modo "editar" → popular el formulario
  useEffect(() => {
    if (!initialValues) {
      setForm(EMPTY_FORM);
    } else {
      setForm({
        day: initialValues.day ?? '',
        time: initialValues.time ?? '',
        endTime: initialValues.endTime ?? '',
        title: initialValues.title ?? '',
        location: initialValues.location ?? '',
        address: initialValues.address ?? '',
        cost:
          initialValues.cost === null || initialValues.cost === undefined
            ? ''
            : String(initialValues.cost),
        type: initialValues.type ?? 'activity',
        description: initialValues.description ?? '',
      });
    }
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
      cost: form.cost === '' ? 0 : Number(form.cost),
    });
  };

  return (
    <form className="card form-card" onSubmit={handleSubmit}>
      <h3 className="card-title">
        {initialValues ? 'Edit itinerary item' : 'New itinerary item'}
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
          <span>Start time</span>
          <input
            name="time"
            value={form.time}
            onChange={handleChange}
            placeholder="09:00"
          />
        </label>

        <label className="field">
          <span>End time</span>
          <input
            name="endTime"
            value={form.endTime}
            onChange={handleChange}
            placeholder="11:00"
          />
        </label>
      </div>

      <label className="field">
        <span>Title</span>
        <input
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="Flight to Tokyo"
          required
        />
      </label>

      <label className="field">
        <span>Location</span>
        <input
          name="location"
          value={form.location}
          onChange={handleChange}
          placeholder="Airport, hotel, etc."
        />
      </label>

      <label className="field">
        <span>Address</span>
        <input
          name="address"
          value={form.address}
          onChange={handleChange}
          placeholder="Full address"
        />
      </label>

      <div className="field-row">
        <label className="field">
          <span>Cost</span>
          <input
            type="number"
            min="0"
            name="cost"
            value={form.cost}
            onChange={handleChange}
            placeholder="0"
          />
        </label>

        <label className="field">
          <span>Type</span>
          <input
            name="type"
            value={form.type}
            onChange={handleChange}
            placeholder="activity, transport, etc."
          />
        </label>
      </div>

      <label className="field">
        <span>Notes</span>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          rows={3}
          placeholder="Details, confirmation numbers, etc."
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

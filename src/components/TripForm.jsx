// src/components/TripForm.jsx
import React, { useEffect, useState } from 'react';

export default function TripForm({ onSubmit, initialValues, onCancel }) {
  const [form, setForm] = useState({
    name: '',
    destinationCountry: '',
    destinationCity: '',
    startDate: '',
    endDate: '',
    budget: '',
    notes: '',
    ...initialValues,
  });

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      name: initialValues?.name || '',
      destinationCountry: initialValues?.destinationCountry || '',
      destinationCity: initialValues?.destinationCity || '',
      startDate: initialValues?.startDate
        ? initialValues.startDate.substring(0, 10)
        : '',
      endDate: initialValues?.endDate
        ? initialValues.endDate.substring(0, 10)
        : '',
      budget:
        typeof initialValues?.budget === 'number' && !isNaN(initialValues.budget)
          ? String(initialValues.budget)
          : '',
      notes: initialValues?.notes || '',
    }));
  }, [initialValues]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      budget: form.budget === '' ? 0 : Number(form.budget),
    };
    onSubmit(payload);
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

      <div className="field-row">
        <label className="field">
          <span>Country</span>
          <input
            name="destinationCountry"
            value={form.destinationCountry}
            onChange={handleChange}
            placeholder="Spain"
          />
        </label>

        <label className="field">
          <span>City</span>
          <input
            name="destinationCity"
            value={form.destinationCity}
            onChange={handleChange}
            placeholder="Barcelona"
          />
        </label>
      </div>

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
        <span>Budget</span>
        <input
          type="number"
          name="budget"
          value={form.budget}
          onChange={handleChange}
          placeholder="0"
          min="0"
        />
      </label>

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

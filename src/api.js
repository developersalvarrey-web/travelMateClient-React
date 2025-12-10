const BASE_URL = 'https://localhost:49674';

async function handleResponse(response) {
  if (!response.ok) {
    const contentType = response.headers.get('content-type') || '';
    let errorBody;
    if (contentType.includes('application/json')) {
      errorBody = await response.json();
    } else {
      errorBody = await response.text();
    }
    const error = new Error(errorBody?.message || 'API error');
    error.status = response.status;
    error.details = errorBody;
    throw error;
  }
  if (response.status === 204) return null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    return response.json();
  }
  return response.text();
}

// Trips
export async function getTrips() {
  const res = await fetch(`${BASE_URL}/api/Trips`);
  return handleResponse(res);
}

export async function getTrip(id) {
  const res = await fetch(`${BASE_URL}/api/Trips/${id}`);
  return handleResponse(res);
}

export async function createTrip(data) {
  const res = await fetch(`${BASE_URL}/api/Trips`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  return handleResponse(res);
}

export async function updateTrip(id, data) {
  const res = await fetch(`${BASE_URL}/api/Trips/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  return handleResponse(res);
}

export async function deleteTrip(id) {
  const res = await fetch(`${BASE_URL}/api/Trips/${id}`, {
    method: 'DELETE',
  });
  return handleResponse(res);
}

// Itinerary
export async function getItinerary(tripId) {
  const res = await fetch(`${BASE_URL}/api/trips/${tripId}/Itinerary`);
  return handleResponse(res);
}

export async function createItineraryItem(tripId, data) {
  const res = await fetch(`${BASE_URL}/api/trips/${tripId}/Itinerary`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  return handleResponse(res);
}

export async function updateItineraryItem(tripId, id, data) {
  const res = await fetch(`${BASE_URL}/api/trips/${tripId}/Itinerary/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  return handleResponse(res);
}

export async function deleteItineraryItem(tripId, id) {
  const res = await fetch(`${BASE_URL}/api/trips/${tripId}/Itinerary/${id}`, {
    method: 'DELETE',
  });
  return handleResponse(res);
}

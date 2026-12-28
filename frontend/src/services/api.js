
const API_URL = "http://localhost:8080/api";

// =====================================
// COMMON API RESPONSE HANDLER
// =====================================
const handleResponse = async (response) => {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Request failed: ${response.status}`);
  }

  return data;
};

// =====================================
// JWT AUTHORIZATION HEADERS
// =====================================
const getAuthHeaders = () => {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Please login first.");
  }

  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
};

// =====================================
// 1. REGISTER USER
// =====================================
export const registerUser = async (userData) => {
  const response = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  });

  return handleResponse(response);
};

// =====================================
// 2. LOGIN USER
// =====================================
export const loginUser = async (loginData) => {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(loginData),
  });

  const data = await handleResponse(response);

  if (!data.token) {
    throw new Error("Login response did not contain a token.");
  }

  localStorage.setItem("token", data.token);

  localStorage.setItem(
    "user",
    JSON.stringify({
      name: data.name,
      email: data.email,
      role: data.role,
    })
  );

  return data;
};

// =====================================
// 3. GET USER PROFILE
// =====================================
export const getUserProfile = async () => {
  const response = await fetch(`${API_URL}/auth/profile`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  return handleResponse(response);
};

// =====================================
// 4. CREATE BOOKING
// =====================================
export const createBooking = async (bookingData) => {
  const response = await fetch(`${API_URL}/bookings`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(bookingData),
  });

  return handleResponse(response);
};

// =====================================
// 5. GET MY BOOKINGS
// =====================================
export const getMyBookings = async () => {
  const response = await fetch(`${API_URL}/bookings/my`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  return handleResponse(response);
};

// =====================================
// 6. CANCEL BOOKING
// =====================================
export const cancelBooking = async (bookingId) => {
  const response = await fetch(`${API_URL}/bookings/${bookingId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  return handleResponse(response);
};

// =====================================
// 7. ADMIN DASHBOARD STATISTICS
// =====================================
export const getAdminDashboard = async () => {
  const response = await fetch(`${API_URL}/admin/dashboard`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  return handleResponse(response);
};

// =====================================
// 8. GET ALL USERS (ADMIN)
// =====================================
export const getAllUsers = async () => {
  const response = await fetch(`${API_URL}/admin/users`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  return handleResponse(response);
};

// =====================================
// 9. GET ALL BOOKINGS (ADMIN)
// =====================================
export const getAllBookings = async () => {
  const response = await fetch(`${API_URL}/admin/bookings`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  return handleResponse(response);
};

// =====================================
// 10. LOGOUT USER
// =====================================
export const logoutUser = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

// =====================================
// 11. GET ALL EVENTS (PUBLIC)
// =====================================
export const getAllEvents = async () => {
  const response = await fetch(`${API_URL}/events`);

  return handleResponse(response);
};

// =====================================
// 12. GET ALL EVENTS (ADMIN)
// =====================================
export const getAdminEvents = async () => {
  const response = await fetch(`${API_URL}/admin/events`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  return handleResponse(response);
};

// =====================================
// 13. ADD EVENT (ADMIN)
// =====================================
export const addEvent = async (eventData) => {
  const response = await fetch(`${API_URL}/admin/events`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(eventData),
  });

  return handleResponse(response);
};

// =====================================
// 14. UPDATE EVENT (ADMIN)
// =====================================
export const updateEvent = async (eventId, eventData) => {
  const response = await fetch(`${API_URL}/admin/events/${eventId}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(eventData),
  });

  return handleResponse(response);
};

// =====================================
// 15. DELETE EVENT (ADMIN)
// =====================================
export const deleteEvent = async (eventId) => {
  const response = await fetch(`${API_URL}/admin/events/${eventId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  return handleResponse(response);
};

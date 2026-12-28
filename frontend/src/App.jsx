
import { useState, useEffect } from "react";
import "./App.css";

import {
  loginUser,
  registerUser,
  logoutUser,
  createBooking,
  getMyBookings,
  cancelBooking,
  getAdminDashboard,
  getAllUsers,
  getAllBookings,
  getAllEvents,
  getAdminEvents,
  addEvent,
  updateEvent,
  deleteEvent,
} from "./services/api";

function App() {
  const savedUser = (() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || null;
    } catch {
      return null;
    }
  })();

  const [page, setPage] = useState(
    savedUser?.role?.toUpperCase() === "ADMIN" ? "admin" : "home"
  );

  const [currentUser, setCurrentUser] = useState(savedUser);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [quantity, setQuantity] = useState(1);

  const [bookingMessage, setBookingMessage] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [bookings, setBookings] = useState([]);

  // PUBLIC EVENTS
  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [eventsError, setEventsError] = useState("");

  // ADMIN DATA
  const [adminStats, setAdminStats] = useState(null);
  const [adminUsers, setAdminUsers] = useState([]);
  const [adminBookings, setAdminBookings] = useState([]);
  const [adminSection, setAdminSection] = useState("overview");
  const [adminMessage, setAdminMessage] = useState("");
  const [userSearch, setUserSearch] = useState("");

  // ADMIN EVENT FORM
  const emptyEventForm = {
    name: "",
    category: "Music",
    location: "",
    eventDate: "",
    price: "",
    available: "",
    emoji: "🎉",
    color: "#8b5cf6",
  };

  const [adminEvents, setAdminEvents] = useState([]);
  const [eventForm, setEventForm] = useState(emptyEventForm);
  const [editingEventId, setEditingEventId] = useState(null);
  const [eventLoading, setEventLoading] = useState(false);
  const [eventSaving, setEventSaving] = useState(false);
  const [eventMessage, setEventMessage] = useState("");

  const categories = [
    { name: "All", emoji: "🎉" },
    { name: "Music", emoji: "🎵" },
    { name: "Technology", emoji: "💻" },
    { name: "Art & Culture", emoji: "🎨" },
    { name: "Sports", emoji: "🏏" },
    { name: "Education", emoji: "📚" },
    { name: "Food", emoji: "🍔" },
  ];

  // FORMAT DATE
  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) return date;

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // FORMAT MONEY
  const formatMoney = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  // LOAD PUBLIC EVENTS
  async function loadEvents() {
    try {
      setEventsLoading(true);
      setEventsError("");

      const data = await getAllEvents();

      setEvents(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Event loading error:", error);
      setEventsError(error.message || "Unable to load events.");
    } finally {
      setEventsLoading(false);
    }
  }

  useEffect(() => {
    loadEvents();
  }, []);

  // FILTER EVENTS
  const filteredEvents = events.filter((event) => {
    const matchesSearch =
      event.name?.toLowerCase().includes(search.toLowerCase()) ||
      event.category?.toLowerCase().includes(search.toLowerCase()) ||
      event.location?.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" ||
      event.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // FILTER USERS
  const filteredUsers = adminUsers.filter((user) => {
    const searchText = userSearch.trim().toLowerCase();

    return (
      user.name?.toLowerCase().includes(searchText) ||
      user.email?.toLowerCase().includes(searchText) ||
      user.role?.toLowerCase().includes(searchText)
    );
  });

  // REGISTER
  async function handleRegister(e) {
    e.preventDefault();
    setAuthMessage("");

    if (password.length < 6) {
      setAuthMessage("Password must contain at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setAuthMessage("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await registerUser({
        name,
        email,
        password,
      });

      setAuthMessage(
        response.message || "Registration successful! Please login."
      );

      setName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      setPage("login");
    } catch (error) {
      setAuthMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  // LOAD ADMIN INFORMATION
  async function loadAdminData() {
    try {
      setLoading(true);
      setAdminMessage("");

      const [stats, users, allBookings] = await Promise.all([
        getAdminDashboard(),
        getAllUsers(),
        getAllBookings(),
      ]);

      setAdminStats(stats);
      setAdminUsers(Array.isArray(users) ? users : []);
      setAdminBookings(Array.isArray(allBookings) ? allBookings : []);
    } catch (error) {
      setAdminMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  // LOAD ADMIN EVENTS
  async function loadAdminEvents() {
    try {
      setEventLoading(true);
      setEventMessage("");

      const data = await getAdminEvents();
      setAdminEvents(Array.isArray(data) ? data : []);
    } catch (error) {
      setEventMessage(error.message || "Unable to load events.");
    } finally {
      setEventLoading(false);
    }
  }

  useEffect(() => {
    if (page === "admin" && adminSection === "events") {
      loadAdminEvents();
    }
  }, [page, adminSection]);

  // EVENT FORM INPUT
  function handleEventInput(e) {
    const { name, value } = e.target;

    setEventForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // RESET EVENT FORM
  function resetEventForm() {
    setEventForm({ ...emptyEventForm });
    setEditingEventId(null);
  }

  // ADD OR UPDATE EVENT
  async function handleEventSubmit(e) {
    e.preventDefault();
    setEventMessage("");

    if (
      !eventForm.name.trim() ||
      !eventForm.location.trim() ||
      !eventForm.eventDate ||
      eventForm.price === "" ||
      eventForm.available === ""
    ) {
      setEventMessage("Please fill in all required fields.");
      return;
    }

    const eventData = {
      ...eventForm,
      name: eventForm.name.trim(),
      location: eventForm.location.trim(),
      price: Number(eventForm.price),
      available: Number(eventForm.available),
    };

    if (
      !Number.isFinite(eventData.price) ||
      eventData.price < 0 ||
      !Number.isInteger(eventData.available) ||
      eventData.available < 0
    ) {
      setEventMessage("Enter a valid price and whole-number ticket quantity.");
      return;
    }

    try {
      setEventSaving(true);

      if (editingEventId !== null) {
        await updateEvent(editingEventId, eventData);
        setEventMessage("Event updated successfully!");
      } else {
        await addEvent(eventData);
        setEventMessage("Event added successfully!");
      }

      resetEventForm();

      await Promise.all([
        loadAdminEvents(),
        loadEvents(),
      ]);
    } catch (error) {
      setEventMessage(error.message || "Unable to save event.");
    } finally {
      setEventSaving(false);
    }
  }

  // EDIT EVENT
  function handleEditEvent(event) {
    setEditingEventId(event.id);

    setEventForm({
      name: event.name || "",
      category: event.category || "Music",
      location: event.location || "",
      eventDate: event.eventDate || "",
      price: String(event.price ?? ""),
      available: String(event.available ?? ""),
      emoji: event.emoji || "🎉",
      color: event.color || "#8b5cf6",
    });

    setEventMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // DELETE EVENT
  async function handleDeleteEvent(eventId) {
    if (!window.confirm("Are you sure you want to delete this event?")) {
      return;
    }

    try {
      setEventLoading(true);
      setEventMessage("");

      await deleteEvent(eventId);

      setEventMessage("Event deleted successfully!");

      if (editingEventId === eventId) {
        resetEventForm();
      }

      await Promise.all([
        loadAdminEvents(),
        loadEvents(),
      ]);
    } catch (error) {
      setEventMessage(error.message || "Unable to delete event.");
    } finally {
      setEventLoading(false);
    }
  }

  // LOGIN
  async function handleLogin(e) {
    e.preventDefault();
    setAuthMessage("");

    if (!email.trim() || !password) {
      setAuthMessage("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await loginUser({ email, password });

      const user = {
        name: response.name,
        email: response.email,
        role: response.role,
      };

      setCurrentUser(user);
      setEmail("");
      setPassword("");
      setBookings([]);

      if (response.role?.toUpperCase() === "ADMIN") {
        setPage("admin");
        setAdminSection("overview");
        await loadAdminData();
      } else {
        setPage("home");
      }
    } catch (error) {
      setAuthMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  // LOGOUT
  function handleLogout() {
    logoutUser();

    setCurrentUser(null);
    setBookings([]);
    setSelectedEvent(null);
    setBookingMessage("");
    setAuthMessage("");
    setAdminMessage("");
    setAdminStats(null);
    setAdminUsers([]);
    setAdminBookings([]);
    setAdminEvents([]);
    setUserSearch("");
    resetEventForm();
    setPage("home");
  }

  // CUSTOMER BOOKINGS
  async function loadMyBookings() {
    try {
      setLoading(true);

      const response = await getMyBookings();

      setBookings(Array.isArray(response) ? response : []);
      setPage("bookings");
    } catch (error) {
      setAuthMessage(error.message);
      setPage("login");
    } finally {
      setLoading(false);
    }
  }

  // CREATE BOOKING
  async function handleBooking() {
    setBookingMessage("");

    if (!localStorage.getItem("token")) {
      setAuthMessage("Please login before booking.");
      setPage("login");
      return;
    }

    if (
      !selectedEvent ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > selectedEvent.available
    ) {
      setBookingMessage("Please select a valid ticket quantity.");
      return;
    }

    try {
      setLoading(true);

      const bookingData = {
        eventName: selectedEvent.name,
        eventLocation: selectedEvent.location,
        eventDate: selectedEvent.eventDate,
        ticketQuantity: quantity,
        ticketPrice: selectedEvent.price,
      };

      const response = await createBooking(bookingData);

      setBookingMessage(
        `${response.message || "Booking successful!"} Booking ID: ${response.bookingId}`
      );

      const updatedBookings = await getMyBookings();
      setBookings(Array.isArray(updatedBookings) ? updatedBookings : []);

      await loadEvents();
    } catch (error) {
      setBookingMessage(`Booking failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  }

  // CANCEL BOOKING
  async function handleCancelBooking(bookingId) {
    if (!window.confirm("Are you sure you want to cancel this booking?")) {
      return;
    }

    try {
      setLoading(true);

      await cancelBooking(bookingId);

      const updatedBookings = await getMyBookings();
      setBookings(Array.isArray(updatedBookings) ? updatedBookings : []);

      alert("Booking cancelled successfully!");
    } catch (error) {
      alert(`Cancellation failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  }

  const confirmedBookings = bookings.filter(
    (booking) => booking.status?.toUpperCase() === "CONFIRMED"
  );

  const totalSpent = confirmedBookings.reduce(
    (total, booking) => total + Number(booking.totalAmount || 0),
    0
  );

  // LOGIN PAGE
  if (page === "login") {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-logo">🎟️ EventEase</div>
          <h2>Welcome Back</h2>
          <p className="auth-subtitle">Login to your EventEase account</p>

          <form onSubmit={handleLogin}>
            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button className="auth-submit" type="submit" disabled={loading}>
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          {authMessage && <p className="auth-message">{authMessage}</p>}

          <p className="auth-switch">
            Don't have an account?{" "}
            <button onClick={() => {
              setAuthMessage("");
              setPage("register");
            }}>
              Register
            </button>
          </p>

          <button className="back-btn" onClick={() => setPage("home")}>
            ← Back to Home
          </button>
        </div>
      </div>
    );
  }

  // REGISTER PAGE
  if (page === "register") {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-logo">🎟️ EventEase</div>
          <h2>Create Account</h2>
          <p className="auth-subtitle">Join EventEase and explore events</p>

          <form onSubmit={handleRegister}>
            <label>Full Name</label>
            <input
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label>Password</label>
            <input
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <label>Confirm Password</label>
            <input
              type="password"
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />

            <button className="auth-submit" type="submit" disabled={loading}>
              {loading ? "Creating account..." : "Register"}
            </button>
          </form>

          {authMessage && <p className="auth-message">{authMessage}</p>}

          <p className="auth-switch">
            Already registered?{" "}
            <button onClick={() => {
              setAuthMessage("");
              setPage("login");
            }}>
              Login
            </button>
          </p>

          <button className="back-btn" onClick={() => setPage("home")}>
            ← Back to Home
          </button>
        </div>
      </div>
    );
  }

  // ADMIN DASHBOARD
  if (page === "admin") {
    if (currentUser?.role?.toUpperCase() !== "ADMIN") {
      return (
        <div className="auth-page">
          <div className="auth-card">
            <h2>Access Denied</h2>
            <p>You do not have administrator permission.</p>
            <button className="auth-submit" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="admin-page">
        <aside className="admin-sidebar">
          <div className="admin-brand">🎟️ Event<span>Ease</span></div>
          <p className="admin-label">ADMIN PANEL</p>

          <button
            className={adminSection === "overview" ? "admin-nav active" : "admin-nav"}
            onClick={() => setAdminSection("overview")}
          >
            📊 Overview
          </button>

          <button
            className={adminSection === "users" ? "admin-nav active" : "admin-nav"}
            onClick={() => setAdminSection("users")}
          >
            👥 Manage Users
          </button>

          <button
            className={adminSection === "bookings" ? "admin-nav active" : "admin-nav"}
            onClick={() => setAdminSection("bookings")}
          >
            🎟️ All Bookings
          </button>

          <button
            className={adminSection === "events" ? "admin-nav active" : "admin-nav"}
            onClick={() => setAdminSection("events")}
          >
            🎪 Manage Events
          </button>

          <div className="admin-sidebar-bottom">
            <p>{currentUser.name}</p>
            <small>{currentUser.email}</small>

            <button className="admin-logout" onClick={handleLogout}>
              Logout
            </button>

            <button className="admin-home-btn" onClick={() => setPage("home")}>
              View Website
            </button>
          </div>
        </aside>

        <main className="admin-main">
          <div className="admin-topbar">
            <div>
              <span className="tag">EVENTEASE MANAGEMENT</span>
              <h1>
                {adminSection === "overview" && "Admin Overview"}
                {adminSection === "users" && "Manage Users"}
                {adminSection === "bookings" && "All Bookings"}
                {adminSection === "events" && "Manage Events"}
              </h1>
              <p>Welcome back, {currentUser.name}.</p>
            </div>

            <button
              className="admin-refresh"
              onClick={() => {
                if (adminSection === "events") {
                  loadAdminEvents();
                } else {
                  loadAdminData();
                }
              }}
              disabled={loading || eventLoading}
            >
              ↻ Refresh Data
            </button>
          </div>

          {adminMessage && (
            <p className="admin-error">{adminMessage}</p>
          )}

          {loading && !adminStats ? (
            <div className="admin-empty">Loading admin data...</div>
          ) : (
            <>
              {/* OVERVIEW */}
              {adminSection === "overview" && (
                <>
                  <div className="admin-stat-grid">
                    <div className="admin-stat-card">
                      <span>👥</span>
                      <p>Total Users</p>
                      <h2>{adminStats?.totalUsers ?? 0}</h2>
                    </div>

                    <div className="admin-stat-card">
                      <span>🎟️</span>
                      <p>Total Bookings</p>
                      <h2>{adminStats?.totalBookings ?? 0}</h2>
                    </div>

                    <div className="admin-stat-card">
                      <span>✅</span>
                      <p>Confirmed Bookings</p>
                      <h2>{adminStats?.confirmedBookings ?? 0}</h2>
                    </div>

                    <div className="admin-stat-card">
                      <span>❌</span>
                      <p>Cancelled Bookings</p>
                      <h2>{adminStats?.cancelledBookings ?? 0}</h2>
                    </div>

                    <div className="admin-stat-card revenue-card">
                      <span>💰</span>
                      <p>Confirmed Booking Revenue</p>
                      <h2>{formatMoney(adminStats?.totalRevenue)}</h2>
                    </div>
                  </div>

                  <section className="admin-panel">
                    <div className="admin-panel-heading">
                      <div>
                        <h2>Recent Bookings</h2>
                        <p>Latest bookings from your customers</p>
                      </div>

                      <button onClick={() => setAdminSection("bookings")}>
                        View All
                      </button>
                    </div>

                    {adminBookings.length === 0 ? (
                      <div className="admin-empty">No bookings found.</div>
                    ) : (
                      <div className="admin-table-wrap">
                        <table className="admin-table">
                          <thead>
                            <tr>
                              <th>ID</th>
                              <th>Event</th>
                              <th>Customer</th>
                              <th>Amount</th>
                              <th>Status</th>
                            </tr>
                          </thead>

                          <tbody>
                            {adminBookings.slice(0, 5).map((booking) => (
                              <tr key={booking.id}>
                                <td>#{booking.id}</td>
                                <td>{booking.eventName}</td>
                                <td>{booking.userName || booking.userEmail}</td>
                                <td>{formatMoney(booking.totalAmount)}</td>
                                <td>
                                  <span className={
                                    booking.status?.toUpperCase() === "CONFIRMED"
                                      ? "status-confirmed"
                                      : "status-cancelled"
                                  }>
                                    {booking.status}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </section>
                </>
              )}

              {/* USERS */}
              {adminSection === "users" && (
                <section className="admin-panel">
                  <div className="admin-panel-heading">
                    <div>
                      <h2>Registered Users</h2>
                      <p>{filteredUsers.length} matching accounts</p>
                    </div>

                    <input
                      type="text"
                      className="admin-search"
                      placeholder="Search by name, email or role..."
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                    />
                  </div>

                  {filteredUsers.length === 0 ? (
                    <div className="admin-empty">
                      {adminUsers.length === 0
                        ? "No users found."
                        : "No matching users found."}
                    </div>
                  ) : (
                    <div className="admin-table-wrap">
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Registered</th>
                          </tr>
                        </thead>

                        <tbody>
                          {filteredUsers.map((user) => (
                            <tr key={user.id}>
                              <td>#{user.id}</td>
                              <td>{user.name}</td>
                              <td>{user.email}</td>
                              <td>
                                <span className={
                                  user.role?.toUpperCase() === "ADMIN"
                                    ? "admin-role"
                                    : "user-role"
                                }>
                                  {user.role}
                                </span>
                              </td>
                              <td>
                                {user.createdAt
                                  ? new Date(user.createdAt).toLocaleDateString("en-IN")
                                  : "—"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              )}

              {/* BOOKINGS */}
              {adminSection === "bookings" && (
                <section className="admin-panel">
                  <div className="admin-panel-heading">
                    <div>
                      <h2>All Customer Bookings</h2>
                      <p>{adminBookings.length} bookings in the system</p>
                    </div>
                  </div>

                  {adminBookings.length === 0 ? (
                    <div className="admin-empty">No bookings found.</div>
                  ) : (
                    <div className="admin-table-wrap">
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th>ID</th>
                            <th>Event</th>
                            <th>Customer</th>
                            <th>Event Date</th>
                            <th>Tickets</th>
                            <th>Amount</th>
                            <th>Status</th>
                          </tr>
                        </thead>

                        <tbody>
                          {adminBookings.map((booking) => (
                            <tr key={booking.id}>
                              <td>#{booking.id}</td>
                              <td>
                                <strong>{booking.eventName}</strong>
                                <small className="table-subtext">
                                  {booking.eventLocation}
                                </small>
                              </td>
                              <td>
                                {booking.userName}
                                <small className="table-subtext">
                                  {booking.userEmail}
                                </small>
                              </td>
                              <td>{formatDate(booking.eventDate)}</td>
                              <td>{booking.ticketQuantity}</td>
                              <td>{formatMoney(booking.totalAmount)}</td>
                              <td>
                                <span className={
                                  booking.status?.toUpperCase() === "CONFIRMED"
                                    ? "status-confirmed"
                                    : "status-cancelled"
                                }>
                                  {booking.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              )}

              {/* EVENT MANAGEMENT */}
              {adminSection === "events" && (
                <section className="admin-panel">
                  <div className="admin-panel-heading">
                    <div>
                      <h2>
                        {editingEventId !== null ? "Edit Event" : "Add New Event"}
                      </h2>
                      <p>Create and manage events on EventEase.</p>
                    </div>
                  </div>

                  {eventMessage && (
                    <p className="admin-error">{eventMessage}</p>
                  )}

                  <form
                    onSubmit={handleEventSubmit}
                    className="event-admin-form"
                  >
                    <label>Event Name</label>
                    <input
                      name="name"
                      value={eventForm.name}
                      onChange={handleEventInput}
                      placeholder="Enter event name"
                      required
                    />

                    <label>Category</label>
                    <select
                      name="category"
                      value={eventForm.category}
                      onChange={handleEventInput}
                    >
                      <option>Music</option>
                      <option>Technology</option>
                      <option>Art & Culture</option>
                      <option>Sports</option>
                      <option>Education</option>
                      <option>Food</option>
                    </select>

                    <label>Location</label>
                    <input
                      name="location"
                      value={eventForm.location}
                      onChange={handleEventInput}
                      placeholder="Enter location"
                      required
                    />

                    <label>Event Date</label>
                    <input
                      type="date"
                      name="eventDate"
                      value={eventForm.eventDate}
                      onChange={handleEventInput}
                      required
                    />

                    <label>Ticket Price (₹)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      name="price"
                      value={eventForm.price}
                      onChange={handleEventInput}
                      required
                    />

                    <label>Available Tickets</label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      name="available"
                      value={eventForm.available}
                      onChange={handleEventInput}
                      required
                    />

                    <label>Event Emoji</label>
                    <input
                      name="emoji"
                      value={eventForm.emoji}
                      onChange={handleEventInput}
                    />

                    <label>Event Color</label>
                    <input
                      type="color"
                      name="color"
                      value={eventForm.color}
                      onChange={handleEventInput}
                    />

                    <button type="submit" disabled={eventSaving}>
                      {eventSaving
                        ? "Saving..."
                        : editingEventId !== null
                        ? "Update Event"
                        : "Add Event"}
                    </button>

                    {editingEventId !== null && (
                      <button type="button" onClick={resetEventForm}>
                        Cancel Edit
                      </button>
                    )}
                  </form>

                  <div className="admin-panel-heading">
                    <div>
                      <h2>All Events</h2>
                      <p>{adminEvents.length} events available</p>
                    </div>

                    <button
                      onClick={loadAdminEvents}
                      disabled={eventLoading}
                    >
                      ↻ Refresh
                    </button>
                  </div>

                  {eventLoading ? (
                    <div className="admin-empty">Loading events...</div>
                  ) : adminEvents.length === 0 ? (
                    <div className="admin-empty">No events found.</div>
                  ) : (
                    <div className="admin-table-wrap">
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th>ID</th>
                            <th>Event</th>
                            <th>Category</th>
                            <th>Location</th>
                            <th>Date</th>
                            <th>Price</th>
                            <th>Tickets</th>
                            <th>Actions</th>
                          </tr>
                        </thead>

                        <tbody>
                          {adminEvents.map((event) => (
                            <tr key={event.id}>
                              <td>#{event.id}</td>
                              <td>{event.emoji} {event.name}</td>
                              <td>{event.category}</td>
                              <td>{event.location}</td>
                              <td>{formatDate(event.eventDate)}</td>
                              <td>{formatMoney(event.price)}</td>
                              <td>{event.available}</td>
                              <td>
                                <button
                                  type="button"
                                  onClick={() => handleEditEvent(event)}
                                >
                                  Edit
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleDeleteEvent(event.id)}
                                  disabled={eventLoading}
                                >
                                  Delete
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              )}
            </>
          )}
        </main>
      </div>
    );
  }

  // CUSTOMER BOOKINGS PAGE
  if (page === "bookings") {
    return (
      <div className="dashboard-page">
        <nav className="navbar">
          <div className="logo">🎟️ Event<span>Ease</span></div>

          <div className="nav-buttons">
            <button className="login-btn" onClick={() => setPage("home")}>
              Home
            </button>

            <button className="register-btn" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </nav>

        <div className="dashboard-content">
          <h1>My Bookings</h1>
          <p className="dashboard-subtitle">
            Welcome, {currentUser?.name}. Manage your event bookings here.
          </p>

          <div className="booking-stats">
            <div className="stat-card">
              <h3>{bookings.length}</h3>
              <p>Total Bookings</p>
            </div>

            <div className="stat-card">
              <h3>{confirmedBookings.length}</h3>
              <p>Confirmed Bookings</p>
            </div>

            <div className="stat-card">
              <h3>{formatMoney(totalSpent)}</h3>
              <p>Confirmed Booking Amount</p>
            </div>
          </div>

          <h2 className="booking-list-title">Your Booking History</h2>

          {loading ? (
            <div className="empty-bookings">
              <h3>Loading bookings...</h3>
            </div>
          ) : bookings.length === 0 ? (
            <div className="empty-bookings">
              <span>🎟️</span>
              <h3>No Bookings Yet</h3>
              <p>Explore events and make your first booking!</p>

              <button className="book-btn" onClick={() => setPage("home")}>
                Explore Events
              </button>
            </div>
          ) : (
            <div className="booking-history-list">
              {bookings.map((booking) => {
                const isConfirmed =
                  booking.status?.toUpperCase() === "CONFIRMED";

                return (
                  <div className="history-card" key={booking.id}>
                    <div className="history-header">
                      <h3>{booking.eventName}</h3>
                      <span className={
                        isConfirmed ? "status-confirmed" : "status-cancelled"
                      }>
                        {booking.status}
                      </span>
                    </div>

                    <p>Booking ID: {booking.id}</p>
                    <p>Event Date: {formatDate(booking.eventDate)}</p>
                    <p>Location: {booking.eventLocation}</p>
                    <p>Tickets: {booking.ticketQuantity}</p>
                    <p>Ticket Price: {formatMoney(booking.ticketPrice)}</p>
                    <p>Total Amount: {formatMoney(booking.totalAmount)}</p>

                    {booking.bookingDate && (
                      <p>
                        Booking Created:{" "}
                        {new Date(booking.bookingDate).toLocaleString("en-IN")}
                      </p>
                    )}

                    {isConfirmed && (
                      <button
                        className="cancel-btn"
                        onClick={() => handleCancelBooking(booking.id)}
                        disabled={loading}
                      >
                        Cancel Booking
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  // MAIN CUSTOMER HOMEPAGE
  return (
    <div className="app">
      <nav className="navbar">
        <div className="logo">🎟️ Event<span>Ease</span></div>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#events">Explore Events</a>
          <a href="#categories">Categories</a>
          <a href="#about">About</a>
        </div>

        <div className="nav-buttons">
          {currentUser ? (
            <>
              <button className="login-btn" onClick={loadMyBookings}>
                My Bookings
              </button>

              <span className="welcome-user">Hi, {currentUser.name}</span>

              <button className="register-btn" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <button className="login-btn" onClick={() => {
                setAuthMessage("");
                setPage("login");
              }}>
                Login
              </button>

              <button className="register-btn" onClick={() => {
                setAuthMessage("");
                setPage("register");
              }}>
                Sign Up
              </button>
            </>
          )}
        </div>
      </nav>

      {/* HERO */}
      <section className="hero" id="home">
        <div className="hero-content">
          <span className="tag">DISCOVER • EXPERIENCE • ENJOY</span>

          <h1>
            Find Your Next <span>Unforgettable</span> Experience
          </h1>

          <p>
            Explore exciting events, connect with people and create
            memories that last forever.
          </p>

          <form className="search-box" onSubmit={(e) => {
            e.preventDefault();
            document.getElementById("events")?.scrollIntoView({
              behavior: "smooth",
            });
          }}>
            <input
              type="text"
              placeholder="Search events or locations..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <button type="submit">Search Events</button>
          </form>

          <div className="hero-info">
            <span>🎟️ Easy Booking</span>
            <span>✨ Amazing Experiences</span>
            <span>📍 Multiple Locations</span>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-emoji">🎉</div>

          <div className="floating-card">
            <span>🎫</span>
            <div>
              <strong>Exciting Events</strong>
              <small>Discover your next experience</small>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="categories" id="categories">
        <div className="section-heading">
          <div>
            <span className="tag">EXPLORE BY INTEREST</span>
            <h2>Popular Categories</h2>
          </div>

          <p>Find events that match your interests.</p>
        </div>

        <div className="category-grid">
          {categories.map((category) => (
            <button
              key={category.name}
              className={
                selectedCategory === category.name
                  ? "category-card active-category"
                  : "category-card"
              }
              onClick={() => {
                setSelectedCategory(category.name);
                document.getElementById("events")?.scrollIntoView({
                  behavior: "smooth",
                });
              }}
            >
              {category.emoji}
              <span>{category.name}</span>
            </button>
          ))}
        </div>
      </section>

      {/* EVENTS */}
      <section className="events-section" id="events">
        <div className="section-heading">
          <div>
            <span className="tag">DON'T MISS OUT</span>
            <h2>Explore Popular Events</h2>
          </div>

          <p>Discover exciting experiences near you.</p>
        </div>

        {eventsLoading ? (
          <p className="no-events">Loading events...</p>
        ) : eventsError ? (
          <div className="no-events">
            <p>{eventsError}</p>
            <button className="book-btn" onClick={loadEvents}>
              Try Again
            </button>
          </div>
        ) : (
          <div className="event-grid">
            {filteredEvents.length > 0 ? (
              filteredEvents.map((event) => (
                <div className="event-card" key={event.id}>
                  <div
                    className="event-image"
                    style={{
                      backgroundColor: event.color || "#8b5cf6",
                    }}
                  >
                    <small>{event.category}</small>
                    <span>{event.emoji}</span>
                  </div>

                  <div className="event-details">
                    <h3>{event.name}</h3>
                    <p>📍 {event.location}</p>
                    <p>📅 {formatDate(event.eventDate)}</p>
                    <p>🎟️ {event.available} tickets available</p>

                    <div className="event-footer">
                      <strong>{formatMoney(event.price)}</strong>

                      <button onClick={() => {
                        setSelectedEvent(event);
                        setQuantity(1);
                        setBookingMessage("");

                        setTimeout(() => {
                          document.getElementById("event-details")?.scrollIntoView({
                            behavior: "smooth",
                            block: "start",
                          });
                        }, 100);
                      }}>
                        View Details →
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="no-events">
                No events found. Try another search or category.
              </p>
            )}
          </div>
        )}
      </section>

      {/* EVENT BOOKING DETAILS */}
      {selectedEvent && (
        <section className="booking-section" id="event-details">
          <div className="booking-container">
            <button className="back-btn" onClick={() => {
              setSelectedEvent(null);
              setBookingMessage("");
            }}>
              ← Back to Events
            </button>

            <div
              className="booking-banner"
              style={{
                backgroundColor: selectedEvent.color || "#8b5cf6",
              }}
            >
              <span>{selectedEvent.emoji}</span>
            </div>

            <div className="booking-content">
              <span className="tag">{selectedEvent.category}</span>

              <h2>{selectedEvent.name}</h2>

              <p>
                Discover this exciting event and reserve your tickets
                through EventEase.
              </p>

              <div className="booking-info">
                <p>📍 Location: {selectedEvent.location}</p>
                <p>📅 Date: {formatDate(selectedEvent.eventDate)}</p>
                <p>💰 Ticket Price: {formatMoney(selectedEvent.price)}</p>
                <p>🎟️ Available Tickets: {selectedEvent.available}</p>
              </div>

              <div className="ticket-selector">
                <label>Number of Tickets:</label>

                <input
                  type="number"
                  min="1"
                  max={selectedEvent.available}
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                />
              </div>

              <h3 className="total-price">
                Total Amount: {formatMoney(selectedEvent.price * quantity)}
              </h3>

              <button
                className="book-btn"
                onClick={handleBooking}
                disabled={loading}
              >
                {loading ? "Processing..." : "Confirm Booking"}
              </button>

              {bookingMessage && (
                <p className="booking-message">{bookingMessage}</p>
              )}

              <p className="booking-note">
                Your booking will be saved in the EventEase database.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* ABOUT */}
      <section className="about-section" id="about">
        <h2>About EventEase</h2>

        <p>
          EventEase makes discovering and booking events simple.
          Our goal is to bring people and experiences together through
          one easy-to-use platform.
        </p>

        <button onClick={() => {
          document.getElementById("events")?.scrollIntoView({
            behavior: "smooth",
          });
        }}>
          Explore Events
        </button>
      </section>

      {/* FOOTER */}
      <footer>
        <h3>🎟️ EventEase</h3>
        <p>Discover events. Create memories.</p>
        <p>© 2026 EventEase. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default App;

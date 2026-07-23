import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Link, useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

// Configure Axios defaults (Vite proxy forwards /api to port 3001)
axios.defaults.baseURL = '';

export default function App() {
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [globalError, setGlobalError] = useState('');
  const [globalSuccess, setGlobalSuccess] = useState('');

  // Fetch users on launch
  useEffect(() => {
    async function loadUsers() {
      try {
        const response = await axios.get('/api/users');
        setUsers(response.data);
        if (response.data.length > 0) {
          // Default to Alice (ADMIN) if exists, else first user
          const defaultUser = response.data.find(u => u.name.includes('Alice')) || response.data[0];
          setCurrentUser(defaultUser);
        }
      } catch (err) {
        console.error('Error loading users:', err);
        setGlobalError('Server unavailable. Please check if the backend is running.');
      }
    }
    loadUsers();
  }, []);

  const handleUserChange = (userId) => {
    const selected = users.find(u => u.id === userId);
    if (selected) {
      setCurrentUser(selected);
      showSuccess(`Switched active user to ${selected.name}`);
    }
  };

  const showError = (msg) => {
    setGlobalError(msg);
    setGlobalSuccess('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showSuccess = (msg) => {
    setGlobalSuccess(msg);
    setGlobalError('');
    // Auto-clear success after 4s
    setTimeout(() => setGlobalSuccess(''), 4000);
  };

  return (
    <HashRouter>
      <div className="app-container">
        {/* Navigation / Header */}
        <header className="app-header">
          <div className="logo-section">
            <Link to="/">
              <h1>🎟️ TicketFlow</h1>
            </Link>
          </div>
          <div className="header-actions">
            {users.length > 0 && currentUser && (
              <div className="user-switcher">
                <label htmlFor="userSelect">Acting As:</label>
                <select
                  id="userSelect"
                  className="user-select"
                  value={currentUser.id}
                  onChange={(e) => handleUserChange(e.target.value)}
                >
                  {users.map(u => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.role})
                    </option>
                  ))}
                </select>
                <span className={`user-role-badge role-${currentUser.role}`}>
                  {currentUser.role}
                </span>
              </div>
            )}
          </div>
        </header>

        {/* Global Alerts */}
        {globalError && (
          <div className="notification-banner error">
            <span>⚠️ {globalError}</span>
            <button className="btn-close-notification" onClick={() => setGlobalError('')}>×</button>
          </div>
        )}
        {globalSuccess && (
          <div className="notification-banner success">
            <span>✨ {globalSuccess}</span>
            <button className="btn-close-notification" onClick={() => setGlobalSuccess('')}>×</button>
          </div>
        )}

        {/* Routes */}
        <Routes>
          <Route
            path="/"
            element={
              <Dashboard
                currentUser={currentUser}
                users={users}
                showError={showError}
                showSuccess={showSuccess}
              />
            }
          />
          <Route
            path="/ticket/:id"
            element={
              <TicketDetails
                currentUser={currentUser}
                users={users}
                showError={showError}
                showSuccess={showSuccess}
              />
            }
          />
        </Routes>
      </div>
    </HashRouter>
  );
}

/* ==========================================
   DASHBOARD COMPONENT
   ========================================== */
function Dashboard({ currentUser, users, showError, showSuccess }) {
  const [tickets, setTickets] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState(''); // Empty string means "ALL"
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load tickets on filter or search changes
  useEffect(() => {
    loadTickets();
  }, [statusFilter, searchQuery]);

  async function loadTickets() {
    setLoading(true);
    try {
      let url = '/api/tickets?';
      if (statusFilter) {
        url += `status=${statusFilter}&`;
      }
      if (searchQuery) {
        url += `search=${encodeURIComponent(searchQuery)}&`;
      }
      const res = await axios.get(url);
      setTickets(res.data);
    } catch (err) {
      console.error('Error loading tickets:', err);
      showError('Server unavailable. Unable to load tickets.');
    } finally {
      setLoading(false);
    }
  }

  // Count helper for badge summaries
  const getTicketCountByStatus = (status) => {
    return tickets.filter(t => !status || t.status === status).length;
  };

  return (
    <div className="dashboard-grid">
      {/* Sidebar Controls */}
      <aside className="sidebar">
        <div>
          <h2 className="sidebar-title">Search</h2>
          <div className="search-container">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              id="searchBox"
              className="search-input"
              placeholder="Search title/desc..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="filter-group">
          <h2 className="sidebar-title">Status Filter</h2>
          <button
            className={`filter-btn ${statusFilter === '' ? 'active' : ''}`}
            onClick={() => setStatusFilter('')}
          >
            <span>All Tickets</span>
            <span className="filter-count">{tickets.length}</span>
          </button>
          <button
            className={`filter-btn ${statusFilter === 'OPEN' ? 'active' : ''}`}
            onClick={() => setStatusFilter('OPEN')}
          >
            <span>Open</span>
            <span className="filter-count">{getTicketCountByStatus('OPEN')}</span>
          </button>
          <button
            className={`filter-btn ${statusFilter === 'IN_PROGRESS' ? 'active' : ''}`}
            onClick={() => setStatusFilter('IN_PROGRESS')}
          >
            <span>In Progress</span>
            <span className="filter-count">{getTicketCountByStatus('IN_PROGRESS')}</span>
          </button>
          <button
            className={`filter-btn ${statusFilter === 'RESOLVED' ? 'active' : ''}`}
            onClick={() => setStatusFilter('RESOLVED')}
          >
            <span>Resolved</span>
            <span className="filter-count">{getTicketCountByStatus('RESOLVED')}</span>
          </button>
          <button
            className={`filter-btn ${statusFilter === 'CLOSED' ? 'active' : ''}`}
            onClick={() => setStatusFilter('CLOSED')}
          >
            <span>Closed</span>
            <span className="filter-count">{getTicketCountByStatus('CLOSED')}</span>
          </button>
          <button
            className={`filter-btn ${statusFilter === 'CANCELLED' ? 'active' : ''}`}
            onClick={() => setStatusFilter('CANCELLED')}
          >
            <span>Cancelled</span>
            <span className="filter-count">{getTicketCountByStatus('CANCELLED')}</span>
          </button>
        </div>

        <button className="btn-create" onClick={() => setIsModalOpen(true)}>
          ➕ Create Ticket
        </button>
      </aside>

      {/* Main Ticket List */}
      <main className="main-content">
        <div className="list-summary">
          <span className="ticket-count-indicator">
            Showing {tickets.length} ticket{tickets.length !== 1 ? 's' : ''}
          </span>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>Loading tickets...</div>
        ) : tickets.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🎟️</div>
            <h3>No tickets found</h3>
            <p>Try modifying your search query or status filter.</p>
          </div>
        ) : (
          <div className="tickets-list">
            {tickets.map(ticket => (
              <TicketCard key={ticket.id} ticket={ticket} />
            ))}
          </div>
        )}
      </main>

      {/* Create Ticket Modal */}
      {isModalOpen && (
        <CreateTicketModal
          currentUser={currentUser}
          users={users}
          onClose={() => setIsModalOpen(false)}
          onSuccess={() => {
            setIsModalOpen(false);
            loadTickets();
            showSuccess('Ticket created successfully!');
          }}
          showError={showError}
        />
      )}
    </div>
  );
}

/* ==========================================
   TICKET CARD LIST ITEM
   ========================================== */
function TicketCard({ ticket }) {
  const navigate = useNavigate();

  return (
    <div
      className={`ticket-card priority-${ticket.priority}`}
      onClick={() => navigate(`/ticket/${ticket.id}`)}
    >
      <div className="ticket-card-header">
        <h3 className="ticket-card-title">{ticket.title}</h3>
        <div className="ticket-badges">
          <span className={`badge badge-status ${ticket.status}`}>
            {ticket.status.replace('_', ' ')}
          </span>
          <span className={`badge badge-priority ${ticket.priority}`}>
            {ticket.priority}
          </span>
        </div>
      </div>
      <p className="ticket-card-desc">{ticket.description}</p>
      <div className="ticket-card-footer">
        <div className="user-ref">
          <div className="user-avatar">{ticket.createdBy?.name[0]}</div>
          <span>Created by {ticket.createdBy?.name}</span>
        </div>
        <div>
          {ticket.assignedTo ? (
            <div className="user-ref">
              <span>Assigned: {ticket.assignedTo.name}</span>
            </div>
          ) : (
            <span style={{ fontStyle: 'italic' }}>Unassigned</span>
          )}
        </div>
        <span>Updated {new Date(ticket.updatedAt).toLocaleDateString()}</span>
      </div>
    </div>
  );
}

/* ==========================================
   CREATE TICKET MODAL
   ========================================== */
function CreateTicketModal({ currentUser, users, onClose, onSuccess, showError }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [assignedToId, setAssignedToId] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      showError('Please wait for user information to load.');
      return;
    }

    try {
      const payload = {
        title,
        description,
        priority,
        createdById: currentUser.id,
      };
      if (assignedToId) {
        payload.assignedToId = assignedToId;
      }

      await axios.post('/api/tickets', payload);
      onSuccess();
    } catch (err) {
      console.error('Error creating ticket:', err);
      if (err.response && err.response.data && err.response.data.details) {
        showError(`Validation failed: ${err.response.data.details.join(', ')}`);
      } else {
        showError('Validation failed. Could not create ticket.');
      }
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Create Support Ticket</h2>
          <button className="btn-close-modal" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="title">Ticket Title</label>
            <input
              type="text"
              id="title"
              className="form-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Brief description of the problem"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Detailed Description</label>
            <textarea
              id="description"
              className="form-textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What steps did you take? What is the error message?"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="priority">Priority</label>
            <select
              id="priority"
              className="form-select"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="assignee">Assign Agent (Optional)</label>
            <select
              id="assignee"
              className="form-select"
              value={assignedToId}
              onChange={(e) => setAssignedToId(e.target.value)}
            >
              <option value="">Unassigned</option>
              {users.filter(u => u.role === 'AGENT' || u.role === 'ADMIN').map(u => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.role})
                </option>
              ))}
            </select>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Create Ticket
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ==========================================
   TICKET DETAILS PAGE
   ========================================== */
function TicketDetails({ currentUser, users, showError, showSuccess }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);

  // Edit fields
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editPriority, setEditPriority] = useState('MEDIUM');
  const [editAssignedId, setEditAssignedId] = useState('');

  useEffect(() => {
    loadTicketDetails();
  }, [id]);

  async function loadTicketDetails() {
    setLoading(true);
    try {
      const res = await axios.get(`/api/tickets/${id}`);
      setTicket(res.data);
      setComments(res.data.comments || []);
      
      // Populate edit fields
      setEditTitle(res.data.title);
      setEditDescription(res.data.description);
      setEditPriority(res.data.priority);
      setEditAssignedId(res.data.assignedToId || '');
    } catch (err) {
      console.error('Error fetching ticket details:', err);
      if (err.response && err.response.status === 404) {
        showError('Ticket not found');
      } else {
        showError('Server unavailable. Unable to load ticket details.');
      }
      navigate('/');
    } finally {
      setLoading(false);
    }
  }

  // Handle status transitions and catch validation exceptions
  const handleStatusTransition = async (targetStatus) => {
    if (!ticket) return;
    try {
      const res = await axios.patch(`/api/tickets/${ticket.id}/status`, { status: targetStatus });
      setTicket(res.data);
      showSuccess(`Transitioned ticket status to ${targetStatus}`);
    } catch (err) {
      console.error('Transition error:', err);
      // Requirements rule:
      // Frontend must show: Cannot change ticket from Closed to Open
      // We will match the response code 400 with 'Invalid state transition'
      if (err.response && err.response.status === 400 && err.response.data.error === 'Invalid state transition') {
        // Pretty print statuses
        const fromStatus = ticket.status.charAt(0) + ticket.status.slice(1).toLowerCase().replace('_', ' ');
        const toStatus = targetStatus.charAt(0) + targetStatus.slice(1).toLowerCase().replace('_', ' ');
        showError(`Cannot change ticket from ${fromStatus} to ${toStatus}`);
      } else {
        showError('Status update failed.');
      }
    }
  };

  // Submit comment
  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || !currentUser) return;

    try {
      const res = await axios.post(`/api/tickets/${id}/comments`, {
        message: newComment,
        createdById: currentUser.id,
      });
      setComments([...comments, res.data]);
      setNewComment('');
      showSuccess('Comment added successfully.');
    } catch (err) {
      console.error('Error posting comment:', err);
      showError('Failed to publish comment.');
    }
  };

  // Edit Ticket Action
  const handleEditTicket = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.put(`/api/tickets/${id}`, {
        title: editTitle,
        description: editDescription,
        priority: editPriority,
        assignedToId: editAssignedId || null,
      });
      setTicket({
        ...ticket,
        title: res.data.title,
        description: res.data.description,
        priority: res.data.priority,
        assignedToId: res.data.assignedToId,
        assignedTo: res.data.assignedTo,
      });
      setIsEditing(false);
      showSuccess('Ticket details modified.');
    } catch (err) {
      console.error('Edit error:', err);
      if (err.response && err.response.data && err.response.data.details) {
        showError(`Validation failed: ${err.response.data.details.join(', ')}`);
      } else {
        showError('Validation failed. Could not modify ticket.');
      }
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '4rem' }}>Retrieving ticket data...</div>;
  }

  if (!ticket) {
    return null;
  }

  const allStatuses = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'CANCELLED'];

  return (
    <div className="ticket-details-layout">
      {/* Detail Block */}
      <div className="details-main">
        <Link to="/" className="back-link">
          ⬅️ Back to Dashboard
        </Link>

        {isEditing ? (
          <form onSubmit={handleEditTicket}>
            <div className="form-group">
              <label htmlFor="editTitle">Title</label>
              <input
                type="text"
                id="editTitle"
                className="form-input"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="editDescription">Description</label>
              <textarea
                id="editDescription"
                className="form-textarea"
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="editPriority">Priority</label>
              <select
                id="editPriority"
                className="form-select"
                value={editPriority}
                onChange={(e) => setEditPriority(e.target.value)}
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>

            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setIsEditing(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Save Changes
              </button>
            </div>
          </form>
        ) : (
          <div className="details-header">
            <div className="details-meta-row">
              <span className={`badge badge-status ${ticket.status}`}>
                {ticket.status.replace('_', ' ')}
              </span>
              <span className={`badge badge-priority ${ticket.priority}`}>
                {ticket.priority} Priority
              </span>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Ticket ID: {ticket.id}
              </span>
            </div>
            <h2 className="details-title">{ticket.title}</h2>
            <div className="ticket-card-footer" style={{ borderBottom: '1px solid var(--panel-border)', paddingBottom: '1rem' }}>
              <div className="user-ref">
                <div className="user-avatar">{ticket.createdBy?.name[0]}</div>
                <span>Created by {ticket.createdBy?.name} ({ticket.createdBy?.role})</span>
              </div>
              <span>Created {new Date(ticket.createdAt).toLocaleString()}</span>
            </div>

            <h3 style={{ fontSize: '1rem', marginTop: '0.5rem' }}>Description</h3>
            <div className="details-desc-box">
              {ticket.description}
            </div>

            <div style={{ marginTop: '0.5rem' }}>
              <button className="btn btn-secondary" onClick={() => setIsEditing(true)}>
                ✏️ Edit Ticket Details
              </button>
            </div>
          </div>
        )}

        {/* Comments Feed */}
        <section className="comments-section">
          <h3 className="comments-title">Discussion & Comments ({comments.length})</h3>

          <div className="comments-list">
            {comments.length === 0 ? (
              <p style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>
                No comments posted yet. Start the conversation below.
              </p>
            ) : (
              comments.map(c => (
                <div key={c.id} className="comment-item">
                  <div className="comment-header">
                    <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                      {c.createdBy?.name} ({c.createdBy?.role})
                    </span>
                    <span>{new Date(c.createdAt).toLocaleString()}</span>
                  </div>
                  <div className="comment-message">{c.message}</div>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleAddComment} className="comment-form">
            <textarea
              className="form-textarea"
              placeholder="Post a response to this ticket..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              style={{ minHeight: '80px' }}
              required
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary" style={{ padding: '0.5rem 1.25rem' }}>
                Post Comment
              </button>
            </div>
          </form>
        </section>
      </div>

      {/* Ticket Sidebar / State Machine & Assignee Control */}
      <div className="details-sidebar">
        {/* State Machine Transition Selector */}
        <div className="sidebar-card">
          <h3 className="sidebar-card-title">Ticket Status Transitions</h3>
          <div className="state-machine-container">
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
              Select a target status. Status updates are strictly validated by the workflow state-machine rules.
            </p>
            <div className="status-transition-grid">
              {allStatuses.map(status => {
                const isCurrent = ticket.status === status;
                return (
                  <button
                    key={status}
                    className={`transition-btn ${isCurrent ? 'current' : ''}`}
                    onClick={() => !isCurrent && handleStatusTransition(status)}
                    disabled={isCurrent}
                  >
                    <span>{status.replace('_', ' ')}</span>
                    {isCurrent ? (
                      <span style={{ fontSize: '0.75rem', fontWeight: 'bold' }}>Current</span>
                    ) : (
                      <span className="transition-arrow">➔</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Assignee management card */}
        <div className="sidebar-card">
          <h3 className="sidebar-card-title">Assignee Details</h3>
          <div className="form-group">
            <label htmlFor="assignee-select">Assigned Agent</label>
            <select
              id="assignee-select"
              className="form-select"
              value={editAssignedId}
              onChange={async (e) => {
                const targetId = e.target.value;
                setEditAssignedId(targetId);
                // Save assignee directly
                try {
                  const res = await axios.put(`/api/tickets/${id}`, {
                    title: ticket.title,
                    description: ticket.description,
                    priority: ticket.priority,
                    assignedToId: targetId || null,
                  });
                  setTicket({
                    ...ticket,
                    assignedToId: res.data.assignedToId,
                    assignedTo: res.data.assignedTo,
                  });
                  showSuccess('Assigned agent updated.');
                } catch (err) {
                  showError('Failed to change assignee.');
                }
              }}
            >
              <option value="">Unassigned</option>
              {users.filter(u => u.role === 'AGENT' || u.role === 'ADMIN').map(u => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.role})
                </option>
              ))}
            </select>
          </div>
          {ticket.assignedTo ? (
            <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              <p>Name: <strong>{ticket.assignedTo.name}</strong></p>
              <p>Email: {ticket.assignedTo.email}</p>
              <p>Role: {ticket.assignedTo.role}</p>
            </div>
          ) : (
            <p style={{ fontStyle: 'italic', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              No agent is currently assigned to this ticket.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

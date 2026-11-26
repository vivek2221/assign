import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { apiRequest } from '../api/client.js';
import Navbar from '../components/Navbar.jsx';
import StatsCards from '../components/StatsCards.jsx';
import TicketForm from '../components/TicketForm.jsx';
import TicketFilters from '../components/TicketFilters.jsx';
import TicketList from '../components/TicketList.jsx';
import NotificationPanel from '../components/NotificationPanel.jsx';

export default function DashboardPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [tickets, setTickets] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filters, setFilters] = useState({
    search: '',
    status: '',
    priority: '',
    category: '',
    createdBy: '',
    sortOrder: 'desc',
    page: 1,
    limit: 10,
  });

  const loadTickets = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      for (const [key, value] of Object.entries(filters)) {
        if (value !== '' && value !== null && value !== undefined) {
          params.set(key, String(value));
        }
      }
      const res = await apiRequest(`/tickets?${params.toString()}`);
      setTickets(res.data.tickets);
      setPagination(res.data.pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const loadStatsAndNotifications = useCallback(async () => {
    try {
      const [statsRes, notifRes] = await Promise.all([
        apiRequest('/tickets/stats'),
        apiRequest('/notifications'),
      ]);
      setStats(statsRes.data.stats);
      setNotifications(notifRes.data.notifications);
      setUnreadCount(notifRes.data.unreadCount);
    } catch {
      // Non-critical dashboard metadata
    }
  }, []);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  useEffect(() => {
    loadStatsAndNotifications();
    if (isAdmin) {
      apiRequest('/auth/users')
        .then((res) => setUsers(res.data.users))
        .catch(() => {});
    }
  }, [isAdmin, loadStatsAndNotifications]);

  async function handleMarkRead(id) {
    await apiRequest(`/notifications/${id}/read`, { method: 'PATCH' });
    loadStatsAndNotifications();
  }

  async function handleMarkAllRead() {
    await apiRequest('/notifications/read-all', { method: 'PATCH' });
    loadStatsAndNotifications();
  }

  function handleTicketCreated() {
    setShowCreateForm(false);
    loadTickets();
    loadStatsAndNotifications();
  }

  return (
    <>
      <Navbar
        unreadCount={unreadCount}
        onToggleNotifications={() => setShowNotifications((prev) => !prev)}
      />

      <div className="container">
        <div className="space-between" style={{ marginBottom: 16 }}>
          <div>
            <h1 style={{ marginBottom: 4 }}>
              {isAdmin ? 'Admin Ticket Console' : 'My Support Tickets'}
            </h1>
            <p className="muted" style={{ margin: 0 }}>
              {isAdmin
                ? 'View, filter, prioritize, and resolve tickets across all users.'
                : 'Raise support tickets, track progress, and chat with support.'}
            </p>
          </div>
          <button
            type="button"
            className="btn"
            onClick={() => setShowCreateForm((prev) => !prev)}
          >
            {showCreateForm ? 'Close Form' : '+ New Ticket'}
          </button>
        </div>

        {showNotifications && (
          <NotificationPanel
            notifications={notifications}
            unreadCount={unreadCount}
            onMarkRead={handleMarkRead}
            onMarkAllRead={handleMarkAllRead}
          />
        )}

        <StatsCards stats={stats} />

        {showCreateForm && (
          <TicketForm
            onCreated={handleTicketCreated}
            onCancel={() => setShowCreateForm(false)}
          />
        )}

        <TicketFilters
          filters={filters}
          users={users}
          isAdmin={isAdmin}
          onChange={setFilters}
        />

        {error && <div className="error-msg">{error}</div>}

        {loading ? (
          <div className="card">Loading tickets...</div>
        ) : (
          <TicketList
            tickets={tickets}
            pagination={pagination}
            isAdmin={isAdmin}
            onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))}
          />
        )}
      </div>
    </>
  );
}

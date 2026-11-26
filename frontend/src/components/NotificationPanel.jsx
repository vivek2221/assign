import { Link } from 'react-router-dom';

export default function NotificationPanel({
  notifications,
  unreadCount,
  onMarkRead,
  onMarkAllRead,
}) {
  return (
    <div className="card">
      <div className="space-between" style={{ marginBottom: 10 }}>
        <h3 style={{ margin: 0 }}>Notifications ({unreadCount} unread)</h3>
        {unreadCount > 0 && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={onMarkAllRead}>
            Mark all read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <p className="muted" style={{ margin: 0 }}>
          No notifications yet.
        </p>
      ) : (
        notifications.map((n) => (
          <div key={n._id} className={`notif-item ${!n.isRead ? 'notif-unread' : ''}`}>
            <div className="space-between">
              <div>
                <Link to={`/tickets/${n.ticketId}`}>{n.message}</Link>
                <div className="muted">{new Date(n.createdAt).toLocaleString()}</div>
              </div>
              {!n.isRead && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onMarkRead(n._id)}
                >
                  Mark read
                </button>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}

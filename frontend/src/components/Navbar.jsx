import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar({ unreadCount = 0, onToggleNotifications }) {
  const { user, logout } = useAuth();

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          Helpdesk Tickets
        </Link>

        {user ? (
          <div className="nav-actions">
            <span>
              {user.name} <span className={`badge badge-${user.role}`}>{user.role}</span>
            </span>
            {onToggleNotifications && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={onToggleNotifications}
              >
                Notifications {unreadCount > 0 ? `(${unreadCount})` : ''}
              </button>
            )}
            <button type="button" className="btn btn-secondary btn-sm" onClick={logout}>
              Logout
            </button>
          </div>
        ) : (
          <div className="nav-actions">
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </div>
        )}
      </div>
    </nav>
  );
}

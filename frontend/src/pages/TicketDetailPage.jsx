import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import Navbar from '../components/Navbar.jsx';

export default function TicketDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Edit ticket form state (for requester or admin)
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editCategory, setEditCategory] = useState('technical');
  const [editPriority, setEditPriority] = useState('medium');

  // Admin status/priority quick update state
  const [adminStatus, setAdminStatus] = useState('open');
  const [adminPriority, setAdminPriority] = useState('medium');

  // Comment input
  const [commentBody, setCommentBody] = useState('');
  const [saving, setSaving] = useState(false);

  const loadTicket = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest(`/tickets/${id}`);
      const t = res.data.ticket;
      setTicket(t);
      setComments(res.data.comments);
      setActivityLogs(res.data.activityLogs);

      setEditTitle(t.title);
      setEditDescription(t.description);
      setEditCategory(t.category);
      setEditPriority(t.priority);
      setAdminStatus(t.status);
      setAdminPriority(t.priority);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadTicket();
  }, [loadTicket]);

  async function handleSaveEdit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await apiRequest(`/tickets/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          title: editTitle,
          description: editDescription,
          category: editCategory,
          priority: editPriority,
        }),
      });
      setEditing(false);
      await loadTicket();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleAdminUpdate(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await apiRequest(`/tickets/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: adminStatus,
          priority: adminPriority,
        }),
      });
      await loadTicket();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm('Are you sure you want to delete this ticket?')) return;
    setError('');
    try {
      await apiRequest(`/tickets/${id}`, { method: 'DELETE' });
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddComment(e) {
    e.preventDefault();
    if (!commentBody.trim()) return;
    setSaving(true);
    setError('');
    try {
      await apiRequest(`/tickets/${id}/comments`, {
        method: 'POST',
        body: JSON.stringify({ body: commentBody }),
      });
      setCommentBody('');
      await loadTicket();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const canUserEdit =
    ticket && (isAdmin || (ticket.status !== 'resolved' && ticket.status !== 'closed'));
  const canDelete = ticket && (isAdmin || ticket.status === 'open');

  return (
    <>
      <Navbar />
      <div className="container">
        <p>
          <Link to="/">&larr; Back to Tickets</Link>
        </p>

        {error && <div className="error-msg">{error}</div>}

        {loading || !ticket ? (
          <div className="card">{loading ? 'Loading ticket...' : 'Ticket unavailable.'}</div>
        ) : (
          <>
            <div className="card">
              <div className="space-between" style={{ marginBottom: 10 }}>
                <h2 style={{ margin: 0 }}>{ticket.title}</h2>
                <div className="row">
                  <span className={`badge badge-${ticket.priority}`}>{ticket.priority}</span>
                  <span className={`badge badge-${ticket.status}`}>
                    {ticket.status.replace('_', ' ')}
                  </span>
                </div>
              </div>

              <p className="muted">
                Category: <strong>{ticket.category.replace('_', ' ')}</strong> &middot; Created by{' '}
                <strong>{ticket.createdBy?.name}</strong> ({ticket.createdBy?.email}) &middot;{' '}
                {new Date(ticket.createdAt).toLocaleString()}
              </p>

              {!editing ? (
                <>
                  <p style={{ whiteSpace: 'pre-wrap' }}>{ticket.description}</p>
                  <div className="row">
                    {canUserEdit && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setEditing(true)}
                      >
                        Edit Ticket
                      </button>
                    )}
                    {canDelete && (
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={handleDelete}
                      >
                        Delete Ticket
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <form onSubmit={handleSaveEdit}>
                  <div className="form-group">
                    <label>Title</label>
                    <input
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      required
                    />
                  </div>
                  <div className="row">
                    <div className="form-group" style={{ flex: 1 }}>
                      <label>Category</label>
                      <select
                        value={editCategory}
                        onChange={(e) => setEditCategory(e.target.value)}
                      >
                        <option value="technical">technical</option>
                        <option value="bug">bug</option>
                        <option value="account">account</option>
                        <option value="billing">billing</option>
                        <option value="feature_request">feature request</option>
                        <option value="other">other</option>
                      </select>
                    </div>
                    <div className="form-group" style={{ flex: 1 }}>
                      <label>Priority</label>
                      <select
                        value={editPriority}
                        onChange={(e) => setEditPriority(e.target.value)}
                      >
                        <option value="low">low</option>
                        <option value="medium">medium</option>
                        <option value="high">high</option>
                        <option value="urgent">urgent</option>
                      </select>
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Description</label>
                    <textarea
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      required
                    />
                  </div>
                  <div className="row">
                    <button type="submit" className="btn btn-sm" disabled={saving}>
                      Save Changes
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setEditing(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>

            {isAdmin && (
              <form className="card" onSubmit={handleAdminUpdate}>
                <h3>Admin Controls</h3>
                <div className="row" style={{ alignItems: 'flex-end' }}>
                  <div style={{ flex: 1 }}>
                    <label className="muted">Status</label>
                    <select
                      value={adminStatus}
                      onChange={(e) => setAdminStatus(e.target.value)}
                    >
                      <option value="open">Open</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>
                  <div style={{ flex: 1 }}>
                    <label className="muted">Priority</label>
                    <select
                      value={adminPriority}
                      onChange={(e) => setAdminPriority(e.target.value)}
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>
                  <button type="submit" className="btn" disabled={saving}>
                    Update Ticket
                  </button>
                </div>
              </form>
            )}

            <div className="card">
              <h3>Comments ({comments.length})</h3>
              {comments.length === 0 ? (
                <p className="muted">No comments yet.</p>
              ) : (
                comments.map((c) => (
                  <div key={c._id} className="comment-item">
                    <div className="space-between">
                      <strong>
                        {c.authorId?.name}{' '}
                        <span className={`badge badge-${c.authorId?.role || 'user'}`}>
                          {c.authorId?.role || 'user'}
                        </span>
                      </strong>
                      <span className="muted">{new Date(c.createdAt).toLocaleString()}</span>
                    </div>
                    <p style={{ margin: '6px 0 0', whiteSpace: 'pre-wrap' }}>{c.body}</p>
                  </div>
                ))
              )}

              <form onSubmit={handleAddComment} style={{ marginTop: 14 }}>
                <div className="form-group">
                  <label htmlFor="comment-body">Add a comment</label>
                  <textarea
                    id="comment-body"
                    value={commentBody}
                    onChange={(e) => setCommentBody(e.target.value)}
                    placeholder="Write a reply..."
                    required
                  />
                </div>
                <button type="submit" className="btn btn-sm" disabled={saving}>
                  Post Comment
                </button>
              </form>
            </div>

            <div className="card">
              <h3>Activity Log</h3>
              {activityLogs.length === 0 ? (
                <p className="muted">No activity recorded yet.</p>
              ) : (
                activityLogs.map((log) => (
                  <div key={log._id} className="activity-item">
                    <div className="space-between">
                      <span>
                        <strong>{log.eventType}</strong> &mdash; {log.summary}
                      </span>
                      <span className="muted">{new Date(log.createdAt).toLocaleString()}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
}

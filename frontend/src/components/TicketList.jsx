import { Link } from 'react-router-dom';

export default function TicketList({ tickets, pagination, isAdmin, onPageChange }) {
  if (tickets.length === 0) {
    return (
      <div className="card">
        <p className="muted" style={{ margin: 0 }}>
          No support tickets found matching your filters.
        </p>
      </div>
    );
  }

  return (
    <div className="card">
      <table>
        <thead>
          <tr>
            <th>Title</th>
            <th>Category</th>
            <th>Priority</th>
            <th>Status</th>
            {isAdmin && <th>Requester</th>}
            <th>Created</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket) => (
            <tr key={ticket._id}>
              <td>
                <Link to={`/tickets/${ticket._id}`}>{ticket.title}</Link>
              </td>
              <td>{ticket.category.replace('_', ' ')}</td>
              <td>
                <span className={`badge badge-${ticket.priority}`}>{ticket.priority}</span>
              </td>
              <td>
                <span className={`badge badge-${ticket.status}`}>
                  {ticket.status.replace('_', ' ')}
                </span>
              </td>
              {isAdmin && <td>{ticket.createdBy?.name || 'Unknown'}</td>}
              <td className="muted">{new Date(ticket.createdAt).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {pagination && pagination.totalPages > 1 && (
        <div className="space-between" style={{ marginTop: 12 }}>
          <span className="muted">
            Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
          </span>
          <div className="row">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={pagination.page <= 1}
              onClick={() => onPageChange(pagination.page - 1)}
            >
              Previous
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => onPageChange(pagination.page + 1)}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

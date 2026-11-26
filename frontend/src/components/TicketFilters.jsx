export default function TicketFilters({ filters, users = [], isAdmin, onChange }) {
  function updateField(key, value) {
    onChange({ ...filters, [key]: value, page: 1 });
  }

  return (
    <div className="card">
      <div className="filters-grid">
        <div>
          <label className="muted">Search</label>
          <input
            placeholder="Title or description..."
            value={filters.search}
            onChange={(e) => updateField('search', e.target.value)}
          />
        </div>

        <div>
          <label className="muted">Status</label>
          <select value={filters.status} onChange={(e) => updateField('status', e.target.value)}>
            <option value="">All statuses</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
        </div>

        <div>
          <label className="muted">Priority</label>
          <select
            value={filters.priority}
            onChange={(e) => updateField('priority', e.target.value)}
          >
            <option value="">All priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>

        <div>
          <label className="muted">Category</label>
          <select
            value={filters.category}
            onChange={(e) => updateField('category', e.target.value)}
          >
            <option value="">All categories</option>
            <option value="technical">Technical</option>
            <option value="bug">Bug</option>
            <option value="account">Account</option>
            <option value="billing">Billing</option>
            <option value="feature_request">Feature Request</option>
            <option value="other">Other</option>
          </select>
        </div>

        {isAdmin && (
          <div>
            <label className="muted">User</label>
            <select
              value={filters.createdBy}
              onChange={(e) => updateField('createdBy', e.target.value)}
            >
              <option value="">All users</option>
              {users.map((u) => (
                <option key={u._id} value={u._id}>
                  {u.name} ({u.role})
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="muted">Sort</label>
          <select
            value={filters.sortOrder}
            onChange={(e) => updateField('sortOrder', e.target.value)}
          >
            <option value="desc">Newest first</option>
            <option value="asc">Oldest first</option>
          </select>
        </div>
      </div>
    </div>
  );
}

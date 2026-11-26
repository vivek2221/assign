export default function StatsCards({ stats }) {
  if (!stats) return null;

  return (
    <div className="stats-grid">
      <div className="stat-card">
        <div className="stat-label">Total Tickets</div>
        <div className="stat-value">{stats.total}</div>
      </div>
      <div className="stat-card">
        <div className="stat-label">Open</div>
        <div className="stat-value">{stats.byStatus?.open ?? 0}</div>
      </div>
      <div className="stat-card">
        <div className="stat-label">In Progress</div>
        <div className="stat-value">{stats.byStatus?.in_progress ?? 0}</div>
      </div>
      <div className="stat-card">
        <div className="stat-label">Resolved</div>
        <div className="stat-value">{stats.byStatus?.resolved ?? 0}</div>
      </div>
    </div>
  );
}

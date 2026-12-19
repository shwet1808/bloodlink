export function StatCard({ title, value, icon, iconBg, trend, trendLabel }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${iconBg}`}>
        <i className={`bi ${icon}`}></i>
      </div>
      <div className="stat-content">
        <div className="stat-value">{value}</div>
        <div className="stat-label">{title}</div>
        {trend !== undefined && (
          <div className={`mt-1 small fw-medium ${trend >= 0 ? 'text-success' : 'text-danger'}`}>
            <i className={`bi ${trend >= 0 ? 'bi-arrow-up-right' : 'bi-arrow-down-right'}`}></i>
            <span className="ms-1">{Math.abs(trend)}%</span>
            {trendLabel && <span className="text-muted ms-1">{trendLabel}</span>}
          </div>
        )}
      </div>
    </div>
  );
}
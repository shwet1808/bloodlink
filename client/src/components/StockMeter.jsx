export function StockMeter({ units, max = 20, label, showLabel = true }) {
  const percentage = Math.min((units / max) * 100, 100);
  let colorClass = 'bg-danger';
  if (percentage >= 50) colorClass = 'bg-success';
  else if (percentage >= 25) colorClass = 'bg-warning';

  return (
    <div className="stock-meter">
      {showLabel && label && <div className="d-flex justify-content-between mb-1"><small className="fw-medium">{label}</small><small className="text-muted">{units} units</small></div>}
      <div className="progress" style={{ height: 10, borderRadius: 5 }}>
        <div className={`progress-bar ${colorClass}`} role="progressbar" style={{ width: `${percentage}%` }} aria-valuenow={percentage} aria-valuemin={0} aria-valuemax={100}></div>
      </div>
    </div>
  );
}
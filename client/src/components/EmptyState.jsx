import { Button } from 'react-bootstrap';

export function EmptyState({ icon, title, description, actionLabel, onAction, className }) {
  return (
    <div className={`empty-state ${className || ''}`}>
      <i className={`bi ${icon} text-muted`}></i>
      <h4>{title}</h4>
      <p className="text-muted">{description}</p>
      {actionLabel && onAction && (
        <Button variant="primary" className="mt-2" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
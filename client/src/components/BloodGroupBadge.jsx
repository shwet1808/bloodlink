const bloodGroupColors = {
  'A+': 'bg-crimson',
  'A-': 'bg-crimson-light text-crimson',
  'B+': 'bg-teal',
  'B-': 'bg-teal-light text-teal',
  'AB+': 'bg-warning text-dark',
  'AB-': 'bg-warning-subtle text-warning-emphasis',
  'O+': 'bg-success',
  'O-': 'bg-success-subtle text-success-emphasis'
};

export function BloodGroupBadge({ bloodGroup, size = 'md' }) {
  const className = bloodGroupColors[bloodGroup] || 'bg-muted';
  const sizeClasses = {
    sm: 'px-2 py-1 fs-6',
    md: 'px-3 py-1',
    lg: 'px-4 py-2 fs-5'
  };
  return (
    <span className={`badge ${className} ${sizeClasses[size]} fw-semibold`}>
      {bloodGroup}
    </span>
  );
}
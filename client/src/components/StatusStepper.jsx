const steps = [
  { key: 'Pending', label: 'Pending', icon: 'bi-hourglass-split' },
  { key: 'Approved', label: 'Approved', icon: 'bi-check-circle-fill' },
  { key: 'Rejected', label: 'Rejected', icon: 'bi-x-circle-fill' }
];

export function StatusStepper({ currentStatus, showLabels = true }) {
  const currentIndex = steps.findIndex(s => s.key === currentStatus);

  return (
    <div className="d-flex align-items-center gap-0">
      {steps.map((step, index) => {
        const isActive = index <= currentIndex && currentStatus !== 'Rejected';
        const isRejected = currentStatus === 'Rejected' && index === 2;
        const isCompleted = index < currentIndex && currentStatus !== 'Rejected';

        return (
          <React.Fragment key={step.key}>
            <div className="d-flex flex-column align-items-center">
              <div className={`step-icon rounded-circle d-flex align-items-center justify-content-center ${isActive || isCompleted ? 'bg-crimson text-white' : 'bg-muted-light text-muted'} ${isRejected ? 'bg-danger text-white' : ''}`}
                style={{ width: 36, height: 36 }}>
                <i className={`bi ${step.icon} ${isActive || isCompleted ? 'text-white' : ''}`}></i>
              </div>
              {showLabels && <small className={`mt-1 fw-medium ${isActive || isCompleted ? 'text-crimson' : 'text-muted'} ${isRejected ? 'text-danger' : ''}`}>{step.label}</small>}
            </div>
            {index < steps.length - 1 && (
              <div className={`step-connector flex-grow-1 mx-2 ${isCompleted ? 'bg-crimson' : 'bg-muted-light'}`} style={{ height: 3 }} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
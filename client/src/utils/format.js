export function formatDate(dateString) {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

export function formatDateTime(dateString) {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function getEligibility(lastDonationDate) {
  if (!lastDonationDate) return { eligible: true, daysSince: null, label: 'Never donated', variant: 'success' };
  const last = new Date(lastDonationDate);
  const now = new Date();
  const diffDays = Math.floor((now - last) / (1000 * 60 * 60 * 24));
  const eligible = diffDays >= 90;
  return {
    eligible,
    daysSince: diffDays,
    label: eligible ? 'Eligible to donate' : `Next eligible in ${90 - diffDays} days`,
    variant: eligible ? 'success' : 'warning'
  };
}

export function generateRequestSummary(request) {
  const lines = [
    'HEMOLINK - BLOOD REQUEST SUMMARY',
    '================================',
    `Request ID: ${request.request_id}`,
    `Patient: ${request.patient_name}`,
    `Blood Group: ${request.blood_group}`,
    `Units Needed: ${request.units_needed}`,
    `Hospital: ${request.hospital_name}`,
    `City: ${request.city}`,
    `Required By: ${formatDate(request.required_date)}`,
    `Status: ${request.status}`,
    `Created: ${formatDateTime(request.created_at || request.request_id)}`,
    '================================',
    'Thank you for using HemoLink!'
  ];
  return lines.join('\n');
}

export function copyToClipboard(text) {
  return navigator.clipboard.writeText(text);
}

export function printContent(content) {
  const printWindow = window.open('', '_blank');
  printWindow.document.write(`
    <html>
      <head>
        <title>Print</title>
        <style>
          body { font-family: monospace; padding: 2rem; }
          pre { white-space: pre-wrap; }
        </style>
      </head>
      <body><pre>${content}</pre></body>
    </html>
  `);
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
}

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
export const CITIES = ['Delhi', 'Mumbai', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad', 'Pune', 'Ahmedabad'];
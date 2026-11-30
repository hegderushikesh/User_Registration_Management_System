const VARIANT_CLASS_MAP = {
  success: 'badge-success',
  error: 'badge-error',
  warning: 'badge-warning',
  neutral: 'badge-neutral',
};

function StatusBadge({ label, variant = 'neutral' }) {
  const variantClass = VARIANT_CLASS_MAP[variant] || VARIANT_CLASS_MAP.neutral;
  return <span className={`status-badge ${variantClass}`}>{label}</span>;
}

export default StatusBadge;

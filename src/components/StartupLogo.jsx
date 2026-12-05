export function StartupLogo({ name, color = '#1E40AF', size = 42 }) {
  const initials = String(name || 'SC')
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  return (
    <div
      className="startup-logo"
      style={{
        backgroundColor: color,
        width: `${size}px`,
        height: `${size}px`,
        fontSize: size >= 40 ? '14px' : '12px',
      }}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
}

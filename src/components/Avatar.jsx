export function Avatar({ initials = 'AG', size = 'md', bgColor = '#236B57' }) {
  return (
    <span
      className={`avatar avatar--${size}`}
      style={{ backgroundColor: bgColor }}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}

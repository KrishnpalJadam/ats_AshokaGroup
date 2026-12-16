export function BrandLogo({ variant = 'light', compact = false }) {
  const accentColor = variant === 'light' ? '#E2F3EA' : '#236B57';
  const primaryColor = variant === 'light' ? '#FFFFFF' : '#172B40';

  return (
    <div className={`brand-logo brand-logo--${variant}`}>
      <span className="brand-logo__mark" aria-hidden="true">
        <svg width="34" height="34" viewBox="0 0 36 36" fill="none">
          <path
            d="M16.2 4.5C17 2.9 19 2.9 19.8 4.5L31.4 28.1C32.1 29.5 31.1 31.2 29.5 31.2H24.6C23.8 31.2 23 30.7 22.7 30L18 19.6L13.3 30C13 30.7 12.2 31.2 11.4 31.2H6.5C4.9 31.2 3.9 29.5 4.6 28.1L16.2 4.5Z"
            fill={accentColor}
          />
          <path
            d="M11.8 22.8H24.2L22.3 26.8H13.7L11.8 22.8Z"
            fill={primaryColor}
          />
        </svg>
      </span>
      {!compact && (
        <span className="brand-logo__text">
          <span className="brand-logo__name">Ashoka Group</span>
          <span className="brand-logo__tagline">Grow Together</span>
        </span>
      )}
    </div>
  );
}

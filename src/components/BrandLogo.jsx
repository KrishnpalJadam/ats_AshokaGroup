export function BrandLogo({ variant = 'light', compact = false }) {
  const accentColor = variant === 'light' ? '#E2F3EA' : '#236B57';
  const primaryColor = variant === 'light' ? '#FFFFFF' : '#172B40';

  return (
    <div className="brand-logo">
      <img src="/assets/logo.jpeg" alt="" />
    </div>
  );
}

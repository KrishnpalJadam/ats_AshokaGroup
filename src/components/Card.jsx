export function Card({
  title,
  subtitle,
  icon = null,
  headerAction = null,
  noPadding = false,
  className = '',
  children,
}) {
  const hasHeader = Boolean(title || subtitle || icon || headerAction);

  return (
    <section className={`card ${className}`.trim()}>
      {hasHeader && (
        <header className="card__header">
          <div className="card__title-group">
            {icon && <span className="card__icon">{icon}</span>}
            <div>
              {title && <h2 className="card__title">{title}</h2>}
              {subtitle && <p className="card__subtitle">{subtitle}</p>}
            </div>
          </div>
          {headerAction && <div>{headerAction}</div>}
        </header>
      )}
      <div className={`card__body ${noPadding ? 'card__body--flush' : ''}`.trim()}>{children}</div>
    </section>
  );
}

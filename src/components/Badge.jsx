export function Badge({ tone = 'neutral', className = '', style, children }) {
  return (
    <span className={`badge badge--${tone} ${className}`.trim()} style={style}>
      {children}
    </span>
  );
}

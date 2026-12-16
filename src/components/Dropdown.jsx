import { useEffect, useRef, useState } from 'react';

export function Dropdown({ align = 'right', trigger, children }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const close = () => setOpen(false);
  const toggle = () => setOpen((prev) => !prev);

  return (
    <div className="dropdown" ref={containerRef}>
      {typeof trigger === 'function' ? trigger({ open, toggle, close }) : trigger}
      {open && (
        <div className={`dropdown__menu dropdown__menu--${align}`} role="menu">
          {typeof children === 'function' ? children({ close }) : children}
        </div>
      )}
    </div>
  );
}

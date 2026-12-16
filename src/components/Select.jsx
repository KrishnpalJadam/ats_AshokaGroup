import { useId } from 'react';

export function Select({
  label,
  id,
  required = false,
  options = [],
  error = '',
  helperText = '',
  className = '',
  ...rest
}) {
  const generatedId = useId();
  const selectId = id || generatedId;

  return (
    <div className="field">
      {label && (
        <label htmlFor={selectId} className="field__label">
          <span>{label}</span>
          {required && (
            <span className="field__required" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <select
        id={selectId}
        className={`field__input field__select ${error ? 'field__input--error' : ''} ${className}`.trim()}
        {...rest}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} disabled={opt.disabled}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <span className="field__error">{error}</span>}
      {!error && helperText && <span className="field__helper">{helperText}</span>}
    </div>
  );
}

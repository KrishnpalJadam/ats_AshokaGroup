import { Eye, EyeOff } from 'lucide-react';
import { useId, useState } from 'react';

export function Input({
  label,
  id,
  type = 'text',
  required = false,
  leftIcon = null,
  error = '',
  helperText = '',
  className = '',
  ...rest
}) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === 'password';
  const resolvedType = isPassword && showPassword ? 'text' : type;

  const inputClasses = [
    'field__input',
    leftIcon ? 'field__input--with-left-icon' : '',
    isPassword ? 'field__input--with-right-action' : '',
    error ? 'field__input--error' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="field">
      {label && (
        <label htmlFor={inputId} className="field__label">
          <span>{label}</span>
          {required && (
            <span className="field__required" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <div className="field__control">
        {leftIcon && (
          <span className="field__icon-left" aria-hidden="true">
            {leftIcon}
          </span>
        )}
        <input id={inputId} type={resolvedType} className={inputClasses} {...rest} />
        {isPassword && (
          <button
            type="button"
            className="field__toggle"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>
      {error && <span className="field__error">{error}</span>}
      {!error && helperText && <span className="field__helper">{helperText}</span>}
    </div>
  );
}

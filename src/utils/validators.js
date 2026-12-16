const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email = '') {
  return EMAIL_REGEX.test(email.trim());
}

export function validateRequired(value, label = 'This field') {
  if (!value || !String(value).trim()) {
    return `${label} is required.`;
  }
  return '';
}

export function evaluatePasswordStrength(password = '') {
  return {
    minLength: password.length >= 8,
    hasUppercase: /[A-Z]/.test(password),
    hasNumber: /\d/.test(password),
    isValid: password.length >= 8 && /[A-Z]/.test(password) && /\d/.test(password),
  };
}

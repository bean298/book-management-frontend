const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^\+84[35789]\d{8}$/;

// Validate email
export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

// Validate phone
export function isValidPhone(phone: string): boolean {
  return PHONE_REGEX.test(phone);
}

// Validate empty
export function isNotEmpty(value: string): boolean {
  return value.trim().length > 0;
}

// Validate password
export function isValidPassword(value: string): boolean {
  return value.length >= 6 && value.length <= 72;
}

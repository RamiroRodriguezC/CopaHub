export const isValidEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export const isValidPhone = (phone) =>
  typeof phone === 'string' && /^\d{6,20}$/.test(phone.trim());

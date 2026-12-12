export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/[^0-9]/g, '');
  return digits.length >= 10 && digits.length <= 13;
}

export function isValidIndianPinCode(pin: string): boolean {
  return /^\d{6}$/.test(pin.trim());
}

export function validateDateRange(checkIn: string, checkOut: string): string | null {
  if (!checkIn || !checkOut) {
    return 'Please select both check-in and check-out dates.';
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = new Date(`${checkIn}T00:00:00`);
  const end = new Date(`${checkOut}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return 'Invalid date format.';
  }
  if (start < today) {
    return 'Check-in date cannot be in the past.';
  }
  if (end <= start) {
    return 'Check-out date must be at least one night after check-in.';
  }
  return null;
}

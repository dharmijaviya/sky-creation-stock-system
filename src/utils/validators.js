export function isRequired(value) {
  return String(value || '').trim().length > 0;
}

export function isPositiveNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) && number >= 0;
}

export function isUniqueCode(value, existingValues = []) {
  return !existingValues.includes(String(value || '').trim());
}

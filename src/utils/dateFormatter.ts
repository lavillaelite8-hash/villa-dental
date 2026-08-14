/**
 * Centralized Date Formatting Utility
 * Standardizes date presentation across the application to Day / Month / Year (يوم / شهر / سنة)
 */

export function formatDateDMY(dateStr?: string | null): string {
  if (!dateStr) return '';
  const trimmed = dateStr.trim();

  // If already in DD/MM/YYYY or DD-MM-YYYY format
  if (/^\d{1,2}[/-]\d{1,2}[/-]\d{4}$/.test(trimmed)) {
    return trimmed.replace(/-/g, '/');
  }

  // If in YYYY-MM-DD or YYYY/MM/DD format
  const parts = trimmed.split(/[-/T ]/);
  if (parts.length >= 3 && parts[0].length === 4) {
    const year = parts[0];
    const month = parts[1].padStart(2, '0');
    const day = parts[2].padStart(2, '0');
    return `${day}/${month}/${year}`;
  }

  // Fallback to JS Date parse
  try {
    const d = new Date(trimmed);
    if (isNaN(d.getTime())) return trimmed;
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  } catch {
    return trimmed;
  }
}

/**
 * Returns formatted Arabic Day Month Year (e.g. الخميس، 13 أغسطس 2026)
 */
export function formatDateArabic(dateStr?: string | null): string {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('ar-EG', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  } catch {
    return dateStr;
  }
}

/**
 * Returns formatted short Arabic Day Month Year (e.g. 13 أغسطس 2026)
 */
export function formatDateShortArabic(dateStr?: string | null): string {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('ar-EG', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  } catch {
    return dateStr;
  }
}

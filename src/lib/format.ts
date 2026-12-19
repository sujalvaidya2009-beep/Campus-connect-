const DATE_FORMATTER = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const DATE_TIME_FORMATTER = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

const TIME_FORMATTER = new Intl.DateTimeFormat('en-IN', {
  hour: 'numeric',
  minute: '2-digit',
});

export function parseDate(value?: string): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatEventDate(startAt?: string): string {
  const start = parseDate(startAt);
  if (!start) {
    // PLACEHOLDER
    return 'Date to be announced';
  }
  return DATE_FORMATTER.format(start);
}

export function formatEventDateTime(startAt?: string, endAt?: string): string {
  const start = parseDate(startAt);
  if (!start) {
    // PLACEHOLDER
    return 'Date to be announced';
  }

  const end = parseDate(endAt);
  if (!end) {
    return DATE_TIME_FORMATTER.format(start);
  }

  const sameDay =
    start.getFullYear() === end.getFullYear() &&
    start.getMonth() === end.getMonth() &&
    start.getDate() === end.getDate();

  if (sameDay) {
    return `${DATE_TIME_FORMATTER.format(start)} – ${TIME_FORMATTER.format(end)}`;
  }

  return `${DATE_TIME_FORMATTER.format(start)} – ${DATE_TIME_FORMATTER.format(end)}`;
}

export function formatVenue(venue?: string): string {
  const trimmed = venue?.trim();
  // PLACEHOLDER
  return trimmed && trimmed.length > 0 ? trimmed : 'Venue to be announced';
}

export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '?';
  const first = words[0];
  if (!first) return '?';
  if (words.length === 1) {
    return first.slice(0, Math.min(3, first.length)).toUpperCase();
  }
  const second = words[1] ?? '';
  return `${first.charAt(0)}${second.charAt(0)}`.toUpperCase();
}

export function isValidExternalUrl(url?: string): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

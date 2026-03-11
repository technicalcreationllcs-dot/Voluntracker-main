/**
 * src/utils/validation.ts
 *
 * Client-side input validation and sanitization.
 * Defense-in-depth: Firestore rules are the real enforcement layer,
 * but we validate here too for fast UX feedback and to reduce
 * malformed writes reaching the database at all.
 */

// ── Sanitize ────────────────────────────────────────────────────
/** Strip HTML tags and trim whitespace — prevents XSS in rendered text */
export function sanitizeText(input: string): string {
  return input
    .replace(/<[^>]*>/g, '')        // strip HTML tags
    .replace(/[<>&"'`]/g, '')       // strip remaining dangerous chars
    .trim()
    .slice(0, 500);                 // hard cap
}

/** Sanitize a name field — letters, spaces, hyphens, apostrophes only */
export function sanitizeName(input: string): string {
  return input
    .replace(/[^a-zA-Z\s\-'.]/g, '')
    .trim()
    .slice(0, 100);
}

// ── Validate ────────────────────────────────────────────────────
export interface ValidationResult {
  valid:   boolean;
  errors:  string[];
}

export function validateSubmissionInput(data: {
  description:     string;
  hours:           number | string;
  supervisorName:  string;
  supervisorEmail: string;
}): ValidationResult {
  const errors: string[] = [];
  const hours = typeof data.hours === 'string' ? parseFloat(data.hours) : data.hours;

  if (!data.description?.trim()) {
    errors.push('Description is required.');
  } else if (data.description.trim().length < 5) {
    errors.push('Description must be at least 5 characters.');
  } else if (data.description.trim().length > 500) {
    errors.push('Description must be under 500 characters.');
  }

  if (isNaN(hours) || hours <= 0) {
    errors.push('Hours must be a positive number.');
  } else if (hours > 24) {
    errors.push('Cannot log more than 24 hours per session.');
  } else if (hours !== Math.round(hours * 4) / 4) {
    // allow quarter-hour increments (0.25, 0.5, etc.)
    errors.push('Hours must be in 0.25 increments (e.g. 1, 1.5, 2.25).');
  }

  if (!data.supervisorName?.trim()) {
    errors.push('Supervisor name is required.');
  } else if (data.supervisorName.trim().length > 100) {
    errors.push('Supervisor name must be under 100 characters.');
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!data.supervisorEmail?.trim()) {
    errors.push('Supervisor email is required.');
  } else if (!emailRegex.test(data.supervisorEmail.trim())) {
    errors.push('Enter a valid supervisor email address.');
  }

  return { valid: errors.length === 0, errors };
}

export function validateGoalHours(hours: number | string): ValidationResult {
  const n = typeof hours === 'string' ? parseFloat(hours) : hours;
  const errors: string[] = [];
  if (isNaN(n) || n < 0)     errors.push('Goal must be a positive number.');
  if (n > 10000)              errors.push('Goal cannot exceed 10,000 hours.');
  if (n !== Math.floor(n))    errors.push('Goal must be a whole number.');
  return { valid: errors.length === 0, errors };
}

// ── Safe logger ─────────────────────────────────────────────────
/** Never log tokens, emails, or user data to console in production */
export function safeLog(label: string, data?: Record<string, unknown>) {
  if (__DEV__) {
    // Scrub sensitive fields before logging
    const safe = data ? Object.fromEntries(
      Object.entries(data).filter(([k]) =>
        !['email', 'token', 'password', 'secret', 'apiKey', 'uid'].includes(k.toLowerCase())
      )
    ) : undefined;
    console.log(`[Voluntracker] ${label}`, safe ?? '');
  }
  // In production: logs are silent (integrate a proper logging service with PII controls)
}

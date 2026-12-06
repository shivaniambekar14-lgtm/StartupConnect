/**
 * Contact Discovery verification rules, syntax validation, and metrics aggregation.
 *
 * Core integrity principles:
 * 1. Never fabricate or auto-guess founder email addresses.
 * 2. Never mark an inferred or guessed email as verified (Publicly Listed or Deliverability Verified).
 * 3. Every recorded contact finding requires a credible source URL and last-researched date.
 * 4. All dashboard metrics are computed strictly from actual stored records.
 */

export const CONTACT_STATUSES = [
  {
    value: 'publicly_listed',
    label: 'Publicly Listed',
    description: 'Email is explicitly published on an official or credible public source.',
    badgeClass: 'badge badge-blue',
  },
  {
    value: 'inferred_unverified',
    label: 'Inferred – Unverified',
    description: 'Pattern-inferred by user research; never treated as verified.',
    badgeClass: 'badge badge-unverified',
  },
  {
    value: 'syntax_checked',
    label: 'Syntax Checked',
    description: 'Email format/domain syntax checked locally; deliverability not yet confirmed.',
    badgeClass: 'badge badge-indigo',
  },
  {
    value: 'deliverability_verified',
    label: 'Deliverability Verified',
    description: 'Non-inferred contact confirmed deliverable via documented external verification.',
    badgeClass: 'badge badge-verified',
  },
  {
    value: 'not_found',
    label: 'Not Found',
    description: 'Researched official sources; no public founder email address listed.',
    badgeClass: 'badge badge-neutral',
  },
];

export const RESEARCHED_STATUS_VALUES = CONTACT_STATUSES.map((s) => s.value);

export const CONTACT_STATUS_MAP = {
  unresearched: {
    value: 'unresearched',
    label: 'Unresearched',
    description: 'No contact research recorded yet.',
    badgeClass: 'badge badge-neutral',
  },
  ...Object.fromEntries(CONTACT_STATUSES.map((s) => [s.value, s])),
};

const EMAIL_SYNTAX_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

export function checkEmailSyntax(email) {
  const value = String(email || '').trim();
  if (!value) {
    return { valid: false, reason: 'Email address is empty.' };
  }
  if (value.includes('..')) {
    return { valid: false, reason: 'Email contains consecutive dots.' };
  }
  if (!EMAIL_SYNTAX_REGEX.test(value)) {
    return { valid: false, reason: 'Email format or domain TLD is invalid.' };
  }
  const [, domain] = value.split('@');
  const tld = domain.split('.').pop() || '';
  if (tld.length < 2) {
    return { valid: false, reason: 'Top-level domain must be at least 2 characters.' };
  }
  if (['example.com', 'example.org', 'test.com', 'invalid'].includes(domain.toLowerCase())) {
    return { valid: false, reason: 'Placeholder domain cannot be marked as a real contact.' };
  }
  return { valid: true, reason: 'Valid email syntax and domain format.' };
}

export function isValidHttpUrl(rawUrl) {
  const value = String(rawUrl || '').trim();
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Enforces integrity rules before saving a contact research record.
 * Guarantees inferred/guessed emails can never be marked verified.
 */
export function validateContactFinding({
  founderName,
  startupName,
  officialWebsite,
  email,
  sourceUrl,
  status,
  isInferred,
  notes,
  lastResearchedDate,
}) {
  if (!String(founderName || '').trim()) {
    return { ok: false, error: 'Founder name is required.' };
  }
  if (!String(startupName || '').trim()) {
    return { ok: false, error: 'Startup name is required.' };
  }
  if (officialWebsite && !isValidHttpUrl(officialWebsite)) {
    return { ok: false, error: 'Official website must be a valid http:// or https:// URL.' };
  }
  if (!RESEARCHED_STATUS_VALUES.includes(status)) {
    return { ok: false, error: 'Please select a valid contact research status.' };
  }

  const trimmedEmail = String(email || '').trim();
  const trimmedSource = String(sourceUrl || '').trim();
  const trimmedNotes = String(notes || '').trim();

  if (!trimmedSource || !isValidHttpUrl(trimmedSource)) {
    return {
      ok: false,
      error: 'A credible Source URL (https://...) is required for every contact research entry.',
    };
  }

  if (isInferred && (status === 'deliverability_verified' || status === 'publicly_listed')) {
    return {
      ok: false,
      error:
        'Inferred or guessed emails can never be marked as Publicly Listed or Deliverability Verified.',
    };
  }

  if (status === 'not_found') {
    if (trimmedEmail) {
      return {
        ok: false,
        error: 'Clear the email field when marking a contact as Not Found.',
      };
    }
  } else {
    const syntax = checkEmailSyntax(trimmedEmail);
    if (!syntax.valid) {
      return { ok: false, error: `Invalid email address: ${syntax.reason}` };
    }
  }

  if (status === 'deliverability_verified' && !trimmedNotes) {
    return {
      ok: false,
      error:
        'Add verification notes explaining how deliverability was confirmed externally before marking Deliverability Verified.',
    };
  }

  const dateVal = String(lastResearchedDate || '').trim();
  if (!dateVal) {
    return { ok: false, error: 'Last researched date is required.' };
  }

  return { ok: true };
}

/**
 * Sanitizes persisted contact records on read so corrupted/legacy storage
 * never violates the rule against marking inferred emails as verified.
 */
export function sanitizeContactRecord(record) {
  const isInferred = Boolean(record?.isInferred);
  let status = record?.status || 'unresearched';

  if (!CONTACT_STATUS_MAP[status]) {
    status = 'unresearched';
  }

  if (isInferred && (status === 'deliverability_verified' || status === 'publicly_listed')) {
    status = 'inferred_unverified';
  }

  if (status === 'not_found') {
    return {
      ...record,
      email: '',
      isInferred: false,
      status,
    };
  }

  return {
    ...record,
    isInferred,
    status,
  };
}

/**
 * Computes all Contact Research Dashboard metrics strictly from stored records.
 */
export function computeContactResearchMetrics(records = []) {
  const totalFounders = records.length;
  const researchedRecords = records.filter((r) => RESEARCHED_STATUS_VALUES.includes(r.status));
  const researchedCount = researchedRecords.length;
  const publiclyListedCount = records.filter((r) => r.status === 'publicly_listed').length;
  const inferredCount = records.filter((r) => r.status === 'inferred_unverified').length;
  const syntaxCheckedCount = records.filter((r) => r.status === 'syntax_checked').length;
  const awaitingVerificationCount = records.filter((r) =>
    ['publicly_listed', 'inferred_unverified', 'syntax_checked'].includes(r.status)
  ).length;
  const deliverabilityVerifiedCount = records.filter(
    (r) => r.status === 'deliverability_verified' && !r.isInferred
  ).length;
  const notFoundCount = records.filter((r) => r.status === 'not_found').length;
  const unresearchedCount = totalFounders - researchedCount;
  const completionPercentage =
    totalFounders > 0 ? Math.round((researchedCount / totalFounders) * 100) : 0;

  return {
    totalFounders,
    researchedCount,
    publiclyListedCount,
    inferredCount,
    syntaxCheckedCount,
    awaitingVerificationCount,
    deliverabilityVerifiedCount,
    notFoundCount,
    unresearchedCount,
    completionPercentage,
  };
}

export function deriveStartupContactSummary(startupId, contactRecords = []) {
  const matching = contactRecords.filter((r) => r.startupId === startupId);
  if (matching.length === 0) {
    return {
      contactResearchStatus: 'unresearched',
      lastResearchedDate: '',
      researchedFounders: 0,
      totalFounders: 0,
    };
  }

  const researched = matching.filter((r) => RESEARCHED_STATUS_VALUES.includes(r.status));
  const dates = researched
    .map((r) => r.lastResearchedDate)
    .filter(Boolean)
    .sort((a, b) => b.localeCompare(a));

  if (researched.length === 0) {
    return {
      contactResearchStatus: 'unresearched',
      lastResearchedDate: '',
      researchedFounders: 0,
      totalFounders: matching.length,
    };
  }

  const priority = [
    'deliverability_verified',
    'publicly_listed',
    'syntax_checked',
    'inferred_unverified',
    'not_found',
  ];

  const bestStatus =
    priority.find((status) => researched.some((r) => r.status === status)) || 'not_found';

  return {
    contactResearchStatus:
      researched.length < matching.length ? 'in_progress' : bestStatus,
    lastResearchedDate: dates[0] || '',
    researchedFounders: researched.length,
    totalFounders: matching.length,
  };
}

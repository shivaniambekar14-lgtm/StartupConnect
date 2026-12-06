import { sanitizeContactRecord } from '../utils/contactVerification.js';

/**
 * Persistence layer for StartupConnect V2.
 * Backed by browser localStorage under versioned keys with safe non-destructive migration.
 * Preserves all existing v1 user profiles, bookmarks, drafts, and outreach records.
 *
 * Security note: Never place API keys or backend service-role secrets in client code.
 */

const CURRENT_SCHEMA_VERSION = 2;

const STORAGE_KEYS = {
  schemaVersion: 'startupconnect_schema_version',
  profile: 'startupconnect_v1_profile',
  savedFounders: 'startupconnect_v1_saved_founders',
  savedStartups: 'startupconnect_v1_saved_startups',
  outreach: 'startupconnect_v1_outreach',
  contactRecords: 'startupconnect_v2_contact_records',
};

export const EMPTY_PROFILE = {
  fullName: '',
  email: '',
  emailVerifiedForTest: false,
  education: '',
  graduationYear: '',
  locationPreference: '',
  skills: [],
  interests: [],
  projects: '',
  experience: '',
  portfolioUrl: '',
  linkedinUrl: '',
  cvFileName: '',
  cvLastImportedAt: '',
};

/**
 * Optional demo profile strictly for interview/demonstration convenience
 * when explicitly triggered by the user. Never loaded without user action.
 */
export const DEMO_PROFILE = {
  fullName: 'Aarav Sharma',
  email: 'aarav.sharma.demo@example.com',
  emailVerifiedForTest: true,
  education: 'B.Tech in Computer Science & Engineering, NIT Trichy',
  graduationYear: '2026',
  locationPreference: 'Bengaluru',
  skills: ['React', 'JavaScript', 'Node.js', 'Python', 'APIs', 'PostgreSQL'],
  interests: ['Fintech', 'Developer Tools', 'AI', 'SaaS'],
  projects:
    'Built a UPI expense reconciler using Node.js and PostgreSQL; created an open-source REST API mock server in JavaScript.',
  experience:
    'Software Engineering Intern at a 15-person B2B SaaS team (built React dashboard components and webhook integrations).',
  portfolioUrl: 'https://github.com/aarav-demo',
  linkedinUrl: 'https://www.linkedin.com/in/aarav-sharma-demo',
  cvFileName: '',
  cvLastImportedAt: '',
};

function safeRead(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function normalizeOutreachRecord(record) {
  if (!record || typeof record !== 'object') return null;
  const now = new Date().toISOString();
  return {
    id: record.id || `outreach_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    startupId: record.startupId || '',
    startupName: record.startupName || 'Startup',
    founderId: record.founderId || '',
    founderName: record.founderName || 'Team',
    founderRole: record.founderRole || '',
    angle: record.angle || 'internship',
    subject: record.subject || '',
    body: record.body || '',
    customHook: record.customHook || '',
    notes: record.notes || '',
    status: ['draft', 'test-sent', 'contacted', 'replied'].includes(record.status)
      ? record.status
      : 'draft',
    createdAt: record.createdAt || record.updatedAt || now,
    updatedAt: record.updatedAt || now,
  };
}

export function createBaseContactRecord(founder) {
  return {
    id: founder.id,
    founderId: founder.id,
    founderName: founder.name,
    role: founder.role || 'Founder',
    startupId: founder.startupId,
    startupName: founder.startupName,
    officialWebsite: founder.startupWebsite || '',
    contactPageUrl: founder.startupContactPageUrl || '',
    profileUrl: founder.profileUrl || '',
    email: '',
    sourceUrl: founder.sourceUrl || '',
    sourceLabel: founder.sourceLabel || 'Official Source',
    status: 'unresearched',
    isInferred: false,
    notes: '',
    lastResearchedDate: '',
    isCustom: false,
    updatedAt: '',
  };
}

/**
 * Safely migrates v1 localStorage data to v2 schema without deleting or overwriting
 * user profiles, bookmarks, drafts, or outreach records.
 */
export function migrateStorageIfNeeded() {
  const versionRaw = safeRead(STORAGE_KEYS.schemaVersion, 1);
  const currentVersion = Number(versionRaw) || 1;
  if (currentVersion >= CURRENT_SCHEMA_VERSION) {
    return { migrated: false, version: currentVersion };
  }

  // Non-destructively normalize v1 profile if present
  const existingProfile = safeRead(STORAGE_KEYS.profile, null);
  if (existingProfile && typeof existingProfile === 'object') {
    safeWrite(STORAGE_KEYS.profile, {
      ...EMPTY_PROFILE,
      ...existingProfile,
      skills: Array.isArray(existingProfile.skills) ? existingProfile.skills : [],
      interests: Array.isArray(existingProfile.interests) ? existingProfile.interests : [],
    });
  }

  // Non-destructively normalize v1 outreach records if present
  const existingOutreach = safeRead(STORAGE_KEYS.outreach, null);
  if (Array.isArray(existingOutreach)) {
    const normalized = existingOutreach.map(normalizeOutreachRecord).filter(Boolean);
    safeWrite(STORAGE_KEYS.outreach, normalized);
  }

  // Ensure saved founder & startup arrays remain valid arrays
  const existingSavedFounders = safeRead(STORAGE_KEYS.savedFounders, null);
  if (existingSavedFounders !== null && !Array.isArray(existingSavedFounders)) {
    safeWrite(STORAGE_KEYS.savedFounders, []);
  }

  const existingSavedStartups = safeRead(STORAGE_KEYS.savedStartups, null);
  if (existingSavedStartups !== null && !Array.isArray(existingSavedStartups)) {
    safeWrite(STORAGE_KEYS.savedStartups, []);
  }

  safeWrite(STORAGE_KEYS.schemaVersion, CURRENT_SCHEMA_VERSION);
  return { migrated: true, fromVersion: currentVersion, version: CURRENT_SCHEMA_VERSION };
}

export const storageService = {
  migrate() {
    return migrateStorageIfNeeded();
  },

  getProfile() {
    const stored = safeRead(STORAGE_KEYS.profile, null);
    if (!stored || typeof stored !== 'object') {
      return { ...EMPTY_PROFILE };
    }
    return {
      ...EMPTY_PROFILE,
      ...stored,
      skills: Array.isArray(stored.skills) ? stored.skills : [],
      interests: Array.isArray(stored.interests) ? stored.interests : [],
    };
  },

  saveProfile(profile) {
    const normalized = {
      ...EMPTY_PROFILE,
      ...profile,
      skills: Array.isArray(profile.skills) ? profile.skills : [],
      interests: Array.isArray(profile.interests) ? profile.interests : [],
    };
    safeWrite(STORAGE_KEYS.profile, normalized);
    return normalized;
  },

  clearProfile() {
    safeWrite(STORAGE_KEYS.profile, EMPTY_PROFILE);
    return { ...EMPTY_PROFILE };
  },

  getSavedFounders() {
    const list = safeRead(STORAGE_KEYS.savedFounders, []);
    return Array.isArray(list) ? list : [];
  },

  saveSavedFounders(ids) {
    safeWrite(STORAGE_KEYS.savedFounders, ids);
    return ids;
  },

  getSavedStartups() {
    const list = safeRead(STORAGE_KEYS.savedStartups, []);
    return Array.isArray(list) ? list : [];
  },

  saveSavedStartups(ids) {
    safeWrite(STORAGE_KEYS.savedStartups, ids);
    return ids;
  },

  getOutreachRecords() {
    const records = safeRead(STORAGE_KEYS.outreach, []);
    if (!Array.isArray(records)) return [];
    return records.map(normalizeOutreachRecord).filter(Boolean);
  },

  saveOutreachRecords(records) {
    const normalized = (Array.isArray(records) ? records : [])
      .map(normalizeOutreachRecord)
      .filter(Boolean);
    safeWrite(STORAGE_KEYS.outreach, normalized);
    return normalized;
  },

  /**
   * Loads stored contact research records and merges them cleanly with curated founders
   * without overwriting user research notes, emails, statuses, or custom entries.
   */
  getContactRecords(baseFounders = []) {
    const stored = safeRead(STORAGE_KEYS.contactRecords, null);
    const storedList = Array.isArray(stored) ? stored : [];
    const storedById = new Map(storedList.map((item) => [item.id, sanitizeContactRecord(item)]));

    const mergedCurated = baseFounders.map((founder) => {
      const defaults = createBaseContactRecord(founder);
      const existing = storedById.get(founder.id);
      if (!existing) return defaults;
      return sanitizeContactRecord({
        ...defaults,
        ...existing,
        // Keep curated reference URLs up to date if user left them blank
        officialWebsite: existing.officialWebsite || defaults.officialWebsite,
        contactPageUrl: existing.contactPageUrl || defaults.contactPageUrl,
        profileUrl: existing.profileUrl || defaults.profileUrl,
      });
    });

    const curatedIds = new Set(baseFounders.map((f) => f.id));
    const customRecords = storedList
      .filter((item) => !curatedIds.has(item.id))
      .map((item) => sanitizeContactRecord({ ...item, isCustom: true }));

    return [...customRecords, ...mergedCurated];
  },

  saveContactRecords(records) {
    const sanitized = (Array.isArray(records) ? records : []).map((r) =>
      sanitizeContactRecord(r)
    );
    safeWrite(STORAGE_KEYS.contactRecords, sanitized);
    return sanitized;
  },
};

export const DATA_PROVIDER_INFO = {
  mode: 'localStorage',
  schemaVersion: CURRENT_SCHEMA_VERSION,
  supabaseReady: true,
};

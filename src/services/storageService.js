/**
 * Persistence layer for StartupConnect.
 * Currently backed by browser localStorage under versioned keys.
 * Structured as an async-friendly repository contract so a future Supabase adapter
 * can replace localStorage reads/writes without modifying UI pages.
 *
 * Security note: Never place API keys or Supabase service-role secrets in client code.
 */

const STORAGE_KEYS = {
  profile: 'startupconnect_v1_profile',
  savedFounders: 'startupconnect_v1_saved_founders',
  savedStartups: 'startupconnect_v1_saved_startups',
  outreach: 'startupconnect_v1_outreach',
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

export const storageService = {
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
    return Array.isArray(records) ? records : [];
  },

  saveOutreachRecords(records) {
    safeWrite(STORAGE_KEYS.outreach, records);
    return records;
  },
};

/**
 * Future Supabase schema reference (ready for backend swap):
 * - profiles (id, full_name, email, education, graduation_year, skills[], interests[], projects, experience)
 * - saved_founders (user_id, founder_id, created_at)
 * - saved_startups (user_id, startup_id, created_at)
 * - outreach_records (id, user_id, startup_id, founder_id, subject, body, status, notes, updated_at)
 */
export const DATA_PROVIDER_INFO = {
  mode: 'localStorage',
  supabaseReady: true,
};

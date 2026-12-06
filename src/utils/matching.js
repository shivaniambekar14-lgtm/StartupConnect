/**
 * Transparent weighted rule-based matching engine.
 * Scores startups against user skills (45%), interests (25%),
 * projects/experience relevance (20%), and education/location compatibility (10%).
 * Explicitly deterministic — not an AI/ML model.
 */

const SKILL_ALIASES = {
  js: ['javascript', 'node.js', 'react'],
  javascript: ['js', 'node.js', 'react', 'typescript'],
  ts: ['typescript', 'javascript'],
  typescript: ['ts', 'javascript'],
  postgres: ['postgresql', 'sql', 'databases'],
  postgresql: ['postgres', 'sql', 'databases'],
  mysql: ['sql', 'databases'],
  sql: ['databases', 'postgresql', 'analytics'],
  api: ['apis', 'rest api', 'backend'],
  apis: ['api', 'rest api', 'backend'],
  'rest api': ['apis', 'api', 'backend'],
  ml: ['machine learning', 'ai', 'pytorch'],
  'machine learning': ['ml', 'ai', 'pytorch', 'llms'],
  llm: ['llms', 'generative ai', 'nlp', 'ai'],
  llms: ['llm', 'generative ai', 'nlp', 'ai'],
  'generative ai': ['llms', 'llm', 'ai'],
  nlp: ['indic nlp', 'llms', 'ai'],
  ev: ['electric vehicles', 'battery', 'mobility'],
  'electric vehicles': ['ev', 'battery'],
  ecommerce: ['e-commerce', 'marketplace', 'quick commerce'],
  'e-commerce': ['ecommerce', 'marketplace'],
  qa: ['testing', 'cloud testing', 'selenium', 'playwright'],
  testing: ['qa', 'cloud testing', 'selenium', 'playwright'],
  ui: ['ui/ux', 'design', 'design systems'],
  ux: ['ui/ux', 'design', 'design systems'],
  'ui/ux': ['design', 'design systems'],
  node: ['node.js', 'backend'],
  'node.js': ['node', 'backend', 'javascript'],
  'react native': ['mobile', 'android', 'react'],
};

const NON_SKILL_INDUSTRY_TAGS = new Set([
  'fintech',
  'edtech',
  'healthtech',
  'e-commerce',
  'quick commerce',
  'spacetech',
  'b2b saas',
  'enterprise saas',
  'saas',
  'banking',
  'payments',
  'trading',
  'wealthtech',
  'investing',
  'marketplace',
  'scale',
  'climate',
  'learning',
  'healthcare',
  'logistics',
  'supply chain',
  'devtools',
  'developer tools',
]);

function normalizeToken(value) {
  return String(value || '')
    .toLowerCase()
    .trim();
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function tokenMatchesText(token, corpus) {
  const clean = normalizeToken(token);
  if (!clean || !corpus) return false;
  const escaped = escapeRegExp(clean);
  const regex = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i');
  return regex.test(corpus);
}

function expandSkillCandidates(skill) {
  const low = normalizeToken(skill);
  return Array.from(new Set([low, ...(SKILL_ALIASES[low] || [])]));
}

export function hasMatchingSignals(profile) {
  if (!profile) return false;
  return (
    (profile.skills && profile.skills.length > 0) ||
    (profile.interests && profile.interests.length > 0) ||
    Boolean(profile.projects && profile.projects.trim()) ||
    Boolean(profile.experience && profile.experience.trim()) ||
    Boolean(profile.education && profile.education.trim())
  );
}

export function calculateProfileCompleteness(profile) {
  if (!profile) return 0;
  const checks = [
    Boolean(profile.fullName?.trim()),
    Boolean(profile.email?.trim()),
    Boolean(profile.education?.trim()),
    Boolean(profile.graduationYear?.trim()),
    Array.isArray(profile.skills) && profile.skills.length > 0,
    Array.isArray(profile.interests) && profile.interests.length > 0,
    Boolean(profile.projects?.trim()),
    Boolean(profile.experience?.trim()),
  ];
  const completed = checks.filter(Boolean).length;
  return Math.round((completed / checks.length) * 100);
}

export function computeStartupMatch(startup, profile) {
  const startupSkillTags = (startup.tags || []).filter(
    (tag) => !NON_SKILL_INDUSTRY_TAGS.has(normalizeToken(tag))
  );

  if (!hasMatchingSignals(profile)) {
    return {
      score: 0,
      hasProfileSignal: false,
      matchedSkills: [],
      missingSkills: startupSkillTags.slice(0, 4),
      matchedInterests: [],
      matchedProjectTerms: [],
      educationMatch: false,
      locationMatch: false,
      reasons: ['Add skills, interests, or projects in My Profile to compute rule-based matches.'],
      improvementSuggestions: [
        'Add your core technical or product skills in My Profile.',
        'Specify sector interests and at least one project or internship description.',
      ],
      breakdown: {
        skills: { earned: 0, max: 45 },
        interests: { earned: 0, max: 25 },
        projects: { earned: 0, max: 20 },
        context: { earned: 0, max: 10 },
      },
    };
  }

  const startupCorpus = [
    startup.name,
    startup.industry,
    startup.category || '',
    startup.tagline,
    startup.description,
    ...(startup.tags || []),
    ...(startup.targetDomains || []),
  ]
    .join(' ')
    .toLowerCase();

  const startupTagsLower = (startup.tags || []).map(normalizeToken);
  const startupDomainsLower = (startup.targetDomains || []).map(normalizeToken);
  const startupTerms = Array.from(new Set([...startupTagsLower, ...startupDomainsLower]));

  // 1. Weighted Skills Match (45 pts max)
  const userSkills = (profile.skills || []).map((s) => s.trim()).filter(Boolean);
  const matchedSkills = userSkills.filter((skill) => {
    const candidates = expandSkillCandidates(skill);
    return candidates.some(
      (cand) =>
        startupTerms.some((term) => term === cand || tokenMatchesText(cand, term)) ||
        tokenMatchesText(cand, startupCorpus)
    );
  });

  let skillsScore = 0;
  if (userSkills.length > 0 && matchedSkills.length > 0) {
    const targetDenominator = Math.min(3, Math.max(userSkills.length, 2));
    const ratio = Math.min(1, matchedSkills.length / targetDenominator);
    skillsScore = Math.round(15 + ratio * 30);
  }

  // Missing skills from startup's stack/capability tags
  const projectAndExpText = `${profile.projects || ''} ${profile.experience || ''}`.toLowerCase();
  const userSkillExpanded = new Set(userSkills.flatMap((s) => expandSkillCandidates(s)));
  const missingSkills = (startupSkillTags.length > 0 ? startupSkillTags : startup.tags || [])
    .filter((tag) => {
      const lowTag = normalizeToken(tag);
      const inUserSkills =
        userSkillExpanded.has(lowTag) ||
        userSkills.some((s) => tokenMatchesText(s, lowTag) || tokenMatchesText(lowTag, s));
      const inProjects = tokenMatchesText(lowTag, projectAndExpText);
      return !inUserSkills && !inProjects;
    })
    .slice(0, 5);

  // 2. Interests & Sector Alignment (25 pts max)
  const userInterests = (profile.interests || []).map((i) => i.trim()).filter(Boolean);
  const matchedInterests = userInterests.filter((interest) => {
    const candidates = expandSkillCandidates(interest);
    return candidates.some(
      (cand) =>
        normalizeToken(startup.industry).includes(cand) ||
        cand.includes(normalizeToken(startup.industry)) ||
        tokenMatchesText(cand, startupCorpus)
    );
  });

  let interestsScore = 0;
  if (userInterests.length > 0 && matchedInterests.length > 0) {
    const ratio = Math.min(1, matchedInterests.length / Math.min(2, userInterests.length));
    interestsScore = Math.round(12 + ratio * 13);
  }

  // 3. Project / Experience Relevance (20 pts max)
  const matchedProjectTerms = projectAndExpText.trim()
    ? startupTerms.filter((term) => term.length >= 2 && tokenMatchesText(term, projectAndExpText))
    : [];
  const uniqueProjectTerms = Array.from(new Set(matchedProjectTerms));

  let projectsScore = 0;
  if (uniqueProjectTerms.length > 0) {
    projectsScore = Math.min(20, 8 + uniqueProjectTerms.length * 4);
  }

  // 4. Education & Location Compatibility (10 pts max)
  const eduText = normalizeToken(profile.education);
  const techEduKeywords = [
    'computer',
    'cs',
    'b.tech',
    'b.e',
    'm.tech',
    'bca',
    'mca',
    'engineering',
    'software',
    'data',
    'ai',
    'electronics',
    'mechanical',
    'aerospace',
  ];
  const bizEduKeywords = [
    'mba',
    'bba',
    'b.com',
    'economics',
    'finance',
    'management',
    'product',
    'design',
    'b.des',
  ];

  let educationMatch = false;
  if (eduText) {
    const isTechEdu = techEduKeywords.some((k) => tokenMatchesText(k, eduText));
    const isBizEdu = bizEduKeywords.some((k) => tokenMatchesText(k, eduText));
    if (
      isTechEdu ||
      (isBizEdu &&
        ['Fintech', 'Consumer & Commerce', 'EdTech', 'HealthTech'].includes(startup.industry))
    ) {
      educationMatch = true;
    }
  }

  const locPref = normalizeToken(profile.locationPreference);
  const locationMatch = Boolean(locPref && normalizeToken(startup.location).includes(locPref));

  let contextScore = 0;
  if (educationMatch) contextScore += 5;
  if (locationMatch) contextScore += 5;

  const totalScore = Math.min(100, skillsScore + interestsScore + projectsScore + contextScore);

  // Build transparent reasons for the recommendation
  const reasons = [];
  if (matchedSkills.length > 0) {
    reasons.push(`Matched ${matchedSkills.length} skill(s): ${matchedSkills.join(', ')}`);
  }
  if (matchedInterests.length > 0) {
    reasons.push(`Sector & interest alignment: ${matchedInterests.join(', ')}`);
  }
  if (uniqueProjectTerms.length > 0) {
    reasons.push(
      `Project & experience overlap: ${uniqueProjectTerms.slice(0, 4).join(', ')}`
    );
  }
  if (locationMatch) {
    reasons.push(`Preferred hub compatibility: ${startup.location}`);
  }
  if (educationMatch) {
    reasons.push(`Academic background aligns with ${startup.industry}`);
  }
  if (reasons.length === 0) {
    reasons.push('Limited overlap with your current listed skills, interests, or projects.');
  }

  // Build actionable suggestions to improve the student's profile
  const improvementSuggestions = [];
  if (missingSkills.length > 0) {
    improvementSuggestions.push(
      `Build or document hands-on familiarity with ${missingSkills.slice(0, 3).join(', ')} if relevant to your target role.`
    );
  }
  if (!profile.projects?.trim()) {
    improvementSuggestions.push(
      `Add a concrete project summary mentioning tools you actually built with (e.g., ${startupSkillTags.slice(0, 2).join(', ') || startup.industry}).`
    );
  } else if (uniqueProjectTerms.length === 0) {
    improvementSuggestions.push(
      `Highlight domain keywords from your real projects (such as ${startup.targetDomains.slice(0, 2).join(' or ')}) if applicable.`
    );
  }
  if (!profile.experience?.trim()) {
    improvementSuggestions.push(
      'Add any internship, lab, open-source, or hackathon experience to strengthen relevance scoring.'
    );
  }
  if (!profile.locationPreference?.trim()) {
    improvementSuggestions.push(
      `Set a preferred city (e.g., ${startup.location}) in My Profile to enable location compatibility scoring.`
    );
  }
  if (!profile.education?.trim()) {
    improvementSuggestions.push('Add your degree/institution in My Profile for academic fit scoring.');
  }
  if (improvementSuggestions.length === 0) {
    improvementSuggestions.push(
      `Your profile aligns well with ${startup.name}; tailor your outreach hook around one specific project.`
    );
  }

  return {
    score: totalScore,
    hasProfileSignal: true,
    matchedSkills,
    missingSkills,
    matchedInterests,
    matchedProjectTerms: uniqueProjectTerms,
    educationMatch,
    locationMatch,
    reasons,
    improvementSuggestions,
    breakdown: {
      skills: { earned: skillsScore, max: 45 },
      interests: { earned: interestsScore, max: 25 },
      projects: { earned: projectsScore, max: 20 },
      context: { earned: contextScore, max: 10 },
    },
  };
}

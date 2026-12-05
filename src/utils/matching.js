/**
 * Transparent rule-based matching engine.
 * Scores startups against user skills, interests, projects/experience, and education/location.
 * Explicitly deterministic — not a trained AI/ML model.
 */

function normalizeToken(value) {
  return String(value || '')
    .toLowerCase()
    .trim();
}

function tokenMatchesText(token, corpus) {
  if (!token) return false;
  return corpus.includes(token);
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
  if (!hasMatchingSignals(profile)) {
    return {
      score: 0,
      hasProfileSignal: false,
      matchedSkills: [],
      matchedInterests: [],
      matchedProjectTerms: [],
      educationMatch: false,
      locationMatch: false,
      reasons: ['Add skills, interests, or projects in My Profile to compute rule-based matches.'],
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
    startup.tagline,
    startup.description,
    ...startup.tags,
    ...startup.targetDomains,
  ]
    .join(' ')
    .toLowerCase();

  const startupTagsLower = startup.tags.map(normalizeToken);
  const startupDomainsLower = startup.targetDomains.map(normalizeToken);
  const startupTerms = Array.from(new Set([...startupTagsLower, ...startupDomainsLower]));

  // 1. Skills overlap (45 pts max)
  const userSkills = (profile.skills || []).map((s) => s.trim()).filter(Boolean);
  const matchedSkills = userSkills.filter((skill) => {
    const low = normalizeToken(skill);
    return (
      startupTerms.some((term) => term === low || term.includes(low) || low.includes(term)) ||
      tokenMatchesText(low, startupCorpus)
    );
  });

  let skillsScore = 0;
  if (userSkills.length > 0 && matchedSkills.length > 0) {
    // 1 skill = 20, 2 skills = 33, 3+ skills scales up to 45
    const ratio = Math.min(1, matchedSkills.length / Math.min(3, Math.max(userSkills.length, 2)));
    skillsScore = Math.round(15 + ratio * 30);
  }

  // 2. Interests & Industry alignment (25 pts max)
  const userInterests = (profile.interests || []).map((i) => i.trim()).filter(Boolean);
  const matchedInterests = userInterests.filter((interest) => {
    const low = normalizeToken(interest);
    return (
      normalizeToken(startup.industry).includes(low) ||
      low.includes(normalizeToken(startup.industry)) ||
      tokenMatchesText(low, startupCorpus)
    );
  });

  let interestsScore = 0;
  if (userInterests.length > 0 && matchedInterests.length > 0) {
    const ratio = Math.min(1, matchedInterests.length / Math.min(2, userInterests.length));
    interestsScore = Math.round(12 + ratio * 13);
  }

  // 3. Projects & Experience keyword overlap (20 pts max)
  const projectCorpus = `${profile.projects || ''} ${profile.experience || ''}`.toLowerCase();
  const matchedProjectTerms = projectCorpus.trim()
    ? startupTerms.filter((term) => term.length >= 2 && projectCorpus.includes(term))
    : [];
  const uniqueProjectTerms = Array.from(new Set(matchedProjectTerms));

  let projectsScore = 0;
  if (uniqueProjectTerms.length > 0) {
    projectsScore = Math.min(20, 8 + uniqueProjectTerms.length * 4);
  }

  // 4. Education & Location fit (10 pts max)
  const eduText = normalizeToken(profile.education);
  const techEduKeywords = ['computer', 'cs', 'b.tech', 'b.e', 'm.tech', 'bca', 'mca', 'engineering', 'software', 'data', 'ai'];
  const bizEduKeywords = ['mba', 'bba', 'b.com', 'economics', 'finance', 'management', 'product', 'design', 'b.des'];

  let educationMatch = false;
  if (eduText) {
    const isTechEdu = techEduKeywords.some((k) => eduText.includes(k));
    const isBizEdu = bizEduKeywords.some((k) => eduText.includes(k));
    if (isTechEdu || (isBizEdu && (startup.industry === 'Fintech' || startup.industry === 'Consumer & Commerce' || startup.industry === 'EdTech'))) {
      educationMatch = true;
    }
  }

  const locPref = normalizeToken(profile.locationPreference);
  const locationMatch = Boolean(locPref && normalizeToken(startup.location).includes(locPref));

  let contextScore = 0;
  if (educationMatch) contextScore += 5;
  if (locationMatch) contextScore += 5;

  const totalScore = Math.min(100, skillsScore + interestsScore + projectsScore + contextScore);

  // Build transparent explanation lines
  const reasons = [];
  if (matchedSkills.length > 0) {
    reasons.push(`Matched skills (${matchedSkills.length}): ${matchedSkills.join(', ')}`);
  }
  if (matchedInterests.length > 0) {
    reasons.push(`Interest & sector fit: ${matchedInterests.join(', ')}`);
  }
  if (uniqueProjectTerms.length > 0) {
    reasons.push(`Project/experience keywords: ${uniqueProjectTerms.slice(0, 4).join(', ')}`);
  }
  if (locationMatch) {
    reasons.push(`Preferred hub match: ${startup.location}`);
  }
  if (educationMatch && reasons.length < 3) {
    reasons.push('Academic background aligns with startup domain');
  }
  if (reasons.length === 0) {
    reasons.push('Low keyword overlap with your current profile skills and interests.');
  }

  return {
    score: totalScore,
    hasProfileSignal: true,
    matchedSkills,
    matchedInterests,
    matchedProjectTerms: uniqueProjectTerms,
    educationMatch,
    locationMatch,
    reasons,
    breakdown: {
      skills: { earned: skillsScore, max: 45 },
      interests: { earned: interestsScore, max: 25 },
      projects: { earned: projectsScore, max: 20 },
      context: { earned: contextScore, max: 10 },
    },
  };
}

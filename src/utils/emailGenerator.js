/**
 * Template-based personalised cold-email draft generator.
 * Uses strictly the user's saved profile fields, curated startup/founder metadata,
 * and optional user-entered startup personalisation notes.
 * Never fabricates qualifications, achievements, metrics, or founder email addresses.
 * Note: Not powered by a live AI service.
 */

export const EMAIL_ANGLES = [
  {
    id: 'internship',
    label: 'Internship / Early-Career Inquiry',
    description: 'Concise outreach highlighting your actual skills, projects, and startup fit.',
  },
  {
    id: 'project',
    label: 'Project-Led Introduction',
    description: 'Leads with a specific project you built relevant to their product.',
  },
  {
    id: 'feedback',
    label: 'Product Interest & Role Fit',
    description: 'Thoughtful note referencing their domain and how your background aligns.',
  },
];

export function generateOutreachDraft({
  profile,
  startup,
  founder,
  angle = 'internship',
  matchResult,
  customHook = '',
  customSubject = '',
}) {
  const userName = profile.fullName?.trim() || '[Your Name]';
  const education = profile.education?.trim();
  const gradYear = profile.graduationYear?.trim();
  const skills = Array.isArray(profile.skills) ? profile.skills.filter(Boolean) : [];
  const projects = profile.projects?.trim();
  const experience = profile.experience?.trim();
  const portfolio = profile.portfolioUrl?.trim() || profile.linkedinUrl?.trim();
  const hook = String(customHook || '').trim();

  const recipientFirstName = founder?.name ? founder.name.split(' ')[0] : 'Team';
  const founderLine = founder ? `${founder.name} (${founder.role})` : `${startup.name} Team`;
  const founderContext = founder?.bioNote
    ? `I noticed your work as ${founder.role} at ${startup.name} (${startup.location}).`
    : `I have been closely following ${startup.name}'s work in ${startup.industry}.`;

  const matchedSkills = matchResult?.matchedSkills?.length
    ? matchResult.matchedSkills
    : skills.slice(0, 4);
  const skillSummary =
    matchedSkills.length > 0
      ? matchedSkills.join(', ')
      : '[Add your technical/domain skills in My Profile]';

  const eduSentence = education
    ? `I am ${gradYear ? `a Class of ${gradYear} student` : 'currently'} studying ${education}.`
    : 'I am exploring early-career and internship opportunities in this space.';

  const projectSentence = projects
    ? `Recently, I built: ${projects}`
    : experience
      ? `My recent hands-on work includes: ${experience}`
      : '[Add a real project or experience in My Profile so this paragraph stays authentic.]';

  const experienceSentence =
    projects && experience ? `\n\nPreviously, I also gained experience here: ${experience}` : '';

  const startupHookParagraph = hook
    ? `\n\nSpecifically about ${startup.name}: ${hook}`
    : `\n\nWhat drew me to ${startup.name} is your focus on ${startup.tagline.toLowerCase()} in ${startup.industry}.`;

  const portfolioLine = portfolio ? `\nPortfolio / Profile: ${portfolio}` : '';

  let subject;
  let body;

  if (angle === 'project') {
    subject =
      customSubject.trim() ||
      `${startup.name} — Relevant work in ${matchedSkills.slice(0, 2).join(' & ') || startup.industry} (${userName})`;
    body = `Hi ${recipientFirstName},

${founderContext} ${eduSentence}${startupHookParagraph}

${projectSentence}${experienceSentence}

My core toolkit includes ${skillSummary}, which aligns closely with ${startup.name}'s work in ${startup.industry}. If your team considers engineering/product interns or early-career contributors, I would be grateful for a brief conversation or guidance on the official application process.${portfolioLine}

Thank you for your time,
${userName}`;
  } else if (angle === 'feedback') {
    subject =
      customSubject.trim() ||
      `Interest in contributing to ${startup.name} (${skillSummary.split(',')[0].trim()})`;
    body = `Hi ${recipientFirstName},

${founderContext} ${eduSentence}${startupHookParagraph}

Across my own work, I have focused on ${skillSummary}. ${projectSentence}${experienceSentence}

I checked ${startup.website} and would welcome the chance to learn whether there are upcoming internship or entry-level opportunities on the team—or a quick pointer on where best to apply.${portfolioLine}

Best regards,
${userName}`;
  } else {
    subject =
      customSubject.trim() ||
      `Internship Inquiry — ${userName} (${matchedSkills.slice(0, 3).join(', ') || startup.industry}) | ${startup.name}`;
    body = `Hi ${recipientFirstName},

I hope this message finds you well. ${founderContext} ${eduSentence}${startupHookParagraph}

I am keen to contribute in an internship or early-career role using my background in ${skillSummary}.

${projectSentence}${experienceSentence}

I reviewed ${startup.website} and would appreciate knowing if your team has upcoming internship openings or a preferred application channel.${portfolioLine}

Warm regards,
${userName}`;
  }

  return {
    subject,
    body,
    recipientDisplay: founderLine,
    missingFields: [
      !profile.fullName?.trim() && 'Full Name',
      !education && 'Education',
      skills.length === 0 && 'Skills',
      !projects && !experience && 'Projects or Experience',
    ].filter(Boolean),
  };
}

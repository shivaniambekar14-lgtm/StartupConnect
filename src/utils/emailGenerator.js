/**
 * Rule-based personalised cold-email draft generator.
 * Uses strictly the user's saved profile fields and curated startup/founder metadata.
 * Never fabricates qualifications, achievements, metrics, or founder email addresses.
 */

export const EMAIL_ANGLES = [
  {
    id: 'internship',
    label: 'Internship / Early-Career Inquiry',
    description: 'Concise outreach highlighting your actual skills and projects.',
  },
  {
    id: 'project',
    label: 'Project-Led Introduction',
    description: 'Leads with a specific project you built relevant to their product.',
  },
  {
    id: 'feedback',
    label: 'Product Feedback & Role Fit',
    description: 'Thoughtful note referencing their domain and how your background aligns.',
  },
];

export function generateOutreachDraft({ profile, startup, founder, angle = 'internship', matchResult }) {
  const userName = profile.fullName?.trim() || '[Your Name]';
  const education = profile.education?.trim();
  const gradYear = profile.graduationYear?.trim();
  const skills = Array.isArray(profile.skills) ? profile.skills.filter(Boolean) : [];
  const projects = profile.projects?.trim();
  const experience = profile.experience?.trim();
  const portfolio = profile.portfolioUrl?.trim() || profile.linkedinUrl?.trim();

  const recipientFirstName = founder?.name ? founder.name.split(' ')[0] : 'Team';
  const founderLine = founder ? `${founder.name} (${founder.role})` : `${startup.name} Team`;

  const matchedSkills = matchResult?.matchedSkills?.length ? matchResult.matchedSkills : skills.slice(0, 4);
  const skillSummary =
    matchedSkills.length > 0
      ? matchedSkills.join(', ')
      : '[Add your technical/domain skills in My Profile]';

  const eduSentence = education
    ? `I am ${gradYear ? `a Class of ${gradYear} student` : 'currently'} studying ${education}.`
    : 'I am exploring early-career and internship opportunities in this space.';

  const projectSentence = projects
    ? `Recently, I worked on: ${projects}`
    : experience
      ? `My recent hands-on work includes: ${experience}`
      : '[Add a real project or experience in My Profile so this paragraph stays authentic.]';

  const experienceSentence =
    projects && experience ? `\n\nPreviously, I also gained experience here: ${experience}` : '';

  const portfolioLine = portfolio ? `\nPortfolio / Profile: ${portfolio}` : '';

  let subject;
  let body;

  if (angle === 'project') {
    subject = `${startup.name} — Sharing relevant work in ${matchedSkills.slice(0, 2).join(' & ') || startup.industry}`;
    body = `Hi ${recipientFirstName},

I have been following ${startup.name} (${startup.tagline.toLowerCase()}) and wanted to reach out directly.

${eduSentence} ${projectSentence}${experienceSentence}

My core toolkit includes ${skillSummary}, which aligns closely with ${startup.name}'s work in ${startup.industry}. If your team occasionally considers interns or early-career contributors, I would be grateful for a brief conversation or guidance on the right process to apply.${portfolioLine}

Thank you for your time,
${userName}`;
  } else if (angle === 'feedback') {
    subject = `Quick note on ${startup.name} + interest in contributing (${skillSummary.split(',')[0].trim()})`;
    body = `Hi ${recipientFirstName},

I am writing to express my interest in ${startup.name}'s work in ${startup.industry} in ${startup.location}. ${eduSentence}

What stood out to me about ${startup.name} is ${startup.tagline.toLowerCase()}. Across my own work, I have focused on ${skillSummary}. ${projectSentence}${experienceSentence}

I would welcome the chance to learn whether there are any upcoming internship or entry-level opportunities on the team—or even a quick pointer on where to apply officially.${portfolioLine}

Best regards,
${userName}`;
  } else {
    subject = `Internship Inquiry — ${userName} (${matchedSkills.slice(0, 3).join(', ') || startup.industry}) | ${startup.name}`;
    body = `Hi ${recipientFirstName},

I hope this message finds you well. ${eduSentence}

I have been following ${startup.name}'s work in ${startup.industry} and am keen to contribute in an internship or early-career role. My background covers ${skillSummary}.

${projectSentence}${experienceSentence}

I checked ${startup.website} and would appreciate knowing if your team has upcoming internship openings or a preferred application channel.${portfolioLine}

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

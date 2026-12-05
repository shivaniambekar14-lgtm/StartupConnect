
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import mammoth from 'mammoth/mammoth.browser';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

const KNOWN_SKILLS = [
  'React', 'JavaScript', 'TypeScript', 'Node.js', 'Python', 'Java',
  'C++', 'Go', 'PostgreSQL', 'MongoDB', 'MySQL', 'Docker',
  'Kubernetes', 'AWS', 'Git', 'Next.js', 'Tailwind', 'GraphQL',
  'REST API', 'APIs', 'Machine Learning', 'PyTorch', 'TensorFlow',
  'Computer Vision', 'NLP', 'Data Science', 'SQL', 'Figma', 'UI/UX',
  'Product Management', 'React Native', 'Android', 'Kotlin',
  'Embedded Systems',
];

const KNOWN_INTERESTS = [
  'Fintech', 'SaaS', 'Developer Tools', 'AI', 'DeepTech', 'SpaceTech',
  'EdTech', 'HealthTech', 'E-commerce', 'Quick Commerce', 'Logistics',
  'Electric Vehicles', 'CleanTech',
];

export function validateCvFile(file) {
  if (!file) {
    return { supported: false, error: 'No file selected.' };
  }

  const name = (file.name || '').toLowerCase();
  const supportedExtension = /\.(txt|md|pdf|docx)$/.test(name);

  if (!supportedExtension) {
    return {
      supported: false,
      error: 'Unsupported file. Please upload a PDF, DOCX, TXT, or MD resume.',
    };
  }

  if (file.size > 10 * 1024 * 1024) {
    return {
      supported: false,
      error: 'File is too large. Please upload a resume smaller than 10 MB.',
    };
  }

  return { supported: true };
}

/**
 * Extracts text from supported resume files in the browser.
 * PDF extraction uses PDF.js; DOCX extraction uses Mammoth.
 * No paid parsing API is used.
 */
export async function extractTextFromCvFile(file) {
  const validation = validateCvFile(file);

  if (!validation.supported) {
    return { ok: false, error: validation.error };
  }

  const name = file.name.toLowerCase();

  try {
    if (name.endsWith('.txt') || name.endsWith('.md')) {
      const text = await file.text();
      return { ok: true, text };
    }

    if (name.endsWith('.docx')) {
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      return { ok: true, text: result.value || '' };
    }

    if (name.endsWith('.pdf')) {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({
        data: new Uint8Array(arrayBuffer),
      }).promise;

      if (pdf.numPages > 50) {
        return {
          ok: false,
          error: 'This PDF has more than 50 pages. Please upload a shorter resume.',
        };
      }

      const pageTexts = [];

      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
        const page = await pdf.getPage(pageNumber);
        const content = await page.getTextContent();

        const pageText = content.items
          .map((item) => ('str' in item ? item.str : ''))
          .filter(Boolean)
          .join(' ');

        pageTexts.push(pageText);
      }

      return { ok: true, text: pageTexts.join('\n') };
    }

    return { ok: false, error: 'This file type is not supported.' };
  } catch (error) {
    console.error('CV extraction error:', error);

    return {
      ok: false,
      error: 'Could not read this resume. Please check that the file is valid and try again.',
    };
  }
}

export function extractProfileFromCvText(rawText) {
  const text = String(rawText || '').trim();

  if (!text) {
    return {
      ok: false,
      error: 'No readable text was found. If this is a scanned PDF, please paste its text manually.',
      extracted: null,
      detectedFields: [],
    };
  }

  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const extracted = {};
  const detectedFields = [];

  const emailMatch = text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
  if (emailMatch) {
    extracted.email = emailMatch[0];
    detectedFields.push('Email');
  }

  const linkedinMatch = text.match(/https?:\/\/(?:www\.)?linkedin\.com\/in\/[A-Za-z0-9_-]+\/?/i);
  if (linkedinMatch) {
    extracted.linkedinUrl = linkedinMatch[0];
    detectedFields.push('LinkedIn URL');
  }

  const githubMatch = text.match(/https?:\/\/(?:www\.)?github\.com\/[A-Za-z0-9_-]+\/?/i);
  if (githubMatch) {
    extracted.portfolioUrl = githubMatch[0];
    detectedFields.push('GitHub / Portfolio URL');
  }

  if (lines.length > 0) {
    const first = lines[0];
    const looksLikeName =
      first.length >= 3 &&
      first.length <= 45 &&
      !first.includes('@') &&
      !first.includes('http') &&
      !/\d{4}/.test(first) &&
      !/^(resume|curriculum vitae|cv)$/i.test(first);

    if (looksLikeName) {
      extracted.fullName = first;
      detectedFields.push('Name');
    }
  }

  const eduLine = lines.find((line) =>
    /\b(B\.?Tech|B\.?E\.?|M\.?Tech|MCA|BCA|B\.?Sc|M\.?Sc|MBA|BBA|B\.?Des|University|Institute of Technology|IIT|NIT|IIIT|BITS|College)\b/i.test(line)
  );

  if (eduLine) {
    extracted.education = eduLine.slice(0, 140);
    detectedFields.push('Education');
  }

  const yearMatches = text.match(/\b(202[0-9]|2030)\b/g);
  if (yearMatches?.length) {
    extracted.graduationYear = [...yearMatches].sort(
      (a, b) => Number(b) - Number(a)
    )[0];
    detectedFields.push('Graduation Year');
  }

  const lower = text.toLowerCase();

  const matchedSkills = KNOWN_SKILLS.filter((skill) => {
    const escaped = skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i').test(lower);
  });

  if (matchedSkills.length) {
    extracted.skills = [...new Set(matchedSkills)];
    detectedFields.push(`Skills (${extracted.skills.length})`);
  }

  const matchedInterests = KNOWN_INTERESTS.filter((interest) =>
    lower.includes(interest.toLowerCase())
  );

  if (matchedInterests.length) {
    extracted.interests = [...new Set(matchedInterests)];
    detectedFields.push(`Interests (${extracted.interests.length})`);
  }

  const extractSection = (headingPattern, stopPattern) => {
    const index = lines.findIndex((line) => headingPattern.test(line));
    if (index === -1) return '';

    const collected = [];

    for (let i = index + 1; i < lines.length && collected.length < 4; i += 1) {
      if (stopPattern.test(lines[i])) break;
      collected.push(lines[i]);
    }

    return collected.join(' ');
  };

  const stopHeadings =
    /^(education|skills|technical skills|projects|experience|internships|work experience|achievements|certifications|interests|summary)\b[:\s]*$/i;

  const projectsText = extractSection(/^projects?\b[:\s]*$/i, stopHeadings);
  if (projectsText) {
    extracted.projects = projectsText.slice(0, 500);
    detectedFields.push('Projects');
  }

  const experienceText = extractSection(
    /^(experience|internships|work experience)\b[:\s]*$/i,
    stopHeadings
  );

  if (experienceText) {
    extracted.experience = experienceText.slice(0, 500);
    detectedFields.push('Experience');
  }

  if (!detectedFields.length) {
    return {
      ok: false,
      error: 'No recognizable profile fields were detected. Please fill the form manually.',
      extracted: null,
      detectedFields: [],
    };
  }

  return { ok: true, extracted, detectedFields };
}

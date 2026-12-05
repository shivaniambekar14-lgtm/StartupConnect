import { useState } from 'react';
import {
  AlertCircleIcon,
  CheckCircleIcon,
  CloseIcon,
  PlusIcon,
  ShieldCheckIcon,
  UploadIcon,
} from '../components/Icons';
import {
  extractProfileFromCvText,
  extractTextFromCvFile,
  validateCvFile,
} from '../utils/cvParser';

const SUGGESTED_SKILLS = ['React', 'JavaScript', 'Python', 'Node.js', 'SQL', 'APIs', 'Machine Learning', 'UI/UX'];
const SUGGESTED_INTERESTS = ['Fintech', 'Developer Tools', 'SaaS', 'AI', 'SpaceTech', 'EdTech', 'CleanTech'];

export function ProfilePage({ profile, completeness, onSaveProfile, onLoadDemoProfile, onResetProfile }) {
  const [form, setForm] = useState(() => ({ ...profile }));
  const [skillInput, setSkillInput] = useState('');
  const [interestInput, setInterestInput] = useState('');
  const [cvPasteText, setCvPasteText] = useState('');
  const [cvFeedback, setCvFeedback] = useState(null);
  const [errors, setErrors] = useState({});
  const [savedBanner, setSavedBanner] = useState('');
  const [isReadingCv, setIsReadingCv] = useState(false);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSavedBanner('');
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const addSkill = (raw) => {
    const items = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (items.length === 0) return;
    setForm((prev) => ({
      ...prev,
      skills: Array.from(new Set([...(prev.skills || []), ...items])),
    }));
    setSkillInput('');
    setSavedBanner('');
  };

  const removeSkill = (skill) => {
    setForm((prev) => ({
      ...prev,
      skills: (prev.skills || []).filter((s) => s !== skill),
    }));
    setSavedBanner('');
  };

  const addInterest = (raw) => {
    const items = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (items.length === 0) return;
    setForm((prev) => ({
      ...prev,
      interests: Array.from(new Set([...(prev.interests || []), ...items])),
    }));
    setInterestInput('');
    setSavedBanner('');
  };

  const removeInterest = (interest) => {
    setForm((prev) => ({
      ...prev,
      interests: (prev.interests || []).filter((i) => i !== interest),
    }));
    setSavedBanner('');
  };

  const applyExtractedCv = (text, fileName = '') => {
    const result = extractProfileFromCvText(text);
    if (!result.ok) {
      setCvFeedback({ type: 'warning', text: result.error });
      return;
    }

    const { extracted, detectedFields } = result;
    setForm((prev) => ({
      ...prev,
      fullName: extracted.fullName || prev.fullName,
      email: extracted.email || prev.email,
      education: extracted.education || prev.education,
      graduationYear: extracted.graduationYear || prev.graduationYear,
      linkedinUrl: extracted.linkedinUrl || prev.linkedinUrl,
      portfolioUrl: extracted.portfolioUrl || prev.portfolioUrl,
      projects: extracted.projects || prev.projects,
      experience: extracted.experience || prev.experience,
      skills: extracted.skills
        ? Array.from(new Set([...(prev.skills || []), ...extracted.skills]))
        : prev.skills,
      interests: extracted.interests
        ? Array.from(new Set([...(prev.interests || []), ...extracted.interests]))
        : prev.interests,
      cvFileName: fileName || prev.cvFileName,
      cvLastImportedAt: new Date().toISOString(),
    }));

    setCvFeedback({
      type: 'success',
      text: `Extracted from provided text only: ${detectedFields.join(', ')}. Review fields below and click Save Profile.`,
    });
    setSavedBanner('');
  };

  const handleCvFileChange = async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;

  const check = validateCvFile(file);

  if (!check.supported) {
    setCvFeedback({ type: 'warning', text: check.error });
    e.target.value = '';
    return;
  }

  setIsReadingCv(true);
  setCvFeedback({ type: 'warning', text: 'Reading your resume...' });

  try {
    const result = await extractTextFromCvFile(file);

    if (!result.ok) {
      setCvFeedback({ type: 'error', text: result.error });
      return;
    }

    setCvPasteText(result.text);
    applyExtractedCv(result.text, file.name);
  } catch (error) {
    console.error('Resume upload failed:', error);
    setCvFeedback({
      type: 'error',
      text: 'Could not read this resume. Please try another file.',
    });
  } finally {
    setIsReadingCv(false);
    e.target.value = '';
  }
};

  const validateAndSave = (e) => {
    e.preventDefault();
    const nextErrors = {};

    if (!form.fullName?.trim()) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    if (form.email?.trim() && !/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (form.graduationYear?.trim() && !/^(19|20)\d{2}$/.test(form.graduationYear.trim())) {
      nextErrors.graduationYear = 'Enter a 4-digit year (e.g., 2026).';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const saved = onSaveProfile({
      ...form,
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      education: form.education.trim(),
      graduationYear: form.graduationYear.trim(),
      locationPreference: form.locationPreference.trim(),
      projects: form.projects.trim(),
      experience: form.experience.trim(),
      portfolioUrl: form.portfolioUrl.trim(),
      linkedinUrl: form.linkedinUrl.trim(),
    });
    setForm(saved);
    setSavedBanner('Profile saved locally. Match scores and email personalization are now updated.');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Profile &amp; CV Intake</h1>
          <p className="page-subtitle">
            Powers rule-based startup matching and personalised email drafts ({completeness}% complete).
          </p>
        </div>
        <div className="page-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              const demo = onLoadDemoProfile();
              setForm(demo);
              setErrors({});
              setSavedBanner('Sample student profile loaded for demonstration.');
            }}
          >
            Load Sample Demo Profile
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              const cleared = onResetProfile();
              setForm(cleared);
              setCvPasteText('');
              setCvFeedback(null);
              setErrors({});
              setSavedBanner('Profile cleared.');
            }}
          >
            Reset Profile
          </button>
        </div>
      </div>

      {savedBanner && (
        <div className="notice notice-success" style={{ marginBottom: '18px' }}>
          <CheckCircleIcon size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{savedBanner}</span>
        </div>
      )}

      {/* Honest CV Upload & Paste Card */}
      <section className="card card-pad" style={{ marginBottom: '20px' }}>
        <div style={{ marginBottom: '12px' }}>
          <h2 className="card-title">Optional CV Upload / Text Extraction</h2>
          <p className="card-description">
          Client-side extraction supports <strong>PDF, DOCX, TXT and MD</strong> resumes. No paid parsing APIs are used. Review extracted details before saving.
          </p>
        </div>

        <div className="form-grid">
          <label className="dropzone" style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <input
              type="file"
              accept=".pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,text/markdown"
              onChange={handleCvFileChange}
              style={{ display: 'none' }}
            />
            <UploadIcon size={20} style={{ color: 'var(--blue-600)' }} />
            <div style={{ fontSize: '13.5px', fontWeight: 600 }}>
            {isReadingCv ? 'Reading Resume...' : 'Upload PDF / DOCX / TXT / MD Resume'}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              {form.cvFileName ? `Last imported: ${form.cvFileName}` : 'Maximum file size: 10 MB'}
            </div>
          </label>

          <div className="form-field">
            <label className="form-label" htmlFor="cv-paste-box">
              Or Paste CV / Resume Text
            </label>
            <textarea
              id="cv-paste-box"
              className="textarea"
              style={{ minHeight: '96px' }}
              value={cvPasteText}
              onChange={(e) => setCvPasteText(e.target.value)}
              placeholder="Paste plain text from your resume here, then click Extract Details..."
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => applyExtractedCv(cvPasteText)}
              >
                Extract Details from Text
              </button>
            </div>
          </div>
        </div>

        {cvFeedback && (
          <div className={`notice notice-${cvFeedback.type}`} style={{ marginTop: '12px' }}>
            <AlertCircleIcon size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{cvFeedback.text}</span>
          </div>
        )}
      </section>

      {/* Main Profile Form */}
      <form className="card card-pad" onSubmit={validateAndSave}>
        <div className="form-grid">
          <div className="form-field">
            <label className="form-label" htmlFor="profile-name">
              Full Name *
            </label>
            <input
              id="profile-name"
              type="text"
              className={`input ${errors.fullName ? 'input-error' : ''}`}
              value={form.fullName}
              onChange={(e) => updateField('fullName', e.target.value)}
              placeholder="e.g., Priya Nair"
            />
            {errors.fullName && <span className="form-error">{errors.fullName}</span>}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="profile-email">
              Your Own Email (for Test Sends)
            </label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                id="profile-email"
                type="email"
                className={`input ${errors.email ? 'input-error' : ''}`}
                value={form.email}
                onChange={(e) => {
                  updateField('email', e.target.value);
                  updateField('emailVerifiedForTest', false);
                }}
                placeholder="you@college.edu"
              />
              <button
                type="button"
                className={`btn btn-sm ${form.emailVerifiedForTest ? 'btn-secondary' : 'btn-primary'}`}
                onClick={() => {
                  if (!form.email?.trim() || !/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(form.email.trim())) {
                    setErrors((prev) => ({ ...prev, email: 'Enter a valid email address before verifying.' }));
                    return;
                  }
                  updateField('emailVerifiedForTest', true);
                }}
              >
                <ShieldCheckIcon size={14} />
                <span>{form.emailVerifiedForTest ? 'Verified' : 'Verify'}</span>
              </button>
            </div>
            {errors.email ? (
              <span className="form-error">{errors.email}</span>
            ) : (
              <span className="form-hint">
                Test emails in Email Writer can only be sent to your own verified address.
              </span>
            )}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="profile-edu">
              Education / Degree &amp; Institution
            </label>
            <input
              id="profile-edu"
              type="text"
              className="input"
              value={form.education}
              onChange={(e) => updateField('education', e.target.value)}
              placeholder="e.g., B.Tech Computer Science, IIIT Hyderabad"
            />
          </div>

          <div className="form-grid" style={{ gap: '12px' }}>
            <div className="form-field">
              <label className="form-label" htmlFor="profile-grad">
                Graduation Year
              </label>
              <input
                id="profile-grad"
                type="text"
                className={`input ${errors.graduationYear ? 'input-error' : ''}`}
                value={form.graduationYear}
                onChange={(e) => updateField('graduationYear', e.target.value)}
                placeholder="2026"
              />
              {errors.graduationYear && <span className="form-error">{errors.graduationYear}</span>}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="profile-city">
                Preferred Startup Hub
              </label>
              <input
                id="profile-city"
                type="text"
                className="input"
                value={form.locationPreference}
                onChange={(e) => updateField('locationPreference', e.target.value)}
                placeholder="Bengaluru, Mumbai, Chennai..."
              />
            </div>
          </div>

          {/* Skills */}
          <div className="form-field full">
            <label className="form-label" htmlFor="profile-skills">
              Skills
            </label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                id="profile-skills"
                type="text"
                className="input"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSkill(skillInput);
                  }
                }}
                placeholder="Add skill (e.g., React, Python, SQL) and press Enter"
              />
              <button type="button" className="btn btn-secondary" onClick={() => addSkill(skillInput)}>
                <PlusIcon size={14} />
                <span>Add</span>
              </button>
            </div>
            <div className="tag-row" style={{ marginTop: '4px' }}>
              {(form.skills || []).map((skill) => (
                <span key={skill} className="badge badge-blue">
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    style={{ border: 'none', background: 'transparent', padding: 0, display: 'inline-flex', color: 'inherit' }}
                    aria-label={`Remove skill ${skill}`}
                  >
                    <CloseIcon size={12} />
                  </button>
                </span>
              ))}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', marginTop: '4px' }}>
              <span className="form-hint">Quick add:</span>
              {SUGGESTED_SKILLS.filter((s) => !(form.skills || []).includes(s)).map((s) => (
                <button
                  key={s}
                  type="button"
                  className="tag-chip"
                  style={{ cursor: 'pointer' }}
                  onClick={() => addSkill(s)}
                >
                  + {s}
                </button>
              ))}
            </div>
          </div>

          {/* Interests */}
          <div className="form-field full">
            <label className="form-label" htmlFor="profile-interests">
              Startup Sectors &amp; Interests
            </label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                id="profile-interests"
                type="text"
                className="input"
                value={interestInput}
                onChange={(e) => setInterestInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addInterest(interestInput);
                  }
                }}
                placeholder="Add sector interest (e.g., Fintech, AI, SaaS)"
              />
              <button type="button" className="btn btn-secondary" onClick={() => addInterest(interestInput)}>
                <PlusIcon size={14} />
                <span>Add</span>
              </button>
            </div>
            <div className="tag-row" style={{ marginTop: '4px' }}>
              {(form.interests || []).map((interest) => (
                <span key={interest} className="badge badge-indigo">
                  {interest}
                  <button
                    type="button"
                    onClick={() => removeInterest(interest)}
                    style={{ border: 'none', background: 'transparent', padding: 0, display: 'inline-flex', color: 'inherit' }}
                    aria-label={`Remove interest ${interest}`}
                  >
                    <CloseIcon size={12} />
                  </button>
                </span>
              ))}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', marginTop: '4px' }}>
              <span className="form-hint">Quick add:</span>
              {SUGGESTED_INTERESTS.filter((i) => !(form.interests || []).includes(i)).map((i) => (
                <button
                  key={i}
                  type="button"
                  className="tag-chip"
                  style={{ cursor: 'pointer' }}
                  onClick={() => addInterest(i)}
                >
                  + {i}
                </button>
              ))}
            </div>
          </div>

          <div className="form-field full">
            <label className="form-label" htmlFor="profile-projects">
              Projects
            </label>
            <textarea
              id="profile-projects"
              className="textarea"
              value={form.projects}
              onChange={(e) => updateField('projects', e.target.value)}
              placeholder="Describe real projects you built, tech stack used, and outcomes..."
            />
          </div>

          <div className="form-field full">
            <label className="form-label" htmlFor="profile-experience">
              Experience / Internships
            </label>
            <textarea
              id="profile-experience"
              className="textarea"
              value={form.experience}
              onChange={(e) => updateField('experience', e.target.value)}
              placeholder="Summarize internships, campus leadership, or open-source work..."
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="profile-portfolio">
              GitHub / Portfolio URL
            </label>
            <input
              id="profile-portfolio"
              type="url"
              className="input"
              value={form.portfolioUrl}
              onChange={(e) => updateField('portfolioUrl', e.target.value)}
              placeholder="https://github.com/username"
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="profile-linkedin">
              LinkedIn Profile URL
            </label>
            <input
              id="profile-linkedin"
              type="url"
              className="input"
              value={form.linkedinUrl}
              onChange={(e) => updateField('linkedinUrl', e.target.value)}
              placeholder="https://www.linkedin.com/in/username"
            />
          </div>
        </div>

        <div
          style={{
            marginTop: '20px',
            paddingTop: '16px',
            borderTop: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            flexWrap: 'wrap',
          }}
        >
          <span className="form-hint">Stored locally in your browser (`localStorage`).</span>
          <button type="submit" className="btn btn-primary">
            Save Profile
          </button>
        </div>
      </form>
    </div>
  );
}

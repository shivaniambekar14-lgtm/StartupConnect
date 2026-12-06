import { useMemo, useState } from 'react';
import { ContactStatusBadge, MatchScoreBadge } from '../components/Badge';
import {
  AlertCircleIcon,
  CheckCircleIcon,
  CopyIcon,
  MailIcon,
  SendIcon,
  ShieldCheckIcon,
} from '../components/Icons';
import { StartupLogo } from '../components/StartupLogo';
import { EMAIL_ANGLES, generateOutreachDraft } from '../utils/emailGenerator';

export function EmailWriterPage({
  startupsWithMatch,
  contactRecords = [],
  profile,
  initialTarget,
  existingDraft,
  onSaveOutreach,
  onNavigate,
}) {
  const defaultStartupId = existingDraft?.startupId || initialTarget?.startupId || startupsWithMatch[0]?.startup.id;
  const defaultEntry =
    startupsWithMatch.find((item) => item.startup.id === defaultStartupId) || startupsWithMatch[0];

  const defaultFounderId =
    existingDraft?.founderId || initialTarget?.founderId || defaultEntry?.startup.founders[0]?.id || '';

  const [startupId, setStartupId] = useState(defaultEntry?.startup.id || '');
  const [founderId, setFounderId] = useState(defaultFounderId);
  const [angle, setAngle] = useState(existingDraft?.angle || 'internship');

  const currentEntry = useMemo(
    () => startupsWithMatch.find((item) => item.startup.id === startupId) || startupsWithMatch[0],
    [startupsWithMatch, startupId]
  );

  const currentStartup = currentEntry.startup;
  const currentMatch = currentEntry.match;

  const currentFounder = useMemo(
    () => currentStartup.founders.find((f) => f.id === founderId) || currentStartup.founders[0] || null,
    [currentStartup, founderId]
  );

  const founderContact = useMemo(
    () =>
      contactRecords.find(
        (c) => c.founderId === currentFounder?.id || c.id === currentFounder?.id
      ) || null,
    [contactRecords, currentFounder]
  );

  const [customHook, setCustomHook] = useState(existingDraft?.customHook || '');

  const initialGenerated = useMemo(
    () =>
      generateOutreachDraft({
        profile,
        startup: currentStartup,
        founder: currentFounder,
        angle,
        matchResult: currentMatch,
        customHook: existingDraft?.customHook || '',
      }),
    // Only used for initial state hydration when no existingDraft
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const [draftId, setDraftId] = useState(existingDraft?.id || '');
  const [subject, setSubject] = useState(existingDraft?.subject || initialGenerated.subject);
  const [body, setBody] = useState(existingDraft?.body || initialGenerated.body);
  const [notes, setNotes] = useState(existingDraft?.notes || '');
  const [statusMessage, setStatusMessage] = useState(null);
  const [validationError, setValidationError] = useState('');

  const missingProfileFields = useMemo(() => {
    const missing = [];
    if (!profile.fullName?.trim()) missing.push('Full Name');
    if (!profile.education?.trim()) missing.push('Education');
    if (!profile.skills || profile.skills.length === 0) missing.push('Skills');
    if (!profile.projects?.trim() && !profile.experience?.trim()) missing.push('Projects or Experience');
    return missing;
  }, [profile]);

  const regenerateDraft = (
    nextStartupId = startupId,
    nextFounderId = founderId,
    nextAngle = angle,
    nextHook = customHook
  ) => {
    const entry = startupsWithMatch.find((item) => item.startup.id === nextStartupId) || startupsWithMatch[0];
    const founder =
      entry.startup.founders.find((f) => f.id === nextFounderId) || entry.startup.founders[0] || null;
    const result = generateOutreachDraft({
      profile,
      startup: entry.startup,
      founder,
      angle: nextAngle,
      matchResult: entry.match,
      customHook: nextHook,
    });
    setSubject(result.subject);
    setBody(result.body);
    setValidationError('');
    setStatusMessage({
      type: 'info',
      text: `Template draft regenerated for ${entry.startup.name} using your profile data.`,
    });
  };

  const handleStartupChange = (newStartupId) => {
    const entry = startupsWithMatch.find((item) => item.startup.id === newStartupId);
    const firstFounderId = entry?.startup.founders[0]?.id || '';
    setStartupId(newStartupId);
    setFounderId(firstFounderId);
    setDraftId('');
    regenerateDraft(newStartupId, firstFounderId, angle);
  };

  const handleFounderChange = (newFounderId) => {
    setFounderId(newFounderId);
    regenerateDraft(startupId, newFounderId, angle);
  };

  const handleAngleChange = (newAngle) => {
    setAngle(newAngle);
    regenerateDraft(startupId, founderId, newAngle);
  };

  const validateDraft = () => {
    if (!subject.trim()) {
      setValidationError('Subject line is required before saving.');
      return false;
    }
    if (!body.trim() || body.trim().length < 20) {
      setValidationError('Email body must be at least 20 characters.');
      return false;
    }
    setValidationError('');
    return true;
  };

  const handleSave = (targetStatus = existingDraft?.status || 'draft') => {
    if (!validateDraft()) return null;
    const saved = onSaveOutreach({
      id: draftId || undefined,
      startupId: currentStartup.id,
      startupName: currentStartup.name,
      founderId: currentFounder?.id || '',
      founderName: currentFounder?.name || 'Team',
      founderRole: currentFounder?.role || '',
      angle,
      subject: subject.trim(),
      body: body.trim(),
      customHook: customHook.trim(),
      notes: notes.trim(),
      status: targetStatus,
    });
    setDraftId(saved.id);
    setStatusMessage({
      type: 'success',
      text:
        targetStatus === 'test-sent'
          ? `Test-send logged to your own verified email (${profile.email}) and saved in Outreach Tracker.`
          : 'Draft saved to Outreach Tracker.',
    });
    return saved;
  };

  const handleCopy = async () => {
    const fullText = `Subject: ${subject}\n\n${body}`;
    try {
      await navigator.clipboard.writeText(fullText);
      setStatusMessage({ type: 'success', text: 'Subject and email body copied to clipboard.' });
    } catch {
      setStatusMessage({
        type: 'warning',
        text: 'Clipboard access blocked by browser. You can copy directly from the text boxes.',
      });
    }
  };

  const canTestSend = Boolean(profile.email?.trim() && profile.emailVerifiedForTest);

  const handleTestSendToSelf = () => {
    if (!canTestSend) {
      setValidationError('Add and verify your own email address in My Profile to enable self test-sends.');
      return;
    }
    const saved = handleSave('test-sent');
    if (!saved) return;

    const mailtoHref = `mailto:${encodeURIComponent(profile.email.trim())}?subject=${encodeURIComponent(
      `[Test Draft for ${currentStartup.name}] ${subject.trim()}`
    )}&body=${encodeURIComponent(body.trim())}`;

    window.open(mailtoHref, '_blank', 'noopener,noreferrer');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Personalised Email Writer</h1>
          <p className="page-subtitle">
            Generate editable cold-email drafts using your real profile details. Founders are never emailed
            automatically.
          </p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-secondary" onClick={() => onNavigate('outreach')}>
            View Outreach Tracker
          </button>
        </div>
      </div>

      {missingProfileFields.length > 0 && (
        <div
          className="notice notice-warning"
          style={{
            marginBottom: '18px',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
            <AlertCircleIcon size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <strong>Profile details missing ({missingProfileFields.join(', ')}):</strong> StartupConnect will not
              invent achievements or qualifications. Placeholders remain until you update your profile.
            </div>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate('profile')}>
            Update My Profile
          </button>
        </div>
      )}

      <div className="writer-layout">
        {/* Left Configuration Column */}
        <aside className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="form-field">
            <label className="form-label" htmlFor="writer-startup">
              Target Startup
            </label>
            <select
              id="writer-startup"
              className="select"
              value={currentStartup.id}
              onChange={(e) => handleStartupChange(e.target.value)}
            >
              {startupsWithMatch.map(({ startup, match }) => (
                <option key={startup.id} value={startup.id}>
                  {startup.name} ({startup.industry} · {match.hasProfileSignal ? `${match.score}%` : '--'})
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="writer-founder">
              Recipient Founder
            </label>
            <select
              id="writer-founder"
              className="select"
              value={currentFounder?.id || ''}
              onChange={(e) => handleFounderChange(e.target.value)}
            >
              {currentStartup.founders.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} — {f.role}
                </option>
              ))}
            </select>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', marginTop: '4px' }}>
              <ContactStatusBadge
                status={founderContact?.status || 'unresearched'}
                isInferred={founderContact?.isInferred}
              />
              {founderContact?.email && (
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                  {founderContact.email}
                </span>
              )}
            </div>
            <span className="form-hint">
              {founderContact?.isInferred
                ? 'Inferred email is unverified — double-check or use LinkedIn/official channel.'
                : 'Real founder emails are never sent automatically from this app.'}
            </span>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="writer-custom-hook">
              Startup-Specific Personalisation (Optional)
            </label>
            <textarea
              id="writer-custom-hook"
              className="textarea"
              style={{ minHeight: '72px' }}
              value={customHook}
              onChange={(e) => setCustomHook(e.target.value)}
              placeholder={`Why ${currentStartup.name}? e.g., I tested your API docs / read your engineering post on...`}
            />
          </div>

          <div className="form-field">
            <span className="form-label">Outreach Angle</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {EMAIL_ANGLES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleAngleChange(item.id)}
                  className="card"
                  style={{
                    padding: '10px 12px',
                    textAlign: 'left',
                    borderColor: angle === item.id ? 'var(--blue-600)' : 'var(--border-color)',
                    background: angle === item.id ? 'var(--blue-50)' : 'var(--bg-surface)',
                  }}
                >
                  <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                    {item.label}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                    {item.description}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div
            className="card"
            style={{ padding: '12px', background: 'var(--bg-app)', display: 'flex', flexDirection: 'column', gap: '8px' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <StartupLogo name={currentStartup.name} color={currentStartup.brandColor} size={30} />
                <strong style={{ fontSize: '13px' }}>{currentStartup.name}</strong>
              </div>
              <MatchScoreBadge score={currentMatch.score} hasProfileSignal={currentMatch.hasProfileSignal} />
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{currentMatch.reasons[0]}</div>
            {currentMatch.hasProfileSignal && currentMatch.matchedSkills.length > 0 && (
              <div className="tag-row">
                {currentMatch.matchedSkills.slice(0, 4).map((skill) => (
                  <span key={skill} className="skill-chip-match">
                    {skill}
                  </span>
                ))}
              </div>
            )}
          </div>

          <button type="button" className="btn btn-secondary" onClick={() => regenerateDraft()}>
            Regenerate Template Draft
          </button>
        </aside>

        {/* Right Composer Column */}
        <section className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              flexWrap: 'wrap',
              paddingBottom: '12px',
              borderBottom: '1px solid var(--border-color)',
            }}
          >
            <div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Drafting for</div>
              <div style={{ fontSize: '14.5px', fontWeight: 600 }}>
                {currentFounder ? `${currentFounder.name} (${currentFounder.role})` : currentStartup.name} ·{' '}
                {currentStartup.name}
              </div>
            </div>
            <span className="badge badge-neutral">Manual Review Required Before Sending</span>
          </div>

          {statusMessage && (
            <div className={`notice notice-${statusMessage.type}`}>
              <CheckCircleIcon size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>{statusMessage.text}</span>
            </div>
          )}

          {validationError && (
            <div className="notice notice-error">
              <AlertCircleIcon size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>{validationError}</span>
            </div>
          )}

          <div className="form-field">
            <label className="form-label" htmlFor="email-subject">
              Email Subject
            </label>
            <input
              id="email-subject"
              type="text"
              className="input"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Enter email subject..."
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="email-body">
              Email Body
              <span className="form-hint" style={{ fontWeight: 400 }}>
                {body.trim() ? `${body.trim().split(/\s+/).length} words` : '0 words'}
              </span>
            </label>
            <textarea
              id="email-body"
              className="textarea"
              style={{ minHeight: '280px', fontFamily: 'inherit' }}
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="email-notes">
              Outreach Notes (Optional)
            </label>
            <input
              id="email-notes"
              type="text"
              className="input"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Verified careers page URL, sent via LinkedIn message on..."
            />
          </div>

          {/* Action Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              flexWrap: 'wrap',
              paddingTop: '8px',
              borderTop: '1px solid var(--border-color)',
            }}
          >
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-secondary" onClick={handleCopy}>
                <CopyIcon size={14} />
                <span>Copy Draft</span>
              </button>
              <button type="button" className="btn btn-primary" onClick={() => handleSave('draft')}>
                <MailIcon size={14} />
                <span>{draftId ? 'Update Saved Draft' : 'Save Draft'}</span>
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              {canTestSend ? (
                <button type="button" className="btn btn-navy" onClick={handleTestSendToSelf}>
                  <SendIcon size={14} />
                  <span>Test Send to {profile.email}</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => onNavigate('profile')}
                  title="Verify your own email in My Profile to enable self test-send"
                >
                  <ShieldCheckIcon size={14} />
                  <span>Verify Own Email for Test Send</span>
                </button>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

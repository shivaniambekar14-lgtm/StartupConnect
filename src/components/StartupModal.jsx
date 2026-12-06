import { ContactStatusBadge, MatchScoreBadge, VerificationBadge } from './Badge';
import {
  AlertCircleIcon,
  BookmarkIcon,
  ClipboardCheckIcon,
  CloseIcon,
  ExternalLinkIcon,
  GlobeIcon,
  MailIcon,
  MapPinIcon,
  ShieldCheckIcon,
} from './Icons';
import { StartupLogo } from './StartupLogo';

export function StartupModal({
  startup,
  match,
  contactRecords = [],
  savedFounderIds,
  onToggleSaveFounder,
  onDraftEmail,
  onResearchContacts,
  onClose,
}) {
  if (!startup) return null;

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="startup-modal-title"
    >
      <div className="modal-panel">
        <div className="modal-header">
          <div className="startup-identity">
            <StartupLogo name={startup.name} color={startup.brandColor} size={46} />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <h2 id="startup-modal-title" style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>
                  {startup.name}
                </h2>
                <VerificationBadge status={startup.verificationStatus} />
                <MatchScoreBadge score={match.score} hasProfileSignal={match.hasProfileSignal} />
              </div>
              <div className="startup-meta-line" style={{ marginTop: '4px' }}>
                <span>{startup.industry}</span>
                <span>·</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                  <MapPinIcon size={12} /> {startup.location}
                </span>
                <span>·</span>
                <span>Founded {startup.foundedYear}</span>
                <span>·</span>
                <span>{startup.stage}</span>
              </div>
            </div>
          </div>

          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close modal">
            <CloseIcon size={16} />
          </button>
        </div>

        <div className="modal-body">
          <div>
            <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-primary)', fontWeight: 500 }}>
              {startup.tagline}
            </p>
            <p style={{ margin: '8px 0 0', fontSize: '13.5px', color: 'var(--text-secondary)' }}>
              {startup.description}
            </p>
          </div>

          <div className="notice notice-warning">
            <AlertCircleIcon size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <strong>Hiring &amp; Outreach Responsibility Notice:</strong> {startup.hiringNote}
            </div>
          </div>

          {/* Transparent Match Breakdown */}
          <div className="card card-pad" style={{ background: 'var(--bg-app)' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
                marginBottom: '10px',
                flexWrap: 'wrap',
              }}
            >
              <strong style={{ fontSize: '13.5px' }}>Transparent Rule-Based Match Breakdown</strong>
              <span className="badge badge-neutral">Deterministic Scoring (Not AI)</span>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                gap: '10px',
                marginBottom: '12px',
              }}
            >
              {[
                { label: 'Skills', val: match.breakdown.skills },
                { label: 'Interests', val: match.breakdown.interests },
                { label: 'Projects/Exp', val: match.breakdown.projects },
                { label: 'Edu & City', val: match.breakdown.context },
              ].map((item) => (
                <div
                  key={item.label}
                  style={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '8px',
                    padding: '8px 10px',
                  }}
                >
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{item.label}</div>
                  <div style={{ fontSize: '14px', fontWeight: 600 }}>
                    {item.val.earned} / {item.val.max}
                  </div>
                </div>
              ))}
            </div>

            <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13px', color: 'var(--text-secondary)' }}>
              {match.reasons.map((reason) => (
                <li key={reason} style={{ marginBottom: '3px' }}>
                  {reason}
                </li>
              ))}
            </ul>

            {match.hasProfileSignal && (
              <div className="form-grid" style={{ marginTop: '12px' }}>
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--green-700)', marginBottom: '6px' }}>
                    Matching Skills ({match.matchedSkills.length})
                  </div>
                  <div className="tag-row">
                    {match.matchedSkills.length > 0 ? (
                      match.matchedSkills.map((skill) => (
                        <span key={skill} className="skill-chip-match">
                          {skill}
                        </span>
                      ))
                    ) : (
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>No direct skill overlap yet</span>
                    )}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--amber-700)', marginBottom: '6px' }}>
                    Missing / Unlisted Skills ({match.missingSkills.length})
                  </div>
                  <div className="tag-row">
                    {match.missingSkills.length > 0 ? (
                      match.missingSkills.map((skill) => (
                        <span key={skill} className="skill-chip-missing">
                          {skill}
                        </span>
                      ))
                    ) : (
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>No major skill gaps detected</span>
                    )}
                  </div>
                </div>
              </div>
            )}

            {match.improvementSuggestions?.length > 0 && (
              <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
                  Suggestions to Improve Your Profile Fit
                </div>
                <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                  {match.improvementSuggestions.map((tip) => (
                    <li key={tip} style={{ marginBottom: '2px' }}>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Verification Split */}
          <div className="form-grid">
            <div className="card card-pad">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: 'var(--green-700)',
                  marginBottom: '8px',
                }}
              >
                <ShieldCheckIcon size={15} />
                Verified Information
              </div>
              <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                {startup.verifiedFields.map((field) => (
                  <li key={field}>{field}</li>
                ))}
              </ul>
            </div>

            <div className="card card-pad">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: 'var(--amber-700)',
                  marginBottom: '8px',
                }}
              >
                <AlertCircleIcon size={15} />
                Requires Verification
              </div>
              <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                {startup.needsVerificationFields.map((field) => (
                  <li key={field}>{field}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Founders */}
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
                flexWrap: 'wrap',
                marginBottom: '10px',
              }}
            >
              <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 600 }}>
                Publicly Listed Founders ({startup.founders.length})
              </h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <ContactStatusBadge
                  status={
                    startup.contactResearchStatus === 'in_progress'
                      ? 'syntax_checked'
                      : startup.contactResearchStatus || 'unresearched'
                  }
                />
                {startup.lastResearchedDate && (
                  <span style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                    Last researched: {startup.lastResearchedDate}
                  </span>
                )}
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {startup.founders.map((founder) => {
                const isSaved = savedFounderIds.includes(founder.id);
                const contact = contactRecords.find(
                  (c) => c.founderId === founder.id || c.id === founder.id
                );
                return (
                  <div
                    key={founder.id}
                    className="card"
                    style={{
                      padding: '12px 14px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: '13.5px' }}>{founder.name}</strong>
                        <span className="badge badge-neutral">{founder.role}</span>
                        {contact && <ContactStatusBadge status={contact.status} isInferred={contact.isInferred} />}
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '3px' }}>
                        {founder.bioNote} · Source:{' '}
                        <a href={contact?.sourceUrl || founder.sourceUrl} target="_blank" rel="noreferrer noopener">
                          {founder.sourceLabel}
                        </a>{' '}
                        ·{' '}
                        {contact?.email ? (
                          <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
                            {contact.email}
                          </span>
                        ) : (
                          'Email not published (never fabricated)'
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <a
                        href={founder.profileUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="btn btn-secondary btn-sm"
                      >
                        <span>{founder.profileLinkVerified ? 'LinkedIn' : 'Search LinkedIn'}</span>
                        <ExternalLinkIcon size={12} />
                      </a>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => onToggleSaveFounder(founder.id)}
                      >
                        <BookmarkIcon size={13} filled={isSaved} />
                        <span>{isSaved ? 'Saved' : 'Save'}</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => {
                          onClose();
                          onDraftEmail(startup.id, founder.id);
                        }}
                      >
                        <MailIcon size={13} />
                        <span>Draft Email</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Sources */}
          <div>
            <h3 style={{ margin: '0 0 8px', fontSize: '13.5px', fontWeight: 600 }}>Reliable Source Links</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {startup.sources.map((src) => (
                <a
                  key={src.url}
                  href={src.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="btn btn-secondary btn-sm"
                >
                  <span>{src.label}</span>
                  <ExternalLinkIcon size={12} />
                </a>
              ))}
              {startup.contactPageUrl && (
                <a
                  href={startup.contactPageUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="btn btn-secondary btn-sm"
                >
                  <GlobeIcon size={12} />
                  <span>Official Contact Page</span>
                  <ExternalLinkIcon size={12} />
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <a
              href={startup.website}
              target="_blank"
              rel="noreferrer noopener"
              className="btn btn-secondary btn-sm"
            >
              <span>Visit Official Website</span>
              <ExternalLinkIcon size={13} />
            </a>
            {onResearchContacts && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onResearchContacts(startup.name)}
              >
                <ClipboardCheckIcon size={13} />
                <span>Research Contacts</span>
              </button>
            )}
          </div>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              onClose();
              onDraftEmail(startup.id, startup.founders[0]?.id || '');
            }}
          >
            <MailIcon size={14} />
            <span>Write Personalised Cold Email</span>
          </button>
        </div>
      </div>
    </div>
  );
}

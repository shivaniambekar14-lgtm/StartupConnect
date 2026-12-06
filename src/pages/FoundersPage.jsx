import { useMemo, useState } from 'react';
import { ContactStatusBadge, VerificationBadge } from '../components/Badge';
import {
  AlertCircleIcon,
  BookmarkIcon,
  ClipboardCheckIcon,
  ExternalLinkIcon,
  MailIcon,
  MapPinIcon,
  SearchIcon,
} from '../components/Icons';
import { StartupLogo } from '../components/StartupLogo';
import { INDUSTRIES } from '../data/startups';

export function FoundersPage({
  founders,
  contactRecords = [],
  initialSearch = '',
  savedFounderIds,
  onToggleSaveFounder,
  onDraftEmail,
  onResearchContact,
}) {
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [industry, setIndustry] = useState('All');
  const [savedOnly, setSavedOnly] = useState(false);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return founders.filter((founder) => {
      const matchesText =
        !q ||
        founder.name.toLowerCase().includes(q) ||
        founder.startupName.toLowerCase().includes(q) ||
        founder.role.toLowerCase().includes(q);
      const matchesIndustry = industry === 'All' || founder.industry === industry;
      const matchesSaved = !savedOnly || savedFounderIds.includes(founder.id);
      return matchesText && matchesIndustry && matchesSaved;
    });
  }, [founders, searchQuery, industry, savedOnly, savedFounderIds]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Founder Directory</h1>
          <p className="page-subtitle">
            Publicly documented founders and leadership profiles with source references.
          </p>
        </div>
      </div>

      <div className="notice notice-info" style={{ marginBottom: '18px' }}>
        <AlertCircleIcon size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
        <div>
          <strong>Responsible Contact Policy:</strong> StartupConnect does not fabricate or guess founder email
          addresses. Use verified public links or official company channels to initiate outreach.
        </div>
      </div>

      <div className="card filter-bar">
        <div style={{ position: 'relative', flex: '1 1 240px', minWidth: '200px' }}>
          <span
            style={{
              position: 'absolute',
              left: '10px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)',
              display: 'flex',
            }}
          >
            <SearchIcon size={15} />
          </span>
          <input
            type="search"
            className="input"
            style={{ paddingLeft: '32px' }}
            placeholder="Search founder name, role, or startup..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search founders"
          />
        </div>

        <select
          className="select"
          style={{ width: 'auto', minWidth: '180px' }}
          value={industry}
          onChange={(e) => setIndustry(e.target.value)}
          aria-label="Filter founders by industry"
        >
          {INDUSTRIES.map((ind) => (
            <option key={ind} value={ind}>
              {ind === 'All' ? 'All Industries' : ind}
            </option>
          ))}
        </select>

        <button
          type="button"
          className={`btn btn-sm ${savedOnly ? 'btn-navy' : 'btn-secondary'}`}
          onClick={() => setSavedOnly((prev) => !prev)}
        >
          <BookmarkIcon size={14} filled={savedOnly} />
          <span>Saved Founders ({savedFounderIds.length})</span>
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-icon">
            <BookmarkIcon size={20} />
          </div>
          <h3 className="empty-title">No founders found</h3>
          <p className="empty-desc">
            {savedOnly
              ? 'You have not bookmarked any founders matching these filters yet.'
              : 'Try adjusting your search query or industry filter.'}
          </p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setSearchQuery('');
              setIndustry('All');
              setSavedOnly(false);
            }}
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="founder-grid">
          {filtered.map((founder) => {
            const isSaved = savedFounderIds.includes(founder.id);
            const contact = contactRecords.find((c) => c.founderId === founder.id || c.id === founder.id);
            return (
              <article key={founder.id} className="card card-hover startup-card">
                <div className="startup-card-head">
                  <div className="startup-identity">
                    <StartupLogo name={founder.name} color={founder.startupBrandColor} size={40} />
                    <div style={{ minWidth: 0 }}>
                      <h2 className="startup-name">{founder.name}</h2>
                      <div className="startup-meta-line">
                        <span>{founder.role}</span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    className={`btn btn-sm ${isSaved ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => onToggleSaveFounder(founder.id)}
                    aria-label={isSaved ? `Remove ${founder.name} from saved` : `Save ${founder.name}`}
                  >
                    <BookmarkIcon size={13} filled={isSaved} />
                    <span>{isSaved ? 'Saved' : 'Save'}</span>
                  </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span className="badge badge-blue">{founder.startupName}</span>
                  <span className="badge badge-neutral">
                    <MapPinIcon size={11} />
                    {founder.location}
                  </span>
                  <VerificationBadge status={founder.startupVerificationStatus} />
                  {contact && <ContactStatusBadge status={contact.status} isInferred={contact.isInferred} />}
                </div>

                <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)' }}>{founder.bioNote}</p>

                <div
                  style={{
                    fontSize: '12px',
                    color: 'var(--text-muted)',
                    background: 'var(--bg-app)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '8px',
                    padding: '8px 10px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                  }}
                >
                  <div>
                    Source:{' '}
                    <a href={contact?.sourceUrl || founder.sourceUrl} target="_blank" rel="noreferrer noopener">
                      {founder.sourceLabel} <ExternalLinkIcon size={11} />
                    </a>
                  </div>
                  <div>
                    Email:{' '}
                    {contact?.email ? (
                      <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
                        {contact.email} {contact.isInferred ? '(Inferred — Unverified)' : ''}
                      </span>
                    ) : contact?.status === 'not_found' ? (
                      'Not found on official sources'
                    ) : (
                      'Not publicly listed (not invented)'
                    )}
                  </div>
                </div>

                <div className="startup-card-footer">
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    <a
                      href={founder.profileUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="btn btn-secondary btn-sm"
                    >
                      <span>{founder.profileLinkVerified ? 'LinkedIn' : 'Verify LinkedIn'}</span>
                      <ExternalLinkIcon size={12} />
                    </a>
                    {onResearchContact && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => onResearchContact(founder.startupName)}
                      >
                        <ClipboardCheckIcon size={12} />
                        <span>Research</span>
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => onDraftEmail(founder.startupId, founder.id)}
                  >
                    <MailIcon size={13} />
                    <span>Draft Email</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

import { useMemo, useState } from 'react';
import { ContactStatusBadge } from '../components/Badge';
import {
  AlertCircleIcon,
  CheckCircleIcon,
  ClipboardCheckIcon,
  CloseIcon,
  EditIcon,
  ExternalLinkIcon,
  GlobeIcon,
  MailIcon,
  PlusIcon,
  SearchIcon,
  ShieldCheckIcon,
  TrashIcon,
} from '../components/Icons';
import { StartupLogo } from '../components/StartupLogo';
import {
  checkEmailSyntax,
  computeContactResearchMetrics,
  CONTACT_STATUSES,
  validateContactFinding,
} from '../utils/contactVerification';

function todayIsoDate() {
  return new Date().toISOString().slice(0, 10);
}

function getOriginFromRecord(record) {
  if (!record) return 'public_source';
  if (record.status === 'not_found') return 'not_found';
  if (record.isInferred) return 'pattern_inferred';
  return 'public_source';
}

function ContactResearchModal({ initialRecord, startups, onSave, onClose }) {
  const isNew = !initialRecord?.id;
  const [selectedStartupId, setSelectedStartupId] = useState(
    initialRecord?.startupId || startups[0]?.id || 'custom'
  );
  const [startupName, setStartupName] = useState(
    initialRecord?.startupName || startups[0]?.name || ''
  );
  const [officialWebsite, setOfficialWebsite] = useState(
    initialRecord?.officialWebsite || startups[0]?.website || ''
  );
  const [contactPageUrl, setContactPageUrl] = useState(
    initialRecord?.contactPageUrl || startups[0]?.contactPageUrl || ''
  );
  const [founderName, setFounderName] = useState(initialRecord?.founderName || '');
  const [role, setRole] = useState(initialRecord?.role || 'Founder');
  const [origin, setOrigin] = useState(() => getOriginFromRecord(initialRecord));
  const [email, setEmail] = useState(initialRecord?.email || '');
  const [sourceUrl, setSourceUrl] = useState(
    initialRecord?.sourceUrl || startups[0]?.website || ''
  );
  const [status, setStatus] = useState(
    initialRecord?.status && initialRecord.status !== 'unresearched'
      ? initialRecord.status
      : 'publicly_listed'
  );
  const [notes, setNotes] = useState(initialRecord?.notes || '');
  const [lastResearchedDate, setLastResearchedDate] = useState(
    initialRecord?.lastResearchedDate || todayIsoDate()
  );
  const [syntaxFeedback, setSyntaxFeedback] = useState(null);
  const [error, setError] = useState('');

  const isInferred = origin === 'pattern_inferred';

  const handleStartupPick = (value) => {
    setSelectedStartupId(value);
    if (value === 'custom') {
      setStartupName('');
      setOfficialWebsite('');
      setContactPageUrl('');
      return;
    }
    const found = startups.find((s) => s.id === value);
    if (found) {
      setStartupName(found.name);
      setOfficialWebsite(found.website);
      setContactPageUrl(found.contactPageUrl || '');
      if (!sourceUrl) setSourceUrl(found.contactPageUrl || found.website);
    }
  };

  const handleOriginChange = (nextOrigin) => {
    setOrigin(nextOrigin);
    setError('');
    setSyntaxFeedback(null);
    if (nextOrigin === 'not_found') {
      setEmail('');
      setStatus('not_found');
    } else if (nextOrigin === 'pattern_inferred') {
      if (status === 'publicly_listed' || status === 'deliverability_verified' || status === 'not_found') {
        setStatus('inferred_unverified');
      }
    } else {
      if (status === 'inferred_unverified' || status === 'not_found') {
        setStatus('publicly_listed');
      }
    }
  };

  const handleRunSyntaxCheck = () => {
    const result = checkEmailSyntax(email);
    setSyntaxFeedback(result);
    if (result.valid && status !== 'deliverability_verified' && status !== 'not_found') {
      setStatus('syntax_checked');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validation = validateContactFinding({
      founderName,
      startupName,
      officialWebsite,
      email: origin === 'not_found' ? '' : email,
      sourceUrl,
      status,
      isInferred,
      notes,
      lastResearchedDate,
    });

    if (!validation.ok) {
      setError(validation.error);
      return;
    }

    onSave({
      ...(initialRecord || {}),
      id: initialRecord?.id || `contact_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      founderId: initialRecord?.founderId || '',
      founderName: founderName.trim(),
      role: role.trim() || 'Founder',
      startupId: selectedStartupId === 'custom' ? `custom_${startupName.trim().toLowerCase().replace(/\s+/g, '-')}` : selectedStartupId,
      startupName: startupName.trim(),
      officialWebsite: officialWebsite.trim(),
      contactPageUrl: contactPageUrl.trim(),
      profileUrl: initialRecord?.profileUrl || '',
      email: origin === 'not_found' ? '' : email.trim(),
      sourceUrl: sourceUrl.trim(),
      sourceLabel: initialRecord?.sourceLabel || 'Researched Source',
      status,
      isInferred,
      notes: notes.trim(),
      lastResearchedDate,
      isCustom: initialRecord ? Boolean(initialRecord.isCustom) : true,
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
    >
      <div className="modal-panel">
        <div className="modal-header">
          <div>
            <h2 id="contact-modal-title" style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>
              {isNew ? 'Add Contact Research Finding' : `Update Contact Research · ${initialRecord.founderName}`}
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: '12.5px', color: 'var(--text-muted)' }}>
              Store publicly listed emails with credible sources, or record unverified/not-found research honestly.
            </p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close modal">
            <CloseIcon size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && (
              <div className="notice notice-error" role="alert">
                <AlertCircleIcon size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>{error}</span>
              </div>
            )}

            <div className="form-grid">
              {isNew && (
                <div className="form-field full">
                  <label className="form-label" htmlFor="cd-startup-select">
                    Startup Reference
                  </label>
                  <select
                    id="cd-startup-select"
                    className="select"
                    value={selectedStartupId}
                    onChange={(e) => handleStartupPick(e.target.value)}
                  >
                    {startups.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.industry})
                      </option>
                    ))}
                    <option value="custom">+ Custom Startup (Not in curated list)</option>
                  </select>
                </div>
              )}

              <div className="form-field">
                <label className="form-label" htmlFor="cd-founder-name">
                  Founder Name *
                </label>
                <input
                  id="cd-founder-name"
                  type="text"
                  className="input"
                  value={founderName}
                  onChange={(e) => setFounderName(e.target.value)}
                  disabled={!isNew && !initialRecord?.isCustom}
                  placeholder="e.g., Harshil Mathur"
                  required
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="cd-founder-role">
                  Role / Title
                </label>
                <input
                  id="cd-founder-role"
                  type="text"
                  className="input"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g., Co-founder & CEO"
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="cd-startup-name">
                  Startup Name *
                </label>
                <input
                  id="cd-startup-name"
                  type="text"
                  className="input"
                  value={startupName}
                  onChange={(e) => setStartupName(e.target.value)}
                  disabled={isNew ? selectedStartupId !== 'custom' : !initialRecord?.isCustom}
                  placeholder="e.g., Razorpay"
                  required
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="cd-website">
                  Official Website
                </label>
                <input
                  id="cd-website"
                  type="url"
                  className="input"
                  value={officialWebsite}
                  onChange={(e) => setOfficialWebsite(e.target.value)}
                  placeholder="https://company.com"
                />
              </div>

              <div className="form-field full">
                <span className="form-label">Finding Type / Origin *</span>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {[
                    {
                      id: 'public_source',
                      label: 'Publicly Listed on Credible Source',
                    },
                    {
                      id: 'pattern_inferred',
                      label: 'Inferred / Guessed (Never Marked Verified)',
                    },
                    {
                      id: 'not_found',
                      label: 'No Public Email Found',
                    },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`btn btn-sm ${origin === opt.id ? 'btn-navy' : 'btn-secondary'}`}
                      onClick={() => handleOriginChange(opt.id)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                {isInferred && (
                  <span className="form-hint" style={{ color: 'var(--amber-700)' }}>
                    Integrity Rule: Inferred or guessed emails can never be marked as Publicly Listed or Deliverability Verified.
                  </span>
                )}
              </div>

              {origin !== 'not_found' && (
                <div className="form-field full">
                  <label className="form-label" htmlFor="cd-email">
                    Professional Email Address *
                  </label>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <input
                      id="cd-email"
                      type="email"
                      className="input"
                      style={{ flex: '1 1 240px' }}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setSyntaxFeedback(null);
                      }}
                      placeholder="name@company.com"
                      required
                    />
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={handleRunSyntaxCheck}
                    >
                      <CheckCircleIcon size={14} />
                      <span>Check Syntax</span>
                    </button>
                  </div>
                  {syntaxFeedback && (
                    <span
                      className="form-hint"
                      style={{ color: syntaxFeedback.valid ? 'var(--green-700)' : 'var(--red-700)' }}
                    >
                      {syntaxFeedback.reason}
                    </span>
                  )}
                </div>
              )}

              <div className="form-field">
                <label className="form-label" htmlFor="cd-status">
                  Contact Status *
                </label>
                <select
                  id="cd-status"
                  className="select"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  {CONTACT_STATUSES.map((st) => {
                    const disabled =
                      (isInferred &&
                        (st.value === 'publicly_listed' || st.value === 'deliverability_verified')) ||
                      (origin !== 'not_found' && st.value === 'not_found') ||
                      (origin === 'not_found' && st.value !== 'not_found');
                    return (
                      <option key={st.value} value={st.value} disabled={disabled}>
                        {st.label}
                        {disabled ? ' (Unavailable for this origin)' : ''}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="cd-date">
                  Last Researched Date *
                </label>
                <input
                  id="cd-date"
                  type="date"
                  className="input"
                  value={lastResearchedDate}
                  onChange={(e) => setLastResearchedDate(e.target.value)}
                  required
                />
              </div>

              <div className="form-field full">
                <label className="form-label" htmlFor="cd-source-url">
                  Credible Source URL *
                </label>
                <input
                  id="cd-source-url"
                  type="url"
                  className="input"
                  value={sourceUrl}
                  onChange={(e) => setSourceUrl(e.target.value)}
                  placeholder="https://company.com/about or https://company.com/contact"
                  required
                />
                <span className="form-hint">
                  Store the exact public page where this email was published—or the official page checked when marking Not Found.
                </span>
              </div>

              <div className="form-field full">
                <label className="form-label" htmlFor="cd-notes">
                  Research Notes {status === 'deliverability_verified' ? '(Verification evidence required *)' : '(Optional)'}
                </label>
                <textarea
                  id="cd-notes"
                  className="textarea"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Document where you checked, contact channel alternatives (LinkedIn/careers portal), or external deliverability verification evidence..."
                />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              <ClipboardCheckIcon size={14} />
              <span>Save Research Finding</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ContactDiscoveryPage({
  contactRecords,
  startups,
  initialStartupFilter = 'All',
  onSaveContactRecord,
  onDeleteCustomContact,
  onDraftEmail,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [startupFilter, setStartupFilter] = useState(initialStartupFilter);
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('status');
  const [editingRecord, setEditingRecord] = useState(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [banner, setBanner] = useState(null);

  const metrics = useMemo(() => computeContactResearchMetrics(contactRecords), [contactRecords]);

  const startupOptions = useMemo(() => {
    const names = Array.from(new Set(contactRecords.map((r) => r.startupName).filter(Boolean))).sort();
    return ['All', ...names];
  }, [contactRecords]);

  const startupIdSet = useMemo(() => new Set(startups.map((s) => s.id)), [startups]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = contactRecords.filter((rec) => {
      const matchesQuery =
        !q ||
        rec.founderName.toLowerCase().includes(q) ||
        rec.startupName.toLowerCase().includes(q) ||
        (rec.email || '').toLowerCase().includes(q) ||
        (rec.notes || '').toLowerCase().includes(q);
      const matchesStartup = startupFilter === 'All' || rec.startupName === startupFilter;
      const matchesStatus = statusFilter === 'all' || rec.status === statusFilter;
      return matchesQuery && matchesStartup && matchesStatus;
    });

    const statusOrder = {
      deliverability_verified: 0,
      publicly_listed: 1,
      syntax_checked: 2,
      inferred_unverified: 3,
      not_found: 4,
      unresearched: 5,
    };

    return [...list].sort((a, b) => {
      if (sortBy === 'startup') return a.startupName.localeCompare(b.startupName);
      if (sortBy === 'founder') return a.founderName.localeCompare(b.founderName);
      if (sortBy === 'recent') {
        return (b.lastResearchedDate || '').localeCompare(a.lastResearchedDate || '');
      }
      const diff = (statusOrder[a.status] ?? 9) - (statusOrder[b.status] ?? 9);
      return diff !== 0 ? diff : a.startupName.localeCompare(b.startupName);
    });
  }, [contactRecords, searchQuery, startupFilter, statusFilter, sortBy]);

  const handleSaveFinding = (record) => {
    onSaveContactRecord(record);
    setEditingRecord(null);
    setIsAddingNew(false);
    setBanner({
      type: 'success',
      text: `Saved contact research for ${record.founderName} (${record.startupName}).`,
    });
  };

  const resetFilters = () => {
    setSearchQuery('');
    setStartupFilter('All');
    setStatusFilter('all');
    setSortBy('status');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Founder Contact Discovery</h1>
          <p className="page-subtitle">
            Research, verify, and track publicly documented founder contact channels with source accountability.
          </p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-primary" onClick={() => setIsAddingNew(true)}>
            <PlusIcon size={15} />
            <span>Add Research Finding</span>
          </button>
        </div>
      </div>

      {/* Responsible Research Guardrail */}
      <div className="notice notice-info" style={{ marginBottom: '18px' }}>
        <ShieldCheckIcon size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
        <div>
          <strong>Responsible Contact Research Standard:</strong> Record publicly available professional emails only
          when backed by credible source URLs. Never scrape sites against their terms, bypass login/CAPTCHA gates, or
          mark inferred/guessed emails as verified.
        </div>
      </div>

      {banner && (
        <div className={`notice notice-${banner.type}`} style={{ marginBottom: '18px', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircleIcon size={16} />
            <span>{banner.text}</span>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setBanner(null)}
            aria-label="Dismiss notification"
          >
            <CloseIcon size={14} />
          </button>
        </div>
      )}

      {/* Contact Research Dashboard */}
      <section className="card card-pad" style={{ marginBottom: '20px' }} aria-label="Contact Research Dashboard">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            flexWrap: 'wrap',
            marginBottom: '14px',
          }}
        >
          <div>
            <h2 className="card-title">Contact Research Dashboard</h2>
            <p className="card-description">
              Live metrics computed directly from stored contact records ({metrics.totalFounders} total tracked founders)
            </p>
          </div>
          <span className="badge badge-blue">
            {metrics.completionPercentage}% Research Completion ({metrics.researchedCount}/{metrics.totalFounders})
          </span>
        </div>

        <div className="research-kpi-grid">
          <div className="research-stat-box">
            <div className="research-stat-label">Founders Researched</div>
            <div className="research-stat-val">{metrics.researchedCount}</div>
            <div className="research-stat-sub">of {metrics.totalFounders} tracked</div>
          </div>

          <div className="research-stat-box">
            <div className="research-stat-label">Publicly Listed Emails</div>
            <div className="research-stat-val" style={{ color: 'var(--blue-700)' }}>
              {metrics.publiclyListedCount}
            </div>
            <div className="research-stat-sub">With credible source URL</div>
          </div>

          <div className="research-stat-box">
            <div className="research-stat-label">Awaiting Verification</div>
            <div className="research-stat-val" style={{ color: 'var(--amber-700)' }}>
              {metrics.awaitingVerificationCount}
            </div>
            <div className="research-stat-sub">Public + Inferred + Syntax</div>
          </div>

          <div className="research-stat-box">
            <div className="research-stat-label">Deliverability Verified</div>
            <div className="research-stat-val" style={{ color: 'var(--green-700)' }}>
              {metrics.deliverabilityVerifiedCount}
            </div>
            <div className="research-stat-sub">Non-inferred &amp; confirmed</div>
          </div>

          <div className="research-stat-box">
            <div className="research-stat-label">Contacts Not Found</div>
            <div className="research-stat-val">{metrics.notFoundCount}</div>
            <div className="research-stat-sub">Use LinkedIn / official form</div>
          </div>

          <div className="research-stat-box">
            <div className="research-stat-label">Research Completion</div>
            <div className="research-stat-val">{metrics.completionPercentage}%</div>
            <div className="progress-track" style={{ marginTop: '6px', background: 'var(--border-color)' }}>
              <div
                className="progress-fill"
                style={{ width: `${metrics.completionPercentage}%`, background: 'var(--blue-600)' }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <div className="card filter-bar">
        <div style={{ position: 'relative', flex: '1 1 220px', minWidth: '200px' }}>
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
            placeholder="Search founder, startup, email, or notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search contact discovery records"
          />
        </div>

        <select
          className="select"
          style={{ width: 'auto', minWidth: '175px' }}
          value={startupFilter}
          onChange={(e) => setStartupFilter(e.target.value)}
          aria-label="Filter by startup name"
        >
          {startupOptions.map((name) => (
            <option key={name} value={name}>
              {name === 'All' ? 'All Startups' : name}
            </option>
          ))}
        </select>

        <select
          className="select"
          style={{ width: 'auto', minWidth: '195px' }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by contact verification status"
        >
          <option value="all">All Contact Statuses</option>
          <option value="unresearched">Unresearched</option>
          {CONTACT_STATUSES.map((st) => (
            <option key={st.value} value={st.value}>
              {st.label}
            </option>
          ))}
        </select>

        <select
          className="select"
          style={{ width: 'auto', minWidth: '165px' }}
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort contact records"
        >
          <option value="status">Sort: Research Status</option>
          <option value="startup">Sort: Startup A – Z</option>
          <option value="founder">Sort: Founder A – Z</option>
          <option value="recent">Sort: Last Researched</option>
        </select>
      </div>

      {/* Results Count */}
      <div
        style={{
          marginBottom: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '12.5px',
          color: 'var(--text-muted)',
        }}
      >
        <span>
          Showing <strong>{filtered.length}</strong> of {contactRecords.length} founder contact records
        </span>
        {(searchQuery || startupFilter !== 'All' || statusFilter !== 'all') && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={resetFilters}>
            Clear Filters
          </button>
        )}
      </div>

      {/* Records Table / Empty State */}
      <div className="card">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <SearchIcon size={20} />
            </div>
            <h3 className="empty-title">No founder contacts match your filters</h3>
            <p className="empty-desc">
              Adjust your search, startup name filter, or contact verification status—or add a new research finding.
            </p>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={resetFilters}>
                Reset Filters
              </button>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setIsAddingNew(true)}>
                <PlusIcon size={14} />
                <span>Add Research Finding</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Founder &amp; Startup</th>
                  <th>Official Channels</th>
                  <th>Email &amp; Source</th>
                  <th>Status</th>
                  <th>Notes &amp; Date</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((rec) => {
                  const canOpenWriter = startupIdSet.has(rec.startupId);
                  return (
                    <tr key={rec.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <StartupLogo name={rec.founderName} color="#1e293b" size={34} />
                          <div>
                            <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                              {rec.founderName}
                              {rec.isCustom && (
                                <span className="badge badge-neutral" style={{ marginLeft: '6px' }}>
                                  Custom
                                </span>
                              )}
                            </div>
                            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                              {rec.role} · <strong style={{ color: 'var(--text-secondary)' }}>{rec.startupName}</strong>
                            </div>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '12px' }}>
                          {rec.officialWebsite ? (
                            <a href={rec.officialWebsite} target="_blank" rel="noreferrer noopener">
                              <GlobeIcon size={11} /> Official Site <ExternalLinkIcon size={10} />
                            </a>
                          ) : (
                            <span style={{ color: 'var(--text-muted)' }}>No website URL</span>
                          )}
                          {rec.contactPageUrl && (
                            <a href={rec.contactPageUrl} target="_blank" rel="noreferrer noopener">
                              Contact Page <ExternalLinkIcon size={10} />
                            </a>
                          )}
                          {rec.profileUrl && (
                            <a href={rec.profileUrl} target="_blank" rel="noreferrer noopener">
                              LinkedIn Profile <ExternalLinkIcon size={10} />
                            </a>
                          )}
                        </div>
                      </td>

                      <td style={{ maxWidth: '250px' }}>
                        {rec.email ? (
                          <div>
                            <div
                              style={{
                                fontFamily: 'var(--font-mono)',
                                fontSize: '12px',
                                fontWeight: 600,
                                color: 'var(--text-primary)',
                                wordBreak: 'break-all',
                              }}
                            >
                              {rec.email}
                            </div>
                            {rec.isInferred && (
                              <div style={{ fontSize: '11px', color: 'var(--amber-700)', marginTop: '2px' }}>
                                Inferred pattern — unverified
                              </div>
                            )}
                          </div>
                        ) : (
                          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                            {rec.status === 'not_found' ? 'No public email found' : 'Not recorded yet'}
                          </span>
                        )}

                        {rec.sourceUrl && (
                          <div style={{ fontSize: '11.5px', marginTop: '4px' }}>
                            Source:{' '}
                            <a href={rec.sourceUrl} target="_blank" rel="noreferrer noopener">
                              {rec.sourceLabel || 'Reference Link'} <ExternalLinkIcon size={10} />
                            </a>
                          </div>
                        )}
                      </td>

                      <td>
                        <ContactStatusBadge status={rec.status} isInferred={rec.isInferred} />
                      </td>

                      <td style={{ maxWidth: '230px' }}>
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                          {rec.notes || <span style={{ color: 'var(--text-muted)' }}>No notes yet</span>}
                        </div>
                        <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '4px' }}>
                          {rec.lastResearchedDate
                            ? `Researched: ${rec.lastResearchedDate}`
                            : 'Not researched yet'}
                        </div>
                      </td>

                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'inline-flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => setEditingRecord(rec)}
                          >
                            <EditIcon size={13} />
                            <span>{rec.status === 'unresearched' ? 'Research' : 'Edit'}</span>
                          </button>
                          {canOpenWriter && (
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => onDraftEmail(rec.startupId, rec.founderId || '')}
                              title="Open Personalised Email Writer"
                            >
                              <MailIcon size={13} />
                              <span>Draft</span>
                            </button>
                          )}
                          {rec.isCustom && (
                            <button
                              type="button"
                              className="btn btn-danger-ghost btn-sm"
                              onClick={() => onDeleteCustomContact(rec.id)}
                              aria-label={`Delete custom contact ${rec.founderName}`}
                            >
                              <TrashIcon size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {(editingRecord || isAddingNew) && (
        <ContactResearchModal
          initialRecord={editingRecord}
          startups={startups}
          onSave={handleSaveFinding}
          onClose={() => {
            setEditingRecord(null);
            setIsAddingNew(false);
          }}
        />
      )}
    </div>
  );
}

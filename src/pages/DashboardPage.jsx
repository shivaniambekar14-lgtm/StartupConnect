import { MatchScoreBadge, OutreachStatusBadge, VerificationBadge } from '../components/Badge';
import {
  ArrowRightIcon,
  BookmarkIcon,
  BuildingIcon,
  CheckCircleIcon,
  ClipboardCheckIcon,
  CompassIcon,
  MailIcon,
  SlidersIcon,
  UserCheckIcon,
} from '../components/Icons';
import { StartupLogo } from '../components/StartupLogo';

export function DashboardPage({
  startupsWithMatch,
  savedFounderIds,
  outreachRecords,
  contactMetrics,
  profile,
  profileCompleteness,
  hasSignals,
  onNavigate,
  onSelectStartup,
  onDraftEmail,
  onLoadDemoProfile,
}) {
  const matchedCount = hasSignals
    ? startupsWithMatch.filter((item) => item.match.score >= 45).length
    : 0;

  const recommended = [...startupsWithMatch]
    .sort((a, b) => b.match.score - a.match.score)
    .slice(0, 4);

  const recentOutreach = [...outreachRecords]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5);

  const draftsCount = outreachRecords.filter((r) => r.status === 'draft').length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            {profile.fullName?.trim()
              ? `Welcome back, ${profile.fullName.split(' ')[0]}`
              : 'StartupConnect Overview'}
          </h1>
          <p className="page-subtitle">
            Discover verified Indian startups, review transparent rule-based matches, and manage founder outreach.
          </p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-secondary" onClick={() => onNavigate('discover')}>
            <CompassIcon size={15} />
            <span>Explore Startups</span>
          </button>
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('writer')}>
            <MailIcon size={15} />
            <span>Compose Draft</span>
          </button>
        </div>
      </div>

      {!hasSignals && (
        <div
          className="notice notice-info"
          style={{
            marginBottom: '20px',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
            <UserCheckIcon size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <strong>Complete your profile to unlock rule-based startup matching.</strong>
              <div style={{ fontSize: '12.5px', marginTop: '2px', opacity: 0.9 }}>
                StartupConnect never fabricates user data. Add your real skills, interests, and projects—or load the
                sample student profile to test matching immediately.
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onLoadDemoProfile}>
              Load Sample Demo Profile
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => onNavigate('profile')}>
              Set Up My Profile
            </button>
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="card kpi-card">
          <div className="kpi-top">
            <span>Total Startups</span>
            <span className="kpi-icon">
              <BuildingIcon size={16} />
            </span>
          </div>
          <div className="kpi-value">{startupsWithMatch.length}</div>
          <div className="kpi-foot">Curated Indian startups with sources</div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-top">
            <span>Matched Startups</span>
            <span className="kpi-icon">
              <SlidersIcon size={16} />
            </span>
          </div>
          <div className="kpi-value">{matchedCount}</div>
          <div className="kpi-foot">
            {hasSignals ? 'Score >= 45% via rule-based fit' : 'Add profile skills to compute'}
          </div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-top">
            <span>Saved Founders</span>
            <span className="kpi-icon">
              <BookmarkIcon size={16} />
            </span>
          </div>
          <div className="kpi-value">{savedFounderIds.length}</div>
          <div className="kpi-foot">Bookmarked from public profiles</div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-top">
            <span>Email Drafts</span>
            <span className="kpi-icon">
              <MailIcon size={16} />
            </span>
          </div>
          <div className="kpi-value">{outreachRecords.length}</div>
          <div className="kpi-foot">{draftsCount} active draft(s) saved locally</div>
        </div>
      </div>

      {/* Contact Research Overview */}
      {contactMetrics && (
        <section className="card card-pad" style={{ marginBottom: '20px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              flexWrap: 'wrap',
              marginBottom: '12px',
            }}
          >
            <div>
              <h2 className="card-title">Contact Research Progress</h2>
              <p className="card-description">
                Calculated from actual stored founder contact records ({contactMetrics.completionPercentage}% researched)
              </p>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate('contacts')}>
              <ClipboardCheckIcon size={14} />
              <span>Open Contact Discovery</span>
            </button>
          </div>

          <div className="research-kpi-grid">
            <div className="research-stat-box">
              <div className="research-stat-label">Researched</div>
              <div className="research-stat-val">{contactMetrics.researchedCount}</div>
              <div className="research-stat-sub">of {contactMetrics.totalFounders} founders</div>
            </div>
            <div className="research-stat-box">
              <div className="research-stat-label">Publicly Listed</div>
              <div className="research-stat-val" style={{ color: 'var(--blue-700)' }}>
                {contactMetrics.publiclyListedCount}
              </div>
              <div className="research-stat-sub">Source-backed emails</div>
            </div>
            <div className="research-stat-box">
              <div className="research-stat-label">Awaiting Verification</div>
              <div className="research-stat-val" style={{ color: 'var(--amber-700)' }}>
                {contactMetrics.awaitingVerificationCount}
              </div>
              <div className="research-stat-sub">Pending confirmation</div>
            </div>
            <div className="research-stat-box">
              <div className="research-stat-label">Deliverability Verified</div>
              <div className="research-stat-val" style={{ color: 'var(--green-700)' }}>
                {contactMetrics.deliverabilityVerifiedCount}
              </div>
              <div className="research-stat-sub">Confirmed deliverable</div>
            </div>
            <div className="research-stat-box">
              <div className="research-stat-label">Not Found</div>
              <div className="research-stat-val">{contactMetrics.notFoundCount}</div>
              <div className="research-stat-sub">Official form / LinkedIn</div>
            </div>
            <div className="research-stat-box">
              <div className="research-stat-label">Completion</div>
              <div className="research-stat-val">{contactMetrics.completionPercentage}%</div>
              <div className="progress-track" style={{ marginTop: '6px', background: 'var(--border-color)' }}>
                <div
                  className="progress-fill"
                  style={{ width: `${contactMetrics.completionPercentage}%`, background: 'var(--blue-600)' }}
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Main Split Grid */}
      <div className="dashboard-grid">
        {/* Recommended Startups */}
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Recommended Startups</h2>
              <p className="card-description">
                Ranked using transparent rule-based matching against your profile ({profileCompleteness}% complete)
              </p>
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => onNavigate('discover')}>
              <span>View all</span>
              <ArrowRightIcon size={14} />
            </button>
          </div>

          <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {recommended.map(({ startup, match }) => (
              <div
                key={startup.id}
                className="card card-hover"
                style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '10px' }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
                  <div className="startup-identity">
                    <StartupLogo name={startup.name} color={startup.brandColor} size={38} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: '14.5px' }}>{startup.name}</strong>
                        <VerificationBadge status={startup.verificationStatus} />
                      </div>
                      <div className="startup-meta-line">
                        <span>{startup.industry}</span>
                        <span>·</span>
                        <span>{startup.location}</span>
                      </div>
                    </div>
                  </div>
                  <MatchScoreBadge score={match.score} hasProfileSignal={match.hasProfileSignal} />
                </div>

                <p style={{ margin: 0, fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                  <strong style={{ color: 'var(--text-primary)' }}>Why it matches:</strong> {match.reasons[0]}
                </p>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onSelectStartup(startup)}
                  >
                    Details &amp; Sources
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => onDraftEmail(startup.id, startup.founders[0]?.id || '')}
                  >
                    <MailIcon size={13} />
                    <span>Draft Email</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Recent Outreach Activity */}
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Recent Outreach Activity</h2>
              <p className="card-description">Latest saved drafts, test sends, and founder follow-ups</p>
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => onNavigate('outreach')}>
              <span>Open Tracker</span>
              <ArrowRightIcon size={14} />
            </button>
          </div>

          {recentOutreach.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <MailIcon size={20} />
              </div>
              <h3 className="empty-title">No outreach activity yet</h3>
              <p className="empty-desc">
                Generate a personalised cold email in the Email Writer and save it to track drafts, test sends, and
                replies.
              </p>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => onNavigate('writer')}>
                Create First Draft
              </button>
            </div>
          ) : (
            <div style={{ padding: '12px 20px' }}>
              {recentOutreach.map((record) => (
                <div
                  key={record.id}
                  style={{
                    padding: '12px 0',
                    borderBottom: '1px solid var(--border-color)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {record.startupName}
                      {record.founderName ? ` · ${record.founderName}` : ''}
                    </div>
                    <div
                      style={{
                        fontSize: '12px',
                        color: 'var(--text-muted)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        maxWidth: '280px',
                      }}
                    >
                      {record.subject}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                    <OutreachStatusBadge status={record.status} />
                  </div>
                </div>
              ))}
              <div style={{ paddingTop: '12px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-muted)' }}>
                <CheckCircleIcon size={14} />
                <span>Real founders are never emailed automatically from this app.</span>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

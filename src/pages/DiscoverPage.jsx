import { useMemo, useState } from 'react';
import { MatchScoreBadge, VerificationBadge } from '../components/Badge';
import {
  BookmarkIcon,
  ExternalLinkIcon,
  MailIcon,
  MapPinIcon,
  SearchIcon,
} from '../components/Icons';
import { StartupLogo } from '../components/StartupLogo';
import { INDUSTRIES, LOCATIONS } from '../data/startups';

export function DiscoverPage({
  startupsWithMatch,
  initialSearch = '',
  savedStartupIds,
  onToggleSaveStartup,
  onSelectStartup,
  onDraftEmail,
}) {
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [industry, setIndustry] = useState('All');
  const [location, setLocation] = useState('All');
  const [verificationFilter, setVerificationFilter] = useState('all');
  const [sortBy, setSortBy] = useState('match');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = startupsWithMatch.filter(({ startup }) => {
      const matchesName =
        !q ||
        startup.name.toLowerCase().includes(q) ||
        startup.tagline.toLowerCase().includes(q) ||
        startup.tags.some((t) => t.toLowerCase().includes(q));
      const matchesIndustry = industry === 'All' || startup.industry === industry;
      const matchesLocation = location === 'All' || startup.location === location;
      const matchesVerification =
        verificationFilter === 'all' || startup.verificationStatus === verificationFilter;

      return matchesName && matchesIndustry && matchesLocation && matchesVerification;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'match') {
        if (b.match.score !== a.match.score) return b.match.score - a.match.score;
        return a.startup.name.localeCompare(b.startup.name);
      }
      if (sortBy === 'newest') {
        return b.startup.foundedYear - a.startup.foundedYear;
      }
      return a.startup.name.localeCompare(b.startup.name);
    });
  }, [startupsWithMatch, searchQuery, industry, location, verificationFilter, sortBy]);

  const resetFilters = () => {
    setSearchQuery('');
    setIndustry('All');
    setLocation('All');
    setVerificationFilter('all');
    setSortBy('match');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Discover Indian Startups</h1>
          <p className="page-subtitle">
            {startupsWithMatch.length} real Indian startups with transparent verification flags, official sources, and
            rule-based matching.
          </p>
        </div>
      </div>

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
            placeholder="Search by startup name or skill tag..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search startups"
          />
        </div>

        <select
          className="select"
          style={{ width: 'auto', minWidth: '175px' }}
          value={industry}
          onChange={(e) => setIndustry(e.target.value)}
          aria-label="Filter by industry"
        >
          {INDUSTRIES.map((ind) => (
            <option key={ind} value={ind}>
              {ind === 'All' ? 'All Industries' : ind}
            </option>
          ))}
        </select>

        <select
          className="select"
          style={{ width: 'auto', minWidth: '150px' }}
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          aria-label="Filter by location"
        >
          {LOCATIONS.map((loc) => (
            <option key={loc} value={loc}>
              {loc === 'All' ? 'All Locations' : loc}
            </option>
          ))}
        </select>

        <select
          className="select"
          style={{ width: 'auto', minWidth: '175px' }}
          value={verificationFilter}
          onChange={(e) => setVerificationFilter(e.target.value)}
          aria-label="Filter by verification status"
        >
          <option value="all">All Verification States</option>
          <option value="verified">Verified Core Info</option>
          <option value="needs_verification">Needs Verification</option>
        </select>

        <select
          className="select"
          style={{ width: 'auto', minWidth: '145px' }}
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort startups"
        >
          <option value="match">Sort: Best Match</option>
          <option value="name">Sort: A – Z</option>
          <option value="newest">Sort: Newest</option>
        </select>
      </div>

      {/* Results Count */}
      <div
        style={{
          marginBottom: '14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '12.5px',
          color: 'var(--text-muted)',
        }}
      >
        <span>
          Showing <strong>{filtered.length}</strong> of {startupsWithMatch.length} startups
        </span>
        {(searchQuery || industry !== 'All' || location !== 'All' || verificationFilter !== 'all') && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={resetFilters}>
            Reset Filters
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-icon">
            <SearchIcon size={20} />
          </div>
          <h3 className="empty-title">No startups match your filters</h3>
          <p className="empty-desc">
            Try clearing your search term or switching industry and location filters.
          </p>
          <button type="button" className="btn btn-secondary btn-sm" onClick={resetFilters}>
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="startup-grid">
          {filtered.map(({ startup, match }) => {
            const isSaved = savedStartupIds.includes(startup.id);
            return (
              <article key={startup.id} className="card card-hover startup-card">
                <div className="startup-card-head">
                  <div className="startup-identity">
                    <StartupLogo name={startup.name} color={startup.brandColor} />
                    <div style={{ minWidth: 0 }}>
                      <h2 className="startup-name">{startup.name}</h2>
                      <div className="startup-meta-line">
                        <span>{startup.industry}</span>
                        <span>·</span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                          <MapPinIcon size={11} />
                          {startup.location}
                        </span>
                      </div>
                    </div>
                  </div>

                  <MatchScoreBadge score={match.score} hasProfileSignal={match.hasProfileSignal} />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                  <VerificationBadge status={startup.verificationStatus} />
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => onToggleSaveStartup(startup.id)}
                    aria-label={isSaved ? `Unsave ${startup.name}` : `Save ${startup.name}`}
                    title={isSaved ? 'Saved startup' : 'Bookmark startup'}
                  >
                    <BookmarkIcon size={14} filled={isSaved} />
                  </button>
                </div>

                <p className="startup-desc">{startup.description}</p>

                <div
                  style={{
                    fontSize: '12px',
                    color: 'var(--text-secondary)',
                    background: 'var(--bg-app)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '8px',
                    padding: '8px 10px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                  }}
                >
                  <div>
                    <strong style={{ color: 'var(--text-primary)' }}>Match insight:</strong> {match.reasons[0]}
                  </div>
                  {match.hasProfileSignal && (match.matchedSkills.length > 0 || match.missingSkills.length > 0) && (
                    <div className="tag-row">
                      {match.matchedSkills.slice(0, 3).map((skill) => (
                        <span key={`m-${skill}`} className="skill-chip-match">
                          + {skill}
                        </span>
                      ))}
                      {match.missingSkills.slice(0, 2).map((skill) => (
                        <span key={`g-${skill}`} className="skill-chip-missing" title="Missing from your profile">
                          Gap: {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="tag-row">
                  {startup.tags.slice(0, 4).map((tag) => (
                    <span key={tag} className="tag-chip">
                      {tag}
                    </span>
                  ))}
                </div>

                <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                  Source:{' '}
                  <a href={startup.sources[0].url} target="_blank" rel="noreferrer noopener">
                    {startup.sources[0].label} <ExternalLinkIcon size={11} />
                  </a>{' '}
                  · Hiring status unverified
                </div>

                <div className="startup-card-footer">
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
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

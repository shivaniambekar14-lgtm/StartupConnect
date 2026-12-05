import { useMemo, useRef, useState } from 'react';
import { MenuIcon, PlusIcon, SearchIcon } from './Icons';

export function Topbar({
  onOpenMobileMenu,
  startups,
  founders,
  profile,
  onNavigate,
  onSelectStartup,
  onSearchToDiscover,
  onSearchToFounders,
}) {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const blurTimer = useRef(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { startups: [], founders: [] };
    return {
      startups: startups
        .filter(
          (s) =>
            s.name.toLowerCase().includes(q) ||
            s.industry.toLowerCase().includes(q) ||
            s.location.toLowerCase().includes(q)
        )
        .slice(0, 4),
      founders: founders
        .filter(
          (f) =>
            f.name.toLowerCase().includes(q) ||
            f.startupName.toLowerCase().includes(q) ||
            f.role.toLowerCase().includes(q)
        )
        .slice(0, 4),
    };
  }, [query, startups, founders]);

  const hasResults = results.startups.length > 0 || results.founders.length > 0;
  const showDropdown = focused && query.trim().length > 0;

  const initials = (profile.fullName || 'Guest User')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setFocused(false);
    onSearchToDiscover(query.trim());
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
        >
          <MenuIcon size={18} />
        </button>

        <form className="global-search-wrap" onSubmit={handleSubmit}>
          <span className="global-search-icon">
            <SearchIcon size={15} />
          </span>
          <input
            type="search"
            className="global-search-input"
            placeholder="Search Indian startups, founders, or hubs..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => {
              if (blurTimer.current) clearTimeout(blurTimer.current);
              setFocused(true);
            }}
            onBlur={() => {
              blurTimer.current = setTimeout(() => setFocused(false), 160);
            }}
            aria-label="Global search"
          />

          {showDropdown && (
            <div className="search-dropdown" role="listbox">
              {!hasResults ? (
                <div style={{ padding: '14px', fontSize: '13px', color: 'var(--text-muted)' }}>
                  No startups or founders matched &ldquo;{query}&rdquo;.
                </div>
              ) : (
                <>
                  {results.startups.length > 0 && (
                    <div>
                      <div className="search-dropdown-group">Startups</div>
                      {results.startups.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          className="search-dropdown-item"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            setFocused(false);
                            setQuery('');
                            onSelectStartup(s);
                          }}
                        >
                          <span>
                            <strong>{s.name}</strong>{' '}
                            <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>
                              · {s.industry}
                            </span>
                          </span>
                          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{s.location}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {results.founders.length > 0 && (
                    <div>
                      <div className="search-dropdown-group">Founders</div>
                      {results.founders.map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          className="search-dropdown-item"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            setFocused(false);
                            setQuery('');
                            onSearchToFounders(f.name);
                          }}
                        >
                          <span>
                            <strong>{f.name}</strong>{' '}
                            <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>
                              · {f.role}
                            </span>
                          </span>
                          <span style={{ fontSize: '12px', color: 'var(--blue-600)' }}>{f.startupName}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </form>
      </div>

      <div className="topbar-right">
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => onNavigate('writer')}
        >
          <PlusIcon size={14} />
          <span>New Draft</span>
        </button>

        <button
          type="button"
          className="profile-chip"
          onClick={() => onNavigate('profile')}
          title="View or edit your profile"
        >
          <span className="avatar-circle">{initials || 'GU'}</span>
          <span className="profile-chip-meta">
            <span className="profile-chip-name">{profile.fullName?.trim() || 'Set Up Profile'}</span>
            <span className="profile-chip-sub">
              {profile.graduationYear?.trim()
                ? `Class of ${profile.graduationYear}`
                : 'Profile incomplete'}
            </span>
          </span>
        </button>
      </div>
    </header>
  );
}

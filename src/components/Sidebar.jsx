import {
  ClipboardCheckIcon,
  CloseIcon,
  CompassIcon,
  KanbanIcon,
  LayoutDashboardIcon,
  MailIcon,
  UserCheckIcon,
  UsersIcon,
} from './Icons';

export function Sidebar({
  activePage,
  onNavigate,
  counts,
  profileCompleteness,
  mobileOpen,
  onCloseMobile,
}) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboardIcon },
    { id: 'discover', label: 'Discover Startups', icon: CompassIcon, count: counts.startups },
    { id: 'founders', label: 'Founders', icon: UsersIcon, count: counts.founders },
    { id: 'contacts', label: 'Contact Discovery', icon: ClipboardCheckIcon, count: counts.contactsLabel },
    { id: 'writer', label: 'Email Writer', icon: MailIcon },
    { id: 'outreach', label: 'Outreach Tracker', icon: KanbanIcon, count: counts.outreach },
    { id: 'profile', label: 'My Profile', icon: UserCheckIcon },
  ];

  const handleSelect = (id) => {
    onNavigate(id);
    onCloseMobile();
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${mobileOpen ? 'open' : ''}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`} aria-label="Primary Navigation">
        <div className="sidebar-brand">
          <div className="brand-lockup">
            <div className="brand-mark" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </div>
            <div>
              <div className="brand-name">StartupConnect</div>
              <div className="brand-tag">India Discovery &amp; CRM</div>
            </div>
          </div>
          <button
            type="button"
            className="btn-ghost mobile-menu-btn"
            style={{ color: '#cbd5e1', borderColor: 'rgba(255,255,255,0.12)', background: 'transparent' }}
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
          >
            <CloseIcon size={16} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Workspace</div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => handleSelect(item.id)}
                aria-current={isActive ? 'page' : undefined}
              >
                <span className="nav-item-left">
                  <Icon size={16} />
                  <span>{item.label}</span>
                </span>
                {(typeof item.count === 'number' || typeof item.count === 'string') && (
                  <span className="nav-count">{item.count}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            onClick={() => handleSelect('profile')}
            className="profile-progress-card"
            style={{ textAlign: 'left', cursor: 'pointer' }}
          >
            <div className="profile-progress-header">
              <span>Profile readiness</span>
              <strong>{profileCompleteness}%</strong>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${profileCompleteness}%` }} />
            </div>
          </button>

          <div className="storage-pill" title="Saved locally in browser; structured for Supabase migration">
            <span className="storage-dot" />
            <span>Local persistence active</span>
          </div>
        </div>
      </aside>
    </>
  );
}

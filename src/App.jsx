import { useEffect, useMemo, useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { StartupModal } from './components/StartupModal';
import { Topbar } from './components/Topbar';
import { ALL_FOUNDERS, STARTUPS } from './data/startups';
import { DashboardPage } from './pages/DashboardPage';
import { DiscoverPage } from './pages/DiscoverPage';
import { EmailWriterPage } from './pages/EmailWriterPage';
import { FoundersPage } from './pages/FoundersPage';
import { OutreachPage } from './pages/OutreachPage';
import { ProfilePage } from './pages/ProfilePage';
import { DEMO_PROFILE, storageService } from './services/storageService';
import {
  calculateProfileCompleteness,
  computeStartupMatch,
  hasMatchingSignals,
} from './utils/matching';

const VALID_PAGES = ['dashboard', 'discover', 'founders', 'writer', 'outreach', 'profile'];

function readHashPage() {
  const raw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  return VALID_PAGES.includes(raw) ? raw : 'dashboard';
}

export default function App() {
  const [activePage, setActivePage] = useState(() => readHashPage());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [profile, setProfile] = useState(() => storageService.getProfile());
  const [savedFounderIds, setSavedFounderIds] = useState(() => storageService.getSavedFounders());
  const [savedStartupIds, setSavedStartupIds] = useState(() => storageService.getSavedStartups());
  const [outreachRecords, setOutreachRecords] = useState(() => storageService.getOutreachRecords());

  const [selectedStartupId, setSelectedStartupId] = useState(null);
  const [discoverSeed, setDiscoverSeed] = useState({ key: 0, query: '' });
  const [foundersSeed, setFoundersSeed] = useState({ key: 0, query: '' });
  const [writerTarget, setWriterTarget] = useState({
    key: 0,
    startupId: STARTUPS[0].id,
    founderId: STARTUPS[0].founders[0]?.id || '',
    draftId: '',
  });

  useEffect(() => {
    const onHashChange = () => {
      setActivePage(readHashPage());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (page) => {
    const target = VALID_PAGES.includes(page) ? page : 'dashboard';
    setActivePage(target);
    window.location.hash = `#/${target}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startupsWithMatch = useMemo(
    () =>
      STARTUPS.map((startup) => ({
        startup,
        match: computeStartupMatch(startup, profile),
      })),
    [profile]
  );

  const profileCompleteness = useMemo(() => calculateProfileCompleteness(profile), [profile]);
  const hasSignals = useMemo(() => hasMatchingSignals(profile), [profile]);

  const selectedEntry = useMemo(
    () => startupsWithMatch.find((item) => item.startup.id === selectedStartupId) || null,
    [startupsWithMatch, selectedStartupId]
  );

  const editingDraft = useMemo(
    () => outreachRecords.find((r) => r.id === writerTarget.draftId) || null,
    [outreachRecords, writerTarget.draftId]
  );

  const handleSaveProfile = (nextProfile) => {
    const saved = storageService.saveProfile(nextProfile);
    setProfile(saved);
    return saved;
  };

  const handleLoadDemoProfile = () => {
    const saved = storageService.saveProfile(DEMO_PROFILE);
    setProfile(saved);
    return saved;
  };

  const handleResetProfile = () => {
    const cleared = storageService.clearProfile();
    setProfile(cleared);
    return cleared;
  };

  const handleToggleSaveFounder = (founderId) => {
    setSavedFounderIds((prev) => {
      const next = prev.includes(founderId)
        ? prev.filter((id) => id !== founderId)
        : [...prev, founderId];
      storageService.saveSavedFounders(next);
      return next;
    });
  };

  const handleToggleSaveStartup = (startupId) => {
    setSavedStartupIds((prev) => {
      const next = prev.includes(startupId)
        ? prev.filter((id) => id !== startupId)
        : [...prev, startupId];
      storageService.saveSavedStartups(next);
      return next;
    });
  };

  const handleDraftEmail = (startupId, founderId = '') => {
    setWriterTarget((prev) => ({
      key: prev.key + 1,
      startupId,
      founderId,
      draftId: '',
    }));
    navigate('writer');
  };

  const handleOpenDraftInWriter = (record) => {
    setWriterTarget((prev) => ({
      key: prev.key + 1,
      startupId: record.startupId,
      founderId: record.founderId || '',
      draftId: record.id,
    }));
    navigate('writer');
  };

  const handleSaveOutreach = (payload) => {
    const now = new Date().toISOString();
    const recordId = payload.id || `outreach_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const record = {
      ...payload,
      id: recordId,
      updatedAt: now,
    };

    setOutreachRecords((prev) => {
      const exists = prev.some((item) => item.id === recordId);
      const next = exists
        ? prev.map((item) => (item.id === recordId ? { ...item, ...record } : item))
        : [{ ...record, createdAt: now }, ...prev];
      storageService.saveOutreachRecords(next);
      return next;
    });

    return record;
  };

  const handleUpdateOutreachStatus = (recordId, status) => {
    const now = new Date().toISOString();
    setOutreachRecords((prev) => {
      const next = prev.map((item) =>
        item.id === recordId ? { ...item, status, updatedAt: now } : item
      );
      storageService.saveOutreachRecords(next);
      return next;
    });
  };

  const handleUpdateOutreachNotes = (recordId, notes) => {
    const now = new Date().toISOString();
    setOutreachRecords((prev) => {
      const next = prev.map((item) =>
        item.id === recordId ? { ...item, notes, updatedAt: now } : item
      );
      storageService.saveOutreachRecords(next);
      return next;
    });
  };

  const handleDeleteOutreachRecord = (recordId) => {
    setOutreachRecords((prev) => {
      const next = prev.filter((item) => item.id !== recordId);
      storageService.saveOutreachRecords(next);
      return next;
    });
  };

  const handleSearchToDiscover = (query) => {
    setDiscoverSeed((prev) => ({ key: prev.key + 1, query }));
    navigate('discover');
  };

  const handleSearchToFounders = (query) => {
    setFoundersSeed((prev) => ({ key: prev.key + 1, query }));
    navigate('founders');
  };

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onNavigate={navigate}
        counts={{
          startups: STARTUPS.length,
          founders: ALL_FOUNDERS.length,
          outreach: outreachRecords.length,
        }}
        profileCompleteness={profileCompleteness}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="main-area">
        <Topbar
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          startups={STARTUPS}
          founders={ALL_FOUNDERS}
          profile={profile}
          onNavigate={navigate}
          onSelectStartup={(startup) => setSelectedStartupId(startup.id)}
          onSearchToDiscover={handleSearchToDiscover}
          onSearchToFounders={handleSearchToFounders}
        />

        <main className="page-content">
          {activePage === 'dashboard' && (
            <DashboardPage
              startupsWithMatch={startupsWithMatch}
              savedFounderIds={savedFounderIds}
              outreachRecords={outreachRecords}
              profile={profile}
              profileCompleteness={profileCompleteness}
              hasSignals={hasSignals}
              onNavigate={navigate}
              onSelectStartup={(startup) => setSelectedStartupId(startup.id)}
              onDraftEmail={handleDraftEmail}
              onLoadDemoProfile={handleLoadDemoProfile}
            />
          )}

          {activePage === 'discover' && (
            <DiscoverPage
              key={discoverSeed.key}
              startupsWithMatch={startupsWithMatch}
              initialSearch={discoverSeed.query}
              savedStartupIds={savedStartupIds}
              onToggleSaveStartup={handleToggleSaveStartup}
              onSelectStartup={(startup) => setSelectedStartupId(startup.id)}
              onDraftEmail={handleDraftEmail}
            />
          )}

          {activePage === 'founders' && (
            <FoundersPage
              key={foundersSeed.key}
              founders={ALL_FOUNDERS}
              initialSearch={foundersSeed.query}
              savedFounderIds={savedFounderIds}
              onToggleSaveFounder={handleToggleSaveFounder}
              onDraftEmail={handleDraftEmail}
            />
          )}

          {activePage === 'writer' && (
            <EmailWriterPage
              key={writerTarget.key}
              startupsWithMatch={startupsWithMatch}
              profile={profile}
              initialTarget={writerTarget}
              existingDraft={editingDraft}
              onSaveOutreach={handleSaveOutreach}
              onNavigate={navigate}
            />
          )}

          {activePage === 'outreach' && (
            <OutreachPage
              records={outreachRecords}
              onUpdateStatus={handleUpdateOutreachStatus}
              onUpdateNotes={handleUpdateOutreachNotes}
              onDeleteRecord={handleDeleteOutreachRecord}
              onOpenDraft={handleOpenDraftInWriter}
              onNavigate={navigate}
            />
          )}

          {activePage === 'profile' && (
            <ProfilePage
              profile={profile}
              completeness={profileCompleteness}
              onSaveProfile={handleSaveProfile}
              onLoadDemoProfile={handleLoadDemoProfile}
              onResetProfile={handleResetProfile}
            />
          )}
        </main>
      </div>

      {selectedEntry && (
        <StartupModal
          startup={selectedEntry.startup}
          match={selectedEntry.match}
          savedFounderIds={savedFounderIds}
          onToggleSaveFounder={handleToggleSaveFounder}
          onDraftEmail={handleDraftEmail}
          onClose={() => setSelectedStartupId(null)}
        />
      )}
    </div>
  );
}

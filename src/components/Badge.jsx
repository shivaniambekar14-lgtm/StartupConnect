import { CONTACT_STATUS_MAP } from '../utils/contactVerification';
import { AlertCircleIcon, ShieldCheckIcon } from './Icons';

export function VerificationBadge({ status }) {
  if (status === 'verified') {
    return (
      <span className="badge badge-verified" title="Core details backed by listed official sources">
        <ShieldCheckIcon size={12} />
        Verified Core Info
      </span>
    );
  }
  return (
    <span
      className="badge badge-unverified"
      title="Some company or role details should be verified on the official website before outreach"
    >
      <AlertCircleIcon size={12} />
      Needs Verification
    </span>
  );
}

const OUTREACH_LABELS = {
  draft: { label: 'Draft', className: 'badge badge-neutral' },
  'test-sent': { label: 'Test-Sent', className: 'badge badge-blue' },
  contacted: { label: 'Contacted', className: 'badge badge-indigo' },
  replied: { label: 'Replied', className: 'badge badge-verified' },
};

export function OutreachStatusBadge({ status }) {
  const cfg = OUTREACH_LABELS[status] || OUTREACH_LABELS.draft;
  return <span className={cfg.className}>{cfg.label}</span>;
}

export function MatchScoreBadge({ score, hasProfileSignal }) {
  if (!hasProfileSignal) {
    return (
      <span className="match-pill match-low" title="Complete your profile to calculate match %">
        --% Match
      </span>
    );
  }

  let tone = 'match-low';
  if (score >= 70) tone = 'match-high';
  else if (score >= 45) tone = 'match-mid';

  return (
    <span className={`match-pill ${tone}`} title="Deterministic rule-based match score">
      {score}% Match
    </span>
  );
}

export function ContactStatusBadge({ status, isInferred = false }) {
  const cfg = CONTACT_STATUS_MAP[status] || CONTACT_STATUS_MAP.unresearched;
  return (
    <span className={cfg.badgeClass} title={cfg.description}>
      {cfg.label}
      {isInferred && status === 'syntax_checked' ? ' (Inferred)' : ''}
    </span>
  );
}

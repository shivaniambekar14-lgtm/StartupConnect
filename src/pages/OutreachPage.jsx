import { useMemo, useState } from 'react';
import { OutreachStatusBadge } from '../components/Badge';
import { KanbanIcon, MailIcon, SearchIcon, TrashIcon } from '../components/Icons';

const STATUS_OPTIONS = [
  { value: 'draft', label: 'Draft' },
  { value: 'test-sent', label: 'Test-Sent' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'replied', label: 'Replied' },
];

export function OutreachPage({
  records,
  onUpdateStatus,
  onUpdateNotes,
  onDeleteRecord,
  onOpenDraft,
  onNavigate,
}) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const stats = useMemo(() => {
    const total = records.length;
    const draft = records.filter((r) => r.status === 'draft').length;
    const testSent = records.filter((r) => r.status === 'test-sent').length;
    const contacted = records.filter((r) => r.status === 'contacted').length;
    const replied = records.filter((r) => r.status === 'replied').length;
    const sentBase = contacted + replied;
    const replyRate = sentBase > 0 ? Math.round((replied / sentBase) * 100) : 0;
    return { total, draft, testSent, contacted, replied, replyRate };
  }, [records]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...records]
      .filter((r) => {
        const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
        const matchesQuery =
          !q ||
          r.startupName.toLowerCase().includes(q) ||
          (r.founderName || '').toLowerCase().includes(q) ||
          r.subject.toLowerCase().includes(q);
        return matchesStatus && matchesQuery;
      })
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [records, statusFilter, searchQuery]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Outreach Tracker</h1>
          <p className="page-subtitle">
            Track drafts, test sends to your own email, manual outreach status, and founder replies.
          </p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('writer')}>
            <MailIcon size={15} />
            <span>New Email Draft</span>
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="kpi-grid">
        <div className="card kpi-card">
          <div className="kpi-top">
            <span>Total Records</span>
          </div>
          <div className="kpi-value">{stats.total}</div>
          <div className="kpi-foot">{stats.draft} draft(s) pending</div>
        </div>
        <div className="card kpi-card">
          <div className="kpi-top">
            <span>Test-Sent (Self)</span>
          </div>
          <div className="kpi-value">{stats.testSent}</div>
          <div className="kpi-foot">Sent only to your verified email</div>
        </div>
        <div className="card kpi-card">
          <div className="kpi-top">
            <span>Contacted</span>
          </div>
          <div className="kpi-value">{stats.contacted}</div>
          <div className="kpi-foot">Manually logged outreach</div>
        </div>
        <div className="card kpi-card">
          <div className="kpi-top">
            <span>Replied</span>
          </div>
          <div className="kpi-value">{stats.replied}</div>
          <div className="kpi-foot">{stats.replyRate}% reply rate on contacted</div>
        </div>
      </div>

      {/* Filters */}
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
            placeholder="Search by startup, founder, or subject..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search outreach records"
          />
        </div>

        <select
          className="select"
          style={{ width: 'auto', minWidth: '175px' }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by outreach status"
        >
          <option value="all">All Statuses</option>
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Records Table */}
      <div className="card">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <KanbanIcon size={20} />
            </div>
            <h3 className="empty-title">
              {records.length === 0 ? 'No outreach drafts saved yet' : 'No records match your filters'}
            </h3>
            <p className="empty-desc">
              {records.length === 0
                ? 'Compose a personalised cold email in the Email Writer and save it to start tracking.'
                : 'Try clearing your search or status filter.'}
            </p>
            {records.length === 0 ? (
              <button type="button" className="btn btn-primary btn-sm" onClick={() => onNavigate('writer')}>
                Open Email Writer
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setStatusFilter('all');
                  setSearchQuery('');
                }}
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Startup &amp; Founder</th>
                  <th>Subject &amp; Notes</th>
                  <th>Status</th>
                  <th>Update Status</th>
                  <th>Updated</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((record) => (
                  <tr key={record.id}>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{record.startupName}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        {record.founderName || 'Team'}
                        {record.founderRole ? ` · ${record.founderRole}` : ''}
                      </div>
                    </td>
                    <td style={{ maxWidth: '340px' }}>
                      <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{record.subject}</div>
                      <input
                        type="text"
                        className="input"
                        style={{ height: '28px', marginTop: '6px', fontSize: '12px' }}
                        value={record.notes || ''}
                        onChange={(e) => onUpdateNotes(record.id, e.target.value)}
                        placeholder="Add follow-up note..."
                        aria-label={`Notes for ${record.startupName}`}
                      />
                    </td>
                    <td>
                      <OutreachStatusBadge status={record.status} />
                    </td>
                    <td>
                      <select
                        className="select"
                        style={{ height: '32px', width: '132px', fontSize: '12.5px' }}
                        value={record.status}
                        onChange={(e) => onUpdateStatus(record.id, e.target.value)}
                        aria-label={`Update status for ${record.startupName}`}
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td style={{ fontSize: '12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {new Date(record.updatedAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'inline-flex', gap: '6px' }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => onOpenDraft(record)}
                        >
                          Edit Draft
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger-ghost btn-sm"
                          onClick={() => onDeleteRecord(record.id)}
                          aria-label={`Delete draft for ${record.startupName}`}
                        >
                          <TrashIcon size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

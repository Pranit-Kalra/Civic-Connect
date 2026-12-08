import { useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import StatCard from '../../components/StatCard';
import IssueCard from '../../components/IssueCard';
import Button from '../../components/Button';

const STATUS_OPTIONS = ['All', 'Pending', 'Assigned', 'In Progress', 'Resolved'];
const STATUS_ORDER = {
  Pending: 1,
  Assigned: 2,
  'In Progress': 3,
  Resolved: 4
};

const parseIssueTimestamp = (issue) => {
  const parsed = Date.parse(issue.date);
  if (!Number.isNaN(parsed)) return parsed;
  return Number(issue.id) || 0;
};

function ResolverDashboard({ issues, currentUser }) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  const assignedIssues = useMemo(() => {
    return currentUser
      ? issues.filter((issue) => issue.assignedTo === currentUser.name || issue.resolverId === currentUser.id)
      : issues.filter((issue) => issue.assignedTo !== null);
  }, [issues, currentUser]);

  const pendingCount = assignedIssues.filter((i) => i.status === 'Pending' || i.status === 'Assigned').length;
  const progressCount = assignedIssues.filter((i) => i.status === 'In Progress').length;
  const resolvedCount = assignedIssues.filter((i) => i.status === 'Resolved').length;

  const statusCounts = useMemo(() => {
    return STATUS_OPTIONS.reduce((acc, status) => {
      acc[status] =
        status === 'All'
          ? assignedIssues.length
          : assignedIssues.filter((issue) => issue.status === status).length;
      return acc;
    }, {});
  }, [assignedIssues]);

  const filteredAndSortedIssues = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return assignedIssues
      .filter((issue) => {
        const matchesStatus = statusFilter === 'All' || issue.status === statusFilter;
        if (!matchesStatus) return false;
        if (!query) return true;

        const normalizedQuery = query.startsWith('#') ? query.slice(1) : query;
        const idText = String(issue.id).toLowerCase();
        const titleText = (issue.title || '').toLowerCase();
        const categoryText = (issue.category || '').toLowerCase();
        const locationText = (issue.location || '').toLowerCase();

        return (
          idText.includes(normalizedQuery) ||
          titleText.includes(query) ||
          categoryText.includes(query) ||
          locationText.includes(query)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'oldest') {
          const diff = parseIssueTimestamp(a) - parseIssueTimestamp(b);
          return diff !== 0 ? diff : a.id - b.id;
        }
        if (sortBy === 'status') {
          const orderDiff = (STATUS_ORDER[a.status] || 99) - (STATUS_ORDER[b.status] || 99);
          return orderDiff !== 0 ? orderDiff : b.id - a.id;
        }
        const diff = parseIssueTimestamp(b) - parseIssueTimestamp(a);
        return diff !== 0 ? diff : b.id - a.id;
      });
  }, [assignedIssues, searchQuery, statusFilter, sortBy]);

  const hasActiveFilters = searchQuery.trim() !== '' || statusFilter !== 'All' || sortBy !== 'newest';

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setSortBy('newest');
  };

  const handleViewDetails = (id) => {
    navigate(`/resolver/issues/${id}`);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Resolver Portal Dashboard 👋</h1>
          <p className="page-subtitle">Department Worker Console — Manage on-ground maintenance tickets.</p>
        </div>
        <Link to="/resolver/issues" className="resolver-header-link">
          <Button variant="outline" size="sm">View Table View →</Button>
        </Link>
      </div>

      <div className="alert-banner resolver-role-banner">
        🛠️ <strong>Resolver Role:</strong> You are logged in as{' '}
        <strong>{currentUser ? currentUser.name : 'Rahul Sharma'}</strong> (
        {currentUser?.department || 'Field Operations Dept'}). You can search, filter, sort, and update issue statuses.
      </div>

      <div className="grid-stats">
        <StatCard title="Total Assigned" value={assignedIssues.length} icon="📋" />
        <StatCard title="Pending Action" value={pendingCount} icon="⏳" />
        <StatCard title="In Progress" value={progressCount} icon="🛠️" />
        <StatCard title="Resolved" value={resolvedCount} icon="✅" />
      </div>

      <div className="resolver-work-section">
        <div className="section-header-row">
          <div>
            <h2>Assigned Work Orders</h2>
            <p className="resolver-results-summary">
              Showing {filteredAndSortedIssues.length} of {assignedIssues.length} assigned complaint
              {assignedIssues.length === 1 ? '' : 's'}
            </p>
          </div>
          <Link to="/resolver/issues" className="section-action-link">
            View Full Work List →
          </Link>
        </div>

        {assignedIssues.length > 0 && (
          <div className="resolver-controls-card">
            <div className="resolver-controls-top">
              <div className="search-input-wrapper resolver-search-box">
                <span className="search-icon" aria-hidden="true">🔍</span>
                <input
                  type="text"
                  aria-label="Search assigned complaints"
                  placeholder="Search by ID (#1), title, category, or location..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="clear-search-btn"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                  >
                    ×
                  </button>
                )}
              </div>

              <div className="sort-dropdown-wrapper resolver-sort-box">
                <label htmlFor="resolver-sort-select">Sort by:</label>
                <select
                  id="resolver-sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="newest">🕒 Newest First</option>
                  <option value="oldest">📅 Oldest First</option>
                  <option value="status">🏷️ Status</option>
                </select>
              </div>
            </div>

            <div className="resolver-filter-row" role="group" aria-label="Filter complaints by status">
              <div className="resolver-status-pills">
                {STATUS_OPTIONS.map((status) => (
                  <button
                    key={status}
                    type="button"
                    className={`category-chip ${statusFilter === status ? 'active' : ''}`}
                    onClick={() => setStatusFilter(status)}
                  >
                    <span>{status}</span>
                    <span className="chip-count">({statusCounts[status]})</span>
                  </button>
                ))}
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  className="resolver-reset-btn"
                  onClick={handleResetFilters}
                >
                  Reset Filters
                </button>
              )}
            </div>
          </div>
        )}

        {assignedIssues.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🎉</div>
            <h3>No assigned complaints right now</h3>
            <p>Check back later or contact Admin to get new tickets assigned to your department.</p>
          </div>
        ) : filteredAndSortedIssues.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🔍</div>
            <h3>No matching complaints found</h3>
            <p>
              No assigned work orders match
              {searchQuery.trim() ? ` "${searchQuery.trim()}"` : ''}
              {statusFilter !== 'All' ? ` under status "${statusFilter}"` : ''}.
            </p>
            <div className="empty-state-actions">
              <Button variant="outline" size="sm" onClick={handleResetFilters}>
                Clear Search & Filters
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid-issues">
            {filteredAndSortedIssues.map((issue) => (
              <IssueCard
                key={issue.id}
                id={issue.id}
                title={issue.title}
                category={issue.category}
                status={issue.status}
                location={issue.location}
                date={issue.date}
                imageUrl={issue.imageUrl}
                onViewDetails={handleViewDetails}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default ResolverDashboard;

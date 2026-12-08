import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import StatusBadge from '../../components/StatusBadge';
import Button from '../../components/Button';

function AssignedIssues({ issues, currentUser }) {
  const [filterStatus, setFilterStatus] = useState('All');
  const navigate = useNavigate();

  const assigned = currentUser
    ? issues.filter((i) => i.assignedTo === currentUser.name || i.resolverId === currentUser.id)
    : issues.filter((i) => i.assignedTo !== null);

  const displayed =
    filterStatus === 'All'
      ? assigned
      : assigned.filter((i) => i.status === filterStatus);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Assigned Tickets List</h1>
          <p className="page-subtitle">Review, manage, and update resolution statuses for assigned complaints.</p>
        </div>
      </div>

      <div className="filter-pills-row">
        {['All', 'Pending', 'Assigned', 'In Progress', 'Resolved'].map((st) => (
          <button
            key={st}
            type="button"
            className={`btn btn-sm ${filterStatus === st ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setFilterStatus(st)}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="table-container">
        <table className="custom-table mobile-card-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Ticket Title</th>
              <th>Category</th>
              <th>Location</th>
              <th>Status</th>
              <th>Reported Date</th>
              <th>Quick Action</th>
            </tr>
          </thead>
          <tbody>
            {displayed.length === 0 ? (
              <tr className="empty-table-row">
                <td colSpan="7" style={{ textAlign: 'center', padding: '2rem' }}>
                  No complaints found for status filter "{filterStatus}".
                </td>
              </tr>
            ) : (
              displayed.map((issue) => (
                <tr key={issue.id}>
                  <td data-label="ID"><strong>#{issue.id}</strong></td>
                  <td data-label="Ticket Title">
                    <div>
                      <strong>{issue.title}</strong>
                      <div className="table-subtext">By: {issue.reportedBy}</div>
                    </div>
                  </td>
                  <td data-label="Category"><span className="category-pill">{issue.category}</span></td>
                  <td data-label="Location">📍 {issue.location}</td>
                  <td data-label="Status"><StatusBadge status={issue.status} /></td>
                  <td data-label="Reported Date">📅 {issue.date}</td>
                  <td data-label="Action" className="table-action-cell">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => navigate(`/resolver/issues/${issue.id}`)}
                    >
                      Manage & Update →
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AssignedIssues;

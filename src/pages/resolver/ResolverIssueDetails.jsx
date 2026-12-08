import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import StatusBadge from '../../components/StatusBadge';
import Button from '../../components/Button';

function ResolverIssueDetails({ issues, onUpdateStatus }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const issue = issues.find((i) => i.id === Number(id));

  const [draft, setDraft] = useState({ id: null, status: '', resolutionNote: '' });
  const [savedSuccess, setSavedSuccess] = useState(false);

  if (!issue) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">⚠️</div>
        <h3>Ticket Not Found</h3>
        <Button variant="primary" onClick={() => navigate('/resolver/issues')}>
          ← Back to Assigned Issues
        </Button>
      </div>
    );
  }

  const status = draft.id === issue.id ? draft.status : issue.status;
  const resolutionNote = draft.id === issue.id ? draft.resolutionNote : (issue.resolutionNote || '');

  const handleStatusSubmit = (e) => {
    e.preventDefault();

    onUpdateStatus(issue.id, status, resolutionNote);
    setSavedSuccess(true);

    setTimeout(() => {
      setSavedSuccess(false);
    }, 3000);
  };

  return (
    <div>
      <div className="details-back-row">
        <Button variant="outline" size="sm" onClick={() => navigate('/resolver/issues')}>
          ← Back to Assigned Tickets
        </Button>
      </div>

      <div className="details-container">
        <div className="details-header">
          <div>
            <span className="category-pill">{issue.category}</span>
            <h1 className="details-title">{issue.title}</h1>
            <p className="details-ref">Work Order ID: #{issue.id}</p>
          </div>
          <StatusBadge status={issue.status} />
        </div>

        {savedSuccess && (
          <div className="alert-banner alert-success">
            ✅ Ticket status and resolution notes successfully updated!
          </div>
        )}

        <div className="details-grid">
          <div className="detail-item">
            <label>Location / Spot</label>
            <p>📍 {issue.location}</p>
          </div>
          <div className="detail-item">
            <label>Citizen Reporter</label>
            <p>👤 {issue.reportedBy}</p>
          </div>
          <div className="detail-item">
            <label>Reported On</label>
            <p>📅 {issue.date}</p>
          </div>
          <div className="detail-item">
            <label>Assigned Staff</label>
            <p>🛠️ {issue.assignedTo || 'Unassigned'}</p>
          </div>
        </div>

        <div className="details-section-block">
          <label className="details-section-label">Problem Description</label>
          <p className="details-description-box">{issue.description}</p>
        </div>

        {issue.imageUrl && (
          <div className="details-section-block">
            <label className="details-section-label">Attached Media Proof</label>
            <img
              src={issue.imageUrl}
              alt={issue.title}
              className="details-proof-img"
            />
          </div>
        )}

        <div className="resolver-update-panel">
          <h3 className="resolver-update-heading">🔧 Update Issue Status & Resolution Notes</h3>

          <form onSubmit={handleStatusSubmit}>
            <div className="form-group">
              <label htmlFor="resolver-status">Change Complaint Status:</label>
              <select
                id="resolver-status"
                className="form-control"
                value={status}
                onChange={(e) => setDraft({ id: issue.id, status: e.target.value, resolutionNote })}
              >
                <option value="Pending">Pending</option>
                <option value="Assigned">Assigned</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="res-note">Work Summary / Resolution Notes:</label>
              <textarea
                id="res-note"
                className="form-control"
                placeholder="Describe actions taken (e.g., 'Replaced broken bulb and inspected electrical wiring')."
                value={resolutionNote}
                onChange={(e) => setDraft({ id: issue.id, status, resolutionNote: e.target.value })}
                required={status === 'Resolved'}
              />
            </div>

            <Button type="submit" variant="primary" className="mobile-full-btn">
              💾 Save & Update Status
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ResolverIssueDetails;

import { useParams, useNavigate } from 'react-router-dom';
import StatusBadge from '../../components/StatusBadge';
import Button from '../../components/Button';

function IssueDetails({ issues }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const issue = issues.find((i) => i.id === Number(id));

  if (!issue) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">⚠️</div>
        <h3>Issue Not Found</h3>
        <p>The complaint with ID #{id} could not be located in local state.</p>
        <div style={{ marginTop: '1rem' }}>
          <Button variant="primary" onClick={() => navigate('/citizen/issues')}>
            ← Back to My Issues
          </Button>
        </div>
      </div>
    );
  }

  const statuses = ['Pending', 'Assigned', 'In Progress', 'Resolved'];
  const currentStep = statuses.indexOf(issue.status);

  return (
    <div>
      <div className="details-back-row">
        <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
          ← Back
        </Button>
      </div>

      <div className="details-container">
        <div className="details-header">
          <div>
            <span className="category-pill">{issue.category}</span>
            <h1 className="details-title">{issue.title}</h1>
            <p className="details-ref">Complaint Reference Ticket: #{issue.id}</p>
          </div>
          <StatusBadge status={issue.status} />
        </div>

        <div className="status-tracker-card">
          <h4 className="status-tracker-heading">Resolution Status Tracker</h4>
          <div className="status-tracker-steps">
            {statuses.map((step, index) => {
              const isCompleted = index <= currentStep;
              return (
                <div key={step} className="status-tracker-step">
                  <div className={`status-step-circle ${isCompleted ? 'completed' : ''}`}>
                    {isCompleted ? '✓' : index + 1}
                  </div>
                  <div className={`status-step-label ${isCompleted ? 'completed' : ''}`}>
                    {step}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="details-grid">
          <div className="detail-item">
            <label>Location</label>
            <p>📍 {issue.location}</p>
          </div>
          <div className="detail-item">
            <label>Date Reported</label>
            <p>📅 {issue.date}</p>
          </div>
          <div className="detail-item">
            <label>Reported By</label>
            <p>👤 {issue.reportedBy}</p>
          </div>
          <div className="detail-item">
            <label>Assigned Resolver</label>
            <p>🛠️ {issue.assignedTo || 'Unassigned (Awaiting Department Admin)'}</p>
          </div>
        </div>

        <div className="details-section-block">
          <label className="details-section-label">Detailed Problem Description</label>
          <p className="details-description-box">{issue.description}</p>
        </div>

        {issue.resolutionNote && (
          <div className="resolution-note-box">
            <h4>🔧 Resolution Information / Technician Notes:</h4>
            <p>{issue.resolutionNote}</p>
          </div>
        )}

        {issue.imageUrl && (
          <div className="details-section-block">
            <label className="details-section-label">Attached Media Proof</label>
            <img
              src={issue.imageUrl}
              alt="Issue Proof"
              className="details-proof-img"
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default IssueDetails;

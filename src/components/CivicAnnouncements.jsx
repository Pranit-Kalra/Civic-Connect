import React, { useState, useEffect } from 'react';
import api from '../services/api';

function CivicAnnouncements() {
  const [announcements, setAnnouncements] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchBulletins = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await api.getAnnouncements();
      setAnnouncements(data);
      setLastUpdated(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    } catch (err) {
      console.error('Failed to load announcements', err);
      setError('Could not connect to announcements API.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBulletins();
  }, []);

  return (
    <div className="announcements-widget-card">
      <div className="announcements-widget-header">
        <div className="widget-title-group">
          <span className="api-badge-pill">
            <span className="pulse-dot"></span> Live Notices
          </span>
          <h3>Municipal Bulletins & Public Advisories</h3>
        </div>
        <div className="widget-header-actions">
          {lastUpdated && (
            <span className="sync-time">Synced {lastUpdated}</span>
          )}
          <button
            className="refresh-api-btn"
            onClick={fetchBulletins}
            disabled={isLoading}
            title="Refresh announcements"
          >
            {isLoading ? '⏳ Refreshing...' : '🔄 Refresh Updates'}
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="api-loading-skeleton">
          <div className="skeleton-bar" style={{ width: '60%' }}></div>
          <div className="skeleton-bar" style={{ width: '85%' }}></div>
          <div className="skeleton-bar" style={{ width: '75%' }}></div>
        </div>
      ) : error ? (
        <div className="api-error-banner">
          <span>⚠️ {error}</span>
          <button onClick={fetchBulletins}>Retry</button>
        </div>
      ) : (
        <div className="announcements-list">
          {announcements.map((item) => (
            <div key={item.id} className="announcement-item">
              <div className="announcement-icon-box">{item.icon}</div>
              <div className="announcement-content">
                <div className="announcement-top">
                  <span className="announcement-dept">{item.department}</span>
                  <span className={`urgency-badge ${item.urgency.toLowerCase()}`}>
                    {item.urgency} Priority
                  </span>
                  <span className="announcement-time">{item.date}</span>
                </div>
                <h4 className="announcement-title">{item.title}</h4>
                <p className="announcement-desc">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default CivicAnnouncements;

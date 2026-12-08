import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';

function Sidebar({ role }) {
  const location = useLocation();
  const [drawerOpenPath, setDrawerOpenPath] = useState(null);
  const isDrawerOpen = drawerOpenPath === location.pathname;

  const closeDrawer = () => setDrawerOpenPath(null);

  return (
    <>
      <div className="mobile-sidebar-bar">
        <button
          type="button"
          className="mobile-sidebar-toggle"
          onClick={() => setDrawerOpenPath(location.pathname)}
          aria-expanded={isDrawerOpen}
          aria-label={`Open ${role} navigation drawer`}
        >
          <span>☰</span>
          <span className="mobile-sidebar-label">{role} Menu</span>
        </button>
      </div>

      {isDrawerOpen && (
        <div
          className="sidebar-backdrop"
          onClick={closeDrawer}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${isDrawerOpen ? 'drawer-open' : ''}`}>
        <div>
          <div className="sidebar-header-row">
            <h4 className="sidebar-title">{role} Menu</h4>
            <button
              type="button"
              className="sidebar-close-btn"
              onClick={closeDrawer}
              aria-label="Close sidebar menu"
            >
              ✕
            </button>
          </div>

          <ul className="sidebar-menu">
            {role === 'citizen' && (
              <>
                <li className="sidebar-item">
                  <NavLink to="/citizen/dashboard" onClick={closeDrawer}>
                    📊 Dashboard
                  </NavLink>
                </li>
                <li className="sidebar-item">
                  <NavLink to="/citizen/report" onClick={closeDrawer}>
                    ➕ Report New Issue
                  </NavLink>
                </li>
                <li className="sidebar-item">
                  <NavLink to="/citizen/issues" onClick={closeDrawer}>
                    📋 My Submitted Issues
                  </NavLink>
                </li>
              </>
            )}

            {role === 'resolver' && (
              <>
                <li className="sidebar-item">
                  <NavLink to="/resolver/dashboard" onClick={closeDrawer}>
                    📊 Overview
                  </NavLink>
                </li>
                <li className="sidebar-item">
                  <NavLink to="/resolver/issues" onClick={closeDrawer}>
                    🛠️ Assigned Issues
                  </NavLink>
                </li>
              </>
            )}

            {role === 'admin' && (
              <>
                <li className="sidebar-item">
                  <NavLink to="/admin/dashboard" onClick={closeDrawer}>
                    📊 Overview
                  </NavLink>
                </li>
                <li className="sidebar-item">
                  <NavLink to="/admin/issues" onClick={closeDrawer}>
                    📂 All Complaints
                  </NavLink>
                </li>
                <li className="sidebar-item">
                  <NavLink to="/admin/users" onClick={closeDrawer}>
                    👥 Manage Citizens
                  </NavLink>
                </li>
                <li className="sidebar-item">
                  <NavLink to="/admin/resolvers" onClick={closeDrawer}>
                    🛠️ Manage Resolvers
                  </NavLink>
                </li>
                <li className="sidebar-item">
                  <NavLink to="/admin/departments" onClick={closeDrawer}>
                    🏢 Departments
                  </NavLink>
                </li>
              </>
            )}
          </ul>
        </div>

        <div className="sidebar-footer">
          <p className="sidebar-version">CivicConnect Portal v1.0</p>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;

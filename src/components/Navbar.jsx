// Navbar Component
// Demonstrates conditional rendering based on user prop (logged in vs logged out)

import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import Button from './Button';

function Navbar({ currentUser, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpenPath, setMenuOpenPath] = useState(null);
  const isMenuOpen = menuOpenPath === location.pathname;

  const closeMenu = () => setMenuOpenPath(null);
  const toggleMenu = () =>
    setMenuOpenPath((prev) => (prev === location.pathname ? null : location.pathname));

  const handleLogout = () => {
    closeMenu();
    onLogout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="site-header">
      <div className="civic-top-strip">
        <div className="civic-top-strip-inner">
          <span className="civic-portal-label">
            <span className="civic-emblem-dot" aria-hidden="true" />
            Municipal Grievance &amp; Citizen Engagement Portal
          </span>
          <a href="#main-content" className="skip-to-main-link">
            Skip to main content
          </a>
        </div>
      </div>

      <nav className="navbar" aria-label="Main navigation">
        <div className="navbar-top-row">
          <Link to="/" className="navbar-brand" onClick={closeMenu}>
            <span className="navbar-brand-mark a11y-preserve-visual" aria-hidden="true">🏛️</span>
            <span className="navbar-brand-text">
              Civic<span>Connect</span>
            </span>
          </Link>

          <button
            type="button"
            className={`navbar-hamburger ${isMenuOpen ? 'is-open' : ''}`}
            onClick={toggleMenu}
            aria-expanded={isMenuOpen}
            aria-controls="primary-navigation"
            aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            <span className="hamburger-line" />
            <span className="hamburger-line" />
            <span className="hamburger-line" />
          </button>
        </div>

        <div id="primary-navigation" className={`navbar-menu ${isMenuOpen ? 'open' : ''}`}>
          <div className="navbar-nav-outline-wrapper">
            <ul className="navbar-nav-list">
              <li>
                <Link to="/" onClick={closeMenu}>Home</Link>
              </li>
              <li>
                <a href="#how-it-works" onClick={closeMenu}>How It Works</a>
              </li>
              <li>
                <a href="#categories" onClick={closeMenu}>Categories</a>
              </li>
              <li>
                <a href="#about" onClick={closeMenu}>About Us</a>
              </li>
              <li>
                <a href="#community-feedback" onClick={closeMenu}>Feedback</a>
              </li>
              <li>
                <a href="#faq" onClick={closeMenu}>FAQ</a>
              </li>
              <li>
                <Link
                  to={currentUser ? `/${currentUser.role}/dashboard` : '/login'}
                  className="nav-dashboard-link"
                  onClick={closeMenu}
                >
                  Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div className="navbar-auth-actions">
            {currentUser ? (
              <>
                <div className="user-pill">
                  <span>👤 <strong>{currentUser.name}</strong></span>
                  <span className="role-tag">{currentUser.role}</span>
                </div>
                <Button variant="secondary" size="sm" onClick={handleLogout}>
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={closeMenu}>
                  <Button variant="outline" size="sm">Login</Button>
                </Link>
                <Link to="/register" onClick={closeMenu}>
                  <Button variant="primary" size="sm">Register</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
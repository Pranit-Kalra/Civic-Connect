// Navbar Component
// Demonstrates conditional rendering based on user prop (logged in vs logged out)

import { Link, useNavigate } from 'react-router-dom';
import Button from './Button';

function Navbar({ currentUser, onLogout, apiConnected = true }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate('/login', { replace: true });
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        🏛️ Civic<span>Connect</span>
      </Link>

      {/* Outlined navigation container outside How It Works, Categories, About Us, Feedback, FAQ, Dashboard */}
      <div className="navbar-nav-outline-wrapper">
        <ul className="navbar-nav-list">
          <li>
            <Link to="/">Home</Link>
          </li>
          <li>
            <a href="#how-it-works">How It Works</a>
          </li>
          <li>
            <a href="#categories">Categories</a>
          </li>
          <li>
            <a href="#about">About Us</a>
          </li>
          <li>
            <a href="#community-feedback">Feedback</a>
          </li>
          <li>
            <a href="#faq">FAQ</a>
          </li>
          <li>
            <Link
              to={currentUser ? `/${currentUser.role}/dashboard` : "/login"}
              className="nav-dashboard-link"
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
            <Link to="/login">
              <Button variant="outline" size="sm">Login</Button>
            </Link>
            <Link to="/register">
              <Button variant="primary" size="sm">Register</Button>
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
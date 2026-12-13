import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Button from '../components/Button';
import { verifyPassword, verifyResolverPassword } from '../data/mockData';

function Login({ onLogin, initialUsers = [], resolvers = [] }) {
  const [selectedRole, setSelectedRole] = useState('citizen');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const navigate = useNavigate();

  // Password validation logic
  const validatePassword = (pass) => {
    if (!pass || pass.trim() === '') {
      return 'Password is required.';
    }
    if (pass.length < 6) {
      return `Password must be at least 6 characters long (currently ${pass.length}).`;
    }
    return '';
  };

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setErrorMessage('');
    setPasswordError('');
    setPasswordTouched(false);
    if (role === 'citizen') {
      setEmail('');
      setPassword('');
    }
    if (role === 'resolver') {
      setEmail('rahul.sharma@civicconnect.gov');
      setPassword('resolver123');
    }
    if (role === 'admin') {
      setEmail('admin@civicconnect.gov');
      setPassword('admin123');
    }
  };

  const handlePasswordChange = (e) => {
    const val = e.target.value;
    setPassword(val);
    if (errorMessage) setErrorMessage('');
    if (passwordTouched) {
      setPasswordError(validatePassword(val));
    }
  };

  const handlePasswordBlur = () => {
    setPasswordTouched(true);
    setPasswordError(validatePassword(password));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMessage('');
    setPasswordTouched(true);

    const passErr = validatePassword(password);
    if (passErr) {
      setPasswordError(passErr);
      return;
    }

    let verification;
    if (selectedRole === 'resolver') {
      verification = verifyResolverPassword(email, password, resolvers);
    } else {
      verification = verifyPassword(email, password, resolvers, initialUsers);
    }

    if (!verification.success) {
      setErrorMessage(verification.message);
      return;
    }

    const foundUser = verification.user;

    onLogin(foundUser);
    navigate(`/${foundUser.role}/dashboard`);
  };

  const isPasswordValid = password.length >= 6;
  const hasLettersAndNumbers = /[A-Za-z]/.test(password) && /[0-9]/.test(password);

  return (
    <div className="auth-container">
      <div className="auth-card auth-card--wide">
        <div className="auth-header-block">
          <span className="auth-eyebrow">CivicConnect Portal</span>
          <h2>Welcome Back</h2>
          <p>Sign in to access your Citizen, Resolver, or Admin dashboard.</p>
        </div>

        {errorMessage && (
          <div className="alert-banner alert-danger">
            ⚠️ {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label>Select Role / Portal Section:</label>
            <div className="role-selector">
              <button
                type="button"
                className={`role-btn ${selectedRole === 'citizen' ? 'active' : ''}`}
                onClick={() => handleRoleSelect('citizen')}
              >
                👤 Citizen
              </button>
              <button
                type="button"
                className={`role-btn ${selectedRole === 'resolver' ? 'active' : ''}`}
                onClick={() => handleRoleSelect('resolver')}
              >
                🛠️ Resolver
              </button>
              <button
                type="button"
                className={`role-btn ${selectedRole === 'admin' ? 'active' : ''}`}
                onClick={() => handleRoleSelect('admin')}
              >
                ⚙️ Admin
              </button>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="email">Email Address *</label>
            <input
              id="email"
              type="email"
              className="form-control"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errorMessage) setErrorMessage('');
              }}
              required
            />
          </div>

          <div className="form-group">
            <div className="password-label-row">
              <label htmlFor="password">Password *</label>
              {password && (
                <span className={`password-status-text ${isPasswordValid ? 'valid' : 'pending'}`}>
                  {isPasswordValid ? '✓ Valid Length' : `${password.length}/6 characters`}
                </span>
              )}
            </div>

            <div className="password-input-wrapper">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                className={`form-control ${passwordError && passwordTouched ? 'input-error' : ''} ${passwordTouched && !passwordError && password ? 'input-valid' : ''}`}
                placeholder="••••••••"
                value={password}
                onChange={handlePasswordChange}
                onBlur={handlePasswordBlur}
                aria-invalid={passwordError && passwordTouched ? 'true' : 'false'}
                required
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                title={showPassword ? 'Hide password' : 'Show password'}
                tabIndex={-1}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>

            {passwordError && passwordTouched && (
              <span className="field-validation-error">
                ⚠️ {passwordError}
              </span>
            )}

            {/* Password Criteria Checklist */}
            <div className="password-requirements-hint">
              <span className={`requirement-chip ${isPasswordValid ? 'valid' : ''}`}>
                {isPasswordValid ? '✓' : '○'} Min 6 characters
              </span>
              <span className={`requirement-chip ${hasLettersAndNumbers ? 'valid' : ''}`}>
                {hasLettersAndNumbers ? '✓' : '○'} Letters &amp; numbers
              </span>
            </div>
          </div>

          <div className="auth-demo-box">
            💡 <strong>System Accounts &amp; Passwords:</strong><br />
            • <strong>Citizen:</strong> No default citizen accounts. <Link to="/register" className="auth-inline-link">Create a new account</Link> to log in.<br />
            • <strong>Resolvers:</strong> <code>rahul.sharma@civicconnect.gov</code> / Password: <code>resolver123</code><br />
            • <strong>Admin:</strong> <code>admin@civicconnect.gov</code> / Password: <code>admin123</code>
          </div>

          <Button type="submit" variant="primary" className="auth-submit-btn">
            Login to Dashboard →
          </Button>
        </form>

        <p className="auth-switch-text">
          Need a citizen account? <Link to="/register" className="auth-inline-link">Create an Account</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;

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
      <div className="auth-card" style={{ maxWidth: '480px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '0.5rem' }}>Welcome Back</h2>
        <p style={{ textAlign: 'center', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
          Sign in to access your CivicConnect portal profile
        </p>

        {errorMessage && (
          <div className="alert-banner" style={{ backgroundColor: '#fef2f2', borderColor: '#ef4444', color: '#991b1b', marginBottom: '1.25rem' }}>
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
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label htmlFor="password">Password *</label>
              {password && (
                <span style={{ fontSize: '0.78rem', color: isPasswordValid ? '#059669' : '#d97706', fontWeight: 600 }}>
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
                {hasLettersAndNumbers ? '✓' : '○'} Letters & numbers
              </span>
            </div>
          </div>

          <div style={{ backgroundColor: '#f8fafc', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.8rem', color: '#64748b', marginBottom: '1rem' }}>
            💡 <strong>System Accounts & Passwords:</strong><br />
            • <strong>Citizen:</strong> No default citizen accounts. <Link to="/register" style={{ color: '#2563eb', fontWeight: 600 }}>Create a new account</Link> to log in.<br />
            • <strong>Resolvers:</strong> <code>rahul.sharma@civicconnect.gov</code> / Password: <code>resolver123</code><br />
            • <strong>Admin:</strong> <code>admin@civicconnect.gov</code> / Password: <code>admin123</code>
          </div>

          <Button type="submit" variant="primary" style={{ width: '100%', marginTop: '0.5rem' }}>
            Login to Dashboard →
          </Button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem' }}>
          Need a citizen account? <Link to="/register" style={{ color: '#2563eb', fontWeight: 600 }}>Create an Account</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;

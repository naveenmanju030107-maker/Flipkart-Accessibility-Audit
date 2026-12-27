import { useRef, useState } from 'react';
import AccessibleModal from './AccessibleModal.jsx';
import { loginDemoSession } from '../services/capstoneApi.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AuthModal({ isOpen, onClose, onAuthenticated }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const formRef = useRef(null);

  const handleClose = () => {
    setFieldErrors({});
    setSubmitError('');
    onClose();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');

    const errors = {};
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      errors.email = 'Enter an email address.';
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      errors.email = 'Enter a valid email address (for example, reviewer@example.com).';
    }
    if (password.trim().length < 6) {
      errors.password = 'Enter a demo passphrase with at least 6 characters.';
    }

    setFieldErrors(errors);
    const errorKeys = Object.keys(errors);
    if (errorKeys.length > 0) {
      formRef.current?.querySelector(`[name="${errorKeys[0]}"]`)?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      const session = await loginDemoSession({
        name: name.trim(),
        email: trimmedEmail,
        password,
      });
      setName('');
      setEmail('');
      setPassword('');
      setFieldErrors({});
      onAuthenticated(session);
      onClose();
    } catch (err) {
      setSubmitError(err?.message || 'Unable to sign in right now.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AccessibleModal
      isOpen={isOpen}
      titleId="auth-modal-title"
      descriptionId="auth-modal-desc"
      title="Sign In — Demo Reviewer Session"
      description="Simulated internship auth backed by PostgreSQL sessions (not production IAM). Required to create, edit, or delete capstone items."
      onClose={handleClose}
    >
      {submitError && (
        <div className="catalog-error-banner" role="status" aria-live="assertive" aria-atomic="true">
          <p className="notice-text">{submitError}</p>
        </div>
      )}

      <form
        ref={formRef}
        className="accessible-form"
        aria-label="Demo sign in form"
        onSubmit={handleSubmit}
        noValidate
      >
        <fieldset className="form-fieldset">
          <legend className="form-legend">Demo reviewer credentials</legend>

          <div className="form-field">
            <label htmlFor="auth-name" className="form-label">
              Display name (optional)
            </label>
            <input
              id="auth-name"
              name="name"
              type="text"
              className="form-control"
              maxLength={80}
              autoComplete="name"
              placeholder="e.g., Asha Rao"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="auth-email" className="form-label">
              Email <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              id="auth-email"
              name="email"
              type="email"
              className="form-control"
              required
              autoComplete="email"
              placeholder="reviewer@example.com"
              aria-invalid={fieldErrors.email ? 'true' : undefined}
              aria-describedby={fieldErrors.email ? 'auth-email-help auth-email-error' : 'auth-email-help'}
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: '' }));
              }}
            />
            <p id="auth-email-help" className="form-help">
              Any valid email format starts a simulated demo session.
            </p>
            {fieldErrors.email && (
              <p id="auth-email-error" className="form-error" role="alert">
                {fieldErrors.email}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="auth-password" className="form-label">
              Demo passphrase <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              id="auth-password"
              name="password"
              type="password"
              className="form-control"
              required
              minLength={6}
              autoComplete="current-password"
              aria-invalid={fieldErrors.password ? 'true' : undefined}
              aria-describedby={
                fieldErrors.password ? 'auth-password-help auth-password-error' : 'auth-password-help'
              }
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: '' }));
              }}
            />
            <p id="auth-password-help" className="form-help">
              Minimum 6 characters. Not stored on the server.
            </p>
            {fieldErrors.password && (
              <p id="auth-password-error" className="form-error" role="alert">
                {fieldErrors.password}
              </p>
            )}
          </div>
        </fieldset>

        <div className="modal-footer">
          <button type="button" className="btn-secondary" onClick={handleClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Signing in…' : 'Start demo session'}
          </button>
        </div>
      </form>
    </AccessibleModal>
  );
}

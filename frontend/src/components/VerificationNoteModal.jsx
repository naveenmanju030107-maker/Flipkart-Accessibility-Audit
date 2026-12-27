import { useRef, useState } from 'react';
import AccessibleModal from './AccessibleModal.jsx';

const INITIAL_VALUES = {
  findingId: 'F-001',
  reviewer: '',
  email: '',
  referenceUrl: '',
  date: '',
  summary: '',
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateForm(values) {
  const errors = {};

  if (!values.findingId) {
    errors.findingId = 'Select an audit finding ID (F-001 through F-005).';
  }

  const trimmedReviewer = values.reviewer.trim();
  if (trimmedReviewer.length < 2) {
    errors.reviewer = 'Enter a reviewer name with at least 2 characters.';
  }

  const trimmedEmail = values.email.trim();
  if (!trimmedEmail) {
    errors.email = 'Enter a reviewer email address.';
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Enter a valid email address (for example, name@example.com).';
  }

  const trimmedUrl = values.referenceUrl.trim();
  if (trimmedUrl) {
    try {
      const parsed = new URL(trimmedUrl);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        errors.referenceUrl = 'Reference URL must start with https:// or http://.';
      }
    } catch {
      errors.referenceUrl = 'Enter a valid URL starting with https:// or http://.';
    }
  }

  if (!values.date) {
    errors.date = 'Choose the inspection date.';
  }

  const trimmedSummary = values.summary.trim();
  if (trimmedSummary.length < 10) {
    errors.summary = 'Provide at least 10 characters describing what to verify.';
  }

  return errors;
}

export default function VerificationNoteModal({ isOpen, onClose, findings = [] }) {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [submittedNote, setSubmittedNote] = useState(null);
  const formRef = useRef(null);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setSubmittedNote(null);
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateForm(values);
    setErrors(validationErrors);

    const errorKeys = Object.keys(validationErrors);
    if (errorKeys.length > 0) {
      setSubmittedNote(null);
      const firstInvalidField = formRef.current?.querySelector(`[name="${errorKeys[0]}"]`);
      if (firstInvalidField instanceof HTMLElement) {
        firstInvalidField.focus();
      }
      return;
    }

    setSubmittedNote({
      findingId: values.findingId,
      reviewer: values.reviewer.trim(),
      date: values.date,
    });
    setValues({ ...INITIAL_VALUES, findingId: values.findingId });
  };

  const handleResetAndClose = () => {
    setErrors({});
    setSubmittedNote(null);
    onClose();
  };

  return (
    <AccessibleModal
      isOpen={isOpen}
      titleId="note-modal-title"
      descriptionId="note-modal-desc"
      title="Draft Verification Note"
      description="Local form preview only — validating a note does not modify F-001 through F-005 or send data to the backend."
      onClose={handleResetAndClose}
    >
      {submittedNote && (
        <div className="callout-success" role="status" aria-live="polite">
          <strong>Draft note validated locally.</strong> Ready for manual review of{' '}
          <span className="mono">{submittedNote.findingId}</span> by {submittedNote.reviewer} (
          {submittedNote.date}). No stored audit records were modified.
        </div>
      )}

      <form
        ref={formRef}
        className="accessible-form"
        onSubmit={handleSubmit}
        noValidate
        aria-label="Draft verification note form"
      >
        <fieldset className="form-fieldset">
          <legend className="form-legend">Target &amp; reviewer details</legend>

          <div className="form-field">
            <label htmlFor="note-finding" className="form-label">
              Audit finding <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <select
              id="note-finding"
              name="findingId"
              className="form-control"
              required
              aria-invalid={errors.findingId ? 'true' : undefined}
              aria-describedby={
                errors.findingId ? 'note-finding-help note-finding-error' : 'note-finding-help'
              }
              value={values.findingId}
              onChange={handleChange}
            >
              {findings.map((finding) => (
                <option key={finding.id} value={finding.id}>
                  {finding.id} — {finding.title}
                </option>
              ))}
            </select>
            <p id="note-finding-help" className="form-help">
              Choose an existing audit record (F-001 through F-005).
            </p>
            {errors.findingId && (
              <p id="note-finding-error" className="form-error" role="alert">
                {errors.findingId}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="note-reviewer" className="form-label">
              Reviewer name <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              id="note-reviewer"
              name="reviewer"
              type="text"
              className="form-control"
              required
              minLength={2}
              maxLength={80}
              autoComplete="name"
              aria-invalid={errors.reviewer ? 'true' : undefined}
              aria-describedby={
                errors.reviewer ? 'note-reviewer-help note-reviewer-error' : 'note-reviewer-help'
              }
              value={values.reviewer}
              onChange={handleChange}
            />
            <p id="note-reviewer-help" className="form-help">
              Required. Minimum 2 characters.
            </p>
            {errors.reviewer && (
              <p id="note-reviewer-error" className="form-error" role="alert">
                {errors.reviewer}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="note-email" className="form-label">
              Reviewer email <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              id="note-email"
              name="email"
              type="email"
              className="form-control"
              required
              autoComplete="email"
              aria-invalid={errors.email ? 'true' : undefined}
              aria-describedby={
                errors.email ? 'note-email-help note-email-error' : 'note-email-help'
              }
              value={values.email}
              onChange={handleChange}
            />
            <p id="note-email-help" className="form-help">
              Required. Used only for local draft validation.
            </p>
            {errors.email && (
              <p id="note-email-error" className="form-error" role="alert">
                {errors.email}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="note-ref-url" className="form-label">
              Reference URL (optional)
            </label>
            <input
              id="note-ref-url"
              name="referenceUrl"
              type="url"
              className="form-control"
              placeholder="https://www.flipkart.com/"
              aria-invalid={errors.referenceUrl ? 'true' : undefined}
              aria-describedby={
                errors.referenceUrl
                  ? 'note-ref-url-help note-ref-url-error'
                  : 'note-ref-url-help'
              }
              value={values.referenceUrl}
              onChange={handleChange}
            />
            <p id="note-ref-url-help" className="form-help">
              Optional. Include https:// or http:// if provided.
            </p>
            {errors.referenceUrl && (
              <p id="note-ref-url-error" className="form-error" role="alert">
                {errors.referenceUrl}
              </p>
            )}
          </div>
        </fieldset>

        <fieldset className="form-fieldset">
          <legend className="form-legend">Observation note</legend>

          <div className="form-field">
            <label htmlFor="note-date" className="form-label">
              Inspection date <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              id="note-date"
              name="date"
              type="date"
              className="form-control"
              required
              aria-invalid={errors.date ? 'true' : undefined}
              aria-describedby={errors.date ? 'note-date-help note-date-error' : 'note-date-help'}
              value={values.date}
              onChange={handleChange}
            />
            <p id="note-date-help" className="form-help">
              Required. Select the date the check was performed.
            </p>
            {errors.date && (
              <p id="note-date-error" className="form-error" role="alert">
                {errors.date}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="note-summary" className="form-label">
              Verification summary <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <textarea
              id="note-summary"
              name="summary"
              className="form-control form-textarea"
              rows={4}
              required
              minLength={10}
              maxLength={500}
              aria-invalid={errors.summary ? 'true' : undefined}
              aria-describedby={
                errors.summary ? 'note-summary-help note-summary-error' : 'note-summary-help'
              }
              value={values.summary}
              onChange={handleChange}
            />
            <p id="note-summary-help" className="form-help">
              Required. 10 to 500 characters ({values.summary.length}/500 used).
            </p>
            {errors.summary && (
              <p id="note-summary-error" className="form-error" role="alert">
                {errors.summary}
              </p>
            )}
          </div>
        </fieldset>

        <div className="modal-footer">
          <button type="button" className="btn-secondary" onClick={handleResetAndClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            Validate draft note
          </button>
        </div>
      </form>
    </AccessibleModal>
  );
}

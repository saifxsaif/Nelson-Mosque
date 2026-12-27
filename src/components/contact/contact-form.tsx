"use client";

import { AlertCircle, Info } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { CONTACT_LIMITS, validateContact, type ContactErrors, type ContactField } from "@/lib/contact-validation";

/**
 * Contact form with accessible field validation (Requirement 8.3–8.7).
 *
 * No delivery provider is configured, so this form cannot send a message. It
 * validates input so the rules are ready, but it never shows an accepted, sent
 * or success status. A clear unavailable message replaces the submit result.
 */
export function ContactForm({ deliveryConfigured = false }: { deliveryConfigured?: boolean }) {
  const baseId = useId();
  const [values, setValues] = useState<Record<ContactField, string>>({ name: "", email: "", topic: "", message: "" });
  const [errors, setErrors] = useState<ContactErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const ids = {
    name: `${baseId}-name`,
    email: `${baseId}-email`,
    topic: `${baseId}-topic`,
    message: `${baseId}-message`,
  };

  function update(field: ContactField, value: string) {
    const next = { ...values, [field]: value };
    setValues(next);
    if (submitted) setErrors(validateContact(next));
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    const found = validateContact(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      // Move focus to the first invalid field via the error summary (see below).
      document.getElementById(`${baseId}-error-summary`)?.focus();
      return;
    }
    // Input is valid, but there is no delivery provider. Nothing is sent and
    // no success state is shown (Requirement 8.6).
  }

  const errorList = Object.entries(errors) as [ContactField, string][];
  const unavailable = !deliveryConfigured;

  return (
    <form onSubmit={onSubmit} noValidate aria-describedby={`${baseId}-status`} className="flex flex-col gap-6">
      {submitted && errorList.length > 0 && (
        <div
          id={`${baseId}-error-summary`}
          tabIndex={-1}
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-error bg-error-container p-4 text-sm text-on-error-container"
        >
          <AlertCircle aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          <div>
            <p className="font-semibold">Please correct the highlighted fields.</p>
            <ul className="mt-2 list-disc pl-5">
              {errorList.map(([field, message]) => (
                <li key={field}>
                  <a href={`#${ids[field]}`} className="underline">
                    {message}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <Field
        id={ids.name}
        label="Full name"
        value={values.name}
        error={errors.name}
        maxLength={CONTACT_LIMITS.name.max}
        onChange={(v) => update("name", v)}
        autoComplete="name"
      />
      <Field
        id={ids.email}
        label="Email address"
        type="email"
        value={values.email}
        error={errors.email}
        maxLength={CONTACT_LIMITS.email.max}
        onChange={(v) => update("email", v)}
        autoComplete="email"
      />
      <Field
        id={ids.topic}
        label="Topic"
        value={values.topic}
        error={errors.topic}
        maxLength={CONTACT_LIMITS.topic.max}
        onChange={(v) => update("topic", v)}
      />
      <Field
        id={ids.message}
        label="Message"
        multiline
        value={values.message}
        error={errors.message}
        maxLength={CONTACT_LIMITS.message.max}
        onChange={(v) => update("message", v)}
      />

      {unavailable && (
        <div id={`${baseId}-status`} role="status" className="flex items-start gap-3 rounded-lg border border-outline bg-surface-container-low p-4 text-sm text-on-surface-variant">
          <Info aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />
          <p>
            <span className="font-semibold text-on-surface">Online contact form is not available yet.</span>{" "}
            Messages cannot be sent from this page at the moment, so please do not rely on it. Contact details will be shown
            here once they have been confirmed by the masjid.
          </p>
        </div>
      )}

      <div>
        <button
          type="submit"
          disabled={unavailable}
          aria-describedby={unavailable ? `${baseId}-status` : undefined}
          className="inline-flex min-h-11 items-center justify-center rounded-sm bg-deep-forest-green px-6 text-sm font-semibold text-soft-white transition-colors duration-state-change hover:bg-primary-20 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Send message
        </button>
      </div>
    </form>
  );
}

function Field({
  id,
  label,
  value,
  error,
  onChange,
  multiline = false,
  type = "text",
  maxLength,
  autoComplete,
  disabled,
}: {
  id: string;
  label: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  type?: string;
  maxLength: number;
  autoComplete?: string;
  disabled?: boolean;
}) {
  const errorId = `${id}-error`;
  const common = {
    id,
    name: id,
    value,
    maxLength,
    autoComplete,
    disabled,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? errorId : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value),
    className: `w-full rounded-sm border bg-soft-white px-4 py-3 text-base text-on-surface placeholder:text-on-surface-variant disabled:opacity-60 ${
      error ? "border-error" : "border-outline-variant"
    }`,
  };
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-semibold text-on-surface">
        {label}
      </label>
      {multiline ? <textarea rows={5} {...common} /> : <input type={type} {...common} />}
      {error && (
        <p id={errorId} className="flex items-start gap-2 text-sm text-error">
          <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

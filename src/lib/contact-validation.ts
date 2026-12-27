/**
 * Contact form validation rules (Requirement 8.4). Applied on the client and must
 * also be applied on the server before any delivery attempt. Delivery is not
 * configured yet, so only the rules and types exist here.
 */

export const CONTACT_LIMITS = {
  name: { min: 1, max: 120 },
  email: { min: 3, max: 254 },
  topic: { min: 1, max: 120 },
  message: { min: 1, max: 5000 },
} as const;

export type ContactField = keyof typeof CONTACT_LIMITS;
export type ContactErrors = Partial<Record<ContactField, string>>;

export type ContactInput = Record<ContactField, string>;

/** Trim leading and trailing whitespace, as the requirement specifies. */
export function normalise(input: Partial<Record<ContactField, string>>): ContactInput {
  return {
    name: (input.name ?? "").trim(),
    email: (input.email ?? "").trim(),
    topic: (input.topic ?? "").trim(),
    message: (input.message ?? "").trim(),
  };
}

/** Email: no whitespace, exactly one "@", with non-empty local and domain parts. */
function isValidEmailShape(value: string): boolean {
  if (/\s/.test(value)) return false;
  const parts = value.split("@");
  return parts.length === 2 && parts[0].length > 0 && parts[1].length > 0;
}

export function validateContact(raw: Partial<Record<ContactField, string>>): ContactErrors {
  const input = normalise(raw);
  const errors: ContactErrors = {};

  if (input.name.length < CONTACT_LIMITS.name.min || input.name.length > CONTACT_LIMITS.name.max) {
    errors.name = `Enter your full name (up to ${CONTACT_LIMITS.name.max} characters).`;
  }
  if (input.email.length < CONTACT_LIMITS.email.min || input.email.length > CONTACT_LIMITS.email.max || !isValidEmailShape(input.email)) {
    errors.email = "Enter an email address in the form name@example.com.";
  }
  if (input.topic.length < CONTACT_LIMITS.topic.min || input.topic.length > CONTACT_LIMITS.topic.max) {
    errors.topic = `Enter a topic (up to ${CONTACT_LIMITS.topic.max} characters).`;
  }
  if (input.message.length < CONTACT_LIMITS.message.min || input.message.length > CONTACT_LIMITS.message.max) {
    errors.message = `Enter a message (up to ${CONTACT_LIMITS.message.max} characters).`;
  }
  return errors;
}

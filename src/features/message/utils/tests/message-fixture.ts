/** A Message every check passes, as a visitor would write it. */
export const VALID_MESSAGE = {
  email: "visitor@example.com",
  message: "A message long enough to send.",
  name: "Visitor",
  subject: "A question",
};

/** The form's fields, in the order a visitor fills them. */
export const FIELD_ORDER = ["name", "email", "subject", "message"] as const;

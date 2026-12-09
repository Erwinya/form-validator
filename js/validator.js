function isBlank(value) {
  return !String(value).trim();
}

function asObject(value) {
  return value && typeof value === "object" ? value : {};
}

function asRules(rulesForField) {
  return Array.isArray(rulesForField) ? rulesForField : [];
}

export function validateField(field, values, schema) {
  if (!schema || typeof schema !== "object") return null;
  const rulesForField = asRules(schema[field]);
  if (!rulesForField.length) return null;

  const bag = asObject(values);
  const value = bag[field] ?? "";
  for (const rule of rulesForField) {
    if (typeof rule !== "function") continue;
    const message = rule(value, bag);
    if (message) return message;
  }
  return null;
}

export function validate(values, schema) {
  const errors = {};
  if (!schema || typeof schema !== "object") return errors;
  for (const field of Object.keys(schema)) {
    const message = validateField(field, values, schema);
    if (message) errors[field] = message;
  }
  return errors;
}

export function isValid(values, schema) {
  return Object.keys(validate(values, schema)).length === 0;
}

export const rules = {
  required: (label = "This field") => (value) =>
    isBlank(value) ? `${label} is required.` : null,

  // Non-required rules skip blank values; pair with required() for presence.
  minLength: (min, label = "This field") => (value) => {
    if (isBlank(value)) return null;
    return String(value).length >= min
      ? null
      : `${label} must be at least ${min} characters.`;
  },

  maxLength: (max, label = "This field") => (value) => {
    if (isBlank(value)) return null;
    return String(value).length <= max
      ? null
      : `${label} must be at most ${max} characters.`;
  },

  email: (value) => {
    if (isBlank(value)) return null;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value).trim())
      ? null
      : "Enter a valid email address.";
  },

  pattern: (regex, message = "Enter a valid value.") => (value) => {
    if (isBlank(value)) return null;
    try {
      const source = regex instanceof RegExp ? regex.source : String(regex);
      const flags = regex instanceof RegExp ? regex.flags.replace(/[gy]/g, "") : "";
      const re = new RegExp(source, flags);
      return re.test(String(value)) ? null : message;
    } catch {
      return message;
    }
  },

  oneOf: (options, message = "Choose a valid option.") => (value) => {
    if (isBlank(value)) return null;
    const allowed = Array.isArray(options) ? options.map(String) : [];
    return allowed.includes(String(value)) ? null : message;
  },

  matches: (otherField, label = "Fields") => (value, all) => {
    const other = asObject(all)[otherField];
    return value === other ? null : `${label} do not match.`;
  },
};

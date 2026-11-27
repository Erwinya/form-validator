import { rules, validate, validateField } from "./validator.js";

const form = document.getElementById("signup");
const status = document.getElementById("form-status");

const schema = {
  name: [
    rules.required("Full name"),
    rules.minLength(2, "Full name"),
    rules.maxLength(80, "Full name"),
  ],
  email: [rules.required("Email"), rules.email],
  password: [
    rules.required("Password"),
    rules.minLength(8, "Password"),
    rules.pattern(/\d/, "Password must include a number."),
  ],
  confirm: [rules.required("Confirm password"), rules.matches("password", "Passwords")],
};

function readValues() {
  return Object.fromEntries(new FormData(form).entries());
}

function setFieldError(field, message) {
  const input = form.elements.namedItem(field);
  const errorEl = form.querySelector(`[data-error-for="${field}"]`);
  if (!input || !errorEl) return;
  if (message) {
    input.classList.add("invalid");
    input.setAttribute("aria-invalid", "true");
    errorEl.textContent = message;
  } else {
    input.classList.remove("invalid");
    input.removeAttribute("aria-invalid");
    errorEl.textContent = "";
  }
}

function showErrors(errors) {
  for (const field of Object.keys(schema)) {
    setFieldError(field, errors[field] || null);
  }
}

function syncStatus(errors) {
  status.textContent = Object.keys(errors).length
    ? "Fix the highlighted fields."
    : "Looking good.";
}

form.addEventListener("input", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement) || !target.name) return;
  const values = readValues();
  const message = validateField(target.name, values, schema);
  setFieldError(target.name, message);

  // Keep confirm in sync when password changes.
  if (target.name === "password") {
    setFieldError("confirm", validateField("confirm", values, schema));
  }
  syncStatus(validate(values, schema));
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const errors = validate(readValues(), schema);
  showErrors(errors);
  if (Object.keys(errors).length) {
    status.textContent = "Please correct the errors before submitting.";
    const first = form.querySelector("input.invalid");
    if (first) first.focus();
    return;
  }
  status.textContent = "Validation passed. Ready to submit to an API.";
});

# form-validator

Small client-side validation engine with reusable rules and accessible inline errors.

## Status

Library + signup demo with field-level validation, unit tests, and CI. No build step or CLI.

## Screenshot

![Form Validator signup demo](docs/demo.png)

## Run

```powershell
python -m http.server 5182
```

Then open http://localhost:5182

## Test

```powershell
npm run check
npm test
```

CI runs the same `check` and `test` scripts on Node 20 and 22 for every push to `master`/`main` and every pull request.

## Module

```js
import { validate, validateField, isValid, rules } from "./js/validator.js";

const schema = {
  email: [rules.required("Email"), rules.email],
  role: [rules.required("Role"), rules.oneOf(["admin", "editor"], "Pick admin or editor.")],
  password: [
    rules.required("Password"),
    rules.minLength(6, "Password"),
    rules.pattern(/\d/, "Password must include a number."),
  ],
  confirm: [rules.matches("password", "Passwords")],
};

const values = {
  email: "a@b.co",
  role: "editor",
  password: "secret12",
  confirm: "secret12",
};
const errors = validate(values, schema);
const emailError = validateField("email", values, schema);
const ok = isValid(values, schema);
```

The demo validates only the edited field on `input`, and runs full-form validation on submit. Error paragraphs are linked with `aria-describedby`.

Blank values skip non-required rules (`minLength`, `maxLength`, `email`, `pattern`, `oneOf`). Use `required()` when presence matters.

`validate` / `validateField` ignore null schemas, non-array rule lists, and non-function entries. Invalid pattern strings fail closed with the provided message instead of throwing.

## Built-in rules

| Helper | Purpose |
|--------|---------|
| `rules.required(label?)` | Non-empty value |
| `rules.minLength(n, label?)` | Minimum string length |
| `rules.maxLength(n, label?)` | Maximum string length |
| `rules.email` | Basic email shape check |
| `rules.pattern(regex, message?)` | Custom regex (safe with `/g`/`/y` and bad strings) |
| `rules.oneOf(options, message?)` | Value must be in the allowlist |
| `rules.matches(otherField, label?)` | Must equal another field |

Helpers: `validate(values, schema)`, `validateField(field, values, schema)`, `isValid(values, schema)`.

## License

MIT

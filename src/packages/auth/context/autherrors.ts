import { AuthErrorResponse } from "../types/auth.types";

/** Narrows an auth endpoint result to its `{ errors: [...] }` failure shape. */
export const hasAuthErrors = (data: unknown): data is AuthErrorResponse =>
  typeof data === "object" &&
  data !== null &&
  "errors" in data &&
  Array.isArray((data as { errors: unknown }).errors);

/** Looser guard for endpoints whose `errors` entries are not `{ message }` objects (impersonate.php: strings). */
export const hasErrorsField = (data: unknown): data is { errors: unknown[] } =>
  typeof data === "object" &&
  data !== null &&
  "errors" in data &&
  Array.isArray((data as { errors: unknown }).errors);

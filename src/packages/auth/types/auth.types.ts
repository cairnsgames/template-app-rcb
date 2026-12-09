import { Property } from "../../profile/types/property.types";
import { Permission, User } from "./user.types";

/*
 * Request/response types for the auth PHP API (libraries_php/auth/*.php), base `REACT_APP_AUTH_API`.
 *
 * Conventions of that backend:
 *  - Failures are usually returned as `{ errors: [{ message }] }` (HTTP 200, or 404 for magic.php), so
 *    callers must narrow with `hasAuthErrors` (context/autherrors.ts). Hence every endpoint response is `AuthResult<T>`.
 *  - DB column types are not visible in the PHP source; ids are typed `number` and nullable columns
 *    `| null`. Verify against a real response before relying on either.
 */

// ---------------------------------------------------------------- errors

export type AuthErrorItem = { message?: string; dberror?: unknown };

export type AuthErrorResponse = {
  errors: AuthErrorItem[];
  debug?: unknown;
};

/** impersonate.php pushes plain strings, not `{ message }` objects. */
export type ImpersonateErrorResponse = {
  errors: string[];
  debug?: unknown;
};

export type AuthResult<T, E = AuthErrorResponse> = T | E;

// ---------------------------------------------------------------- session responses

/**
 * Success body of `getTokenForUser()` — returned by login.php, registration.php, validateToken.php,
 * loginwithmagiclink.php and impersonate.php.
 */
export type AuthSessionResponse = {
  message: string;
  id: number;
  email: string;
  username: string | null;
  firstname: string | null;
  lastname: string | null;
  avatar: string | null;
  token: string;
  roleid: number | null;
  /** Role name, "User" when the user has no role. */
  role: string;
  app_id: string;
  permissions: Permission[];
  /** validateToken.php / impersonate.php only: token of the admin who is impersonating. */
  mastertoken?: string;
};

/** logingoogle.php builds its own body: `role` is the numeric role id, and there is no `roleid`/`username`. */
export type GoogleLoginResponse = {
  message: string;
  id: number;
  email: string;
  firstname: string | null;
  lastname: string | null;
  avatar: string | null;
  token: string;
  role: number | null;
  app_id: string;
  permissions: Permission[];
};

// ---------------------------------------------------------------- requests / simple responses

export type LoginRequest = { email: string; password: string };

export type RegistrationRequest = {
  email: string;
  password: string;
  confirm: string;
  firstname: string;
  lastname: string;
  username?: string;
  /** Defaults to "English" server side; "French" | "Portuguese" | "Spanish" | "fr" | "pt" | "es" pick the email language. */
  language?: string;
};

export type ValidateTokenRequest = { token: string };

export type GoogleLoginRequest = {
  email: string;
  firstname?: string;
  lastname?: string;
  googleid: string;
  avatar?: string;
};

/** magic.php: `code` is the user's email address. */
export type MagicLinkRequest = { code: string };
export type MagicLinkResponse = { result: string };

/** loginwithmagiclink.php: `code` is the magic code from the emailed link. */
export type LoginWithMagicLinkRequest = { code: string };

export type ForgotPasswordRequest = { email: string };
export type ForgotPasswordResponse = { message: string; token: string };

/**
 * changepassword.php. Either `userid`, or (reset flow) the `forcekey` from the emailed link passed as
 * `oldpassword`, identifies the user.
 */
export type ChangePasswordRequest = {
  userid?: number | string;
  oldpassword?: string;
  password: string;
  password2: string;
};
/**
 * NOTE: when the user does not exist the PHP does `array_push($res, ["errors" => ...])` on an empty array,
 * so the body is `[{ errors: [...] }]` instead of `{ errors: [...] }` (hence the array in the union).
 */
export type ChangePasswordResponse = { message: string } | AuthErrorResponse | AuthErrorResponse[];

// ---------------------------------------------------------------- REST (auth/api.php + userconfigs.php)

/** `GET user/{id}` row. */
export type UserRow = {
  id: number;
  username: string | null;
  firstname: string | null;
  lastname: string | null;
  email: string;
  avatar: string | null;
};

/** `PUT user/{id}` (update columns). */
export type UserUpdateRequest = Partial<Omit<UserRow, "id">>;

/** `PUT user/{id}` response (`calcToken`): the user plus a fresh JWT. */
export type UserUpdateResponse = UserRow & { role_id: number | null; token: string };

/** `user_property` row as returned by `GET user/{id}/properties` (`value` is always a string on the wire). */
export type UserPropertyRow = {
  id: number;
  user_id: number;
  name: string;
  value: string;
  created: string;
  modified: string;
};

/** `POST property` — `create` columns. */
export type UserPropertyCreateRequest = { user_id?: number; name: string; value: string };

/** `PUT property/{id}` — `update` columns. */
export type UserPropertyUpdateRequest = { name: string; value: string };

/** `GET user/{oldId}/old` row (`user_mapping`). */
export type UserMappingRow = {
  old_user_id: number;
  old_profile_id: number;
  new_user_id: number;
};

// ---------------------------------------------------------------- cross-domain: kloko user locations

/** `GET {KLOKO_API}/api.php/user/{id}/locations` row (klokoconfig.php). Only what auth reads is required. */
export type AuthUserLocation = {
  id: number;
  user_id: number;
  name: string;
  address_line1: string | null;
  address_line2: string | null;
  showonmap: number | boolean | null;
  town: string | null;
  lat: number | string | null;
  lng: number | string | null;
  default: number | boolean;
};

// ---------------------------------------------------------------- front-end state

/** Property as held in auth state: JSON-looking string values are decoded into objects/arrays. */
export type AuthProperty = Omit<Property, "value"> & {
  value: Property["value"] | object;
};

/** Claims we read from the Google credential JWT. */
export type GoogleCredentialClaims = {
  email: string;
  sub: string;
  name?: string;
  firstname?: string;
  lastname?: string;
  picture?: string;
};

export type AuthErrorHandler = (message: string, error: unknown) => void;

export type AuthContextValue = {
  token: string | undefined;
  user: User | undefined;
  register: (
    email: string,
    password: string,
    confirm: string,
    firstName: string,
    lastName: string,
    language?: string,
  ) => Promise<AuthResult<AuthSessionResponse> | undefined>;
  login: (email: string, password: string) => Promise<AuthResult<AuthSessionResponse> | Error>;
  requestMagicLink: (email: string) => Promise<AuthResult<MagicLinkResponse> | undefined>;
  loginWithMagicLink: (magiccode: string) => Promise<void>;
  logout: () => void;
  forgot: (email: string) => Promise<AuthResult<ForgotPasswordResponse> | undefined>;
  saveUser: (newUser: UserUpdateRequest) => void;
  setgoogleAccessToken: (credential: string | undefined) => void;
  changePassword: (
    id: number | string | undefined,
    old: string,
    password: string,
    password2: string,
  ) => Promise<ChangePasswordResponse | undefined>;
  impersonate: (id: number | string) => boolean;
  properties: AuthProperty[];
  propertiesLoaded: boolean;
  saveProperties: (properties: AuthProperty[]) => Promise<void>;
  oldIdToNewMapping: (oldId: number | string) => Promise<number>;
  /** `undefined` = unknown / not loaded, `null` = loaded but the user has no default location. */
  defaultLocation: AuthUserLocation | null | undefined;
  isPartner: boolean;
};

// ---------------------------------------------------------------- form component props

export type LoginFormProps = {
  onSuccess?: (success: boolean) => void;
  onClose?: () => void;
  rememberMe?: boolean;
};

export type RegisterFormProps = {
  language?: string;
  onSuccess?: (success: boolean) => void;
};

export type ForgotPasswordFormProps = {
  onSuccess?: () => void;
};

export type MagicLinkFormProps = {
  onSuccess?: () => void;
};

export type ChangePasswordFormProps = {
  id?: number | string;
  validateOldPassword?: boolean;
};

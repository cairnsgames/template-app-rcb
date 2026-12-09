/** Row from `GET {SETTINGS_API}/mysettings/{userId}` (libraries_php/settings/api.php). */
export type Setting = {
  keyname: string;
  val: string;
};

/** Response of `GET mysettings/{userId}`: user overrides merged with tenant defaults. */
export type MySettingsResponse = Setting[];

/** `settings` table row — `GET/POST/PUT/DELETE settings[/{id}]`. */
export type SettingRow = Setting & { id: number };

/** `create` columns for `POST settings` (secured by `securecheck`). */
export type SettingCreateRequest = Pick<Setting, "keyname" | "val">;

/** `update` columns for `PUT settings/{id}`. */
export type SettingUpdateRequest = Pick<Setting, "keyname" | "val">;

/** `settingsoverrides` row — `GET/POST/PUT override[/{id}]`. */
export type SettingOverrideRow = SettingRow & {
  profileid: number;
  reason: string | null;
};

export type SettingsContextValue = {
  settings: Setting[];
};

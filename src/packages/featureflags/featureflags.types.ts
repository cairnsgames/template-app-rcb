export type FeatureFlags = Record<string, string>;

/** Body of `POST {FLAGS_API}/getfeatureflags.php` (libraries_php/flags/getfeatureflags.php). */
export type GetFeatureFlagsRequest = {
  userid?: number;
  accountlevel?: string;
  admin?: boolean;
};

/** Success: `result` maps flag name to value. Failure (no APP_ID header): `{ error }`. */
export type GetFeatureFlagsResponse = {
  message?: string;
  result?: FeatureFlags;
  error?: string;
};

export type FeatureFlagContextValue = {
  featureFlags: FeatureFlags;
};

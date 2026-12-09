import { combineUrlAndPath } from "./combineurlandpath";
import { ApiError, ApiErrorBody, ApiRequestOptions } from "./apitypes";

/**
 * Some PHP endpoints `json_encode` their output twice, so the parsed value is a JSON string.
 * Call this on a response typed as `T | string` to get `T`.
 */
export const unwrapJsonString = <T>(data: T | string): T =>
  typeof data === "string" ? (JSON.parse(data) as T) : data;

/**
 * Typed wrapper around fetch for the PHP backends.
 *
 * - builds the `APP_ID` / `token` / `Content-Type` headers (previously duplicated per provider)
 * - JSON-encodes `body`
 * - throws `ApiError` on a non-JSON body, and on non-2xx unless `throwOnHttpError: false`
 * - returns the parsed JSON as `TResponse` (a compile-time claim; not validated at runtime)
 *
 * Many PHP endpoints report failures as HTTP 200 (or 4xx) with an `{ errors: [...] }` body that the
 * caller inspects. Pass `throwOnHttpError: false` to receive that body instead of an exception.
 *
 * `TResponse` and `TBody` should come from the domain's `*.types.ts` file.
 */
export const apiFetch = async <TResponse, TBody = undefined>(
  baseUrl: string | undefined,
  path: string,
  options: ApiRequestOptions<TBody> = {},
): Promise<TResponse> => {
  const { method = "GET", body, token, tenant, headers, signal, throwOnHttpError = true } = options;

  const url = combineUrlAndPath(baseUrl, path);
  const allHeaders: Record<string, string> = {
    "Content-Type": "application/json",
    ...(tenant ? { APP_ID: tenant } : {}),
    ...(token ? { token } : {}),
    ...headers,
  };

  const res = await fetch(url, {
    method,
    headers: allHeaders,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  });

  const text = await res.text();
  let parsed: unknown = undefined;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new ApiError(`${method} ${url} returned a non-JSON body (status ${res.status})`, res.status, text);
    }
  }

  if (!res.ok && throwOnHttpError) {
    const errorBody = parsed as ApiErrorBody | undefined;
    throw new ApiError(
      errorBody?.error ?? errorBody?.message ?? `${method} ${url} failed with ${res.status}`,
      res.status,
      parsed,
    );
  }

  return parsed as TResponse;
};

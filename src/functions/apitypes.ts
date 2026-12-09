export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

/** Auth/tenant context sent as `token` / `APP_ID` headers on backend calls. */
export type ApiAuth = {
  token?: string | null;
  tenant?: string | null;
};

/** Error body the PHP backends return, e.g. `{ "error": "All parameters are required!" }`. */
export type ApiErrorBody = {
  error?: string;
  message?: string;
};

export type ApiRequestOptions<TBody = undefined> = ApiAuth & {
  method?: HttpMethod;
  body?: TBody;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  /** Default true. Set false to receive the JSON body of a non-2xx response instead of an `ApiError`. */
  throwOnHttpError?: boolean;
};

export class ApiError extends Error {
  status: number;
  body: unknown;

  constructor(message: string, status: number, body: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

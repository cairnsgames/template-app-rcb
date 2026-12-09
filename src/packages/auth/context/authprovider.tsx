import React, { createContext, useState, useEffect, useCallback, useMemo } from "react";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { useJwt } from "react-jwt";
import i18n from "i18next";
import useTenant from "../../tenant/context/usetenant";
import useDeviceInfo from "../../device/usedeviceinfo";
import useEventing from "../../eventing/useeventing";
import { apiFetch, unwrapJsonString } from "../../../functions/apifetch";
import { ApiRequestOptions } from "../../../functions/apitypes";
import { hasAuthErrors, hasErrorsField } from "./autherrors";
import { User } from "../types/user.types";
import {
  AuthContextValue,
  AuthErrorHandler,
  AuthProperty,
  AuthResult,
  AuthSessionResponse,
  AuthUserLocation,
  ChangePasswordRequest,
  ChangePasswordResponse,
  ForgotPasswordRequest,
  ForgotPasswordResponse,
  GoogleCredentialClaims,
  GoogleLoginRequest,
  GoogleLoginResponse,
  ImpersonateErrorResponse,
  LoginRequest,
  LoginWithMagicLinkRequest,
  MagicLinkRequest,
  MagicLinkResponse,
  RegistrationRequest,
  UserMappingRow,
  UserPropertyRow,
  UserPropertyUpdateRequest,
  UserUpdateRequest,
  UserUpdateResponse,
  ValidateTokenRequest,
} from "../types/auth.types";

const AuthenticationContext = createContext<AuthContextValue | undefined>(undefined);

type AuthenticationProviderProps = {
  children: React.ReactNode;
  googleClientId: string;
  onError?: AuthErrorHandler;
};

/**
 * The "set the user's default city from their location" effect below never actually ran: it read
 * `locationData` before it was declared, so it threw (and the error was swallowed) on every run.
 * The intended order is restored but it stays switched off so this typing pass does not start
 * overwriting users' city properties. Flip to true only as a deliberate product decision.
 */
const DEFAULT_CITY_ENABLED = false;

const authStorageKey = (tenant: string) => `cg.${tenant}.auth`;

/** Property values that look like JSON objects/arrays are stored stringified; decode them for state. */
const decodeProperty = (property: UserPropertyRow): AuthProperty => {
  if (property.value.startsWith("[") || property.value.startsWith("{")) {
    try {
      return { ...property, value: JSON.parse(property.value) as object };
    } catch {
      // If decode fails, use as string
    }
  }
  return property;
};

const toUser = (data: Pick<AuthSessionResponse, "id" | "email" | "firstname" | "lastname" | "avatar" | "permissions"> & { mastertoken?: string }): User => ({
  email: data.email,
  lastname: data.lastname ?? undefined,
  firstname: data.firstname ?? undefined,
  id: data.id,
  name: `${data.firstname} ${data.lastname}`,
  picture: data.avatar,
  permissions: data.permissions,
  mastertoken: data.mastertoken,
});

const AuthenticationProvider = ({ children, googleClientId, onError }: AuthenticationProviderProps) => {
  const [token, settoken] = useState<string | undefined>();
  const [googleAccessToken, setgoogleAccessToken] = useState<string | undefined>();
  const [user, setUser] = useState<User | undefined>();
  const { decodedToken } = useJwt<GoogleCredentialClaims>(googleAccessToken || "");
  const [properties, setProperties] = useState<AuthProperty[]>([]);
  const [propertiesLoaded, setPropertiesLoaded] = useState(false);
  const [defaultLocation, setDefaultLocation] = useState<AuthUserLocation | null | undefined>();

  const { tenant } = useTenant();
  const { deviceId } = useDeviceInfo();

  if (!process.env.REACT_APP_AUTH_API) {
    throw new Error("AuthProvider: REACT_APP_AUTH_API environment variable is required");
  }
  const authApi = process.env.REACT_APP_AUTH_API;

  // Auth endpoints report failures as an `{ errors }` body (HTTP 200, or 404 for magic.php), so never throw on status.
  const deviceHeaders: Record<string, string> = deviceId ? { deviceid: deviceId } : {};
  const authOptions = <TBody = undefined>(
    options: ApiRequestOptions<TBody> = {},
  ): ApiRequestOptions<TBody> => ({
    tenant,
    headers: deviceHeaders,
    throwOnHttpError: false,
    ...options,
  });

  useEffect(() => {
    if (token) {
      localStorage.setItem(authStorageKey(tenant), token);
    }
  }, [token]);

  useEffect(() => {
    if (!user?.id) {
      return;
    }
    fetchProperties();
    window.TX?.setUserId(user.id);
  }, [user]);

  // When the user changes, load their Kloko locations and pick the default
  useEffect(() => {
    const fetchDefaultLocation = async () => {
      if (!user?.id) {
        setDefaultLocation(undefined);
        return;
      }

      if (!process.env.REACT_APP_KLOKO_API) {
        // Kloko API not configured; just clear default
        setDefaultLocation(undefined);
        return;
      }

      try {
        const data = unwrapJsonString(
          await apiFetch<AuthUserLocation[] | string>(
            process.env.REACT_APP_KLOKO_API,
            `api.php/user/${user.id}/locations`,
            { tenant, token, throwOnHttpError: false },
          ),
        );
        if (Array.isArray(data)) {
          const def = data.find((l) => l.default === 1 || l.default === true);
          setDefaultLocation(def || null);
        } else {
          setDefaultLocation(null);
        }
      } catch (err) {
        setDefaultLocation(undefined);
        if (onError) {
          onError("Auth: Unable to fetch user locations", err);
        }
      }
    };

    fetchDefaultLocation();
  }, [user, token, tenant]);

  /** Applies a successful session response (token + user) to state. */
  const applySession = (data: AuthSessionResponse) => {
    settoken(data.token);
    setUser(toUser(data));
  };

  const validateToken = (tokenToValidate: string) => {
    apiFetch<AuthResult<AuthSessionResponse> | string, ValidateTokenRequest>(
      authApi,
      "validateToken.php?debug=true",
      authOptions({ method: "POST", body: { token: tokenToValidate } }),
    )
      .then((raw) => {
        const data = unwrapJsonString(raw);
        if (hasAuthErrors(data)) {
          // Previously this fell through and set an empty user (which counted as logged in).
          console.error("VALIDATE TOKEN ERRORS", data.errors);
          settoken(undefined);
          return;
        }
        applySession(data);
        // Do not show the authentication screen when validating token
        if (window.location.hash.includes("auth")) {
          window.location.hash = "#";
        }
      })
      .catch((err) => {
        if (onError) {
          onError("Auth: Unable to Validate Token", err);
        }
      });
    settoken(tokenToValidate);
  };

  useEffect(() => {
    if (!process.env) {
      return;
    }
    const savedToken = localStorage.getItem(authStorageKey(tenant));
    if (savedToken && savedToken !== "undefined") {
      // Validate Token
      validateToken(savedToken);
    }
  }, [tenant]);

  const reloadPermissions = async () => {
    const savedToken = localStorage.getItem(authStorageKey(tenant));
    if (savedToken && savedToken !== "undefined") {
      // Validate Token
      validateToken(savedToken);
    }
  };

  useEventing("permissions", "reload", reloadPermissions);

  const getGoogleUser = useCallback(async () => {
    if (googleAccessToken && decodedToken) {
      console.log("GOOGLE ACCESS TOKEN", decodedToken);
      const body: GoogleLoginRequest = {
        email: decodedToken.email,
        firstname: decodedToken.firstname,
        lastname: decodedToken.lastname,
        googleid: decodedToken.sub,
        avatar: decodedToken.picture,
      };
      await apiFetch<AuthResult<GoogleLoginResponse>, GoogleLoginRequest>(
        authApi,
        "logingoogle.php",
        authOptions({ method: "POST", body }),
      )
        .then((data) => {
          console.log("GOOGLE LOGIN", data);
          if (hasAuthErrors(data)) {
            if (onError) {
              onError("Auth: Unable to complete Google Login", data.errors);
            }
            return;
          }
          settoken(data.token);
          setUser(toUser(data));
          window.location.hash = "#";
        })
        .catch((err) => {
          if (onError) {
            onError("Auth: Unable to complete Google Login", err);
          }
        });
    }
  }, [googleAccessToken, decodedToken]);

  useEffect(() => {
    if (googleAccessToken) {
      getGoogleUser();
    }
  }, [googleAccessToken, getGoogleUser]);

  const logout = () => {
    // Check if we have a master token
    if (user && user.mastertoken) {
      validateToken(user.mastertoken);
    } else {
      // else
      setgoogleAccessToken(undefined);
      setUser(undefined);
      settoken(undefined);
      window.location.hash = "#";
      localStorage.removeItem(authStorageKey(tenant));
    }
  };

  // Sets the user's default city property after registration (see DEFAULT_CITY_ENABLED)
  useEffect(() => {
    if (!DEFAULT_CITY_ENABLED || !user || !propertiesLoaded) return;
    const setUserDefaultCity = async () => {
      try {
        const locationData = await window.AccessElf?.getLocationData();
        const city = locationData?.city;
        if (!city) return;
        // Check if city property already exists (case-insensitive and value check)
        const hasCity = properties.some(
          (p) =>
            p.name?.toLowerCase() === "city" &&
            typeof p.value === "string" &&
            p.value.toLowerCase() === city.toLowerCase(),
        );
        if (hasCity) return;
        const updatedProperties: AuthProperty[] = [
          ...properties.filter((p) => p.name?.toLowerCase() !== "city"),
          { name: "city", value: city },
        ];
        await saveProperties(updatedProperties);
      } catch {
        // Not reported: location is a best-effort nicety
      }
    };

    setUserDefaultCity();
    // Only run when user or properties change
  }, [user, properties, propertiesLoaded]);

  const register: AuthContextValue["register"] = async (email, password, confirm, firstName, lastName, language) => {
    const body: RegistrationRequest = {
      email,
      password,
      confirm,
      firstname: firstName,
      lastname: lastName,
      language,
    };
    return apiFetch<AuthResult<AuthSessionResponse> | string, RegistrationRequest>(
      authApi,
      "registration.php?debug=true",
      authOptions({ method: "POST", body }),
    )
      .then((raw) => {
        const data = unwrapJsonString(raw);
        // Previously an error body still set an empty user; the form shows `data.errors` itself.
        if (!hasAuthErrors(data)) {
          applySession(data);
        }
        return data;
      })
      .catch((err) => {
        if (onError) {
          onError("Auth: Unable to complete Registration", err);
        }
        return undefined;
      });
  };

  const login: AuthContextValue["login"] = (email, password) => {
    return apiFetch<AuthResult<AuthSessionResponse> | string, LoginRequest>(
      authApi,
      "login.php?debug=true",
      authOptions({ method: "POST", body: { email, password } }),
    )
      .then((raw) => {
        const data = unwrapJsonString(raw);
        if (hasAuthErrors(data)) {
          console.error("Login Error!!!!", data.errors);
          return data;
        }
        applySession(data);
        return data;
      })
      .catch((err: unknown) => {
        if (onError) {
          onError("Auth: Unable to complete Login", err);
        }
        return err instanceof Error ? err : new Error(String(err));
      });
  };

  const requestMagicLink: AuthContextValue["requestMagicLink"] = (email) => {
    return apiFetch<AuthResult<MagicLinkResponse> | string, MagicLinkRequest>(
      authApi,
      "magic.php",
      authOptions({ method: "POST", body: { code: email } }),
    )
      .then((raw) => unwrapJsonString(raw))
      .catch((err) => {
        if (onError) {
          onError("Auth: Unable to complete Magic Link Request", err);
        }
        return undefined;
      });
  };

  const loginWithMagicLink: AuthContextValue["loginWithMagicLink"] = (magiccode) => {
    return apiFetch<AuthResult<AuthSessionResponse> | string, LoginWithMagicLinkRequest>(
      authApi,
      "loginwithmagiclink.php?debug=true",
      authOptions({ method: "POST", body: { code: magiccode } }),
    )
      .then((raw) => {
        const data = unwrapJsonString(raw);
        console.log("MAGIC LINK LOGIN", data);
        if (hasAuthErrors(data)) {
          if (onError) {
            onError("Auth: Unable to complete Login", data.errors);
          }
          return;
        }
        applySession(data);
        window.location.hash = "home";
      })
      .catch((err) => {
        if (onError) {
          onError("Auth: Unable to complete Login", err);
        }
      });
  };

  const forgot: AuthContextValue["forgot"] = async (email) => {
    return apiFetch<AuthResult<ForgotPasswordResponse> | string, ForgotPasswordRequest>(
      authApi,
      "forgotpassword.php?debug=true",
      authOptions({ method: "POST", body: { email } }),
    )
      .then((raw) => unwrapJsonString(raw))
      .catch((err) => {
        if (onError) {
          onError("Auth: Unable to complete Forgot Password", err);
        }
        return undefined;
      });
  };

  const changePassword: AuthContextValue["changePassword"] = (id, old, password, password2) => {
    const body: ChangePasswordRequest = {
      userid: id,
      oldpassword: old,
      password,
      password2,
    };
    return apiFetch<ChangePasswordResponse, ChangePasswordRequest>(
      authApi,
      "changepassword.php?debug=true",
      authOptions({ method: "POST", body }),
    ).catch((err) => {
      if (onError) {
        onError("Auth: Unable to complete Change Password", err);
      }
      return undefined;
    });
  };

  const impersonate: AuthContextValue["impersonate"] = (id) => {
    console.log("Impersonate", id);
    apiFetch<AuthSessionResponse | ImpersonateErrorResponse | string>(
      authApi,
      `impersonate.php?debug=true&id=${id}`,
      authOptions({ token }),
    )
      .then((raw) => {
        const data = unwrapJsonString(raw);
        if (hasErrorsField(data)) {
          console.error("IMPERSONATE TOKEN ERRORS", data.errors);
          return;
        }
        applySession(data);
        if (window.location.hash.includes("auth")) {
          window.location.hash = "#";
        }
      })
      .catch((err) => {
        if (onError) {
          onError("Auth: Unable to Validate Token", err);
        }
      });
    return true;
  };

  const fetchProperties = async () => {
    if (!user) {
      setProperties([]);
      setPropertiesLoaded(false);
      return;
    }
    await apiFetch<UserPropertyRow[] | string>(
      authApi,
      `api.php/user/${user.id}/properties`,
      { tenant, token, throwOnHttpError: false },
    )
      .then((raw) => {
        setProperties(unwrapJsonString(raw).map(decodeProperty));
        setPropertiesLoaded(true);
      })
      .catch((err) => {
        if (onError) {
          onError("Auth: Unable to fetch properties", err);
        }
      });
  };

  const saveProperties: AuthContextValue["saveProperties"] = async (propertiesToSave) => {
    if (!user || !propertiesToSave || !Array.isArray(propertiesToSave)) {
      return;
    }

    const savePromises = propertiesToSave.map((property) => {
      // Encode array/object values as JSON strings
      const value =
        typeof property.value === "object" && property.value !== null
          ? JSON.stringify(property.value)
          : String(property.value ?? "");

      // `user_id` is set server side from the token (beforecreateproperty), so only name/value are sent
      return apiFetch<unknown, UserPropertyUpdateRequest>(
        authApi,
        property.id ? `api.php/property/${property.id}` : "api.php/property/",
        {
          method: property.id ? "PUT" : "POST",
          tenant,
          token,
          body: { name: property.name, value },
          throwOnHttpError: false,
        },
      );
    });

    try {
      await Promise.all(savePromises);
      await fetchProperties();
    } catch (err) {
      if (onError) {
        onError("Auth: Unable to save properties", err);
      }
    }
  };

  const saveUser: AuthContextValue["saveUser"] = (newUser) => {
    apiFetch<UserUpdateResponse | string, UserUpdateRequest>(
      authApi,
      `api.php/user/${user?.id}`,
      { method: "PUT", body: newUser, tenant, token, throwOnHttpError: false },
    )
      .then((raw) => {
        validateToken(unwrapJsonString(raw).token);
      })
      .catch((err) => {
        if (onError) {
          onError("Auth: Unable to save user", err);
        }
      });
  };

  const oldIdToNewMapping: AuthContextValue["oldIdToNewMapping"] = async (oldId) => {
    const data = await apiFetch<UserMappingRow[]>(authApi, `api.php/user/${oldId}/old`, {
      tenant,
      token,
      throwOnHttpError: false,
    });
    return data[0].new_user_id;
  };

  const partner = user?.permissions?.find((perm) => perm.name === "Partner");
  const isPartner = partner?.permission === "YES";

  const values = useMemo<AuthContextValue>(
    () => ({
      token,
      register,
      login,
      requestMagicLink,
      loginWithMagicLink,
      logout,
      forgot,
      user,
      saveUser,
      setgoogleAccessToken,
      changePassword,
      impersonate,
      properties,
      propertiesLoaded,
      saveProperties,
      oldIdToNewMapping,
      defaultLocation,
      isPartner,
    }),
    [
      token,
      register,
      login,
      requestMagicLink,
      loginWithMagicLink,
      logout,
      forgot,
      user,
      saveUser,
      setgoogleAccessToken,
      changePassword,
      impersonate,
      properties,
      propertiesLoaded,
      saveProperties,
      oldIdToNewMapping,
      defaultLocation,
      isPartner,
    ],
  );

  useEffect(() => {
    if (propertiesLoaded) {
      const languageProperty = properties.find((p) => p.name === "language");
      if (languageProperty) {
        const language = typeof languageProperty.value === "string" ? languageProperty.value.toLowerCase() : "";
        switch (language) {
          case "portuguese":
            console.log("Changing language to Portuguese");
            i18n.changeLanguage("pt");
            break;
          case "french":
            console.log("Changing language to French");
            i18n.changeLanguage("fr");
            break;
          case "spanish":
            console.log("Changing language to Spanish");
            i18n.changeLanguage("es");
            break;
          default:
            console.log("No specific language set");
            i18n.changeLanguage("en");
        }
      } else {
        console.log("No language property found, defaulting to English");
        i18n.changeLanguage("en");
      }
    }
  }, [propertiesLoaded, properties]);

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <AuthenticationContext.Provider value={values}>{children}</AuthenticationContext.Provider>
    </GoogleOAuthProvider>
  );
};

export { AuthenticationContext, AuthenticationProvider };
export default AuthenticationProvider;

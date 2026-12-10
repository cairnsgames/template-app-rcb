# TypeScript Migration Plan

Convert all `src/packages/*` from JavaScript to TypeScript, following conventions in `.github/copilot-instructions.md`.

## Rules

- Prefer `type` over `interface`; never use `any`
- Store types in colocated `*.types.ts` files next to the context or main entry point
- Use arrow functions
- When an API response has no real type yet, use `logUntypedResponse` (see [src/functions/loguntypedresponse.ts](src/functions/loguntypedresponse.ts)):

```ts
import { logUntypedResponse } from "../../functions/loguntypedresponse";

const data = logUntypedResponse<unknown>("myprovider.fetchSomething", await res.json());
```

- `REACT_APP_LOG_UNTYPED_RESPONSES=true` in `.env.development` gates those warnings (already set)
- Once a real type is defined in `*.types.ts`, replace `logUntypedResponse` with a normal typed cast and tick off the type below

---

## Typed API workflow

Backend types are derived from the PHP source in `C:\projects\libraries_php\<domain>\` (declarative `*config.php` / `api.php`: `select` = response columns, `create`/`update` = request columns). Calls go through `apiFetch<TResponse, TBody>` (`src/functions/apifetch.ts`, shared types in `apitypes.ts`) instead of raw `fetch`. Use `logUntypedResponse` only for endpoints not yet typed.

## Already Done

### src/functions/ ✅
All files already `.ts`.

### src/hooks/ ✅
All files already `.ts`.

### src/packages/search2 ✅
Fully migrated — context, components, types all `.ts`/`.tsx`.

---

## Phase 1 — Tiny packages (no API calls, pure UI / utilities) ✅

### `src/packages/doc` (2 files)
- [x] Convert files to `.ts`/`.tsx`

### `src/packages/eventing` (2 files)
- [x] Convert files to `.ts`/`.tsx`

### `src/packages/qrcode` (3 files)
- [x] Convert files to `.ts`/`.tsx`

### `src/packages/photo` (3 files)
- [x] Convert files to `.ts`/`.tsx`

### `src/packages/document` (3 files)
- [x] Convert files to `.ts`/`.tsx`

### `src/packages/layout` (7 tile components)
- [x] Convert files to `.ts`/`.tsx`
- [x] Create `layout.types.ts` — `TileData`, `TileRawData` types

### `src/packages/utilities` (partial — `formattedtext.tsx` already done)
- [x] Convert remaining files to `.ts`/`.tsx`

---

## Phase 2 — Small utility hooks & providers ✅

### `src/packages/toasts` (3 files)
No external API — pure client-side state.
- [x] Convert `toastsprovider.js` → `.tsx`
- [x] Convert `toasts.js` → `.tsx`
- [x] Convert `usetoast.js` → `.ts`
- [x] Create `toasts.types.ts`

### `src/packages/featureflags` (4 files)
Endpoint: `POST ${REACT_APP_FLAGS_API}/getfeatureflags.php`
- [x] Convert `featureflag.js` → `.tsx`
- [x] Convert `usefeatureflags.js` → `.ts`
- [x] Convert `flagssummarypage.js` → `.tsx`
- [x] Convert `summary.js` → `.tsx`
- [x] Create `featureflags.types.ts`
  - [x] Type `GetFeatureFlagsRequest`/`GetFeatureFlagsResponse` for `POST .../getfeatureflags.php` (now via `apiFetch`)

### `src/packages/device` (4 files)
No external API — uses `@capacitor/device`; `DeviceInfo` and `DeviceId` types come from the library.
- [x] Convert `mobiledeviceprovider.js` → `.tsx`
- [x] Convert `usedeviceinfo.js` → `.ts`
- [x] Convert `usePushNotifications.js` → `.ts`
- [x] Create `device.types.ts`

### `src/packages/gps` (4 files)
Endpoint: `GET https://nominatim.openstreetmap.org/reverse?lat={lat}&lon={lng}&format=json`
- [x] Convert `gpsprovider.js` → `.tsx`
- [x] Convert `usegps.js` → `.ts`
- [x] Convert `selectlocationmodal.js` → `.tsx`
- [x] Create `gps.types.ts`
  - [x] Type `NominatimReverseResponse` for `GET nominatim.openstreetmap.org/reverse`

### `src/packages/settings` (4 files)
Endpoint: `GET ${REACT_APP_SETTINGS_API}/mysettings/${userId}`
- [x] Convert `settingsprovider.js` → `.tsx`
- [x] Convert `usesettings.js` → `.ts`
- [x] Convert `settingssummarypage.js` → `.tsx`
- [x] Convert `summary.js` → `.tsx`
- [x] Create `settings.types.ts`
  - [x] Type `Setting`/`MySettingsResponse` for `GET .../mysettings/${userId}` (now via `apiFetch`)

---

## Phase 3 — Data utilities & forms ✅

### `src/packages/datahooks` (5 files: usedata, usefetch, usefilter, usepagination, usesort)
- [x] Convert to `.ts`/`.tsx`
- [x] Create `datahooks.types.ts`
  - [x] `FetchState<T>` generic type
  - [x] `PaginationState` type
  - [x] `SortState` type
  - [x] `FilterState` type

### `src/packages/forms` (index + components/)
- [x] Convert to `.ts`/`.tsx`
- [x] Create `forms.types.ts`
  - [x] `FormField` type
  - [x] `FormConfig` type

### `src/packages/router` (custom hash router)
- [x] Convert to `.ts`/`.tsx`
- [x] Create `router.types.ts`
  - [x] `RouteProps` type
  - [x] `RouterProps` type

---

## Phase 4 — Core providers (auth, profile, tenant, translation, tracker) ✅

### `src/packages/auth` (partial — `types/user.types.ts` exists)
Existing types: `Permission`, `User`
- [x] Convert `authprovider.js` → `.tsx`
- [x] Convert `useauth.js` → `.ts`
- [x] Convert `useuser.js` → `.ts`
- [x] Convert form components (5 files) + `components/summary` → `.tsx`
- [x] Extend `user.types.ts` as needed
  - [x] `Permission` type
  - [x] `User` type
  - [x] `AuthContextValue` type (`types/auth.types.ts`)
  - [x] API request/response types for the auth endpoints (`types/auth.types.ts`, derived from `libraries_php/auth`); form prop types added

### `src/packages/profile` (partial — `types/property.types.ts` exists)
Existing types: `PropertyValue`, `Property`
- [x] Convert `profileform.js` → `.tsx`
- [x] Convert `userpropertyform.js` → `.tsx`
- [x] Extend `property.types.ts` as needed
  - [x] `PropertyValue` type
  - [x] `Property` type
  - [x] `Profile` type
  - [x] API response types for profile endpoints — none; profile has no API calls of its own (saves go through `saveUser`/`saveProperties` in auth)

### `src/packages/tenant` (4 context files + component/ + pages/)
- [x] Convert context files to `.ts`/`.tsx`
  - [x] `tenantprovider.js` → `.tsx`
  - [x] `useconfig.js` → `.ts`
  - [x] `useparams.js` → `.ts`
  - [x] `usetenant.js` → `.ts`
- [x] Convert component/ and pages/ to `.tsx`
- [x] Create `tenant.types.ts`
  - [x] `Tenant` type
  - [x] `TenantConfig` type
  - [x] `TenantContext` type
  - [x] API response type for tenant fetch → `logUntypedResponse` until typed

### `src/packages/translation` (4 files + locales/)
- [x] Convert to `.ts`/`.tsx`
- [x] Create `translation.types.ts`
  - [x] `TranslationConfig` type

### `src/packages/tracker` (7 files)
- [x] Convert to `.ts`/`.tsx`
- [x] Create `tracker.types.ts`
  - [x] `TrackEvent` type
  - [x] API response type for tracker → `logUntypedResponse` until typed

---

## Phase 5 — Feature packages (reviews, store, search, map, news, partner) ✅

### `src/packages/reviews` (3 files)
- [x] Convert to `.ts`/`.tsx`
- [x] Create `reviews.types.ts`
  - [x] `Review` type
  - [x] API response types → `logUntypedResponse` until typed

### `src/packages/store` — deleted
Unused (nothing imported it, no `REACT_APP_STORE_API`, and its files imported modules that don't exist), so the package was removed rather than converted.

### `src/packages/search`
Already fully `.tsx` (done with `search2`).
- [x] Convert to `.ts`/`.tsx`
- [x] Create `search.types.ts`
  - [x] `SearchQuery` type
  - [x] `SearchResult` type
  - [x] API response types → `logUntypedResponse` until typed

### `src/packages/map` (13 files)
- [x] Convert context files to `.ts`/`.tsx`
- [x] Convert component files to `.tsx`
- [x] Create `map.types.ts`
  - [x] `MapMarker` type
  - [x] `MapConfig` type
  - [x] `MapContext` type
  - [x] API response types → `logUntypedResponse` until typed

### `src/packages/news` (14 files)
- [x] Convert `newscontext.js` → `.tsx`
- [x] Convert remaining files to `.tsx`
- [x] Create `news.types.ts`
  - [x] `NewsItem` type
  - [x] `NewsContext` type
  - [x] API response types → `logUntypedResponse` until typed

### `src/packages/partner` (9 files)
- [x] Convert `partnercontext.js` → `.tsx`
- [x] Convert remaining files to `.tsx`
- [x] Create `partner.types.ts`
  - [x] `Partner` type
  - [x] `PartnerContext` type
  - [x] API response types → `logUntypedResponse` until typed

---

## Phase 6 — Complex packages (membership, loyalty, breezo, classes, content, kloko)

### `src/packages/membership`
- [x] Convert context files to `.ts`/`.tsx`
  - [x] `membershipsprovider.js` → `.tsx`
  - [x] `usemembership.js` → `.ts`
- [x] Convert forms/ to `.tsx`
- [x] Create `membership.types.ts`
  - [x] `Application` / `MembershipUser` types
  - [x] `MembershipContext` type
  - [x] API response types → `logUntypedResponse` until typed

### `src/packages/loyalty` (context + 8 files + cards/)
- [x] Convert context files to `.ts`/`.tsx`
- [x] Convert remaining files to `.tsx`
- [x] Create `loyalty.types.ts`
  - [x] `UserLoyaltyCard` / `SystemLoyaltyCard` types
  - [x] `LoyaltyContext` type
  - [x] API response types → `logUntypedResponse` until typed

### `src/packages/breezo` (5 context files + 5 other files)
- [x] Convert context files to `.ts`/`.tsx`
  - [x] `breezoprovider.js` → `.tsx`
  - [x] `usecart.js` → `.ts`
  - [x] `useinvoices.js` → `.ts`
  - [x] `useorders.js` → `.ts`
  - [x] `usesupplier.js` → `.ts`
- [x] Convert remaining files to `.tsx`
- [x] Create `breezo.types.ts`
  - [x] `CartItem` type
  - [x] `Order` type
  - [x] `Invoice` type
  - [x] `SupplierPayment` / `SupplierCommission` / `SupplierItem` types
  - [x] `BreezoContext` type
  - [x] API response types → `logUntypedResponse` until typed

### `src/packages/classes`
- [x] Convert `ClassContext.jsx` → `.tsx`
- [x] Convert `Classes.jsx`, `ClassesPage.jsx`, `MyClassesPage.jsx` → `.tsx`
- [x] Convert components/ and mockData/ to `.ts`/`.tsx`
- [x] Create `classes.types.ts`
  - [x] `ClassItem` / `ClassFormData` types
  - [x] `ClassContextType`
  - [x] API response types → `logUntypedResponse` until typed

### `src/packages/content` (8 files + display/ + edit/)
- [x] Convert all files to `.ts`/`.tsx`
- [x] Create `content.types.ts`
  - [x] `ContentRecord` type
  - [x] API response types → `logUntypedResponse` until typed

### `src/packages/kloko` ✅
Unused files deleted: `klokoeventsasnews.js`, `klokoform.js`, `context/klokoeventsprovider.js`.
- [x] Convert context files (provider, location provider, providers, 6 hooks) to `.ts`/`.tsx`
- [x] Convert remaining component files to `.tsx` (incl. `eventform/`, `locations/`, `mycalendar/`, `kloko.tsx`)
- [x] Create `kloko.types.ts` (main domain types)
  - [x] `KlokoEvent`, `KlokoBooking`, `KlokoCalendar`, `KlokoTemplate`, `KlokoEventClass`, ticket and location types
  - [x] `KlokoMyEventContextType`, `KlokoLocationContextType`, `KlokoMyCalendarContextType`
  - [x] API calls go through `apiFetch` with typed responses (no `logUntypedResponse` left in kloko)
  - [x] `EventQRCodeEvent` type (in `eventform/EventQRCode.types.ts`)
  - [x] `EventQRCodeProps` type (in `eventform/EventQRCode.types.ts`)

---

## Phase 7 — Remaining packages

### `src/packages/apitest` ✅
- [x] Deleted with `pages/apitest`: legacy template code only reachable from the unused `src/routing.js`, and it called `useGAPIV2` with the wrong arguments

### `src/packages/fullcalendar` ✅
- [x] Deleted: nothing imported `weekview/` (a demo copied from a template that also imported the uninstalled `reactstrap`)

---

## Phase 8 — Everything outside `src/packages` ✅
- [x] Deleted 72 `.js` files unreachable from `index.js` (legacy `routing.js`, template demo pages, unused components/calendar/wizard/masonry) and the unused `auth/components/summary.tsx`
- [x] Converted `app`, `index`, `providers/`, `components/`, `mobile/` (incl. `pages/partners`), `pages/`, `parts/`, `styles/`, `sitedown` — no `.js` files remain under `src`

---

## Tracking: All `logUntypedResponse` calls still in use

Run `grep -r "logUntypedResponse(" src` to see which API responses still need real types.
Once a type is defined and the call replaced, tick off the relevant type above.

---

## Migration reference: `logUntypedResponse` usage pattern

```ts
// Before typing is known
const data = logUntypedResponse<unknown>("myprovider.fetchItems", await res.json());

// After *.types.ts type is created
const data = (await res.json()) as MyItemType[];
```

env gating — `REACT_APP_LOG_UNTYPED_RESPONSES` is `true` in `.env.development` and `false` in `.env.production`, so warnings only appear locally.

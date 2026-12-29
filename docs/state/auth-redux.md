# Auth State with Redux Toolkit

> Scope: how Redux manages **auth state** in the `book-management-website` project.
>
> Covered end-to-end: boot `/auth/me` check, login, logout, silent token refresh,
> and session-expiry recovery.

---

## 1. Purpose: why still use Redux when tokens live in HttpOnly cookies?

The backend returns tokens via **HttpOnly cookie** → JavaScript **cannot read** them.
That is good for security (XSS cannot steal the token), but it creates two problems:

| Problem | Consequence |
| --- | --- |
| JS cannot know "is the cookie still valid?" | It cannot derive "is the user logged in?" on its own |
| Every render needs to know who the user is | Cannot call `/me` from every component |

→ Redux **does not store the token**. Redux stores **the facts derived from the cookie**:

- `user` — user info (from `GET /api/v1/auth/me`)
- `status` — session status (derived, not a token)
- `initialized` — has the server been asked yet

In other words:

```
Cookie (HttpOnly)  = source of truth — sent automatically by the browser
Redux auth state   = a cached projection of that truth for the UI
```

**When the cookie expires, Redux will not know by itself.** That is why every request
must go through `apiRequest` (with `credentials: "include"`), and why an auth error from
the server must reset state back to `unauthenticated`.

That chain is implemented in three pieces:

1. `apiClient` sends cookies on every request.
2. On `401`, `apiClient` calls `POST /api/v1/auth/refresh-token` once (shared across concurrent
   401s) and retries the original request **exactly once**.
3. If refresh fails, `apiClient` calls the registered `onSessionExpired` callback →
   `store.dispatch(sessionExpired())` → Redux resets to `unauthenticated`.

Exceptions: `/api/v1/auth/login`, `/refresh-token`, `/logout` never attempt a refresh, and
`/api/v1/auth/me` attempts a refresh but stays **silent** if it fails (see 8.5).

---

## 2. Architecture & data flow

```mermaid
flowchart TD
    A[main.tsx<br/>Provider store<br/>setSessionExpiredHandler] --> B[store.ts<br/>configureStore]
    B --> C[authSlice.ts<br/>reducer 'auth'<br/>extraReducers + sessionExpired]

    D[Component] -->|dispatch| E[Thunk]
    E -->|calls| F[authService.ts]
    F -->|calls| G[apiClient.ts<br/>credentials: include]
    G -->|HTTP + cookie| H[(Backend)]

    H -->|401| G
    G -->|POST /api/v1/auth/refresh-token| H
    G -->|refresh failed, path not silent| X[onSessionExpired callback]
    X -->|store.dispatch| C

    H -->|JSON| G --> F --> E
    E -->|fulfilled / rejected| C
    C -->|new state| D
    D -->|useAppSelector| I[authSelectors.ts]
```

Responsibilities per layer:

| Layer | File | Responsibility |
| --- | --- | --- |
| HTTP | `services/apiClient.ts` | Prefix base URL, `credentials: "include"`, unwrap `AppBaseResponse`; on 401 → refresh once + retry; refresh fail → `onSessionExpired` callback |
| Wiring | `src/main.tsx` | Register `setSessionExpiredHandler(() => store.dispatch(sessionExpired()))` + mount `Provider` |
| API | `services/authService.ts` | One function = one endpoint |
| Async logic | `store/auth/authThunks.ts` | Call the service, normalise errors into a `string` |
| State | `store/auth/authSlice.ts` | Consume thunk results, update state |
| Read | `store/auth/authSelectors.ts` | Components read state through selectors |
| Types | `store/hook.ts` | Typed hooks for `RootState` / `AppDispatch` |

Rule of thumb: **components never call `fetch` directly** and **never dispatch actions
by hand** — every auth change goes through a thunk.

---

## 3. Redux configuration

### 3.1. `src/store/store.ts`

```ts
import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./auth/authSlice";

export const store = configureStore({
  reducer: { auth: authReducer },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
```

Things worth knowing:

- `configureStore` function of `Redux Toolkit` for create `Redux Store`.
- `RootState` TypeScript Type to define data type of every `Redux State`.
- `AppDispatch` TypeScript Type represent for data type of function `dispatch` .

### 3.2. `src/store/hook.ts` — typed hooks

```ts
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
```

- Instead of using the raw `useDispatch` and `useSelector`, we use these typed hooks to avoid manually specifying TypeScript types every time.
- `useAppDispatch`: Used to dispatch actions to the Redux Store. It uses `AppDispatch` to ensure TypeScript correctly recognizes the available actions and async thunks.
- `useAppSelector`: Used to read data from the Redux Store. It uses `RootState` so TypeScript knows the structure of the Redux state and provides autocomplete.

### 3.3. `src/main.tsx` — mounting the store into the React tree

```tsx
import { StrictMode } from "react";
import { setSessionExpiredHandler } from "./services/apiClient.ts";
import { sessionExpired } from "./store/auth/authSlice";

setSessionExpiredHandler(() => store.dispatch(sessionExpired()));

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </StrictMode>,
);
```

- `Provider` must be the **outermost** component relative to anything reading the store.
- `BrowserRouter` sits inside `Provider` because routed components (`Header`, `LoginPage`,
  `CartPage`) need both React Router context (`useNavigate`, `Link`) and Redux context.
- `setSessionExpiredHandler` runs **before** the first render, so the very first `/me`
  request can already trigger `sessionExpired` if needed. It keeps `apiClient` free of
  store imports (no circular dependency: `store → slice → thunk → service → apiClient`).

---

## 4. State shape and the meaning of each field

`src/store/auth/authSlice.ts`:

```ts
export type AuthStatus = "idle" | "checking" | "authenticated" | "unauthenticated";

export interface AuthState {
  user: User | null;
  status: AuthStatus;
  error: string | null;
  initialized: boolean;
}
```

| Field | Type | Meaning | Used by |
| --- | --- | --- | --- |
| `user` | `User \| null` | Current user (`id, name, email, phone, role, created_at`). `null` has **two** meanings: *"not known yet"* or *"not logged in"* — use `initialized` to tell them apart | `Header` (avatar initial + `isAdmin` from `user?.role?.toLowerCase() === "admin"`) |
| `status` | `AuthStatus` | Which **phase the session is in**: `idle` / `checking` / `authenticated` / `unauthenticated`. Answers the question *"is this session logged in?"* | `App` (dispatch guard for `meThunk`), `Header` (avatar vs Sign in), `LoginPage` (redirect home when already authenticated), `CartPage` (cart vs `CartLoginRequest`), `RequireAuth` (route gate) |
| `error` | `string \| null` | Latest server error message (normalised to `string`). Set by a failed login and by `sessionExpired` | `LoginPage` (`useEffect` → snackbar) |
| `initialized` | `boolean` | **Bootstrap flag:** has the *very first* `/auth/me` answer arrived yet? `false` = *"nothing is known yet, do not draw the app"*. `true` = *"the server has answered"* — **no matter what the answer was**. It does **NOT** mean "logged in": it is `true` for a logged-out user too (see 4.1) | `App` (loading gate → blocks `AppRoutes` until the first answer arrives; without it, `Header` / `CartPage` / `RequireAuth` would treat an unknown session as logged-out → UI flicker, and F5 on a protected route redirects a logged-in user to `/login`) |

### 4.1. The four `status` values

| `status` | Meaning | Set by |
| --- | --- | --- |
| `idle` | Initial value. No auth check has started yet | `initialAuthState` |
| `checking` | `/auth/me` is in flight — the result is still unknown | `meThunk.pending` |
| `authenticated` | The cookie is valid and `user` is populated | `meThunk.fulfilled`, `loginThunk.fulfilled` |
| `unauthenticated` | There is no valid session: `/auth/me` returned 401, or login failed, the user logged out, or a refresh failed after a mid-session 401 | `meThunk.rejected`, `loginThunk.rejected`, `logoutThunk.fulfilled / rejected`, `sessionExpired` reducer |

---

## 5. Async logic: the three thunks

`src/store/auth/authThunks.ts`

| Thunk | Calls | `fulfilled.payload` | `rejected.payload` |
| --- | --- | --- | --- |
| `loginThunk` | `login(payload)` | `LoginResponse` (contains `user`) | `string` (error message) |
| `meThunk` | `fetchMe()` | `User` | `"Haven't login"` |
| `logoutThunk` | `logout()` | `void` | never rejects (empty `try/catch`) |

### 5.1. Why `rejectValue`?

`rejectValue` turns the `rejected` action's `payload` into a **plain message string**.
The slice can then simply do:

```ts
state.error = action.payload ?? "Login failed.";
```

`meThunk` also rejects with `"Haven't login"`, but `meThunk.rejected` deliberately
**ignores** that payload and sets `error = null` — a boot-time 401 is normal and must
not show up as an error toast.


## 6. Reducer: how state changes

`authSlice` defines **one** synchronous reducer (`sessionExpired`); every other state
transition lives in `extraReducers`, listening to thunk actions.

### 6.1. Login

```ts
.addCase(loginThunk.pending, (state) => {
  state.error = null;
})
.addCase(loginThunk.fulfilled, (state, action) => {
  state.status = "authenticated";
  state.user = action.payload.user;   // user from the login response
  state.error = null;
})
.addCase(loginThunk.rejected, (state, action) => {
  state.status = "unauthenticated";
  state.user = null;                  // login failed → definitely no user
  state.error = action.payload ?? "Login failed.";
})
```

Note: `loginThunk.fulfilled` does **not** set `initialized`. Reason: by then the app has
already finished bootstrapping, and `initialized` was set by `meThunk`.

### 6.2. Me (session check on app start)

```ts
.addCase(meThunk.pending, (state) => {
  state.status = "checking";
  state.error = null;
})
.addCase(meThunk.fulfilled, (state, action) => {
  state.status = "authenticated";
  state.user = action.payload;
  state.initialized = true;           // first check finished
})
.addCase(meThunk.rejected, (state) => {
  state.status = "unauthenticated";
  state.user = null;
  state.initialized = true;           // still "finished" — just no user
  state.error = null;                 // boot-time 401 is normal, no toast
})
```

Key point: **`initialized = true` on both branches** (fulfilled and rejected).
`initialized` means "the server has been asked", **not** "the user is logged in".

### 6.3. Logout

```ts
.addCase(logoutThunk.fulfilled, (state) => { /* reset */ })
.addCase(logoutThunk.rejected,  (state) => { /* reset the same way */ })
```

Both branches do: `user = null`, `status = "unauthenticated"`, `error = null`.
Semantics: *after logout, whatever the server returns, the UI treats the session as ended.*

### 6.4. Session expired (401 + refresh failed)

```ts
reducers: {
  sessionExpired(state) {
    state.user = null;
    state.status = "unauthenticated";
    state.error = "Session expired. Please login again.";
  },
},
```

- The only **synchronous** action in the slice, exported as `sessionExpired`.
- Dispatched from the callback registered in `main.tsx` when `apiClient` cannot refresh
  after a 401 (see 8.5).
- Does **not** touch `initialized` (the app is already bootstrapped) and does **not**
  navigate — the UI reacts to `status` / `error` (`Header`, `CartPage`, `RequireAuth`,
  `LoginPage`).

---

## 7. Selectors — how components read state

`src/store/auth/authSelectors.ts`

```ts
const selectAuth = (state: RootState): AuthState => state.auth;

export const selectUser        = (s: RootState) => selectAuth(s).user;
export const selectStatus      = (s: RootState) => selectAuth(s).status;
export const selectError       = (s: RootState) => selectAuth(s).error;
export const selectInitialized = (s: RootState) => selectAuth(s).initialized;
```

> Convention: components **never** use `useSelector((s) => s.auth.xxx)` directly.

---

## 8. Trace — file by file

### 8.1. App startup flow (F5 / new tab)

```mermaid
sequenceDiagram
    participant M as main.tsx
    participant A as App.tsx
    participant T as authThunks
    participant C as apiClient
    participant S as authSlice
    participant R as AppRoutes

    M->>A: render <App/> inside Provider
    A->>A: status === "idle" → useEffect
    A->>T: dispatch(meThunk())
    T->>C: fetchMe() → GET /api/v1/auth/me (cookie sent automatically)
    alt 200 OK
        C-->>T: User
        T->>S: meThunk.fulfilled(User)
        S->>A: status=authenticated, initialized=true
    else 401
        C->>C: POST /api/v1/auth/refresh-token (single-flight)
        alt refresh OK
            C->>C: retry GET /auth/me once
            C-->>T: User
            T->>S: meThunk.fulfilled(User)
            S->>A: status=authenticated, initialized=true
        else refresh failed
            C->>C: /auth/me is in SILENT_401_PATHS → no sessionExpired
            T->>S: meThunk.rejected
            S->>A: status=unauthenticated, initialized=true
        end
    end
    A->>R: initialized === true → render <AppRoutes/>
```

| Step | File | Behaviour |
| --- | --- | --- |
| 1 | `src/main.tsx` | Wrap `<Provider store={store}>` + `<BrowserRouter>` |
| 2 | `src/App.tsx` | `status === "idle"` → `dispatch(meThunk())` (exactly once) |
| 3 | `src/services/authService.ts` → `apiClient.ts` | GET `/api/v1/auth/me`, `credentials: "include"` → HttpOnly cookie is attached; a 401 triggers one refresh attempt then one retry, silently |
| 4 | `src/store/auth/authThunks.ts` | Failure is converted to `rejectValue("Haven't login")` |
| 5 | `src/store/auth/authSlice.ts` | Set `status` + `user` + `initialized = true` |
| 6 | `src/App.tsx` | `initialized === false` → show `CircularProgress`; `true` → render the router |



### 8.2. Login flow

| Step | File | Behaviour |
| --- | --- | --- |
| 1 | `src/pages/login/LoginPage.tsx` | Validate the form → `dispatch(loginThunk({email, password})).unwrap()` |
| 2 | `src/store/auth/authThunks.ts` | Call `login()` |
| 3 | `src/services/authService.ts` | POST `/api/v1/auth/login` |
| 4 | `src/services/apiClient.ts` | `credentials: "include"` → server sets the `Set-Cookie` (HttpOnly) |
| 5 | `src/store/auth/authSlice.ts` | `pending` → `error = null`; `fulfilled` → `status = "authenticated"`, `user = payload.user` |
| 6 | `src/pages/login/LoginPage.tsx` | `.unwrap()` resolves → snackbar + `navigate("/")` |
| 7 | `src/layouts/Header.tsx` | `status === "authenticated"` ⇒ show avatar instead of the Login button |

Note: `dispatch(...).unwrap()` **throws** on `rejected` → the `catch` block in
`LoginPage` shows the error. That is how `handleSubmit` knows whether to `navigate("/")`.

`LoginPage` also has two `useEffect`s:

- `error` changes → `showSnackbar(error, "error")` (server error stored in Redux).
- `status === "authenticated"` → `navigate("/", { replace: true })` +
  snackbar "You are already logged in." — a logged-in user opening `/login` is bounced home.

### 8.3. Logout flow

| Step | File | Behaviour |
| --- | --- | --- |
| 1 | `src/layouts/Header.tsx` | Click "Logout" → `handleCloseMenu()` + `dispatch(logoutThunk())` |
| 2 | `src/services/authService.ts` | POST `/api/v1/auth/logout` → server clears the cookie |
| 3 | `src/store/auth/authSlice.ts` | `user = null`, `status = "unauthenticated"` (both `fulfilled` and `rejected`) |
| 4 | `src/layouts/Header.tsx` | Snackbar + `navigate("/login")` |
| 5 | Router | If currently on a protected route → `RequireAuth` renders `<Navigate to="/login" />` |

### 8.4. Route protection flow

`src/components/auth/RequireAuth.tsx`

```tsx
const status = useAppSelector(selectStatus);
if (status !== "authenticated") {
  return <Navigate to="/login" />;
}
return <>{children}</>;
```

- Protect pages that require users to log in.
- `status === "idle" | "checking"` never reaches `RequireAuth` while the `App.tsx` gate is
  in place. If that gate is ever removed, `RequireAuth` must also render a loading state for
  those two values — otherwise F5 on a protected route kicks a logged-in user to `/login`.
- Current usage: `RequireAuth` is **not mounted** in `AppRoutes.tsx` yet. `CartPage` does its
  own inline check (`status === "authenticated"` → cart, otherwise `<CartLoginRequest />`).

### 8.5. Mid-session 401 → refresh → session expired

`apiClient` classifies paths on 401:

| Path | On 401 |
| --- | --- |
| `/api/v1/auth/login`, `/refresh`, `/logout` (`NO_REFRESH_PATHS`) | No refresh attempt; the error is thrown to the caller |
| `/api/v1/auth/me` (`SILENT_401_PATHS`) | Tries refresh + retry; if refresh fails, **stays silent** (no `sessionExpired`) |
| Any other endpoint | Tries refresh + retry; if refresh fails → `onSessionExpired()` → `sessionExpired` |

```mermaid
sequenceDiagram
    participant U as Component / thunk
    participant C as apiClient
    participant B as Backend
    participant M as main.tsx handler
    participant S as authSlice
    participant V as Header / CartPage / RequireAuth / LoginPage

    U->>C: apiRequest(path)
    C->>B: fetch (cookie)
    B-->>C: 401
    C->>B: POST /api/v1/auth/refresh-token (shared refreshPromise)
    alt refresh OK
        C->>B: retry original request once
        B-->>C: JSON
        C-->>U: data
    else refresh failed (path not silent)
        C->>M: onSessionExpired?.()
        M->>S: store.dispatch(sessionExpired())
        S->>V: user=null, status=unauthenticated, error="Session expired..."
        V->>V: Header → Sign in · CartPage → CartLoginRequest · RequireAuth → /login · LoginPage → error snackbar
    end
```

- **Single-flight refresh:** concurrent 401s share one `refreshPromise`, so only a single
  `POST /auth/refresh-token` is sent; each original request retries **exactly once**.
- `sessionExpired` does not call any API and does not clear cookies by itself — refresh has
  already failed, and the cookie will be replaced on the next login.
- On unprotected pages the only visible effect is the UI switching to the logged-out state
  (plus the error snackbar on `LoginPage` if the user gets there).


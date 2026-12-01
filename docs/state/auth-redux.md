# Auth State with Redux Toolkit

> Scope: how Redux manages **auth state** in the `book-management-website` project.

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

---

## 2. Architecture & data flow

```mermaid
flowchart TD
    A[main.tsx<br/>Provider store] --> B[store.ts<br/>configureStore]
    B --> C[authSlice.ts<br/>reducer 'auth']

    D[Component] -->|dispatch| E[Thunk]
    E -->|calls| F[authService.ts]
    F -->|calls| G[apiClient.ts<br/>credentials: include]
    G -->|HTTP + cookie| H[(Backend)]

    H -->|JSON| G --> F --> E
    E -->|fulfilled / rejected| C
    C -->|new state| D
    D -->|useAppSelector| I[authSelectors.ts]
```

Responsibilities per layer:

| Layer | File | Responsibility |
| --- | --- | --- |
| HTTP | `services/apiClient.ts` | Prefix base URL, `credentials: "include"`, unwrap `AppBaseResponse` |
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
<Provider store={store}>
  <BrowserRouter>
    <App />
  </BrowserRouter>
</Provider>
```

`Provider` must be the **outermost** component relative to anything reading the store.
`BrowserRouter` sits inside `Provider` because `RequireAuth` needs both
(`useAppSelector` + `useLocation`).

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
| `user` | `User \| null` | Current user (`id, name, email, phone, role, created_at`). `null` has **two** meanings: *"not known yet"* or *"not logged in"* — use `initialized` to tell them apart | `Header` (avatar, `role === "admin"`), `RequireAuth` (indirectly, via `status`) |
| `status` | `AuthStatus` | Which **phase the session is in**: `idle` / `checking` / `authenticated` / `unauthenticated`. Answers the question *"is this session logged in?"* | `App` (only to decide whether to dispatch `meThunk`), `RequireAuth` / `Header` / `LoginPage` (compare `status === "authenticated"`) |
| `error` | `string \| null` | Latest server error message (normalised to `string`) | `LoginPage` (snackbar) |
| `initialized` | `boolean` | **Bootstrap flag:** has the *very first* `/auth/me` answer arrived yet? `false` = *"nothing is known yet, do not draw the app"*. `true` = *"the server has answered"* — **no matter what the answer was**. It does **NOT** mean "logged in": it is `true` for a logged-out user too (see 4.2) | `App` (loading gate → blocks rendering until the first answer arrives, which prevents the login-page flash) |

### 4.1. The four `status` values

| `status` | Meaning | Set by |
| --- | --- | --- |
| `idle` | Initial value. No auth check has started yet | `initialAuthState` |
| `checking` | `/auth/me` is in flight — the result is still unknown | `meThunk.pending` |
| `authenticated` | The cookie is valid and `user` is populated | `meThunk.fulfilled`, `loginThunk.fulfilled` |
| `unauthenticated` | There is no valid session: `/auth/me` returned 401, or login failed, or the user logged out | `meThunk.rejected`, `loginThunk.rejected`, `logoutThunk.fulfilled / rejected` |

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


## 6. Reducer: how state changes

`authSlice` defines no `reducers` at all (no synchronous actions) — all the logic lives in
`extraReducers`, listening to thunk actions.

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
    participant S as authSlice
    participant R as AppRoutes

    M->>A: render <App/> inside Provider
    A->>A: status === "idle" → useEffect
    A->>T: dispatch(meThunk())
    T->>T: fetchMe() → GET /api/v1/auth/me (cookie sent automatically)
    alt 200 OK
        T->>S: meThunk.fulfilled(User)
        S->>A: status=authenticated, initialized=true
    else 401
        T->>S: meThunk.rejected
        S->>A: status=unauthenticated, initialized=true
    end
    A->>R: initialized === true → render <AppRoutes/>
```

| Step | File | Behaviour |
| --- | --- | --- |
| 1 | `src/main.tsx` | Wrap `<Provider store={store}>` + `<BrowserRouter>` |
| 2 | `src/App.tsx` | `status === "idle"` → `dispatch(meThunk())` (exactly once) |
| 3 | `src/services/authService.ts` → `apiClient.ts` | GET `/api/v1/auth/me`, `credentials: "include"` → HttpOnly cookie is attached |
| 4 | `src/store/auth/authThunks.ts` | Failure is converted to `rejectValue("Haven't login")` |
| 5 | `src/store/auth/authSlice.ts` | Set `status` + `user` + `initialized = true` |
| 6 | `src/App.tsx` | `initialized === false` → show `CircularProgress`; `true` → render the router |

**Why the `status === "idle"` guard matters:** `useEffect` runs twice in `StrictMode`
(dev); this guard blocks the second call (after the first, `status` is already
`checking`/`authenticated`/`unauthenticated`).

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

---

## 9. Notes & known gaps

| # | Issue | Details |
| --- | --- | --- |
| 2 | Cookie expires mid-session | Redux stays `authenticated` until the user hits F5 or a request returns 401. Proper fix: handle 401 centrally in `apiClient` → dispatch `sessionExpired` (a synchronous action that resets state and redirects) |
| 4 | `initialized` is never reset | After `logout` it stays `true` — correct, because there is no need to re-check on boot |
| 5 | `error` is not cleared when leaving `LoginPage` | Remounting the page with a stale `error` makes the `useEffect` show the snackbar again. Clear it in `loginThunk.pending` (already done) or on unmount |

---

## 10. Checklist when adding a new auth feature

1. New endpoint → add a function in `services/authService.ts`.
2. State must change → add a thunk in `authThunks.ts` + a case in `extraReducers`.
3. A component needs to read state → add a selector in `authSelectors.ts`; never read `state.auth` directly.
4. A component needs to call the API → `useAppDispatch()` + `dispatch(thunk).unwrap()`.

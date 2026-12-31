# Architecture

## Repository layout

```text
inventory-app/
├── frontend/                 # Active Expo React Native app
│   ├── src/app/              # Expo Router pages and layouts
│   ├── src/api/              # Axios-backed endpoint wrappers
│   ├── src/components/       # Reusable visual components
│   ├── src/features/         # Borrowing, contact, and item feature code
│   ├── src/constants/theme.ts
│   ├── src/types/ and src/utils/
│   └── android/              # Native Android project
├── backend/                  # Laravel 13 API
│   ├── app/Http/Controllers/Api/
│   ├── app/Models/
│   ├── database/migrations/
│   └── routes/api/*.php
├── docs/                     # Handover documentation
└── src/                      # Inactive legacy duplicate: do not use
```

## Frontend

### Routing and navigation

Expo Router has a root stack at `frontend/src/app/_layout.tsx`. `frontend/src/app/index.tsx` redirects to `/auth`; it does not restore a session before redirecting.

- `auth/`: login, registration, and its stack layout.
- `app/_layout.tsx`: authenticated-area stack; declares tab navigation plus modal item creation and contacts routes.
- `app/tabs/_layout.tsx`: Items, Borrowing, People, and Profile tabs (routes `items`, `borrowed`, `contacts`, `profile`), rendered through `components/layout/CustomTabBar.tsx`.
- `app/items/[id].tsx`: owned-item detail/edit screen. The backend `GET /items/{id}` is owner-scoped.
- `app/tabs/contacts.tsx`: tab-route wrapper for `app/contacts/index.tsx`.

`app/explore.tsx` only redirects to `/`. Several generic Expo starter components, `screens/LoginScreen.tsx`, `screens/RegisterScreen.tsx` and `features/contacts/components/ContactForm.tsx` are in the tree but no route uses them.

### API and state flow

Endpoint wrappers live in `frontend/src/api/`. `axios.ts` sets the API base URL, adds `Authorization: Bearer <token>` from `utils/auth.ts`. In development it warns with only the status and path of a failed call; tokens and payloads are never logged. Screens mostly use local React state plus `useFocusEffect` and explicit pull-to-refresh; React Query is installed but not used by the inspected active feature flow.

Authentication sequence:

1. Login/register wrapper posts credentials to Laravel.
2. The returned Sanctum token is stored in AsyncStorage with key `auth_token`.
3. Axios adds that token on later API calls.
4. Logout calls the API and removes the local token in the Profile flow.

The root layout mounts `react-native-toast-message`, allowing screens to use temporary success/error notices.

### Styling and UI conventions

The look is electric lime (`#C6FF00`) and deep charcoal (`#121212`), in a dark and a light palette (`palettes` in `frontend/src/constants/theme.ts`).

- `hooks/use-palette.tsx`: follows the phone, unless the person picks Light or Dark in Profile (kept in AsyncStorage as `appearance`). `themed()` makes both style sheets once with `StyleSheet.create()`; `useColors()` gives single values. On the web it sets `html[data-theme]`, which `global.css` reads.
- `components/ui/`: the shared pieces (text in Sora, icons, buttons, fields, sheet, switch, skeleton, notice). Loading, empty and error states use `Skeleton` and `Notice`.
- `components/items/Room.tsx`: the 3D room. `constants/room.ts` has the spots, `utils/places.ts` sorts places into rooms of three, `utils/item-object.ts` picks an item's object from its name (Filipino or English), then its category, else a box.
- `components/item-details/Spotlight.tsx`: the item's photo, or its object to turn by dragging.
- `utils/dates.ts`: a picked day (bought, back by) is read from its date part only, so a time zone cannot move it.
- On a window wider than a phone the app is a centred column (`COLUMN_WIDTH`). Motion is short and off under reduced motion.

 The theme file also contains Expo template color exports used by starter-style components. Path alias `@/*` maps to `frontend/src/*`.

Item pictures use `expo-image`. Since the image route needs authentication, image callers supply a bearer header. `utils/media.ts` rewrites Laravel-generated `localhost` URLs to the configured Expo API origin, which is important for Android devices and LAN development.

### Feature boundaries

- `features/items/`: one form for adding and editing (`ItemForm`, `useItemForm`), place, photo, map and date fields, services.
- `features/borrowings/`: the eight-day loan strip, request card, request sheet, and `useBorrowings`.
- `features/contacts/`: the person row used by the People screen.
- `components/item-details/`: spotlight, loan card, facts and history.

## Backend

### Route organization

`backend/routes/api.php` discovers every `backend/routes/api/*.php` file. Most protected routes are wrapped in `auth:sanctum`; category and location resource routes are currently not protected in their route files. Route-model binding is used only in selected places; many controllers receive integer IDs and owner-scope the query manually.

`backend/bootstrap/app.php` returns JSON for `api/*` exceptions and avoids redirecting unauthenticated API clients to a web login path.

### Models and domain relationships

Users own `items` and `contacts`. An accepted friendship is materialized as two `contacts` rows, each pointing at the other user with `contact_user_id`. Items belong to their owner, category, and location; they have borrowings, borrowing requests, and histories. Borrowing request approval creates an actual borrowing; return requests operate on that borrowing.

### Access control patterns

- Item CRUD and history list/detail are scoped through `$request->user()->items()`.
- Contacts CRUD is scoped through `$request->user()->contacts()`.
- Discover requires a reciprocal contact pair, not merely a one-way `contacts` row.
- Requesting a borrow also verifies reciprocal contact status, excludes the owner, and requires `is_borrowable` and stored/no-current-borrowing conditions.
- Approval/rejection endpoints compare resource ownership/requester IDs to the authenticated user.

These checks are implemented controller-by-controller; there are no visible Laravel policy classes in the inspected source.

### Transactions and state transitions

Friend-request acceptance uses a transaction, updates the request, and creates reciprocal contact rows. Borrowing-request approval also uses a transaction to create a borrowing, mark the item `borrowed`, add history, approve the selected request, and reject other pending requests for that item. Return-request approval similarly marks a borrowing returned, restores item status, creates history, and rejects other pending return requests.

The direct owner-only `BorrowingController` APIs predate or coexist with the request workflow. See pending tasks for risks in that overlap.

### Private image delivery

The `items.image` route resolves an item, allows the owner or any caller for a borrowable/stored item, checks the private local disk, logs diagnostic metadata, and streams the file. Image access is not currently restricted to reciprocal contacts even though discover is.

## End-to-end borrowing flow

```text
friend request accepted
  -> reciprocal contacts created
  -> requester calls GET /items/discover
  -> requester sends POST /items/{id}/borrowing-request
  -> owner approves selected request in a transaction
  -> borrowing created; item becomes borrowed; siblings rejected
  -> borrower sees GET /borrowings
  -> return may be owner-direct or request-based, depending on route used
```

## Important architectural decisions and caveats

- Laravel storage paths, not temporary upload paths, must be persisted in `items.image`; the current controller uses `$file->store('items', 'local')`.
- The mobile app expects `{ data: ... }` for collections/resources and message-bearing mutation responses.
- The installed `@tanstack/react-query` dependency is not a shared query/cache layer yet. Avoid assuming invalidation occurs automatically.
- OpenAPI attributes are uneven: many controllers have them, but routes and payload documentation are not fully generated/verified in this handover.

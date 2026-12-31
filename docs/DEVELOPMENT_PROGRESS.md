# Development Progress

## 2026-12-31: Patago redesign

Every screen was rebuilt in the "Rooms" design and the app was renamed. Where the older notes below describe the look of a screen, this section replaces them.

- Items: a 3D room with the person's own things at their places, three places to a room; grid, map and search as other views. A lent item is a faint ghost.
- Item: object to turn or own photo, loan card ("Day 4 of 7"), facts once, history in plain words, "Mark as returned" (`POST /api/borrowings/{id}/return`).
- Add and edit: one form. Places can be reused or described with a name, pin and address; editing can now change the place.
- Borrowing: eight-day strip, requests with Lend it and Decline, what is with you, what friends share, earlier requests.
- People and Profile rebuilt; Profile has System, Light and Dark.
- Hidden because nothing was behind them: "Forgot password" and the social sign-in buttons.
- Fixed: tokens and payloads in the console, raw return date, repeated facts, tab bar over content, a new image request on every render, profile photo upload on the web.
- Fixed in the backend: seven route files had a blank line before `<?php`, which was sent in front of every response and broke photos. `tests/Feature/SourceFilesTest.php` guards it.

Checked in a browser (Expo web) at 390x844 in both modes, on a wide window and at 320x640. The Android bundle builds; the app was not run on a phone or emulator.

Status reflects source inspected on 2026-11-18, not a production acceptance test.

## Implemented

### Authentication and application shell

- Email/password registration and login return Sanctum tokens; the client saves them in AsyncStorage.
- Sign-in and register share `components/auth/AuthPage.tsx`.
- Root Expo layout mounts global toast notifications.
- Authenticated area has four tabs: Items, Borrowing, People, Profile.

### Items

- Owned item list supports grid/list presentation, pull-to-refresh, add navigation, status summary, image placeholders, and authenticated `expo-image` loading.
- Create/edit forms include category/location/details/image support. Item updates now create a single `item_histories` record containing human-readable changed-field lines when a field actually changes.
- Item detail is owner-scoped and uses componentized information/history/current-borrowing cards. Detail close control is an X with back fallback.
- Private image storage and image streaming are in place. The server logs image access/missing-file diagnostics;
- `resolveMediaUrl` works around Laravel URLs generated with `localhost` while the Expo client uses a LAN host.

### Contacts

- Contacts navigation route and custom tab exist.
- Contacts screen has Current, Requests, and Sent views.
- User search excludes the authenticated user; friend requests can be sent, received, accepted, or rejected.
- Acceptance creates a two-way contact relationship in one transaction.
- Current contacts endpoint filters out legacy/manual contacts without `contact_user_id` and avoids listing self.

### Borrowing

- Borrowed tab has Discover, My requests, and Incoming views; detailed cards show images/item metadata.
- Discover search, category filter, and client-side pagination reduce long lists.
- Borrow request modal has date selection, item preview, notes, and toast feedback.
- Discovery only returns stored/borrowable items owned by reciprocal contacts, not the user, and hides an item from a requester after their pending request.
- Borrow request creation repeats the reciprocal-contact requirement server-side.
- Approval creates a borrowing, updates item status/history, and automatically rejects other pending requests for the same item.
- Custom tab bar obtains incoming friend and borrowing request counts and displays badges. It refreshes based on focus rather than an interval.

## Partially implemented or unverified

- Return request controller behavior is written but its modular route file is empty, so the feature is not reachable via HTTP and has no verified mobile UI.
- Google login endpoint exists but no verified active frontend integration is present.
- Category API wrapper file is empty; categories are present in backend, but full category management was not verified in the mobile UI.
- Location creation exists in the mobile API wrapper and forms, but no complete location-management screen was verified.
- There is a direct owner-managed borrowing controller alongside the newer request flow. Compatibility was inspected but not end-to-end tested.
- Image diagnostics recently proved that broken records may store transient PHP temp paths rather than storage-relative paths. Re-uploading repaired affected data; no migration/repair command exists for already missing files.

## Known quality and technical-debt issues

- Item image authorization allows any authenticated user to fetch a stored borrowable item's image, while item discovery itself is contact-restricted.
- Categories and locations route files are not protected by `auth:sanctum`; this may be intentional shared metadata or may be a security gap.
- `ItemController::makeItemBorrowable()` fetches the item globally rather than owner-scoping it, so authorization needs review.
- Existing API implementation uses direct Eloquent serialization rather than resource transformers, so fields can change when model visibility/relations change.
- Test suite only contains Laravel example tests and a check on source files. No feature tests cover item ownership, contacts, requests, or borrowing races.
- React Query is installed but not used as the shared cache; screens manually reload on focus/refresh.

## Verification evidence

- Repository structure, route files, migrations, controllers, models, package manifests, config, and recent Git commits were inspected.
- Recent commits show the borrowing/contact/item-edit work was committed (`aeeba27`, `8042f5c`, and predecessors).
- This documentation task did not run lint, TypeScript compile, migrations, application builds, or backend tests. Previous work reported full ESLint could expose existing issues; do not treat this document as a green CI result.

# Rewrite plan: Blazor client (C#) to TypeScript

Scope: `Client/` only. `Api/` and `Shared/` stay as they are; the TypeScript side mirrors the JSON shapes that `Shared/` produces.
TypeScript lives in `Client/ts/` (`npm run typecheck`, `npm run lint`, `npm test`, `npm run build`).

## Rules

Every rewrite run follows these rules.

- Goal: 100% of the `Client/` Blazor app in TypeScript, with nothing left running in C#.
- Translate first, redesign later. Keep behavior, APIs, and algorithms the same. Don't mix in unrelated fixes.
- Rewrite only the assigned piece. Replace the old implementation with a thin wrapper that calls the new code, and delete the old implementation in the same pull request.
- Check off the piece in this file in the same pull request.
- Keep the existing end-to-end tests (`e2e/`) running against the new code. Never change, delete, skip, or weaken them without explicit permission from a person.
- Never update snapshots, raise baselines, or add labels that bypass checks to make a rewrite pass.
- If main changes old code that this pull request replaces, carry that change into the new code. Don't restore deleted old code or drop incoming behavior to resolve a conflict.
- Run the focused checks for the piece and leave full test suites to CI. Report any checks you didn't run. Never approve or merge.
- Focused checks, from `Client/ts/`: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`. Run the e2e tests listed for the piece; CI runs the full suite.

### Decisions from a person

- How C# calls TypeScript: bundle `Client/ts/src/index.ts` with esbuild as an IIFE with the global name `urlist`, and write it to `Client/wwwroot/js/app/urlist.js` (git-ignored, built by the existing `BuildTypeScript` target). Load it in `Client/wwwroot/index.html` with a plain `<script>` tag before `blazor.webassembly.js`. The first piece that needs it adds this; later pieces reuse it.
- Call it from C# with `IJSInProcessRuntime` (inject `IJSRuntime` and cast), for example `((IJSInProcessRuntime)JS).Invoke<bool>("urlist.validateUrl", url)`, so synchronous C# methods stay synchronous. Use `InvokeAsync` only where the C# was already async.
- Adding that one script tag to `index.html` and changing the build config for it is allowed in any piece. The rest of `index.html` stays person-led.
- Parity: match .NET behavior for normal web input and every case the e2e tests cover. Don't chase exotic `Uri` edge cases (IPv6, unicode hosts); list known differences in the pull request.
- Piece 1.5 decision: preserve the C# behavior exactly, including prefixing `//` to links such as `ftp://example.com`; implement it as `urlWithProtocol` in `Client/ts/src/links.ts`.

E2E tests are in `e2e/tests/urlist.spec.ts`. Names below are the test titles.

Order: pure logic first, then pieces that use only earlier pieces, then startup and orchestration last.

## 1. Pure logic (no I/O, no shared state)

- [x] **1.1 Data model types**
  - Files: `Client/ts/src/models.ts` (new). Mirrors `Shared/Link.cs`, `Shared/LinkBundle.cs`, `Shared/ClientPrincipal.cs`, `Shared/ClientPrincipalWrapper.cs` (read-only reference; not changed).
  - Depends on: nothing.
  - Does: defines `Link`, `LinkBundle`, `ClientPrincipal` types with the same JSON property names, plus factories that match the C# defaults (new GUID id, empty links list).
  - E2E: none directly; covered through every test that sends or reads a list.
- [x] **1.2 Link URL validation**
  - Files: `Client/Shared/NewLink.razor` (`ValidateUrl`).
  - Depends on: nothing.
  - Does: decides if text typed in the "new link" box is a valid web URL (adds `http://` if missing; needs a DNS host with a dot and a non-empty last label).
  - E2E: "home page › rejects … as a link", "home page › accepts … and starts a new list".
- [x] **1.3 Vanity URL character check**
  - Files: `Client/Shared/LinkBundleDetails.razor` (`ValidateVanityUrl`, character test only).
  - Depends on: nothing.
  - Does: allows only letters, digits and dashes; returns the error text otherwise.
  - E2E: "building a list › checks the vanity URL characters and whether it is taken".
- [x] **1.4 Publish-enabled rule**
  - Files: `Client/Shared/LinkBundleDetails.razor` (`PublishEnabled`).
  - Depends on: nothing.
  - Does: publish is allowed only when the vanity is valid and the list has at least one link.
  - E2E: "building a list › asks anonymous users to log in before publishing", "signed-in user › publishes a list and lands on its public page".
- [x] **1.5 Protocol-relative link helper**
  - Files: `Client/Shared/LinkBundleItem.razor` (`GetUrlWithProtocol`).
  - Depends on: nothing.
  - Does: prefixes `//` to links without `http://` or `https://`.
  - E2E: "public list page › shows the list and adds a protocol to bare links".
- [ ] **1.6 QR code URL encoding**
  - Files: `Client/Shared/QrCodeItem.razor` (base64 step only).
  - Depends on: nothing.
  - Does: base64-encodes the UTF-8 bytes of a URL for the `api/qrcode/{encoded}` route.
  - E2E: "public list page › shows a QR code for the list".
- [ ] **1.7 Link list operations**
  - Files: `Client/StateContainer.cs` (`DeleteLinkFromBundle`, `AddLinkToBundle`, `UpdateLinkInBundle`, `ReorderLinks` list logic only).
  - Depends on: 1.1.
  - Does: add, delete, update (title, description, image) and reorder links in a list, with the same index clamping as the C# code.
  - E2E: "building a list › keeps links in order, deletes them, and remembers them after a reload", "building a list › fills in a new link with its Open Graph title and description".
- [ ] **1.8 Sign-in user details**
  - Files: `Shared/User.cs` is the reference (not changed); the C# `User` is still used by `Client/Shared/NavBar.razor`, `Client/Shared/ModalImport.razor`, `Client/Pages/MyLists.razor`. New: `Client/ts/src/user.ts`.
  - Depends on: 1.1.
  - Does: picks user name and image from the claims for google, github and twitter.
  - E2E: "signed-in user › shows the user in the nav bar".
- [ ] **1.9 Debouncer**
  - Files: `Client/Utils/Debouncer.cs`.
  - Depends on: nothing.
  - Does: runs only the last action called within a delay (300 ms in `LinkBundleDetails`).
  - E2E: "building a list › checks the vanity URL characters and whether it is taken".

## 2. Browser and network helpers (I/O, but no UI state)

- [ ] **2.1 Local storage and theme**
  - Files: `Client/Shared/ThemeSwitcher.razor` (`@code` block), `Client/wwwroot/index.html` (inline theme script, read only).
  - Depends on: nothing.
  - Does: reads and writes `preferredTheme` (default `system`) and sets `data-theme` on `<html>`.
  - E2E: "theme › switches and remembers the theme".
- [ ] **2.2 API client**
  - Files: new `Client/ts/src/api.ts`; replaces the `Http` calls in `NewLink.razor` (`api/oginfo`, 20 s timeout), `LinkBundleDetails.razor` (`api/links`), `Edit.razor` (delete), `MyLists.razor` and `Migrate.razor` (`api/user`), `Public.razor` (`api/links/{vanity}`), `QrCodeItem.razor` (`api/qrcode`), `NavBar.razor` (`.auth/me`).
  - Depends on: 1.1, 1.6.
  - Does: one typed function per API route; same URLs, methods, and error handling as the C# calls. Rewrite one call site per run if it grows too big.
  - E2E: all tests that use the mock API (`e2e/tests/mock-api.ts`).

## 3. Application state

- [ ] **3.1 State container**
  - Files: `Client/StateContainer.cs`.
  - Depends on: 1.1, 1.7, 1.8, 2.1.
  - Does: holds the current list, user and pending OG updates; saves the list to `localStorage` key `linkBundle`; notifies on change.
  - E2E: "building a list › keeps links in order, deletes them, and remembers them after a reload", "signed-in user › lists my lists and opens one for editing".

## 4. Leaf components (use only the pieces above)

- [ ] **4.1 Progress bar and modal window** — `Client/Shared/ProgressBar.razor`, `Client/Shared/ModalWindow.razor`. Depends on: 3.1. Does: pending-update bar; open and close overlay. E2E: "building a list › fills in a new link with its Open Graph title and description".
- [ ] **4.2 Confirm, login and import modals** — `Client/Shared/ModalConfirm.razor`, `Client/Shared/ModalLogin.razor`, `Client/Shared/ModalImport.razor`. Depends on: 4.1, 1.8. Does: confirm dialog, login links for three providers, Twitter import link. E2E: "building a list › asks anonymous users to log in before publishing", "signed-in user › deletes a published list".
- [ ] **4.3 Link item views** — `Client/Shared/LinkBundleItem.razor`, `Client/Shared/LinkBundleItemEditable.razor`, `Client/Shared/QrCodeItem.razor`. Depends on: 1.5, 2.2, 3.1. Does: read-only link row, editable link row, QR code image. E2E: "public list page › shows the list and adds a protocol to bare links", "public list page › shows a QR code for the list".
- [ ] **4.4 Sortable list** — `Client/Shared/SortableList.razor`, `Client/Shared/SortableList.razor.js`, `Client/wwwroot/js/sortable.min.js` (library, not changed). Depends on: 1.7, 3.1. Does: drag to reorder with the `.drag-handle`. E2E: "building a list › keeps links in order, deletes them, and remembers them after a reload". (person-led: JS interop with a .NET object reference; needs care to keep drag behavior.)
- [ ] **4.5 New link box** — `Client/Shared/NewLink.razor`. Depends on: 1.2, 2.2, 3.1. Does: form, validation message, add link, fetch OG info. E2E: "home page" tests, "building a list › fills in a new link …".
- [ ] **4.6 List items** — `Client/Shared/LinkBundleItems.razor`. Depends on: 4.3, 4.4, 4.5. Does: wires add, delete, and reorder to the state container. E2E: "building a list › keeps links in order, deletes them, and remembers them after a reload".
- [ ] **4.7 List details form** — `Client/Shared/LinkBundleDetails.razor`. Depends on: 1.3, 1.4, 1.9, 2.2, 3.1. Does: vanity URL and description fields, taken-check, publish or update. E2E: "building a list › checks the vanity URL characters …", "signed-in user › publishes a list and lands on its public page".

## 5. Pages, layout, and startup (last)

- [ ] **5.1 Nav bar** — `Client/Shared/NavBar.razor`, `Client/Shared/ThemeSwitcher.razor` (markup), `Client/Shared/MainLayout.razor`. Depends on: 2.1, 2.2, 3.1, 4.2. Does: menu, login state, new-list reset with confirm. E2E: "signed-in user › shows the user in the nav bar", "theme" test. (person-led: touches routing, auth, and layout for every page.)
- [ ] **5.2 Static pages** — `Client/Pages/Privacy.razor`, `Client/Pages/Terms.razor`, `Client/Pages/Migrate.razor`. Depends on: 5.1. Does: text pages; Migrate is a stub. E2E: none.
- [ ] **5.3 Home, new and edit pages** — `Client/Pages/Index.razor`, `Client/Pages/New.razor`, `Client/Pages/Edit.razor`. Depends on: 4.5, 4.6, 4.7, 4.2. Does: landing box, list builder, edit and delete a published list. E2E: "home page", "building a list", "signed-in user › deletes a published list".
- [ ] **5.4 My lists page** — `Client/Pages/MyLists.razor`. Depends on: 2.2, 3.1, 4.2. Does: lists the user's lists; open one to edit. E2E: "signed-in user › lists my lists and opens one for editing".
- [ ] **5.5 Public list page** — `Client/Pages/Public.razor`. Depends on: 2.2, 4.3. Does: shows a list, share links, QR toggle, or "not found" with a claim-this-vanity link. E2E: "public list page" tests.
- [ ] **5.6 Routing and app shell (person-led)** — `Client/App.razor`, `Client/_Imports.razor`, `Client/wwwroot/index.html`, `Client/staticwebapp.config.json`. Depends on: all pages. Does: route table, not-found view, shell page. E2E: every test.
- [ ] **5.7 Startup (person-led)** — `Client/Program.cs`, `Client/Client.csproj`. Depends on: everything. Does: boots the Blazor host, registers `HttpClient` (base from `API_Prefix`) and `StateContainer`. Final step: remove the .NET runtime from the client and update the CI build. E2E: every test.

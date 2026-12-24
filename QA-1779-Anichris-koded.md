# QA session — Client journey: find a freelancer, favorites, messages and dashboard

- **Tester (GitHub user):** @Anichris-koded
- **Issue:** #1779
- **Date:** 2026-12-23
- **Device, OS and browser:** Desktop browser (Chrome/Edge/Brave/Firefox) — exact version to be added
- **Wallet (only if used):** Not used
- **Order ids:** Not applicable (no orders with money)
- **Recording(s):**
  1. Part 1: https://www.loom.com/share/5d101e181bc84ffcb36a914ff24a3eb3
- **Discussion thread:** <!-- ADD DISCUSSION THREAD LINK HERE -->

## Step results

| # | Step | Result | Notes |
|---|------|--------|-------|
| 1 | Open https://www.offer-hub.org in a private/incognito window and register as a Client (email/password or Google). Confirm email if asked. | ✅ | Registration completed successfully. |
| 2 | Complete onboarding, open Dashboard and note what it shows a brand-new client. | ✅ | Dashboard loaded and showed the expected empty/welcome state for a new client. |
| 3 | Open Marketplace → Services. Search for a skill and apply at least two filters. | ✅ | Search and filters worked as expected. |
| 4 | Open three services and, for each one, open the freelancer's public profile, Portfolio and Reviews. | ❌ | Service pages opened, but clicking to view the specialist's profile returned a 404 error. Portfolio and Reviews could not be accessed. |
| 5 | Add two services and one freelancer to Favorites. Open Favorites, check all three are listed, then remove one. | ✅ | Favorites added, listed and removal worked. |
| 6 | On one service, open Hire and read the order summary and fees section. Do not confirm the order. | ❌ | An order was placed by mistake and then cancelled. No money was sent. The fees section was visible and amounts were clear. |
| 7 | Open Messages and try to start a conversation with a freelancer. | ✅ | Messages section opened; conversation initiation worked as expected. |
| 8 | Open Purchases and Activities and note the empty states. | ✅ | Both sections showed appropriate empty-state messages. |
| 9 | Go to Profile → Edit profile, add a picture and short company description, save and reload. | ✅ | Profile picture and description saved and persisted after reload. |
| 10 | Sign out, sign back in and check favorites and profile are still there. | ✅ | Favorites and profile data persisted after sign out and sign in. |

## Problems found

1. **Specialist profile returns 404**
   - What I did: Opened a service and clicked to view the specialist's profile.
   - What I expected: To see the profile, Portfolio and Reviews.
   - What happened: The page showed a 404 error. Portfolio and Reviews could not be accessed.

## Notes

- At step 6, an order was placed by mistake and then cancelled. No money was sent.
- No seed phrases, secret keys or sensitive personal documents were involved or shown.
- The QA-feedback Discussion was published with the "I agree" consent box ticked: <!-- ADD DISCUSSION THREAD LINK HERE -->
- Recording: https://www.loom.com/share/5d101e181bc84ffcb36a914ff24a3eb3

## General impression

Most steps in the client journey worked as expected. The main issue found was that clicking to view a specialist's profile from a service page returned a 404 error, blocking access to the profile, Portfolio and Reviews. An order was also placed by mistake at step 6 and immediately cancelled; no money was sent.

## Discussion thread content (published)

**Consent:** "I agree" was ticked before publishing.

**Title:** `[QA] Client journey: find a freelancer, favorites, messages and dashboard - Anichris-koded (#1779)`

**Scenarios:** Client journey: find a freelancer, favorites, messages and dashboard

**Order ids:** Not applicable (no orders with money)

**Recording link(s):**

- Part 1: https://www.loom.com/share/5d101e181bc84ffcb36a914ff24a3eb3

**Step results:**

- Step 1: ✅ — Registration completed successfully.
- Step 2: ✅ — Dashboard loaded and showed the expected empty/welcome state for a new client.
- Step 3: ✅ — Search and filters worked as expected.
- Step 4: ❌ — Service pages opened, but clicking to view the specialist's profile returned a 404 error. Portfolio and Reviews could not be accessed.
- Step 5: ✅ — Favorites added, listed and removal worked.
- Step 6: ❌ — An order was placed by mistake and then cancelled. No money was sent. Fees section was visible and amounts were clear.
- Step 7: ✅ — Messages section opened; conversation initiation worked as expected.
- Step 8: ✅ — Both sections showed appropriate empty-state messages.
- Step 9: ✅ — Profile picture and description saved and persisted after reload.
- Step 10: ✅ — Favorites and profile data persisted after sign out and sign in.

**Problems found:**

1. Opened a service and clicked to view the specialist's profile → expected to see the profile, Portfolio and Reviews → the page showed a 404 error.

**Notes:**
- At step 6, an order was placed by mistake and then cancelled. No money was sent.

## Pull request

**Title:** `docs(qa): QA session #1779 report`

**Description:**

```text
Closes #1779

Adds QA-1779-Anichris-koded.md with the recorded session links, step results and problems found.

Recording(s):
- https://www.loom.com/share/5d101e181bc84ffcb36a914ff24a3eb3

Discussion thread: <!-- ADD DISCUSSION THREAD LINK HERE -->
```

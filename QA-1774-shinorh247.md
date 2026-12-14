# QA session — Freelancer profile, portfolio and applying to an offer

- **Tester (GitHub user):** @shinorh247
- **Issue:** #1774
- **Date:** 2026-12-15
- **Device, OS and browser:** Desktop, Windows, Google Chrome (private/incognito window)
- **Wallet (only if used):** None — email and password sign-up, no wallet connected
- **Recording(s):**
  - Part 1: https://drive.google.com/file/d/1rzc0yevVj_jjume4iBuue3juwrhJyYbC/view?usp=drivesdk
  - Part 2: https://drive.google.com/file/d/1eUajwMqodzvc1OBo54x6CoCROSbxZL9C/view?usp=drivesdk
- **Discussion thread:** https://github.com/OFFER-HUB/OFFER-HUB-Frontend/discussions

## Step results

| # | Step | Result | Notes |
|---|------|--------|-------|
| 1 | Open https://www.offer-hub.org in a private window and click Register | ✅ | Home page loads, the Register form is one click away from the header. |
| 2 | Sign up with email and password | ✅ | Account is created and the session starts straight away (no blocking confirmation step for this account). |
| 3 | Onboarding: choose Freelancer and fill in every field | ✅ | The role is chosen during onboarding and the freelancer fields (name, professional title, bio) are all there. |
| 4 | Profile → Edit profile: change name and bio, upload a picture, save, reload | ✅ | The changes are saved and survive a full page reload. Picture upload works. |
| 5 | Portfolio → New: add a project (title, description, image), then edit the title | ✅ | The project is created with its image, and the edited title is shown after saving. |
| 6 | Marketplace → Offers: use the search bar and a filter, then open two different offers | ❌ | The search bar does not filter while typing: with 18 services / 3 offers on screen the list does not change until **Enter** is pressed. Once Enter is pressed the result list updates but the URL never changes, so the state cannot be shared or restored. Two offers do open correctly. (problems 1 and 3) |
| 7 | On one offer, click Apply, write a cover letter and send it; check "Proposal Submitted" | ✅ | The apply form takes the cover letter and the offer switches to "Proposal Submitted" after sending. |
| 8 | Applications: check the application is listed with the right offer | ✅ | The application appears in the list, linked to the offer it was sent to, with its status. |
| 9 | Open your public profile from the marketplace (Freelancers) and check bio, picture and portfolio | ❌ | **There is no Freelancers listing to open it from.** The marketplace only has Services and Offers; `/freelancers` returns a 404 page. On a service detail page the freelancer is shown as `@handle` in plain text, not as a link, so there is no route from the marketplace to any public profile. This step cannot be completed as written. (problem 2) |
| 10 | Sign out from the profile picture menu, sign back in, check everything is still there | ✅ | Sign-out works from the profile menu; after signing back in, the profile, portfolio and application are all still there. |

## Problems found

1. **Marketplace search only reacts to Enter, not to typing.** On `/marketplace/services` (18 results) I typed `blockchain` in the search field → I expected the list to narrow as I typed, the way the field implies → nothing changed, the list stayed at 18. Only after pressing **Enter** did it drop to 7. On `/marketplace/offers` the same field behaves the same way. Anyone who types and then looks at the list sees an unfiltered result set and reads it as "no match for my keyword".

2. **No public freelancer profile and no Freelancers listing (blocks step 9).** `/freelancers` returns the app's 404 page ("The page you're looking for doesn't exist"). The marketplace only exposes **Services** and **Offers**. On a service detail page the seller is rendered as plain text (`SANDEEP CHAUHAN / @ryzen_xpp`), with no link to a profile — I measured zero links to `/freelancer`, `/profile/` or `/@handle` on the page. So a freelancer has a portfolio, but no address a client can reach it at, and step 9 of this issue is not achievable in the current build. This is a product gap rather than a styling bug.

3. **Search and filter state never reach the URL.** After typing a query and pressing Enter the URL is still `/marketplace/services` (likewise `/marketplace/offers`), with no query string. Filtering a category behaves the same way. The result is that a filtered view cannot be bookmarked, shared or restored: refreshing drops the user back to the unfiltered list, and the browser Back button has nothing to go back to inside the marketplace.

4. **Mobile layout overflows horizontally.** At a 390 px viewport `/marketplace` renders 487 px wide (`documentElement.scrollWidth` 487 vs `clientWidth` 390), so the page scrolls sideways and the right-hand content is cut off. Reproduced on every load at that width.

5. **Offer filtering has no empty state.** Filtering offers to a category that has no matches empties the grid with no message at all — no "no offers match this filter", no clear-filters hint. With only 3 offers listed, this is easy to hit. The services grid behaves the same way when a filter returns nothing.

Minor: the search field gives no indication that Enter is required (no hint, no visible submit button), which is what makes problem 1 easy to misread as a broken search.

## General impression

The account side of the flow is genuinely solid: sign-up, freelancer onboarding, profile editing and portfolio creation all work and persist correctly after reload, and applying to an offer with a cover letter is a clean two-click path that ends in the expected "Proposal Submitted" state with the application listed under Applications.

The marketplace is where the session breaks down. Search does not respond to typing and only fires on Enter, filter state is invisible to the URL so nothing can be shared or restored, and — the real gap — there is no public freelancer profile at all: a portfolio can be built but not opened by anyone else, which makes step 9 impossible and leaves the marketplace one-sided (you can browse services and offers, but not the people offering them). Mobile at 390 px also overflows sideways, which affects every marketplace view.

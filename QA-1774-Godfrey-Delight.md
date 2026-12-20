# QA session — Freelancer profile, portfolio and applying to an offer

- **Tester (GitHub user):** @Godfrey-Delight
- **Issue:** #1774
- **Date:** 2026-12-20
- **Device, OS and browser:** Desktop, Windows, Google Chrome
- **Wallet (only if used):** Not used
- **Recording(s):** Not available — the tester could not record the desktop session
- **Discussion thread:** https://github.com/OFFER-HUB/OFFER-HUB-Frontend/discussions/733

## Step results

| # | Step | Result | Notes |
|---|------|--------|-------|
| 1 | Open OfferHub in a private/incognito window and click Register | ❌ | The public home and registration pages loaded, but this partial browser session was not opened in incognito/private mode and no recording was started. |
| 2 | Sign up with email/password or Google and verify email if sent | ❌ | Not completed because no test account or inbox access was available. |
| 3 | Complete freelancer onboarding and fill every field | ❌ | Not completed without a registered and verified freelancer account. |
| 4 | Edit profile, save, reload and verify persisted changes | ❌ | Not completed without authenticated account access. |
| 5 | Create and edit a portfolio project | ❌ | Not completed without authenticated account access. |
| 6 | Search and filter offers, then open two offers | ✅ | The search returned "Creative Website Design for Growing Small Businesses"; the Web Development category filter returned one result. The offer listing and two offer pages opened successfully. |
| 7 | Apply to an offer and verify "Proposal Submitted" | ❌ | Not completed because applying requires an authenticated freelancer account. |
| 8 | Check the application in Applications | ❌ | Not completed without an authenticated account. |
| 9 | Open public freelancer profile and verify profile and portfolio | ❌ | Not completed without an account and public freelancer profile. |
| 10 | Sign out, sign back in and verify persistence | ❌ | Not completed without an authenticated account. |

## Problems found

1. The full QA session could not be executed → I expected to complete and record every step using a new test account → authenticated onboarding, profile, portfolio, application and sign-out flows remained untested because no verified test account, inbox access or recording/Discussion credentials were available.

## General impression

The public home page, registration page and marketplace offer details loaded in Chrome. Offer search, category filtering and opening offer pages worked in the public session. The private/account-dependent portions could not be validated from the available session and must not be reported as passed without direct execution.

# QA session — Client offer lifecycle: publish, edit and review applicants

- **Tester (GitHub user):** @Jayking40
- **Issue:** #1775
- **Date:** 2026-12-21
- **Device, OS and browser:** Laptop, Windows 11, Google Chrome 159.0.8154.110 (64-bit). Also opened in Microsoft Edge.
- **Wallet (only if used):** Not used
- **Recording(s):** https://drive.google.com/file/d/18fDt6u4LX-t50w1ppl0wjz9kWa9FMP2Z/view?usp=sharing
- **Discussion thread:** https://github.com/OFFER-HUB/OFFER-HUB-Frontend/discussions/746

## Step results

| # | Step | Result | Notes |
|---|------|--------|-------|
| 1 | Open the site in an incognito window and click Register | ✅ | The page loaded fast and the button was easy to find. |
| 2 | Sign up with email and confirm it | ✅ | The email arrived within seconds and the site said the email was verified. The form accepted a username with capital letters, which causes problem 1. |
| 3 | Complete onboarding as a Client | ✅ | My first account had capital letters in the username and could not finish onboarding (problem 1). I made a second account with a lowercase username. Its onboarding worked without any problem and I landed on the client page. |
| 4 | Create an offer with budget 10, then 15, and publish | ✅ | With 10, the field showed "Budget (min $10.56)", the button was grey and the page explained why. With 15, the offer was published and I was sent to the manage offer page. |
| 5 | Check that every field matches what I typed | ❌ | The deadline is one day early: I chose 15 January and it shows 14 January (problem 2). |
| 6 | Edit the title and the description | ✅ | Both changes stayed. |
| 7 | Find the offer in the Marketplace | ✅ | The offer appeared, with the edited version. |
| 8 | Open the applicants section | ✅ | It shows "No Applicants Yet". |
| 9 | Check Activities and Dashboard | ✅ | The Dashboard shows Active Offers: 1. The new offer does not appear in Activities, which said there was no recent activity to show. |
| 10 | Sign out, sign in again and check the offer | ✅ | The offer is still there with the edited title. |

## Problems found

1. **A username with capital letters blocks onboarding**.
   - What I did: I typed a username with capital letters, for example `Jayking40`, on the sign-up page. Then I filled in the onboarding form and tried to continue.
   - What I expected: the sign-up page rejects the username before the account is created, or onboarding lets me change it.
   - What happened: sign-up showed no error and created the account. Onboarding then rejected the username because of the capitals. The username field cannot be edited there, and I found no other place to change it. I had to make a second account with a lowercase username.
   - Possible cause: on the frontend `main` branch, `useRegisterForm.ts` only checks that the username exists and has at least 3 characters, while `onboarding.types.ts` only allows lowercase letters, numbers and underscores. `WalletOnboardingForm.tsx` makes the field read-only when the account already has a username.

2. **The offer deadline shows one day early**.
   - What I did: I created an offer with 15 January as the deadline and opened its page.
   - What I expected: the page shows 15 January.
   - What happened: the page shows 14 January. My time zone is UTC+1, in case that matters.

3. **The site was slow to load in Microsoft Edge**.
   - What I did: I opened the site in Microsoft Edge.
   - What I expected: it loads as fast as in Chrome.
   - What happened: it loaded slowly. In Chrome it was fast.

## General impression

Most of the flow was clear. The Register button was easy to find, the confirmation email came within seconds, and publishing and editing an offer worked. The page also explained the minimum budget.

The most confusing part was the username. Sign-up accepts it, onboarding rejects it, and I found no way to correct it, so a new user can get stuck there. The site was also slow to load in Microsoft Edge.

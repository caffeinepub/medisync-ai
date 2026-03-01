# Specification

## Summary
**Goal:** Fix the login flow so that users with an existing profile are not blocked by the "profile is being setup" screen after entering their mobile number.

**Planned changes:**
- Fix the frontend login flow in `LoginPage` to correctly detect an existing profile by phone number and route the user to the home/dashboard screen without showing `ProfileSetupModal`.
- Fix the condition in `App.tsx` that triggers `ProfileSetupModal` so it only evaluates to true after the profile query has fully resolved with no profile — not during loading or indeterminate states.
- Show a neutral loading indicator while the profile query is in-flight instead of prematurely rendering the setup modal.
- Fix the backend profile lookup by phone number to reliably return an existing profile when one is present, and return null/empty only when no profile exists for that number.

**User-visible outcome:** A previously registered user can enter their mobile number and proceed directly to the authenticated home screen without ever seeing the "profile is being setup" modal.

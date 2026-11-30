# Proposal

## Why

Vi-log signs people in with email and password. That means passwords to remember, no way to reset them from the app, and accounts with unverified emails. Signing in with Google removes all of that, and it is free on the Firebase Spark plan. Data stays in Firestore: Supabase's free tier has no room for another project, and Firestore already works.

## What Changes

- **BREAKING**: Sign-in becomes Google-only through Firebase Auth (popup, with an account chooser). Any Google account can sign in. The email/password sign-in and sign-up forms are removed.
- People who used email and password keep their entries, tasks and goals by signing in with Google using the same email. Firebase keeps one account per email, so their user ID and data stay the same. If Firebase can't merge the accounts, the sign-in screen says what to do instead of failing silently.
- Signing in no longer overwrites a name the person already saved with their Google display name.
- The README and the local emulator notes drop the email/password instructions.
- Deployment stays on the existing Vercel project `vi-log` (team killer-guy). It deploys from GitHub and already has the `VITE_FIREBASE_*` variables. The work adds the Vercel domains to Firebase's authorized domains and ships through a preview, then production.

Not changing: Firestore, `firestore.rules`, the admin list in `isAdmin()`, and every app feature.

## Capabilities

### New Capabilities
- `user-auth`: How people sign in and out (Google only), how existing email/password accounts carry over, and how the profile record is kept on sign-in.

### Modified Capabilities
_None. The project has no existing specs._

## Impact

- **Code**: `src/firebase.js` gets a `signInWithGoogle()` helper. `src/pages/AuthPage.jsx` swaps the form for a Google button. `saveProfile` in `src/entries.js` stops overwriting a saved name. `README.md` is updated.
- **Firebase console**: the Google provider is turned on, the Vercel domains are added to Authorized domains, and Email/Password is turned off once everyone has moved.
- **Vercel**: no new settings. A preview deploy on the feature branch, then production at `vi-log.vercel.app`.
- **Dependencies**: none added or removed.

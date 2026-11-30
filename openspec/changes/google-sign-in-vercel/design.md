# Design

## Context

- `src/firebase.js` sets up Auth and Firestore and connects the emulators when `VITE_USE_EMULATOR=true`.
- `src/pages/AuthPage.jsx` has the email/password sign-in and sign-up form. Sign-up calls `saveProfile(cred.user, name)`.
- `src/App.jsx` calls `saveProfile(user)` on every auth change. Today that writes `name: user.displayName` with `merge: true`, so a Google display name would overwrite a name the person chose.
- `firestore.rules` keys all data by `request.auth.uid` and admins by email. Neither depends on the sign-in method, so the rules don't change.
- Vercel project `vi-log` (team killer-guy) is connected to GitHub `lakshya-aran/Vi-log`. Production is at `vi-log.vercel.app`, and there is a branch alias per branch (`vi-log-git-<branch>-killer-guy.vercel.app`). The six `VITE_FIREBASE_*` variables are already set for all environments. Preview deployments are behind Vercel login.

## Goals / Non-Goals

**Goals:**
- The smallest change that makes sign-in Google-only while keeping everyone's existing data.
- Ship through a preview first, then production.

**Non-Goals:**
- Changing Firestore, the rules, the admin list, or any page other than the sign-in screen.
- Restricting sign-in to one email domain.
- Linking several sign-in methods to one account in the UI.

## Decisions

### 1. `signInWithPopup` with `prompt: 'select_account'`
Add `signInWithGoogle()` to `src/firebase.js`. It creates a `GoogleAuthProvider` with `setCustomParameters({ prompt: 'select_account' })` and calls `signInWithPopup(auth, provider)`. `App.jsx` already reacts to `onAuthStateChanged`, so nothing else is needed after sign-in.

*Alternative:* `signInWithRedirect`. It was rejected because modern browsers partition third-party storage. Redirect sign-in then only works reliably if the auth domain is served from the app's own domain, which would need extra Vercel rewrites.

### 2. Carrying over email/password accounts
Firebase's default "one account per email address" setting handles this. Google is a trusted provider for the emails it hosts. When a person with an email/password account signs in with Google under the same email, Firebase signs them in to the **same account (same uid)** and attaches the Google provider. If the email was never verified, Firebase removes the password. All Firestore data is under `users/{uid}`, so it carries over without any data migration.

If the project is set to allow several accounts per email, or Firebase can't link the two, it throws `auth/account-exists-with-different-credential`. `AuthPage` catches that error and shows the email from `err.customData.email` with a contact-the-admin message. No duplicate account is created, because the sign-in fails before an account exists. Task 3.2 checks the setting in the console. Task 4.2 tests carry-over with a real former email/password account before production.

### 3. `saveProfile` only fills a missing name
`saveProfile(user)` first reads `users/{uid}` (`getDoc`, which the rules allow the owner). It always writes `email`, and writes `name` only when the profile has none and `user.displayName` is set. The write stays `setDoc(..., { merge: true })` with the same allowed keys, so the rules need no change. The sign-up path that passed an explicit name goes away with the form.

### 4. Firebase authorized domains
Firebase doesn't accept wildcard domains, and every Vercel preview URL is different. Only stable hostnames are added: `vi-log.vercel.app`, `vi-log-killer-guy.vercel.app`, and the branch alias `vi-log-git-feature-google-sign-in-killer-guy.vercel.app` for testing. `localhost` is there by default. Testing a preview means using the branch alias, not the per-deployment URL.

### 5. Emulator
The Auth emulator supports Google sign-in with a fake account picker, so `npm run emulators` keeps working with no code change. Only the README wording changes.

## Risks / Trade-offs

- [A former email/password user signs in with a different Google account and sees an empty app] → The sign-in screen tells them to use the same email. The account chooser makes the choice explicit. Their old data is untouched and still under the old uid.
- [Someone used a non-Google work email, such as a lab domain not hosted on Google] → They can't sign in with Google under that email. They would need a Google account for it, or an admin moves their data. This is accepted given "any Google account" and a small team. Task 1.1 lists the current accounts so these cases are found before cutover.
- [Popup blocked on some mobile browsers] → A clear message plus a retry. The redirect fallback is rejected (Decision 1).
- [Turning off Email/Password too early locks out someone who hasn't moved yet] → It is turned off only after production is live and the existing users are checked (task 5.3). Even then, signing in with Google under the same email still reaches their data.

## Migration Plan

1. In Firebase: enable the Google provider, confirm one account per email, and add the authorized domains.
2. Push the branch, then test on the branch alias, including a carry-over sign-in.
3. Merge to `main` when the user approves. Vercel deploys production.
4. Turn off Email/Password once everyone has signed in with Google.

**Rollback:** promote the previous production deployment in Vercel and turn Email/Password back on. No data changes are involved.

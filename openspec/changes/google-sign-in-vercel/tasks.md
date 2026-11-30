# Tasks

## 1. Firebase setup

- [x] 1.1 In the Firebase console (project `vi-log`) → Authentication → Users, note every existing account's email and provider, and flag any email that isn't a Google account. Verify the list is recorded in the change notes, `notes.md` in this change folder
- [x] 1.2 Enable the Google provider (Authentication → Sign-in method → Google) and confirm Settings → User account linking is "Link accounts that use the same email". Verify both settings show in the console
- [x] 1.3 Add `vi-log.vercel.app`, `vi-log-killer-guy.vercel.app` and `vi-log-git-feature-google-sign-in-killer-guy.vercel.app` to Authentication → Settings → Authorized domains (`localhost` is there already). Verify all four are listed

## 2. Google sign-in in the app

- [x] 2.1 Add `signInWithGoogle()` to `src/firebase.js` (a `GoogleAuthProvider` with `prompt: 'select_account'`, then `signInWithPopup`). Verify `npm run build` passes
- [x] 2.2 Replace the form in `src/pages/AuthPage.jsx` with a "Continue with Google" button that keeps the current layout and design tokens. Add a note for former email/password users. Map `auth/popup-closed-by-user`, `auth/cancelled-popup-request`, `auth/popup-blocked`, `auth/unauthorized-domain`, `auth/network-request-failed`, `auth/too-many-requests` and `auth/account-exists-with-different-credential` (showing `err.customData.email`) to plain messages. Verify `npm run build` and `npm run lint` pass, and that no email or password inputs remain (`grep -n "type=\"password\"\|type=\"email\"" src` finds nothing)
- [ ] 2.3 Change `saveProfile` in `src/entries.js` to read the profile first, always save `email`, and save `name` from Google only when none is saved. Verify in the browser with `npm run dev`: a new Google sign-in creates `users/{uid}` with name and email, and a hand-edited name survives signing out and back in
- [ ] 2.4 On `localhost` with `npm run dev`, verify each `user-auth` scenario: sign in, the account chooser appears, closing the popup shows the message and the button works again, sign out (header and mobile menu), and reloading keeps you signed out

## 3. Docs

- [x] 3.1 Update the `README.md` features, Firebase setup (enable Google; Email/Password not needed) and local development notes (the emulator's fake Google sign-in), and add a short "Switching from email/password" section. Verify the steps match the console

## 4. Preview deploy

- [x] 4.1 Ask the user before pushing `feature/google-sign-in` to GitHub. After the push, verify the Vercel preview for the branch is `READY` (Vercel connector `list_deployments`)
- [ ] 4.2 On `https://vi-log-git-feature-google-sign-in-killer-guy.vercel.app`, verify: Google sign-in works (authorized domain), a former email/password account from 1.1 signing in with Google under the same email sees its old entries, tasks and goals, the admin account still sees the Team page, and a non-admin Google account doesn't

## 5. Production

- [ ] 5.1 Ask the user before merging. Once approved, merge into `main` and verify the production deployment at `https://vi-log.vercel.app` is `READY`
- [ ] 5.2 On production, sign in with Google and verify the Timer, Tasks, Timesheet, Reports and (for the admin) Team pages load your existing data
- [ ] 5.3 After the users from 1.1 have signed in with Google, turn off Authentication → Sign-in method → Email/Password. Verify Google sign-in still works on production

## Workflow follow-up

- Sync specs and archive the change with `openspec-archive-change`.
- Drop the parked Supabase stash (`git stash list`) if it's no longer wanted.

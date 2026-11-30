# Notes

## Existing Firebase accounts (task 1.1, checked 2026-11-30)

From `firebase auth:export` on project `vi-log`. The export file was deleted right after reading it. Emails are left out on purpose; the full list is in the Firebase console under Authentication → Users.

5 accounts, all email/password, none with a verified email:

| Account | Google account? | Carry-over |
|---|---|---|
| A: the admin (Gmail) | Yes | Sign in with Google, same email |
| B: a team member (Gmail) | Yes | Sign in with Google, same email |
| C: a team member (Gmail) | Yes | Sign in with Google, same email |
| D: a Gmail address that looks like a test account | Probably not a real Google account | Can't sign in if no Google account exists for it. Check whether it has data worth keeping |
| E: the lab domain (mail on Zoho, not Google) | **No** | Can sign in with Google only if a Google account is created for that address (accounts.google.com → "use your existing email"). Otherwise an admin moves its data by hand |

None of the emails is verified, so when each person signs in with Google, Firebase removes the old password and keeps the same uid.

# Spec Delta

## Purpose

Lets lab members sign in to Vi-log with their Google account, keeps their existing data when they switch from email and password, and keeps each person's profile record up to date.

## ADDED Requirements

### Requirement: Google-only sign-in
The system SHALL offer Google as the only way to sign in, through a popup that lets the person choose which Google account to use. Any Google account SHALL be accepted. The app SHALL NOT show email or password fields or a sign-up form.

#### Scenario: Signing in with Google
- **WHEN** a signed-out visitor chooses "Continue with Google" and picks an account
- **THEN** they are signed in and see the Timer page

#### Scenario: Choosing between Google accounts
- **WHEN** a visitor signed in to several Google accounts in the browser chooses "Continue with Google"
- **THEN** Google asks which account to use instead of picking one silently

#### Scenario: No password form
- **WHEN** a signed-out visitor opens the app
- **THEN** no email field, password field or "Create an account" option is shown

### Requirement: Sign-in failures are explained
If Google sign-in does not finish, the system SHALL keep the visitor on the sign-in screen with a short, plain message about what happened, and SHALL let them try again.

#### Scenario: Popup closed
- **WHEN** the visitor closes the Google popup before finishing
- **THEN** a message says the window was closed, and the button works again

#### Scenario: Popup blocked
- **WHEN** the browser blocks the popup
- **THEN** a message asks them to allow pop-ups for the site and try again

#### Scenario: Site not authorized
- **WHEN** the app runs on a domain that is not in Firebase's authorized domains
- **THEN** a message says the address isn't allowed to sign in yet, instead of a raw error code

### Requirement: Existing accounts carry over
A person who signed up with email and password SHALL keep their entries, tasks and goals when they sign in with Google using the same email. If Firebase refuses to merge the accounts, the system SHALL say so and name the email, and SHALL NOT create an empty duplicate account.

#### Scenario: Former email/password user signs in with Google
- **WHEN** someone who used email and password signs in with Google under the same email
- **THEN** they see all their earlier entries, tasks and goals, and admins still see their history on the Team page

#### Scenario: Accounts can't be merged
- **WHEN** Firebase reports that an account already exists for that email with a different sign-in method
- **THEN** the sign-in screen explains that the account exists and asks them to contact the admin, and no new account is created

### Requirement: Profile kept on sign-in
On every sign-in the system SHALL save the person's email to their profile. It SHALL fill in their name from Google only when no name is saved yet, so a name they chose earlier is never overwritten.

#### Scenario: First Google sign-in for a new person
- **WHEN** a new person signs in with Google
- **THEN** their profile is created with their email and Google name, so admins can see who they are

#### Scenario: Saved name kept
- **WHEN** a person whose profile already has a name signs in with a Google account that has a different display name
- **THEN** their saved name stays the same

### Requirement: Sign-out
The system SHALL let a signed-in person sign out from the header or the mobile menu, which returns them to the sign-in screen.

#### Scenario: Signing out
- **WHEN** a signed-in person chooses Sign out
- **THEN** they are signed out and see the sign-in screen, and reloading keeps them signed out

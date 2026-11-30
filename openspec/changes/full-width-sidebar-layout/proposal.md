# Proposal

## Why

On a desktop, Vi-log uses only a narrow column (`max-w-5xl`, about 1024px) in the middle of the screen. Navigation sits squeezed into the top-right corner of the header, and the rest of the screen is empty. People want the whole screen used, with navigation on the left, so every page shows more at once and is easier to work in.

## What Changes

- **Left sidebar navigation on desktop**: brand, the nav links (Timer, Tasks, Timesheet, Reports, plus Team for admins), the theme switcher, and the signed-in person with Sign out at the bottom. It can collapse to an icon-only rail, and the choice is remembered on that device.
- **Full-width content**: the `max-w-5xl` cap on the header, main area and footer goes away. Content fills the space to the right of the sidebar, with padding that grows with the screen.
- **Pages rearranged for wide screens** so the extra room shows more, not just wider cards:
  - Timer: the timer, today's tasks, and today's progress (goal and recent entries) side by side on large screens.
  - Tasks: the list and a summary/filters column side by side.
  - Timesheet: the week's days in columns on extra-wide screens, and the manual-entry form beside the list.
  - Reports and Team: more charts and tables per row.
- **Mobile and tablet**: a compact top bar with a menu button that opens the same navigation as a slide-over drawer.
- The page footer is removed. Its "Synced with Firebase" status moves to the bottom of the sidebar.
- The sign-in screen also uses the full width: a two-column hero on desktop, unchanged on mobile.

No data, sign-in or feature behaviour changes.

## Capabilities

### New Capabilities
- `app-layout`: The app shell. Where navigation lives on each screen size, how content uses the available width, and what each main page shows side by side on wide screens.

### Modified Capabilities
_None. There are no archived specs yet; `user-auth` is still an open change._

## Impact

- **Code**: `src/App.jsx` (new shell: sidebar, mobile drawer, full-width main), a new `src/components/Sidebar.jsx`, `src/components/ThemeSwitcher.jsx` (menu placement inside the sidebar), and layout classes in `src/pages/TimerPage.jsx`, `TasksPage.jsx`, `TimesheetPage.jsx`, `ReportsPage.jsx`, `AdminPage.jsx` and `AuthPage.jsx`.
- **Dependencies**: none. Tailwind classes only.
- Lands on the current branch, `feature/google-sign-in`, so both changes go out in the same preview and production deploy.

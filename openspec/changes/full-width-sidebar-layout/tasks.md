# Tasks

## 1. App shell

- [x] 1.1 Create `src/components/Sidebar.jsx`: brand, nav links (Team for admins) with the current page highlighted, theme switcher, sync status, user initial plus name or email, Sign out, and a collapse toggle saved in `localStorage` (`vilog.sidebar`). Verify `npm run build` passes
- [x] 1.2 Rebuild `src/App.jsx` as a grid shell (sidebar plus full-width `main` with `min-w-0`) and remove every `max-w-5xl` and the footer. Below `lg`, show a top bar plus a slide-over drawer that closes on link click, Escape or backdrop click. Verify in Chrome at 1440px that the sidebar is on the left and content reaches the right edge, and at 390px that the drawer opens and closes
- [x] 1.3 Make the `ThemeSwitcher` menu open upward and to the right inside the sidebar, and to the right of the icon when collapsed. Verify the menu stays fully on screen in both states

## 2. Page layouts

- [x] 2.1 Timer page: `xl` three columns (timer, tip and manual entry · today's tasks · daily goal and momentum), keeping today's `lg` layout. Verify at 1440px that all three show side by side on the first screen
- [x] 2.6 Simplify the Timer page to name, date and the timer only (per user feedback): remove the eyebrow, tagline, Today/This week tiles, focus tip, Log time manually, today's tasks, daily goal, activity and recent entries; drop the goal bar from focus mode; dial beside the form on `lg`. Verify at 1745px and 390px that only those elements show and nothing scrolls sideways
- [x] 2.2 Tasks page: `xl` list (8) beside a summary column (4) with counts and project filters. Verify filtering still works and nothing scrolls sideways
- [x] 2.3 Timesheet page: `xl` list beside a sticky manual-entry form; `2xl` days of the week as columns. Verify at 1440px and 1920px, including edit and delete with Undo
- [x] 2.7 Rework the Timesheet per user feedback: drop Week at a glance, the 7-day board and the header text; move Log time manually to a button beside Export CSV that opens a pop-up (start, end, project, what you worked on), shared with Edit; show entries as a weekly table with day totals and a week total (cards on phones). Verify the pop-up opens prefilled for edit, refuses empty notes, closes on Escape/backdrop, and nothing scrolls sideways at 390px
- [x] 2.4 Reports and Team pages: more cards and tables per row at `xl`/`2xl` (design table). Verify both CSV exports still work
- [x] 2.8 Rework Reports per user feedback: remove the Total and Streak tiles, the hours-per-day bar chart, the goal line and the activity grid; add a small hours-per-day line chart with a trend label at the top right; replace Export CSV with Export PDF (print window) whose report includes totals, the line chart, by project, day by day and the 26-week activity grid. Verify the trend logic (up, down, steady, fewer than 3 days, future days), the print layout in an on-screen preview, and no sideways scroll at 390, 768, 1025, 1280 and 1745px
- [x] 2.5 Sign-in screen: the introduction and the Google card share the full width on desktop and stack on mobile. Verify signed out at 1440px and 390px
- [x] 2.9 Minimal sign-in screen per user feedback: only Timer · Tasks · Timesheet · Reports (Fraunces) and Continue with Google, centred on a light-green gradient; no header, headline, feature list, card or former-user note. Verify at 1568px and 390px (stacked words, no sideways scroll)

## 3. Checks

- [x] 3.1 `npm run build` and `npm run lint` pass with no new warnings
- [x] 3.2 In Chrome, check every page at 390, 1024, 1440 and 1920px in two themes (default plus one dark), with the sidebar collapsed and expanded: no sideways scrolling, the navigation works, and the current page is highlighted. Save screenshots of the 1440px Timer and Timesheet for the user

## Workflow follow-up

- Ships with `google-sign-in-vercel` on branch `feature/google-sign-in`. Archive both after production.

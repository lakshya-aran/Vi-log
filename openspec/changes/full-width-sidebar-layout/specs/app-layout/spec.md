# Spec Delta

## Purpose

Defines Vi-log's app shell: where navigation lives on each screen size, and how pages use the full width of the screen to show more at once.

## ADDED Requirements

### Requirement: Left sidebar on desktop
On screens 1024px wide and up, the system SHALL show navigation in a sidebar fixed to the left edge, running the full height of the window. It SHALL hold the app name, links to every page the user can open (Team only for admins) with the current page highlighted, the theme switcher, and the signed-in person's initial, name or email, and a Sign out button.

#### Scenario: Desktop navigation
- **WHEN** a signed-in person opens the app on a 1440px-wide window
- **THEN** the navigation is in a sidebar on the left, the current page is highlighted, and nothing on the right side of the screen is navigation

#### Scenario: Admin link
- **WHEN** an admin is signed in
- **THEN** the sidebar includes Team; for a non-admin it doesn't

### Requirement: Collapsible sidebar
The person SHALL be able to collapse the sidebar to a narrow icon-only rail and expand it again. Collapsed links SHALL still be usable and show their name on hover or focus. The choice SHALL be remembered on that device.

#### Scenario: Collapse and reload
- **WHEN** a person collapses the sidebar and reloads the page
- **THEN** the sidebar is still collapsed and the content area is wider

### Requirement: Content fills the available width
Page content SHALL fill the width to the right of the sidebar, with no fixed maximum content width. Side padding SHALL grow with the screen size, and nothing SHALL scroll sideways at 1024px or wider.

#### Scenario: Wide screen
- **WHEN** the app is open in a 1920px-wide window
- **THEN** the page content stretches from the sidebar to the right edge (minus padding), with no empty band on either side

### Requirement: Wide-screen page layouts
On wide screens, each main page SHALL put its sections side by side, not in one stretched column: Tasks shows the list beside a summary column; Team shows the people table beside the week's entries.

#### Scenario: Tasks at 1440px
- **WHEN** a person opens Tasks at 1440px wide
- **THEN** the task list and the summary column are side by side

### Requirement: Timer page shows only the timer
The Timer page SHALL show only the person's name, today's date and the timer: a project/task field with Start timer and Start in focus mode, or, while running, the elapsed time with notes and Stop. It SHALL NOT show tasks, manual entry, recent entries, activity, tips, goals, streaks or daily and weekly totals, which have their own pages. On wide screens the timer dial and its form sit side by side.

#### Scenario: Idle timer
- **WHEN** a signed-in person with no running timer opens the Timer page
- **THEN** they see "Hi <name>", today's date, the timer dial, the project/task field, and the two start buttons, and nothing else

#### Scenario: Focus mode
- **WHEN** a person opens focus mode
- **THEN** it shows the Pomodoro countdown and session time, with no daily goal

### Requirement: Timesheet is a weekly table
The Timesheet SHALL show only the week switcher, the week total, days worked, a Log time manually button next to Export CSV, and the week's entries. Entries SHALL be a table with a heading row per day with that day's total, then one row per entry in time order with start, end, duration, project and notes, edit and delete, and a week total at the bottom. On phones the same rows SHALL show as stacked cards. It SHALL NOT show a week chart.

#### Scenario: Reading a week
- **WHEN** a person opens a week with entries on a desktop screen
- **THEN** each day is a heading with its total, followed by its entries in time order, and the table ends with the week total

#### Scenario: Logging time by hand
- **WHEN** a person clicks Log time manually
- **THEN** a pop-up asks for start, end, project and what they worked on, and Add entry saves it to the table; an empty "what did you work on" or an end before the start is refused

#### Scenario: Editing an entry
- **WHEN** a person clicks edit on an entry
- **THEN** the same pop-up opens filled in with that entry, and Save changes updates the row

### Requirement: Reports shows a compact summary
The Reports page SHALL show, for the chosen week or month, the daily average, tasks completed, a small hours-per-day line chart with its direction (going up, dipping or steady), and time by project. It SHALL NOT show a total tile, a streak, an hours-per-day bar chart, goals or the activity grid.

#### Scenario: Reading the trend
- **WHEN** a person opens Reports for a period where their daily hours have been falling
- **THEN** the line chart at the top shows the hours per day so far and is labelled "Dipping"

#### Scenario: No streak or goals
- **WHEN** a person opens Reports
- **THEN** there is no streak count, no daily goal line and no total tile

### Requirement: Reports export as PDF
Export SHALL produce a PDF report for the chosen period through the browser's print window, instead of a CSV. The PDF SHALL contain the person's name and email, the period, total time, days worked, daily average, tasks completed, the hours-per-day line chart, time by project, time by day, and the activity grid for the last 26 weeks. None of the app's navigation or controls SHALL appear in it.

#### Scenario: Exporting a month
- **WHEN** a person picks a month with logged time and clicks Export PDF, then saves as PDF
- **THEN** the PDF holds that month's report including the activity grid, on A4, with no sidebar or buttons

#### Scenario: Nothing to export
- **WHEN** the chosen period has no logged time
- **THEN** Export PDF is disabled

### Requirement: Mobile and tablet navigation
Below 1024px, the system SHALL show a compact top bar with the app name and a menu button instead of the sidebar. The menu button SHALL open the same navigation and Sign out as a drawer. Choosing a link, pressing Escape or tapping outside SHALL close it.

#### Scenario: Phone navigation
- **WHEN** a person on a 390px-wide phone taps the menu button and then Tasks
- **THEN** the drawer opens with every link, and after tapping Tasks it closes and the Tasks page shows

### Requirement: Minimal sign-in screen
The signed-out screen SHALL fill the window with a calm light-green background, whatever theme is chosen, and SHALL show only the words Timer, Tasks, Timesheet and Reports and a Continue with Google button in the middle, plus an error message under the button when sign-in fails. It SHALL NOT show a header, headline, description, feature list or card.

#### Scenario: Signed out on desktop
- **WHEN** a signed-out visitor opens the app at 1440px wide
- **THEN** they see "Timer · Tasks · Timesheet · Reports" on one line and Continue with Google below it, centred on a light-green background, and nothing else

#### Scenario: Signed out on a phone
- **WHEN** a signed-out visitor opens the app at 390px wide
- **THEN** the four words are stacked one per line above the button, with no sideways scrolling

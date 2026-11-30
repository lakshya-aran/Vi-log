# Design

## Context

`src/App.jsx` renders a sticky header and a `max-w-5xl mx-auto` main area and footer. The header holds the brand, `ThemeSwitcher`, the nav links (md and up), Sign out and an avatar, plus a hamburger menu below md. Pages already use 12-column grids that kick in at `lg` (Timer `7/5`, Reports `7/5/12`). The whole UI is Tailwind with the theme's design tokens (`surface-container-*`, `primary-container`…), and the theme switcher swaps those tokens.

## Goals / Non-Goals

**Goals:** a sidebar shell, full-width content, and page grids that make use of `xl` and `2xl` screens. Reuse the existing tokens, `Icon` and the `NavLink` styles.

**Non-Goals:** new features, changes to data or routes, or a visual redesign of the cards themselves.

## Decisions

### 1. The shell is CSS grid with a fixed-width sidebar
`App.jsx` renders `<div class="lg:grid lg:grid-cols-[auto_1fr] min-h-screen">` holding `<Sidebar>` and `<main>`. The sidebar is `sticky top-0 h-screen` and `w-64` (collapsed: `w-[72px]`), with a width transition. Main gets `min-w-0` so wide tables don't push the page sideways. A grid was chosen over `position: fixed` plus a margin, so the content width follows the sidebar width automatically, collapsed or not.

### 2. The collapse state lives in `localStorage`
`useState(() => localStorage.getItem('vilog.sidebar') === 'collapsed')` and saved on change. Collapsed links show only their icon, with `title` and `aria-label` set to the page name. A toggle button sits at the bottom of the sidebar.

### 3. Breakpoints
- `< lg` (under 1024px): a sticky top bar (brand plus menu button) and the drawer (`fixed inset-0`, with the panel sliding in from the left). It closes on link click, Escape or a backdrop click.
- `lg` and up: the sidebar.

`lg` is used rather than `md`. A sidebar on a 768px tablet would leave too little room for the Timer's two columns.

### 4. Content padding instead of a max width
`<div class="px-4 sm:px-6 lg:px-10 2xl:px-14 py-6 lg:py-8">` with no `max-w`. Wide screens get more columns, not bigger margins.

### 5. Page grids

| Page | lg (1024–1279) | xl (1280+) | 2xl (1536+) |
|---|---|---|---|
| Timer | the timer only (name, date, timer card); dial beside its form | same | same |
| Tasks | as today | list (8) · summary column (4): counts, project filter chips, add-task tips | same |
| Timesheet | weekly table: day heading rows with totals, entry rows (start · end · duration · project · notes · edit/delete), week total footer; Log time manually is a button beside Export CSV that opens a pop-up (phones: stacked cards) | same | same |
| Reports | header: daily average + tasks completed, hours-per-day line chart below them; by project (2 columns) | the line chart joins the two tiles in one row at the top right | same |
| Team | as today | people table (5) · entries (7) | same |

The cards are reused as they are. Only wrappers and grid classes change.

### 6. Theme switcher menu
The menu currently opens `right-0` under the header button. In the sidebar it opens upward and to the right (`bottom-full left-0`), so it stays on screen. In the collapsed rail it opens to the right of the icon.

### 7. Footer
The footer is removed. "Synced with Firebase" becomes a small status line above the user block in the sidebar, and in the mobile drawer.

## Risks / Trade-offs

- [Very wide screens (2560px and up) make text lines long] → Long text such as entry notes stays within its card. Cards get wider, but the 2xl grid adds columns.
- [Sticky sidebar on short laptop screens] → The sidebar scrolls inside itself (`overflow-y-auto`) when it's taller than the window.
- [Layout regressions in the four themes] → Only token classes are used, and each page is checked in two themes at 390, 1024, 1440 and 1920px (task 4.2).

### 8. Reports PDF through the print window
Export PDF calls `window.print()`. A `PrintReport` component is portalled to `<body>` with class `print-report`. On screen it is `display: none`; under `@media print` everything else in `<body>` is hidden, the page is A4 with 14mm margins, and `print-color-adjust: exact` keeps the chart and grid colours. The heatmap renders with its entry animation off, so the printed page never catches it mid-animation.

*Alternative considered:* generating the PDF in the browser with jsPDF and html2canvas. It was rejected because it adds about 300KB, rasterises the text, and the print window already offers "Save as PDF" on every desktop and mobile browser.

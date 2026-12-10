# Implementation Plan: Expense & Budget Visualizer

## Overview

Build a single-page Glassmorphism expense tracker using HTML, CSS, and vanilla JavaScript. The plan follows the dependency order: file structure → HTML skeleton → CSS styling → JS state/storage → JS rendering → Chart.js init → event wiring → verification.

## Tasks

- [x] 1. Set up project file structure
  - [x] 1.1. Create `index.html` with correct `<!DOCTYPE html>`, `<meta charset>`, `<meta name="viewport">`, link to `css/style.css`, Chart.js CDN `<script>`, and deferred `<script src="js/app.js">`
    _Requirements: 6.2, 7.2_
  - [x] 1.2. Create empty `css/style.css`
    _Requirements: 6.2_
  - [x] 1.3. Create empty `js/app.js` with an IIFE wrapper
    _Requirements: 6.2_

- [x] 2. Build the HTML skeleton
  - [x] 2.1. Add `<header>` with Total Balance display (`<span id="total-balance">`)
    _Requirements: 3.1_
  - [x] 2.2. Add `.form-card` section containing the Input Form: Item Name text input, Amount number input, Category select (Food / Transport / Fun), submit button, and an empty `<p class="error">` placeholder
    _Requirements: 1.1_
  - [x] 2.3. Add `.list-card` section containing a `<ul id="transaction-list">` and an empty-state `<p id="empty-msg">`
    _Requirements: 2.1, 2.4_
  - [x] 2.4. Add `.chart-card` section containing `<canvas id="spending-chart">`
    _Requirements: 4.1_

- [x] 3. Implement CSS — Glassmorphism design
  - [x] 3.1. Add reset rules and a full-viewport gradient background on `body`
    _Requirements: 6.1_
  - [x] 3.2. Define the `.glass` utility class with `rgba` background, `backdrop-filter: blur(16px)`, border, border-radius, and box-shadow; apply to all three card sections
    _Requirements: 6.1_
  - [x] 3.3. Style the header balance display — large readable font, contrasting colour
    _Requirements: 6.4, 3.1_
  - [x] 3.4. Style form inputs, select, and button with glass-tinted backgrounds and hover/focus states; style `.error` as visible red text
    _Requirements: 1.1, 1.3, 6.4_
  - [x] 3.5. Style transaction list items as flex rows showing name, amount, category badge, and a delete button with hover highlight
    _Requirements: 2.2, 2.3_
  - [x] 3.6. Add responsive layout: single-column default; CSS Grid two-column layout at `min-width: 768px`
    _Requirements: 6.3_

- [x] 4. Implement JavaScript — state and storage
  - [x] 4.1. Declare the `transactions` array and implement `loadFromStorage()` with `try/catch` for corrupt or unavailable storage; show a one-time warning banner on failure
    _Requirements: 5.1, 5.3_
  - [x] 4.2. Implement `saveToStorage()` with `try/catch`
    _Requirements: 5.2, 5.3_
  - [x] 4.3. Implement `validateForm(name, amount, category)` returning an error string or `null`
    _Requirements: 1.3_
  - [x] 4.4. Implement `addTransaction(name, amount, category)` — generate a UUID, push to array, call `saveToStorage()`, call `render()`
    _Requirements: 1.2, 5.2_
  - [x] 4.5. Implement `deleteTransaction(id)` — filter array, call `saveToStorage()`, call `render()`
    _Requirements: 2.3, 5.2_

- [x] 5. Implement JavaScript — rendering
  - [x] 5.1. Implement `renderBalance()` — sum all amounts, format as currency, write to `#total-balance`
    _Requirements: 3.1, 3.2, 3.3_
  - [x] 5.2. Implement `renderList()` — rebuild `<ul>` DOM from `transactions`; show/hide `#empty-msg`; each `<li>` includes name, formatted amount, category, and a delete `<button data-id>`
    _Requirements: 2.1, 2.2, 2.4_
  - [x] 5.3. Implement `renderChart()` — compute per-category totals, update `chart.data.datasets[0].data`, call `chart.update()`; handle the zero-transactions empty state gracefully
    _Requirements: 4.1, 4.2, 4.3_
  - [x] 5.4. Implement `render()` calling `renderBalance()`, `renderList()`, `renderChart()` in sequence
    _Requirements: 3.2, 3.3, 4.2_

- [x] 6. Implement JavaScript — Chart.js initialisation
  - [x] 6.1. Implement `initChart()` — create a `new Chart(canvas, { type: 'pie', ... })` with Food / Transport / Fun labels and appropriate colours; store in a module-level variable
    _Requirements: 4.1, 4.4_

- [x] 7. Implement JavaScript — event wiring
  - [x] 7.1. Attach `submit` listener to the form: call `validateForm`, show/clear the `.error` message, call `addTransaction` on success, reset the form
    _Requirements: 1.2, 1.3, 1.4_
  - [x] 7.2. Attach a delegated `click` listener on `#transaction-list` to call `deleteTransaction(id)` when a delete button is clicked
    _Requirements: 2.3_
  - [x] 7.3. On `DOMContentLoaded`: call `loadFromStorage()`, `initChart()`, `render()`
    _Requirements: 5.1_

- [x] 8. Verification checkpoint
  - [x] 8.1. Open `index.html` in Chrome — add three transactions across different categories, verify list, balance, and chart update correctly
    _Requirements: 1.2, 2.1, 3.2, 4.2_
  - [x] 8.2. Attempt to submit with empty fields and with amount = 0 — verify error messages appear and nothing is added
    _Requirements: 1.3_
  - [x] 8.3. Delete a transaction — verify list, balance, and chart update
    _Requirements: 2.3, 3.3, 4.2_
  - [x] 8.4. Refresh the page — verify all transactions are restored from `localStorage`
    _Requirements: 5.1_
  - [x] 8.5. Resize viewport to 320 px — verify no horizontal overflow and layout is usable
    _Requirements: 6.3_

## Notes

Tasks within each wave (see dependency graph) are independent and can be worked in parallel. Complete each wave fully before starting the next.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "1.3"] },
    { "id": 1, "tasks": ["2.1", "2.2", "2.3", "2.4"] },
    { "id": 2, "tasks": ["3.1", "3.2", "3.3", "3.4", "3.5", "3.6"] },
    { "id": 3, "tasks": ["4.1", "4.2", "4.3", "4.4", "4.5"] },
    { "id": 4, "tasks": ["5.1", "5.2", "5.3", "5.4"] },
    { "id": 5, "tasks": ["6.1"] },
    { "id": 6, "tasks": ["7.1", "7.2", "7.3"] },
    { "id": 7, "tasks": ["8.1", "8.2", "8.3", "8.4", "8.5"] }
  ]
}
```

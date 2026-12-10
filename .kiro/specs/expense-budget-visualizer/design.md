# Design Document — Expense & Budget Visualizer

## Overview

A single-page web application delivered as three files:

```
index.html
css/style.css
js/app.js
```

Opening `index.html` in any modern browser is all that is required. Chart.js is loaded from a CDN. All state is kept in memory and mirrored to `localStorage` after every mutation.

### Key Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Framework | Vanilla JS | TC-1 constraint; keeps the dependency footprint to zero |
| Chart library | Chart.js 4 (CDN) | Requirement 4.4; well-known, zero-install |
| Persistence | `localStorage` | TC-2 constraint |
| Styling | Glassmorphism via pure CSS | NFR-3 / Requirement 6 |
| State model | Single source-of-truth array `transactions[]` | Simplifies rendering; one `render()` call refreshes every UI section |

---

## Architecture

```mermaid
flowchart TD
    subgraph Browser
        HTML[index.html]
        CSS[css/style.css]
        JS[js/app.js]
        LS[(localStorage)]
        CDN[Chart.js CDN]
    end

    HTML -->|links| CSS
    HTML -->|loads| CDN
    HTML -->|defers| JS
    JS -->|reads/writes| LS
    JS -->|renders| HTML
    CDN -->|Chart API| JS
```

The application has no routing, no module bundler, and no build step. `app.js` is a single script that:

1. Loads the saved transaction array from `localStorage` on `DOMContentLoaded`.
2. Attaches one `submit` listener to the form.
3. Calls a central `render()` function after every state mutation.

---

## Components and Interfaces

### HTML Structure (`index.html`)

```
<body>
  <div class="app-wrapper">           <!-- full-viewport gradient background -->
    <header>                          <!-- Total Balance display -->
    <main>
      <section class="form-card">     <!-- Input Form (glass panel) -->
      <section class="list-card">     <!-- Transaction List (glass panel) -->
      <section class="chart-card">    <!-- Pie Chart (glass panel) -->
    </main>
  </div>
</body>
```

### JavaScript Module (`js/app.js`)

All logic lives in one IIFE to avoid polluting the global scope.

#### Data Model

```js
// Single transaction object shape
{
  id: string,        // crypto.randomUUID() or Date.now().toString()
  name: string,      // item name
  amount: number,    // positive float
  category: 'Food' | 'Transport' | 'Fun'
}
```

#### State

```js
let transactions = [];   // in-memory array; always mirrors localStorage
```

#### Functions

| Function | Responsibility |
|----------|---------------|
| `loadFromStorage()` | Reads and parses `localStorage['ebv_transactions']`; handles corrupt data gracefully |
| `saveToStorage()` | Serialises `transactions` and writes to `localStorage` |
| `addTransaction(name, amount, category)` | Pushes a new object, calls `saveToStorage()`, then `render()` |
| `deleteTransaction(id)` | Filters the array, calls `saveToStorage()`, then `render()` |
| `validateForm(name, amount, category)` | Returns an error string or `null` |
| `renderBalance()` | Updates the Total Balance `<span>` |
| `renderList()` | Rebuilds the transaction list DOM |
| `renderChart()` | Calls `chart.data` mutation + `chart.update()` |
| `render()` | Calls `renderBalance()`, `renderList()`, `renderChart()` in sequence |
| `initChart()` | Creates the `Chart` instance once on page load |

#### Event Listeners

```js
formEl.addEventListener('submit', handleSubmit);
listEl.addEventListener('click', handleDelete);   // event delegation
```

### CSS Architecture (`css/style.css`)

| Layer | Description |
|-------|-------------|
| Reset / base | `box-sizing: border-box`, margin/padding zeroed |
| Background | Full-viewport gradient (purple → blue → teal) |
| `.glass` utility | `background: rgba(255,255,255,0.12)`, `backdrop-filter: blur(16px)`, `border: 1px solid rgba(255,255,255,0.25)`, `border-radius: 16px`, `box-shadow: 0 8px 32px rgba(0,0,0,0.25)` |
| Layout | CSS Grid on `<main>` — single column on mobile, two-column on ≥ 768 px |
| Typography | System font stack; white/light text; sufficient contrast |
| Form | Styled inputs with glass-tinted backgrounds; validation error class |
| List items | Flex row; hover highlight; delete button |
| Responsive | One `@media (min-width: 768px)` breakpoint |

---

## Data Models

### localStorage Schema

```json
{
  "ebv_transactions": "[{\"id\":\"...\",\"name\":\"...\",\"amount\":12.5,\"category\":\"Food\"}]"
}
```

One key, one JSON-stringified array. Written atomically after every mutation.

### Validation Rules

| Field | Rule |
|-------|------|
| Item Name | Non-empty string after trim |
| Amount | Parseable as a finite number **and** > 0 |
| Category | One of `Food`, `Transport`, `Fun` |

---

## Error Handling

| Scenario | Handling |
|----------|---------|
| Form submitted with empty field(s) | Inline `<p class="error">` shown; form not submitted (Req 1.3) |
| Amount ≤ 0 or non-numeric | Same inline error (Req 1.3) |
| `localStorage` unavailable | `try/catch` in `loadFromStorage` and `saveToStorage`; app starts with empty array and shows a one-time `<div class="warn">` banner (Req 5.3) |
| Corrupt `localStorage` data | `JSON.parse` inside `try/catch`; falls back to `[]` (Req 5.3) |

---

## Testing Strategy

No automated test framework is required (NFR-1). Manual verification covers:

- Adding a transaction with all valid fields → list updates, balance updates, chart updates.
- Attempting to add with a blank field or zero amount → error shown, nothing added.
- Deleting a transaction → list, balance, and chart refresh correctly.
- Refreshing the browser → all data restored from `localStorage`.
- Resizing viewport to 320 px wide → layout adapts without overflow.
- Opening in Chrome, Firefox, Edge, and Safari → all features work.

---

## Correctness Properties

This project is a CRUD/rendering application. The behaviors below are verified through manual integration checks and example-based tests; property-based testing is not applicable here because there are no algebraic invariants or non-trivial transformation laws to exploit across a large input space.

### Property 1: Balance equals sum of all transaction amounts

**Validates: Requirements 3.1, 3.2, 3.3**

For any sequence of add and delete operations, the displayed Total Balance must equal the arithmetic sum of the `amount` fields of all currently stored transactions.

_Test approach (example-based):_ Add three transactions with known amounts; assert the balance equals their sum. Delete one; assert the balance updates to the sum of the remaining two.

### Property 2: Chart segments reflect per-category totals

**Validates: Requirements 4.1, 4.2**

For any state of the transaction list, the value of each pie segment must equal the sum of transaction amounts in that category, and the three segment values must sum to the Total Balance.

_Test approach (example-based):_ Add two Food and one Transport transaction; inspect `chart.data.datasets[0].data` and assert the Food slice equals the sum of the two Food amounts and Transport equals the remaining amount.

### Property 3: LocalStorage round-trip preserves all transaction fields

**Validates: Requirements 5.1, 5.2**

After serialising the transaction array to `localStorage` and immediately deserialising it, every transaction must have the same `id`, `name`, `amount`, and `category` as before.

_Test approach (example-based):_ Call `saveToStorage()` then `loadFromStorage()`; deep-compare the resulting array to the original.

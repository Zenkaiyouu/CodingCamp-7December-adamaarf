# Requirements Document

## Introduction

The Expense & Budget Visualizer is a client-side web application that allows users to log personal expenses, view a running total balance, and understand spending distribution through an interactive pie chart. The application is built with HTML, CSS, and vanilla JavaScript, uses the browser's Local Storage API for persistence, and employs a Glassmorphism visual design. No backend server or build tooling is required.

## Glossary

| Term | Definition |
|------|-----------|
| **Transaction** | A single expense entry composed of an item name, a monetary amount, and a category. |
| **Category** | One of three fixed spending buckets: Food, Transport, or Fun. |
| **Total Balance** | The sum of all transaction amounts currently stored. |
| **Pie Chart** | A circular chart that shows the proportional spending for each category relative to the total. |
| **Local Storage** | The browser's `localStorage` Web API used to persist transaction data between page reloads. |
| **Glassmorphism** | A UI design style using frosted-glass effects: semi-transparent surfaces, background blur, subtle borders, and layered depth. |
| **Input Form** | The on-screen form through which the user creates new transactions. |
| **Transaction List** | The scrollable area that displays all stored transactions. |
| **App** | The Expense & Budget Visualizer single-page web application as a whole. |

---

## Requirements

### Requirement 1: Input Form

**User Story:** As a user, I want to fill in a form with an item name, amount, and category so that I can record a new expense quickly.

#### Acceptance Criteria

1.1 THE App SHALL render an input form containing exactly three fields: Item Name (text), Amount (numeric), and Category (a select control with options Food, Transport, and Fun).

1.2 WHEN the user submits the form with all three fields filled, THE App SHALL add a new Transaction to the Transaction List and persist it to Local Storage.

1.3 WHEN the user submits the form with one or more fields empty or the Amount field containing a non-positive value, THE App SHALL display an inline validation error message and SHALL NOT add a Transaction.

1.4 WHEN a Transaction is successfully added, THE App SHALL clear all input fields so the form is ready for the next entry.

---

### Requirement 2: Transaction List

**User Story:** As a user, I want to see all my recorded expenses in a scrollable list so that I can review what I have logged.

#### Acceptance Criteria

2.1 THE App SHALL display a scrollable Transaction List that shows every stored Transaction.

2.2 THE App SHALL render each Transaction with its Item Name, Amount (formatted as a currency value), and Category.

2.3 WHEN the user clicks the delete control on a Transaction, THE App SHALL remove that Transaction from the Transaction List and from Local Storage.

2.4 WHEN no Transactions exist, THE App SHALL display a placeholder message indicating the list is empty.

---

### Requirement 3: Total Balance

**User Story:** As a user, I want to see my total spending displayed prominently so that I always know how much I have spent in total.

#### Acceptance Criteria

3.1 THE App SHALL display the Total Balance at the top of the page, formatted as a currency value.

3.2 WHEN a Transaction is added, THE App SHALL automatically recalculate and update the displayed Total Balance without requiring a page reload.

3.3 WHEN a Transaction is deleted, THE App SHALL automatically recalculate and update the displayed Total Balance without requiring a page reload.

---

### Requirement 4: Pie Chart

**User Story:** As a user, I want a pie chart that shows how my spending is split across categories so that I can visualize where my money goes.

#### Acceptance Criteria

4.1 THE App SHALL render a Pie Chart that shows one segment per Category (Food, Transport, Fun), sized proportionally to each Category's share of the Total Balance.

4.2 WHEN a Transaction is added or deleted, THE App SHALL automatically update the Pie Chart to reflect the new spending distribution.

4.3 WHEN no Transactions exist, THE App SHALL display the Pie Chart in a neutral empty state (e.g., equal or empty segments) rather than throwing an error.

4.4 THE App SHALL use Chart.js (loaded via CDN) to render the Pie Chart.

---

### Requirement 5: Data Persistence

**User Story:** As a user, I want my transactions to be saved between sessions so that I do not lose my data when I close or refresh the browser.

#### Acceptance Criteria

5.1 WHEN the App loads, THE App SHALL read all stored Transactions from Local Storage and restore the Transaction List, Total Balance, and Pie Chart to reflect that data.

5.2 WHEN a Transaction is added or deleted, THE App SHALL immediately write the updated Transaction array to Local Storage.

5.3 IF Local Storage is unavailable or contains corrupt data, THEN THE App SHALL start with an empty Transaction List and SHALL display a non-blocking warning to the user.

---

### Requirement 6: Visual Design (Glassmorphism)

**User Story:** As a user, I want the app to look modern and polished so that the experience is visually appealing.

#### Acceptance Criteria

6.1 THE App SHALL apply a Glassmorphism aesthetic to all primary UI panels using semi-transparent backgrounds, `backdrop-filter: blur`, and subtle border/shadow treatments.

6.2 THE App SHALL use exactly one CSS file located at `css/style.css` and exactly one JavaScript file located at `js/app.js`.

6.3 THE App SHALL be responsive and render correctly on viewport widths from 320 px to 1920 px.

6.4 THE App SHALL use readable typography with sufficient contrast ratios to remain legible against the blurred glass backgrounds.

---

### Requirement 7: Browser Compatibility & Performance

**User Story:** As a user running a modern browser, I want the app to load quickly and respond without lag so that the experience feels smooth.

#### Acceptance Criteria

7.1 THE App SHALL function correctly in the latest stable releases of Chrome, Firefox, Edge, and Safari.

7.2 THE App SHALL load and become interactive without a build step — opening `index.html` directly in a browser SHALL be sufficient.

7.3 WHEN the user adds or deletes a Transaction, THE App SHALL update the Transaction List, Total Balance, and Pie Chart with no perceptible delay (target ≤ 100 ms on a modern desktop).

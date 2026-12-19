# 💰 Income & Expense Tracker

A responsive, browser-based income and expense tracker built with **HTML, CSS and vanilla JavaScript only** (no frameworks). Record money coming in and going out, and watch your balance update instantly.

**🔗 Live demo:** https://YOUR-USERNAME.github.io/income-expense-tracker/
**📦 Repository:** https://github.com/YOUR-USERNAME/income-expense-tracker

> Milestone Project 1 — checkpoint after HTML, CSS & JavaScript.

## Screenshots

| Desktop (light) | Desktop (dark) |
| --- | --- |
| ![Desktop light](screenshots/desktop-light.png) | ![Desktop dark](screenshots/desktop-dark.png) |

| Tablet | Mobile |
| --- | --- |
| ![Tablet](screenshots/tablet.png) | ![Mobile](screenshots/mobile.png) |

| Empty state | Form validation |
| --- | --- |
| ![Empty state](screenshots/empty-state.png) | ![Validation](screenshots/validation.png) |

## Features

**Core**
- Add a transaction: description, amount, type (income/expense), category and date
- Summary cards: Total Income, Total Expenses and Balance, updated instantly
- Transaction list with income (green) and expenses (red) clearly distinct
- Delete a transaction (with confirmation); summary updates automatically
- Form validation: no empty fields, amount must be a positive number, clear inline error messages
- Friendly empty state when there are no transactions
- **Data persists** in `localStorage`
- **Edit** an existing transaction
- **Filter** the list by type and category

**Stretch (bonus)**
- 🌙 Dark / light mode (remembers your choice, respects system preference)
- 📊 Spending-by-category bar chart built with plain CSS
- ⬇ Export transactions as CSV
- 💱 Balance converted to USD / EUR / GBP / JPY using the free [Frankfurter API](https://frankfurter.dev) (`fetch` + `async/await`)

## Tech & concepts used

| Area | What I used |
| --- | --- |
| HTML | Semantic tags (`header`, `main`, `section`, `form`, `footer`), a `<label>` for every input, `fieldset`/`legend`, `aria-live`, `role="alert"` |
| CSS | Custom properties (design tokens), Flexbox + Grid, mobile-first media queries at 600px and 960px, hover & `:focus-visible` states |
| JavaScript | `const`/`let`, arrow functions, template literals, destructuring, spread, optional chaining (`?.`/`??`), `map`/`filter`/`reduce`, `async/await`, `localStorage` |

## Responsive breakpoints

| Device | Width | Layout |
| --- | --- | --- |
| Mobile | < 600px | Single column, stacked cards |
| Tablet | 600px+ | Three summary cards in a row |
| Desktop | 960px+ | Form and list side by side |

## Project structure

```
income-expense-tracker/
├── index.html      # page structure
├── style.css       # styles, themes, responsive rules
├── script.js       # app logic
├── screenshots/    # images used in this README
├── README.md
└── .gitignore
```

## Run locally

No build step needed.

```bash
git clone https://github.com/YOUR-USERNAME/income-expense-tracker.git
cd income-expense-tracker
# open index.html in your browser, or use VS Code's Live Server extension
```

## How AI helped

As required by the assignment, AI tools (Claude) were used for **[edit this to reflect what really happened]**:
- Generating the initial project scaffold and ideas for the feature set
- Suggesting the `textContent` approach to avoid HTML injection in transaction descriptions
- Help with debugging and explaining the Frankfurter API response format

I have read and understood every line of code in this project and can explain it.

## Author

**YOUR NAME** — [GitHub profile](https://github.com/YOUR-USERNAME)

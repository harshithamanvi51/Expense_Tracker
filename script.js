'use strict';

/* ==========================================================
   Income & Expense Tracker
   Sections: state & storage · helpers · validation · rendering
             · event handlers · stretch features · init
   ========================================================== */

const STORAGE_KEY = 'ie-tracker-transactions';
const THEME_KEY = 'ie-tracker-theme';

// ---------- State ----------
let transactions = loadTransactions();

// ---------- DOM references ----------
const $ = (selector) => document.querySelector(selector);

const form = $('#transaction-form');
const fields = {
  description: $('#description'),
  amount: $('#amount'),
  category: $('#category'),
  date: $('#date'),
};
const editIdInput = $('#edit-id');
const submitBtn = $('#submit-btn');
const cancelEditBtn = $('#cancel-edit');
const listEl = $('#transaction-list');
const emptyState = $('#empty-state');
const filterType = $('#filter-type');
const filterCategory = $('#filter-category');

// ---------- Storage ----------
function loadTransactions() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? [];
  } catch {
    return []; // corrupted data → start fresh
  }
}

const saveTransactions = () =>
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));

// ---------- Helpers ----------
const formatMoney = (value) =>
  `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const todayISO = () => new Date().toISOString().split('T')[0];

const formatDate = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });

const getSelectedType = () => form.elements.type.value;

// Sum amounts of a given type using reduce
const sumByType = (type) =>
  transactions
    .filter((t) => t.type === type)
    .reduce((total, { amount }) => total + amount, 0);

// ---------- Validation ----------
function showError(name, message) {
  $(`#${name}-error`).textContent = message;
  fields[name].classList.toggle('invalid', Boolean(message));
}

function validateForm() {
  const description = fields.description.value.trim();
  const amount = Number(fields.amount.value);
  const { category, date } = fields;
  let valid = true;

  const rules = {
    description: description ? '' : 'Please enter a description.',
    amount:
      fields.amount.value === '' ? 'Please enter an amount.'
      : !Number.isFinite(amount) || amount <= 0 ? 'Amount must be a positive number.'
      : '',
    category: category.value ? '' : 'Please choose a category.',
    date: date.value ? '' : 'Please pick a date.',
  };

  Object.entries(rules).forEach(([name, message]) => {
    showError(name, message);
    if (message) valid = false;
  });

  return valid;
}

function clearErrors() {
  Object.keys(fields).forEach((name) => showError(name, ''));
}

// ---------- Rendering ----------
function renderSummary() {
  const income = sumByType('income');
  const expense = sumByType('expense');
  $('#total-income').textContent = formatMoney(income);
  $('#total-expense').textContent = formatMoney(expense);
  $('#balance').textContent = formatMoney(income - expense);
  updateConvertedBalance();
}

function getFilteredTransactions() {
  const type = filterType.value;
  const category = filterCategory.value;
  return transactions
    .filter((t) => type === 'all' || t.type === type)
    .filter((t) => category === 'all' || t.category === category)
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id); // newest first
}

function createTransactionItem({ id, description, amount, type, category, date }) {
  const li = document.createElement('li');
  li.className = `transaction ${type}`;

  const info = document.createElement('div');
  const title = document.createElement('p');
  title.className = 'tx-title';
  title.textContent = description; // textContent prevents HTML injection
  const meta = document.createElement('p');
  meta.className = 'tx-meta';
  meta.textContent = `${category} · ${formatDate(date)}`;
  info.append(title, meta);

  const amountEl = document.createElement('span');
  amountEl.className = 'tx-amount';
  amountEl.textContent = `${type === 'income' ? '+' : '−'}${formatMoney(amount)}`;

  const actions = document.createElement('div');
  actions.className = 'tx-actions';
  actions.append(
    createActionButton('Edit', 'btn btn-ghost btn-small', () => startEdit(id), description),
    createActionButton('Delete', 'btn btn-danger btn-small', () => deleteTransaction(id), description),
  );

  li.append(info, amountEl, actions);
  return li;
}

function createActionButton(label, className, onClick, description) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = className;
  btn.textContent = label;
  btn.setAttribute('aria-label', `${label} ${description}`);
  btn.addEventListener('click', onClick);
  return btn;
}

function renderList() {
  const visible = getFilteredTransactions();
  listEl.replaceChildren(...visible.map(createTransactionItem));

  const nothingAtAll = transactions.length === 0;
  emptyState.hidden = visible.length > 0;
  emptyState.textContent = nothingAtAll
    ? '🪙 No transactions yet. Add your first income or expense using the form.'
    : '🔍 No transactions match the selected filters.';
}

function renderCategoryFilter() {
  const current = filterCategory.value;
  const categories = [...new Set(transactions.map((t) => t.category))].sort();
  filterCategory.replaceChildren(
    new Option('All categories', 'all'),
    ...categories.map((c) => new Option(c, c)),
  );
  filterCategory.value = categories.includes(current) ? current : 'all';
}

function renderCategoryChart() {
  const chart = $('#category-chart');
  const totals = transactions
    .filter((t) => t.type === 'expense')
    .reduce((acc, { category, amount }) => {
      acc[category] = (acc[category] ?? 0) + amount;
      return acc;
    }, {});

  const entries = Object.entries(totals).sort(([, a], [, b]) => b - a);
  $('#chart-empty').hidden = entries.length > 0;

  const max = entries.length ? entries[0][1] : 0;
  chart.replaceChildren(
    ...entries.map(([category, total]) => {
      const row = document.createElement('li');
      row.className = 'bar-row';
      row.innerHTML = `
        <span class="bar-label"></span>
        <span class="bar-track"><span class="bar-fill"></span></span>
        <span class="bar-value"></span>`;
      row.querySelector('.bar-label').textContent = category;
      row.querySelector('.bar-fill').style.width = `${(total / max) * 100}%`;
      row.querySelector('.bar-value').textContent = formatMoney(total);
      return row;
    }),
  );
}

function renderAll() {
  renderSummary();
  renderCategoryFilter();
  renderList();
  renderCategoryChart();
}

// ---------- Actions ----------
function addTransaction(data) {
  transactions.push({ id: Date.now(), ...data });
}

function updateTransaction(id, data) {
  transactions = transactions.map((t) => (t.id === id ? { ...t, ...data } : t));
}

function deleteTransaction(id) {
  const target = transactions.find((t) => t.id === id);
  if (!target || !confirm(`Delete "${target.description}"?`)) return;
  transactions = transactions.filter((t) => t.id !== id);
  if (Number(editIdInput.value) === id) resetForm();
  saveTransactions();
  renderAll();
}

function startEdit(id) {
  const { description, amount, type, category, date } = transactions.find((t) => t.id === id);
  fields.description.value = description;
  fields.amount.value = amount;
  form.elements.type.value = type;
  fields.category.value = category;
  fields.date.value = date;
  editIdInput.value = id;
  submitBtn.textContent = 'Save changes';
  cancelEditBtn.hidden = false;
  clearErrors();
  fields.description.focus();
  form.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function resetForm() {
  form.reset();
  editIdInput.value = '';
  fields.date.value = todayISO();
  submitBtn.textContent = 'Add transaction';
  cancelEditBtn.hidden = true;
  clearErrors();
}

// ---------- Event handlers ----------
form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!validateForm()) return;

  const data = {
    description: fields.description.value.trim(),
    amount: Math.round(Number(fields.amount.value) * 100) / 100,
    type: getSelectedType(),
    category: fields.category.value,
    date: fields.date.value,
  };

  if (editIdInput.value) updateTransaction(Number(editIdInput.value), data);
  else addTransaction(data);

  saveTransactions();
  resetForm();
  renderAll();
});

cancelEditBtn.addEventListener('click', resetForm);
[filterType, filterCategory].forEach((el) => el.addEventListener('change', renderList));

// Clear an error as soon as the user starts fixing the field
Object.keys(fields).forEach((name) =>
  fields[name].addEventListener('input', () => showError(name, '')));

// ---------- Stretch: dark / light mode ----------
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const isDark = theme === 'dark';
  $('#theme-toggle').setAttribute('aria-pressed', String(isDark));
  $('#theme-toggle span[aria-hidden]').textContent = isDark ? '☀️' : '🌙';
  $('#theme-label').textContent = isDark ? 'Light mode' : 'Dark mode';
}

function initTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(saved ?? (prefersDark ? 'dark' : 'light'));
}

$('#theme-toggle').addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem(THEME_KEY, next);
  applyTheme(next);
});

// ---------- Stretch: export CSV ----------
function exportCSV() {
  if (!transactions.length) {
    alert('There are no transactions to export yet.');
    return;
  }
  const escapeCell = (value) => `"${String(value).replaceAll('"', '""')}"`;
  const header = ['Date', 'Description', 'Type', 'Category', 'Amount'];
  const rows = [...transactions]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map(({ date, description, type, category, amount }) =>
      [date, description, type, category, amount].map(escapeCell).join(','));

  const blob = new Blob([[header.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = Object.assign(document.createElement('a'), { href: url, download: 'transactions.csv' });
  link.click();
  URL.revokeObjectURL(url);
}

$('#export-csv').addEventListener('click', exportCSV);

// ---------- Stretch: currency conversion (fetch + async/await) ----------
const currencySelect = $('#currency-select');
const convertedEl = $('#converted-balance');
const rateCache = {}; // avoid re-fetching the same currency

async function getRate(currency) {
  if (rateCache[currency]) return rateCache[currency];
  const response = await fetch(`https://api.frankfurter.dev/v1/latest?base=INR&symbols=${currency}`);
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  const data = await response.json();
  rateCache[currency] = data.rates[currency];
  return rateCache[currency];
}

async function updateConvertedBalance() {
  const currency = currencySelect.value;
  if (!currency) {
    convertedEl.textContent = '';
    return;
  }
  convertedEl.textContent = 'Fetching rate…';
  try {
    const rate = await getRate(currency);
    const balance = sumByType('income') - sumByType('expense');
    convertedEl.textContent = `≈ ${(balance * rate).toLocaleString('en-US', {
      style: 'currency', currency,
    })}`;
  } catch (error) {
    convertedEl.textContent = 'Could not fetch the exchange rate. Check your connection.';
    console.error(error);
  }
}

currencySelect.addEventListener('change', updateConvertedBalance);

// ---------- Init ----------
initTheme();
resetForm();
renderAll();

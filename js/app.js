(function () {
  'use strict';

  const STORAGE_KEY = 'ebv_transactions';
  let transactions = [];
  let chart;

  function loadFromStorage() {
    try {
      const raw = localStorage[STORAGE_KEY];
      if (raw === undefined) {
        transactions = [];
        return;
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        throw new Error('Stored data is not an array');
      }
      transactions = parsed;
    } catch (_err) {
      transactions = [];
      if (!document.querySelector('.warn')) {
        const banner = document.createElement('div');
        banner.className = 'warn';
        banner.textContent = 'Storage unavailable — changes will not persist.';
        document.body.insertBefore(banner, document.body.firstChild);
      }
    }
  }

  function validateForm(name, amount, category) {
    if (name.trim() === '') {
      return 'Item name is required.';
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      return 'Amount must be a positive number.';
    }
    if (category !== 'Food' && category !== 'Transport' && category !== 'Fun') {
      return 'Please select a valid category.';
    }
    return null;
  }

  function saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    } catch (e) {
      // silently fail if localStorage is unavailable
    }
  }

  function deleteTransaction(id) {
    transactions = transactions.filter(t => t.id !== id);
    saveToStorage();
    render();
  }

  // Requirements 1.2, 5.2
  function addTransaction(name, amount, category) {
    const id = (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function')
      ? crypto.randomUUID()
      : Date.now().toString();

    const transaction = {
      id,
      name,
      amount: parseFloat(amount),
      category
    };

    transactions.push(transaction);
    saveToStorage();
    render();
  }

  // Requirements 3.1, 3.2, 3.3
  function renderBalance() {
    const total = transactions.reduce((sum, t) => sum + t.amount, 0);
    const formatted = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(total);
    document.getElementById('total-balance').textContent = formatted;
  }

  // Requirements: 2.1, 2.2, 2.4
  function renderList() {
    const ul = document.getElementById('transaction-list');
    const emptyMsg = document.getElementById('empty-msg');

    ul.innerHTML = '';

    if (transactions.length === 0) {
      emptyMsg.style.display = '';
      return;
    }

    emptyMsg.style.display = 'none';

    transactions.forEach(function (t) {
      const li = document.createElement('li');

      const nameSpan = document.createElement('span');
      nameSpan.className = 'transaction-name';
      nameSpan.textContent = t.name;

      const amountSpan = document.createElement('span');
      amountSpan.className = 'transaction-amount';
      amountSpan.textContent = t.amount.toLocaleString('en-US', {
        style: 'currency',
        currency: 'USD'
      });

      const badgeSpan = document.createElement('span');
      badgeSpan.className = 'category-badge category-badge--' + t.category.toLowerCase();
      badgeSpan.textContent = t.category;

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'delete-btn';
      deleteBtn.dataset.id = t.id;
      deleteBtn.textContent = '✕';

      li.appendChild(nameSpan);
      li.appendChild(amountSpan);
      li.appendChild(badgeSpan);
      li.appendChild(deleteBtn);

      ul.appendChild(li);
    });
  }

  // Requirements 4.1, 4.4
  function initChart() {
    const canvas = document.getElementById('spending-chart');
    const ctx = canvas.getContext('2d');
    chart = new Chart(ctx, {
      type: 'pie',
      data: {
        labels: ['Food', 'Transport', 'Fun'],
        datasets: [{
          data: [0, 0, 0],
          backgroundColor: ['#4ade80', '#60a5fa', '#f97316'],
          borderColor: 'rgba(255,255,255,0.3)',
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            labels: { color: '#ffffff' }
          }
        }
      }
    });
  }

  // Requirements 4.1, 4.2, 4.3
  function renderChart() {
    const totals = { Food: 0, Transport: 0, Fun: 0 };
    transactions.forEach(t => { totals[t.category] += t.amount; });

    if (typeof chart !== 'undefined') {
      chart.data.datasets[0].data = [totals.Food, totals.Transport, totals.Fun];
      chart.update();
    }
  }

  // Requirements 3.2, 3.3, 4.2
  function render() {
    renderBalance();
    renderList();
    renderChart();
  }

  // Requirements 1.2, 1.3, 1.4
  function handleSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('item-name').value;
    const amount = parseFloat(document.getElementById('amount').value);
    const category = document.getElementById('category').value;
    const errorEl = document.querySelector('.error');

    const error = validateForm(name, amount, category);
    if (error) {
      errorEl.textContent = error;
      return;
    }
    errorEl.textContent = '';
    addTransaction(name, amount, category);
    e.target.reset();
  }

  // Requirements: 2.3
  function handleDelete(e) {
    if (e.target.classList.contains('delete-btn')) {
      const id = e.target.dataset.id;
      deleteTransaction(id);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    loadFromStorage();
    initChart();
    render();

    // Wire up event listeners
    document.getElementById('expense-form').addEventListener('submit', handleSubmit);
    document.getElementById('transaction-list').addEventListener('click', handleDelete);
  });

})();

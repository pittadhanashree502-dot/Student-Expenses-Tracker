/* ==========================================================================
   Student Expense Tracker — Application Logic
   Pure Vanilla JavaScript with localStorage persistence & Canvas Charts
   ========================================================================== */

(() => {
  'use strict';

  // Constants & Configuration
  const STORAGE_KEYS = {
    EXPENSES: 'student_expense_tracker_expenses',
    BUDGET: 'student_expense_tracker_budget',
    INITIALIZED: 'student_expense_tracker_initialized',
  };

  const CATEGORIES = ['Food', 'Travel', 'Shopping', 'Education', 'Entertainment', 'Other'];

  const CATEGORY_COLORS = {
    Food: '#7C3AED',          // Vibrant Purple
    Travel: '#3B82F6',        // Royal Blue
    Shopping: '#EC4899',      // Berry Pink
    Education: '#1E3A8A',     // Deep Navy
    Entertainment: '#A855F7', // Light Purple
    Other: '#64748B',         // Slate
  };

  const DEFAULT_MONTHLY_BUDGET = 800;

  const VIEW_META = {
    dashboard: {
      title: 'Dashboard',
      subtitle: 'Overview of your student spending & monthly budget',
    },
    'add-expense': {
      title: 'Add Expense',
      subtitle: 'Record a new daily expense with instant validation',
    },
    history: {
      title: 'Expense History',
      subtitle: 'Search, filter, and manage all recorded transactions',
    },
    budget: {
      title: 'Budget Management',
      subtitle: 'Configure your monthly limit and monitor progress',
    },
    reports: {
      title: 'Reports',
      subtitle: 'Category-wise charts and monthly spending summaries',
    },
  };

  // Application State
  const state = {
    expenses: [],
    monthlyBudget: DEFAULT_MONTHLY_BUDGET,
    activeView: 'dashboard',
    dashScope: 'month',
    reportScope: 'all',
    filters: {
      search: '',
      category: 'All',
      sort: 'date-desc',
    },
  };

  // Chart Hit Regions for Interactive Hover Tooltips
  const chartHitTargets = new Map();

  // DOM Element References
  const dom = {};

  function cacheDom() {
    dom.sidebar = document.getElementById('sidebar');
    dom.sidebarBackdrop = document.getElementById('sidebar-backdrop');
    dom.sidebarOpenBtn = document.getElementById('sidebar-open-btn');
    dom.sidebarCloseBtn = document.getElementById('sidebar-close-btn');
    dom.navItems = document.querySelectorAll('.nav-item[data-nav]');
    dom.navTriggers = document.querySelectorAll('[data-nav]');
    dom.views = document.querySelectorAll('.view');

    dom.pageTitle = document.getElementById('page-title');
    dom.pageSubtitle = document.getElementById('page-subtitle');
    dom.currentMonthPill = document.getElementById('current-month-pill');
    dom.headerAddBtn = document.getElementById('header-add-btn');

    // Sidebar Budget Mini-Meter
    dom.sidebarBudgetPct = document.getElementById('sidebar-budget-pct');
    dom.sidebarProgressFill = document.getElementById('sidebar-progress-fill');
    dom.sidebarBudgetNote = document.getElementById('sidebar-budget-note');

    // Dashboard Elements
    dom.welcomeGreeting = document.getElementById('welcome-greeting');
    dom.welcomeSummary = document.getElementById('welcome-summary');
    dom.kpiTotalExpenses = document.getElementById('kpi-total-expenses');
    dom.kpiMonthlyExpenses = document.getElementById('kpi-monthly-expenses');
    dom.kpiMonthLabel = document.getElementById('kpi-month-label');
    dom.kpiTotalTransactions = document.getElementById('kpi-total-transactions');
    dom.kpiMonthlyCount = document.getElementById('kpi-monthly-count');
    dom.kpiRemainingBudget = document.getElementById('kpi-remaining-budget');
    dom.kpiBudgetMeta = document.getElementById('kpi-budget-meta');
    dom.kpiBudgetIcon = document.getElementById('kpi-budget-icon');

    dom.dashScopeBtns = document.querySelectorAll('[data-dash-scope]');
    dom.dashCategoryChart = document.getElementById('dash-category-chart');
    dom.dashDonutTotal = document.getElementById('dash-donut-total');
    dom.dashCategoryLegend = document.getElementById('dash-category-legend');

    dom.dashBudgetSpent = document.getElementById('dash-budget-spent');
    dom.dashBudgetLimit = document.getElementById('dash-budget-limit');
    dom.dashBudgetBar = document.getElementById('dash-budget-bar');
    dom.dashBudgetBadge = document.getElementById('dash-budget-badge');
    dom.dashBudgetPercent = document.getElementById('dash-budget-percent');
    dom.dashTopCategory = document.getElementById('dash-top-category');
    dom.recentExpensesTbody = document.getElementById('recent-expenses-tbody');

    // Add Expense Elements
    dom.addExpenseForm = document.getElementById('add-expense-form');
    dom.expenseAmount = document.getElementById('expense-amount');
    dom.expenseDate = document.getElementById('expense-date');
    dom.expenseCategory = document.getElementById('expense-category');
    dom.expenseDescription = document.getElementById('expense-description');
    dom.descCharCount = document.getElementById('desc-char-count');
    dom.catQuickPicks = document.querySelectorAll('[data-cat-pick]');
    dom.resetExpenseFormBtn = document.getElementById('reset-expense-form-btn');
    dom.formSuccessBanner = document.getElementById('form-success-banner');
    dom.formSuccessText = document.getElementById('form-success-text');
    dom.errorAmount = document.getElementById('error-amount');
    dom.errorDate = document.getElementById('error-date');
    dom.errorCategory = document.getElementById('error-category');
    dom.errorDescription = document.getElementById('error-description');
    dom.addViewSpent = document.getElementById('add-view-spent');
    dom.addViewRemaining = document.getElementById('add-view-remaining');
    dom.addViewRecentList = document.getElementById('add-view-recent-list');

    // History Elements
    dom.historySearch = document.getElementById('history-search');
    dom.historyCategoryFilter = document.getElementById('history-category-filter');
    dom.historySort = document.getElementById('history-sort');
    dom.historyCountLabel = document.getElementById('history-count-label');
    dom.historyFilteredTotal = document.getElementById('history-filtered-total');
    dom.historyExpensesTbody = document.getElementById('history-expenses-tbody');
    dom.historyEmptyState = document.getElementById('history-empty-state');
    dom.emptyStateTitle = document.getElementById('empty-state-title');
    dom.emptyStateDesc = document.getElementById('empty-state-desc');
    dom.resetFiltersBtn = document.getElementById('reset-filters-btn');
    dom.clearAllBtn = document.getElementById('clear-all-btn');
    dom.restoreSampleBtn = document.getElementById('restore-sample-btn');

    // Budget Elements
    dom.budgetForm = document.getElementById('budget-form');
    dom.monthlyBudgetInput = document.getElementById('monthly-budget-input');
    dom.errorBudget = document.getElementById('error-budget');
    dom.budgetSuccessBanner = document.getElementById('budget-success-banner');
    dom.budgetSuccessText = document.getElementById('budget-success-text');
    dom.budgetPresetChips = document.querySelectorAll('[data-budget-preset]');
    dom.budgetMonthSubtitle = document.getElementById('budget-month-subtitle');
    dom.budgetViewBadge = document.getElementById('budget-view-badge');
    dom.budgetViewLimit = document.getElementById('budget-view-limit');
    dom.budgetViewSpent = document.getElementById('budget-view-spent');
    dom.budgetViewRemaining = document.getElementById('budget-view-remaining');
    dom.budgetViewPercent = document.getElementById('budget-view-percent');
    dom.budgetViewBar = document.getElementById('budget-view-bar');
    dom.budgetGuidanceText = document.getElementById('budget-guidance-text');
    dom.budgetCategoryBreakdown = document.getElementById('budget-category-breakdown');

    // Reports Elements
    dom.reportScopeBtns = document.querySelectorAll('[data-report-scope]');
    dom.reportDonutSubtitle = document.getElementById('report-donut-subtitle');
    dom.reportCategoryDonut = document.getElementById('report-category-donut');
    dom.reportDonutTotal = document.getElementById('report-donut-total');
    dom.reportCategoryLegend = document.getElementById('report-category-legend');
    dom.reportCategoryBar = document.getElementById('report-category-bar');
    dom.reportMonthlyChart = document.getElementById('report-monthly-chart');
    dom.reportBudgetRef = document.getElementById('report-budget-ref');
    dom.monthlySummaryTbody = document.getElementById('monthly-summary-tbody');

    // Modal & Feedback
    dom.confirmModal = document.getElementById('confirm-modal');
    dom.confirmCancelBtn = document.getElementById('confirm-cancel-btn');
    dom.confirmProceedBtn = document.getElementById('confirm-proceed-btn');
    dom.chartTooltip = document.getElementById('chart-tooltip');
    dom.toastContainer = document.getElementById('toast-container');
  }

  // =========================================================================
  // Utility & Formatting Helpers
  // =========================================================================

  function formatCurrency(value) {
    const num = Number(value) || 0;
    const abs = Math.abs(num);
    const formatted = abs.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return num < 0 ? `-$${formatted}` : `$${formatted}`;
  }

  function toISODateString(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function getCurrentMonthKey() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}`;
  }

  function formatMonthLabel(monthKey) {
    const [yearStr, monthStr] = monthKey.split('-');
    const year = Number(yearStr);
    const monthIndex = Number(monthStr) - 1;
    const date = new Date(year, monthIndex, 1);
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }

  function formatShortMonth(monthKey) {
    const [yearStr, monthStr] = monthKey.split('-');
    const date = new Date(Number(yearStr), Number(monthStr) - 1, 1);
    return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
  }

  function formatDisplayDate(dateStr) {
    if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr || '';
    const [y, m, d] = dateStr.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = String(str);
    return div.innerHTML;
  }

  function generateId() {
    return `exp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function getOffsetMonthDate(monthsBack, dayOfMonth) {
    const now = new Date();
    const target = new Date(now.getFullYear(), now.getMonth() - monthsBack, 1);
    const maxDays = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
    const safeDay = Math.min(dayOfMonth, maxDays);
    target.setDate(safeDay);
    return toISODateString(target);
  }

  // =========================================================================
  // Sample Data & LocalStorage Persistence
  // =========================================================================

  function createSampleExpenses() {
    const now = new Date();
    const todayDay = now.getDate();
    const safeCurrentDay = (preferred) => Math.min(preferred, todayDay);

    return [
      {
        id: 'sample_1',
        amount: 14.5,
        category: 'Food',
        description: 'Campus cafeteria lunch & iced coffee',
        date: getOffsetMonthDate(0, safeCurrentDay(12)),
      },
      {
        id: 'sample_2',
        amount: 68.0,
        category: 'Education',
        description: 'Algorithms & Data Structures textbook',
        date: getOffsetMonthDate(0, safeCurrentDay(10)),
      },
      {
        id: 'sample_3',
        amount: 32.0,
        category: 'Travel',
        description: 'Monthly student metro transit pass',
        date: getOffsetMonthDate(0, safeCurrentDay(7)),
      },
      {
        id: 'sample_4',
        amount: 45.75,
        category: 'Shopping',
        description: 'USB-C hub and notebook supplies',
        date: getOffsetMonthDate(0, safeCurrentDay(5)),
      },
      {
        id: 'sample_5',
        amount: 18.5,
        category: 'Entertainment',
        description: 'Weekend cinema ticket with study group',
        date: getOffsetMonthDate(0, safeCurrentDay(3)),
      },
      {
        id: 'sample_6',
        amount: 24.25,
        category: 'Food',
        description: 'Grocery run for dorm breakfast items',
        date: getOffsetMonthDate(0, 1),
      },
      {
        id: 'sample_7',
        amount: 15.0,
        category: 'Other',
        description: 'Campus printing & binding credits',
        date: getOffsetMonthDate(0, 2),
      },
      // Previous month samples for rich monthly reports
      {
        id: 'sample_8',
        amount: 142.0,
        category: 'Food',
        description: 'Meal plan top-up & coffee shop study sessions',
        date: getOffsetMonthDate(1, 21),
      },
      {
        id: 'sample_9',
        amount: 95.5,
        category: 'Education',
        description: 'Online lab software license & lab manual',
        date: getOffsetMonthDate(1, 14),
      },
      {
        id: 'sample_10',
        amount: 54.0,
        category: 'Shopping',
        description: 'Winter hoodie from campus bookstore',
        date: getOffsetMonthDate(1, 9),
      },
      {
        id: 'sample_11',
        amount: 36.0,
        category: 'Travel',
        description: 'Weekend train ticket home',
        date: getOffsetMonthDate(1, 4),
      },
      // Two months ago samples
      {
        id: 'sample_12',
        amount: 118.4,
        category: 'Food',
        description: 'Monthly groceries and dining hall snacks',
        date: getOffsetMonthDate(2, 18),
      },
      {
        id: 'sample_13',
        amount: 84.0,
        category: 'Entertainment',
        description: 'University concert & bowling night',
        date: getOffsetMonthDate(2, 11),
      },
      {
        id: 'sample_14',
        amount: 42.0,
        category: 'Other',
        description: 'Laundry card reload & dorm essentials',
        date: getOffsetMonthDate(2, 5),
      },
    ];
  }

  function loadStorage() {
    try {
      const initialized = localStorage.getItem(STORAGE_KEYS.INITIALIZED);
      const savedBudget = localStorage.getItem(STORAGE_KEYS.BUDGET);
      const savedExpenses = localStorage.getItem(STORAGE_KEYS.EXPENSES);

      if (savedBudget !== null) {
        const parsedBudget = Number(savedBudget);
        if (Number.isFinite(parsedBudget) && parsedBudget > 0) {
          state.monthlyBudget = parsedBudget;
        }
      }

      if (!initialized) {
        state.expenses = createSampleExpenses();
        localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(state.expenses));
        localStorage.setItem(STORAGE_KEYS.BUDGET, String(state.monthlyBudget));
        localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
      } else if (savedExpenses) {
        const parsed = JSON.parse(savedExpenses);
        if (Array.isArray(parsed)) {
          state.expenses = parsed.filter(isValidStoredExpense);
        }
      }
    } catch (err) {
      console.warn('LocalStorage unavailable, running in memory:', err);
      if (state.expenses.length === 0) {
        state.expenses = createSampleExpenses();
      }
    }
  }

  function isValidStoredExpense(item) {
    return (
      item &&
      typeof item.id === 'string' &&
      typeof item.description === 'string' &&
      CATEGORIES.includes(item.category) &&
      typeof item.date === 'string' &&
      Number.isFinite(Number(item.amount)) &&
      Number(item.amount) > 0
    );
  }

  function saveExpenses() {
    try {
      localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(state.expenses));
      localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
    } catch (err) {
      console.warn('Failed to persist expenses:', err);
    }
  }

  function saveBudget() {
    try {
      localStorage.setItem(STORAGE_KEYS.BUDGET, String(state.monthlyBudget));
    } catch (err) {
      console.warn('Failed to persist budget:', err);
    }
  }

  // =========================================================================
  // Derived Metrics Calculations
  // =========================================================================

  function getMonthlyExpensesList(monthKey = getCurrentMonthKey()) {
    return state.expenses.filter((exp) => exp.date.startsWith(monthKey));
  }

  function sumExpenses(list) {
    return list.reduce((sum, item) => sum + Number(item.amount), 0);
  }

  function getCategoryTotals(list) {
    const totals = {};
    CATEGORIES.forEach((cat) => {
      totals[cat] = 0;
    });
    list.forEach((item) => {
      if (Object.prototype.hasOwnProperty.call(totals, item.category)) {
        totals[item.category] += Number(item.amount);
      } else {
        totals.Other += Number(item.amount);
      }
    });
    return totals;
  }

  function getSortedExpenses(list, sortMode = 'date-desc') {
    const copy = [...list];
    copy.sort((a, b) => {
      if (sortMode === 'date-desc') return b.date.localeCompare(a.date) || b.id.localeCompare(a.id);
      if (sortMode === 'date-asc') return a.date.localeCompare(b.date) || a.id.localeCompare(b.id);
      if (sortMode === 'amount-desc') return Number(b.amount) - Number(a.amount);
      if (sortMode === 'amount-asc') return Number(a.amount) - Number(b.amount);
      return 0;
    });
    return copy;
  }

  function getBudgetStats() {
    const monthKey = getCurrentMonthKey();
    const monthlyList = getMonthlyExpensesList(monthKey);
    const monthlySpent = sumExpenses(monthlyList);
    const limit = state.monthlyBudget;
    const remaining = limit - monthlySpent;
    const rawPercent = limit > 0 ? (monthlySpent / limit) * 100 : 0;

    let status = 'healthy';
    let label = 'On Track';
    if (rawPercent > 100) {
      status = 'danger';
      label = 'Over Budget';
    } else if (rawPercent >= 75) {
      status = 'warning';
      label = 'Approaching Limit';
    }

    return {
      monthKey,
      monthlyList,
      monthlySpent,
      limit,
      remaining,
      rawPercent,
      clampedPercent: Math.min(rawPercent, 100),
      status,
      label,
    };
  }

  // =========================================================================
  // Navigation & Mobile Sidebar
  // =========================================================================

  function switchView(viewName) {
    if (!VIEW_META[viewName]) return;
    state.activeView = viewName;

    dom.views.forEach((section) => {
      const isTarget = section.id === `view-${viewName}`;
      section.hidden = !isTarget;
      section.classList.toggle('active', isTarget);
    });

    dom.navItems.forEach((btn) => {
      const isActive = btn.dataset.nav === viewName;
      btn.classList.toggle('active', isActive);
      if (isActive) {
        btn.setAttribute('aria-current', 'page');
      } else {
        btn.removeAttribute('aria-current');
      }
    });

    dom.pageTitle.textContent = VIEW_META[viewName].title;
    dom.pageSubtitle.textContent = VIEW_META[viewName].subtitle;

    closeMobileSidebar();

    // Render view-specific charts once visible so canvas dimensions are accurate
    requestAnimationFrame(() => {
      if (viewName === 'dashboard') {
        renderDashboardCharts();
      } else if (viewName === 'reports') {
        renderReportsCharts();
      }
    });
  }

  function openMobileSidebar() {
    dom.sidebar.classList.add('open');
    dom.sidebarBackdrop.classList.add('visible');
    dom.sidebarBackdrop.setAttribute('aria-hidden', 'false');
  }

  function closeMobileSidebar() {
    dom.sidebar.classList.remove('open');
    dom.sidebarBackdrop.classList.remove('visible');
    dom.sidebarBackdrop.setAttribute('aria-hidden', 'true');
  }

  // =========================================================================
  // Rendering Functions
  // =========================================================================

  function renderAll() {
    renderHeaderAndWelcome();
    renderSidebarBudget();
    renderDashboard();
    renderAddExpenseSidePanel();
    renderHistory();
    renderBudgetView();
    renderReportsTable();

    if (state.activeView === 'dashboard') {
      renderDashboardCharts();
    } else if (state.activeView === 'reports') {
      renderReportsCharts();
    }
  }

  function renderHeaderAndWelcome() {
    const monthKey = getCurrentMonthKey();
    const monthName = formatMonthLabel(monthKey);
    dom.currentMonthPill.textContent = monthName;

    const hour = new Date().getHours();
    let timeGreeting = 'Welcome back, Student!';
    if (hour < 12) timeGreeting = 'Good morning, Student!';
    else if (hour < 17) timeGreeting = 'Good afternoon, Student!';
    else timeGreeting = 'Good evening, Student!';

    dom.welcomeGreeting.textContent = timeGreeting;

    const budget = getBudgetStats();
    if (state.expenses.length === 0) {
      dom.welcomeSummary.textContent =
        'Your tracker is ready. Add your first expense or load sample data to explore reports.';
    } else if (budget.remaining >= 0) {
      dom.welcomeSummary.textContent = `You have recorded ${budget.monthlyList.length} transaction${budget.monthlyList.length === 1 ? '' : 's'} in ${monthName} with ${formatCurrency(budget.remaining)} remaining in your monthly budget.`;
    } else {
      dom.welcomeSummary.textContent = `You have spent ${formatCurrency(budget.monthlySpent)} in ${monthName}, which is ${formatCurrency(Math.abs(budget.remaining))} above your monthly budget.`;
    }
  }

  function renderSidebarBudget() {
    const budget = getBudgetStats();
    const pctRounded = Math.round(budget.rawPercent);
    dom.sidebarBudgetPct.textContent = `${pctRounded}%`;
    dom.sidebarProgressFill.style.width = `${budget.clampedPercent}%`;

    dom.sidebarProgressFill.classList.remove('is-warning', 'is-danger');
    if (budget.status === 'warning') dom.sidebarProgressFill.classList.add('is-warning');
    if (budget.status === 'danger') dom.sidebarProgressFill.classList.add('is-danger');

    if (budget.remaining >= 0) {
      dom.sidebarBudgetNote.textContent = `${formatCurrency(budget.remaining)} left of ${formatCurrency(budget.limit)}`;
    } else {
      dom.sidebarBudgetNote.textContent = `${formatCurrency(Math.abs(budget.remaining))} over ${formatCurrency(budget.limit)}`;
    }
  }

  function renderDashboard() {
    const totalAll = sumExpenses(state.expenses);
    const budget = getBudgetStats();

    dom.kpiTotalExpenses.textContent = formatCurrency(totalAll);
    dom.kpiMonthlyExpenses.textContent = formatCurrency(budget.monthlySpent);
    dom.kpiMonthLabel.textContent = formatMonthLabel(budget.monthKey);
    dom.kpiTotalTransactions.textContent = String(state.expenses.length);
    dom.kpiMonthlyCount.textContent = `${budget.monthlyList.length} this month`;

    dom.kpiRemainingBudget.textContent = formatCurrency(budget.remaining);
    dom.kpiRemainingBudget.classList.toggle('is-negative', budget.remaining < 0);
    dom.kpiBudgetMeta.textContent = `Of ${formatCurrency(budget.limit)} monthly limit`;

    dom.kpiBudgetIcon.className = 'kpi-icon';
    if (budget.status === 'healthy') dom.kpiBudgetIcon.classList.add('kpi-icon-emerald');
    else if (budget.status === 'warning') dom.kpiBudgetIcon.classList.add('kpi-icon-warning');
    else dom.kpiBudgetIcon.classList.add('kpi-icon-danger');

    // Budget Health Card
    dom.dashBudgetSpent.textContent = formatCurrency(budget.monthlySpent);
    dom.dashBudgetLimit.textContent = formatCurrency(budget.limit);
    dom.dashBudgetBar.style.width = `${budget.clampedPercent}%`;
    dom.dashBudgetBar.className = 'progress-fill-lg';
    if (budget.status === 'warning') dom.dashBudgetBar.classList.add('is-warning');
    if (budget.status === 'danger') dom.dashBudgetBar.classList.add('is-danger');

    dom.dashBudgetBadge.textContent = budget.label;
    dom.dashBudgetBadge.className = `status-pill status-${budget.status}`;
    dom.dashBudgetPercent.textContent = `${Math.round(budget.rawPercent)}% used`;

    // Top Category This Month
    const monthTotals = getCategoryTotals(budget.monthlyList);
    const sortedCats = Object.entries(monthTotals).sort((a, b) => b[1] - a[1]);
    if (sortedCats[0] && sortedCats[0][1] > 0) {
      dom.dashTopCategory.textContent = `${sortedCats[0][0]} (${formatCurrency(sortedCats[0][1])})`;
    } else {
      dom.dashTopCategory.textContent = 'No expenses this month';
    }

    // Recent 5 Expenses Table
    const recent = getSortedExpenses(state.expenses, 'date-desc').slice(0, 5);
    if (recent.length === 0) {
      dom.recentExpensesTbody.innerHTML = `
        <tr>
          <td colspan="4" class="text-center" style="padding: 28px; color: var(--text-muted);">
            No transactions recorded yet. Click <strong>Add Expense</strong> to get started.
          </td>
        </tr>
      `;
    } else {
      dom.recentExpensesTbody.innerHTML = recent
        .map(
          (exp) => `
          <tr>
            <td class="date-cell">${escapeHtml(formatDisplayDate(exp.date))}</td>
            <td><span class="cat-badge cat-${escapeHtml(exp.category)}">${escapeHtml(exp.category)}</span></td>
            <td>${escapeHtml(exp.description)}</td>
            <td class="text-right amount-cell">${escapeHtml(formatCurrency(exp.amount))}</td>
          </tr>
        `
        )
        .join('');
    }
  }

  function renderAddExpenseSidePanel() {
    const budget = getBudgetStats();
    dom.addViewSpent.textContent = formatCurrency(budget.monthlySpent);
    dom.addViewRemaining.textContent = formatCurrency(budget.remaining);

    const latest = getSortedExpenses(state.expenses, 'date-desc').slice(0, 4);
    if (latest.length === 0) {
      dom.addViewRecentList.innerHTML =
        '<li class="mini-expense-item"><span class="mini-expense-meta">No expenses recorded yet.</span></li>';
      return;
    }

    dom.addViewRecentList.innerHTML = latest
      .map(
        (exp) => `
        <li class="mini-expense-item">
          <div class="mini-expense-info">
            <div class="mini-expense-desc">${escapeHtml(exp.description)}</div>
            <div class="mini-expense-meta">${escapeHtml(exp.category)} &bull; ${escapeHtml(formatDisplayDate(exp.date))}</div>
          </div>
          <span class="mini-expense-amt">${escapeHtml(formatCurrency(exp.amount))}</span>
        </li>
      `
      )
      .join('');
  }

  function renderHistory() {
    const query = state.filters.search.trim().toLowerCase();
    const catFilter = state.filters.category;
    const sortMode = state.filters.sort;

    const filtered = state.expenses.filter((exp) => {
      const matchesCat = catFilter === 'All' || exp.category === catFilter;
      if (!matchesCat) return false;
      if (!query) return true;
      return (
        exp.description.toLowerCase().includes(query) ||
        exp.category.toLowerCase().includes(query) ||
        formatCurrency(exp.amount).toLowerCase().includes(query) ||
        exp.date.includes(query)
      );
    });

    const sorted = getSortedExpenses(filtered, sortMode);
    const filteredTotal = sumExpenses(sorted);

    dom.historyCountLabel.textContent = `Showing ${sorted.length} of ${state.expenses.length} transaction${state.expenses.length === 1 ? '' : 's'}`;
    dom.historyFilteredTotal.textContent = `Filtered Total: ${formatCurrency(filteredTotal)}`;

    dom.clearAllBtn.disabled = state.expenses.length === 0;
    dom.clearAllBtn.style.opacity = state.expenses.length === 0 ? '0.5' : '1';

    if (sorted.length === 0) {
      dom.historyExpensesTbody.innerHTML = '';
      dom.historyEmptyState.hidden = false;

      if (state.expenses.length === 0) {
        dom.emptyStateTitle.textContent = 'No expenses recorded yet';
        dom.emptyStateDesc.textContent = 'Add a new expense or load sample data to see your transaction history.';
        dom.resetFiltersBtn.hidden = true;
      } else {
        dom.emptyStateTitle.textContent = 'No matching expenses found';
        dom.emptyStateDesc.textContent = 'Try adjusting your search query or selected category filter.';
        dom.resetFiltersBtn.hidden = false;
      }
      return;
    }

    dom.historyEmptyState.hidden = true;
    dom.historyExpensesTbody.innerHTML = sorted
      .map(
        (exp) => `
        <tr>
          <td class="date-cell">${escapeHtml(formatDisplayDate(exp.date))}</td>
          <td><span class="cat-badge cat-${escapeHtml(exp.category)}">${escapeHtml(exp.category)}</span></td>
          <td>${escapeHtml(exp.description)}</td>
          <td class="text-right amount-cell">${escapeHtml(formatCurrency(exp.amount))}</td>
          <td class="text-center">
            <button type="button" class="delete-row-btn" data-delete-id="${escapeHtml(exp.id)}" aria-label="Delete expense ${escapeHtml(exp.description)}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              </svg>
              <span>Delete</span>
            </button>
          </td>
        </tr>
      `
      )
      .join('');
  }

  function renderBudgetView() {
    const budget = getBudgetStats();
    dom.monthlyBudgetInput.value = state.monthlyBudget;
    dom.budgetMonthSubtitle.textContent = `Tracking ${formatMonthLabel(budget.monthKey)}`;

    dom.budgetViewLimit.textContent = formatCurrency(budget.limit);
    dom.budgetViewSpent.textContent = formatCurrency(budget.monthlySpent);
    dom.budgetViewRemaining.textContent = formatCurrency(budget.remaining);
    dom.budgetViewRemaining.style.color = budget.remaining < 0 ? 'var(--rose-600)' : 'var(--navy-900)';

    dom.budgetViewPercent.textContent = `${Math.round(budget.rawPercent)}%`;
    dom.budgetViewBar.style.width = `${budget.clampedPercent}%`;
    dom.budgetViewBar.className = 'progress-fill-lg';
    if (budget.status === 'warning') dom.budgetViewBar.classList.add('is-warning');
    if (budget.status === 'danger') dom.budgetViewBar.classList.add('is-danger');

    dom.budgetViewBadge.textContent = budget.label;
    dom.budgetViewBadge.className = `status-pill status-${budget.status}`;

    if (budget.status === 'healthy') {
      dom.budgetGuidanceText.textContent = `Great pace! You still have ${formatCurrency(budget.remaining)} available for the rest of ${formatMonthLabel(budget.monthKey)}.`;
    } else if (budget.status === 'warning') {
      dom.budgetGuidanceText.textContent = `Careful — you have used ${Math.round(budget.rawPercent)}% of your monthly budget with ${formatCurrency(budget.remaining)} left.`;
    } else {
      dom.budgetGuidanceText.textContent = `Budget exceeded by ${formatCurrency(Math.abs(budget.remaining))}. Consider reviewing recent non-essential expenses.`;
    }

    // Highlight active preset chip if it matches
    dom.budgetPresetChips.forEach((chip) => {
      const val = Number(chip.dataset.budgetPreset);
      chip.classList.toggle('active', val === state.monthlyBudget);
    });

    // Category breakdown against monthly budget
    const monthTotals = getCategoryTotals(budget.monthlyList);
    dom.budgetCategoryBreakdown.innerHTML = CATEGORIES.map((cat) => {
      const spent = monthTotals[cat] || 0;
      const pctOfBudget = budget.limit > 0 ? Math.min((spent / budget.limit) * 100, 100) : 0;
      const exactPct = budget.limit > 0 ? ((spent / budget.limit) * 100).toFixed(1) : '0.0';
      const color = CATEGORY_COLORS[cat];
      return `
        <div class="budget-cat-item">
          <div class="budget-cat-top">
            <span class="cat-badge cat-${escapeHtml(cat)}">${escapeHtml(cat)}</span>
            <span class="budget-cat-amt">${escapeHtml(formatCurrency(spent))}</span>
          </div>
          <div class="mini-progress-track">
            <div class="mini-progress-fill" style="width: ${pctOfBudget}%; background-color: ${color};"></div>
          </div>
          <span class="budget-cat-share">${exactPct}% of monthly budget</span>
        </div>
      `;
    }).join('');
  }

  function renderReportsTable() {
    dom.reportBudgetRef.textContent = `Budget Line: ${formatCurrency(state.monthlyBudget)}`;

    const monthGroups = new Map();
    state.expenses.forEach((exp) => {
      const monthKey = exp.date.slice(0, 7);
      if (!monthGroups.has(monthKey)) {
        monthGroups.set(monthKey, []);
      }
      monthGroups.get(monthKey).push(exp);
    });

    const sortedKeys = Array.from(monthGroups.keys()).sort((a, b) => b.localeCompare(a));

    if (sortedKeys.length === 0) {
      dom.monthlySummaryTbody.innerHTML = `
        <tr>
          <td colspan="5" class="text-center" style="padding: 28px; color: var(--text-muted);">
            No monthly data available yet. Add expenses to generate monthly summaries.
          </td>
        </tr>
      `;
      return;
    }

    dom.monthlySummaryTbody.innerHTML = sortedKeys
      .map((key) => {
        const list = monthGroups.get(key);
        const total = sumExpenses(list);
        const avg = total / list.length;
        const diff = state.monthlyBudget - total;
        const statusHtml =
          diff >= 0
            ? `<span class="status-pill status-healthy">${escapeHtml(formatCurrency(diff))} under</span>`
            : `<span class="status-pill status-danger">${escapeHtml(formatCurrency(Math.abs(diff)))} over</span>`;

        return `
          <tr>
            <td><strong>${escapeHtml(formatMonthLabel(key))}</strong></td>
            <td class="text-center">${list.length}</td>
            <td class="text-right amount-cell">${escapeHtml(formatCurrency(total))}</td>
            <td class="text-right" style="font-variant-numeric: tabular-nums;">${escapeHtml(formatCurrency(avg))}</td>
            <td class="text-center">${statusHtml}</td>
          </tr>
        `;
      })
      .join('');
  }

  // =========================================================================
  // Custom Canvas Charts (HiDPI, Interactive Tooltips, Zero External Deps)
  // =========================================================================

  function prepareCanvas(canvas, defaultWidth, defaultHeight) {
    const rect = canvas.getBoundingClientRect();
    const cssWidth = rect.width > 0 ? rect.width : defaultWidth;
    const cssHeight = rect.height > 0 ? rect.height : defaultHeight;
    const dpr = window.devicePixelRatio || 1;

    canvas.width = Math.round(cssWidth * dpr);
    canvas.height = Math.round(cssHeight * dpr);

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssWidth, cssHeight);

    return { ctx, width: cssWidth, height: cssHeight };
  }

  function renderDashboardCharts() {
    const list =
      state.dashScope === 'month' ? getMonthlyExpensesList(getCurrentMonthKey()) : state.expenses;
    const totals = getCategoryTotals(list);
    const totalSum = sumExpenses(list);

    dom.dashDonutTotal.textContent = formatCurrency(totalSum);
    drawDonutChart(dom.dashCategoryChart, totals, totalSum);
    renderLegend(dom.dashCategoryLegend, totals, totalSum);
  }

  function renderReportsCharts() {
    const list =
      state.reportScope === 'month' ? getMonthlyExpensesList(getCurrentMonthKey()) : state.expenses;
    const totals = getCategoryTotals(list);
    const totalSum = sumExpenses(list);

    dom.reportDonutSubtitle.textContent =
      state.reportScope === 'month'
        ? `${formatMonthLabel(getCurrentMonthKey())} distribution across 6 categories`
        : 'All-time distribution across 6 categories';

    dom.reportDonutTotal.textContent = formatCurrency(totalSum);
    drawDonutChart(dom.reportCategoryDonut, totals, totalSum);
    renderLegend(dom.reportCategoryLegend, totals, totalSum);
    drawCategoryBarChart(dom.reportCategoryBar, totals);
    drawMonthlyTrendChart(dom.reportMonthlyChart);
  }

  function renderLegend(container, totals, totalSum) {
    const entries = CATEGORIES.map((cat) => ({
      name: cat,
      value: totals[cat] || 0,
      color: CATEGORY_COLORS[cat],
    })).sort((a, b) => b.value - a.value);

    container.innerHTML = entries
      .map((entry) => {
        const pct = totalSum > 0 ? Math.round((entry.value / totalSum) * 100) : 0;
        return `
          <li class="legend-item">
            <div class="legend-left">
              <span class="legend-dot" style="background-color: ${entry.color};"></span>
              <span class="legend-name">${escapeHtml(entry.name)}</span>
            </div>
            <div class="legend-right">
              <span class="legend-amount">${escapeHtml(formatCurrency(entry.value))}</span>
              <span class="legend-pct">${pct}%</span>
            </div>
          </li>
        `;
      })
      .join('');
  }

  function drawDonutChart(canvas, totals, totalSum) {
    if (!canvas) return;
    const { ctx, width, height } = prepareCanvas(canvas, 220, 220);
    const cx = width / 2;
    const cy = height / 2;
    const outerR = Math.min(cx, cy) - 10;
    const innerR = outerR * 0.64;

    const slices = [];

    if (totalSum <= 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, (outerR + innerR) / 2, 0, Math.PI * 2);
      ctx.strokeStyle = '#EDE9FE';
      ctx.lineWidth = outerR - innerR;
      ctx.stroke();
      chartHitTargets.set(canvas.id, { type: 'donut', items: [] });
      return;
    }

    const activeEntries = CATEGORIES.map((cat) => ({
      label: cat,
      value: totals[cat] || 0,
      color: CATEGORY_COLORS[cat],
    })).filter((item) => item.value > 0);

    let startAngle = -Math.PI / 2;
    const gap = activeEntries.length > 1 ? 0.03 : 0;

    activeEntries.forEach((entry) => {
      const sliceAngle = (entry.value / totalSum) * Math.PI * 2;
      const drawStart = startAngle + gap / 2;
      const drawEnd = startAngle + sliceAngle - gap / 2;

      ctx.beginPath();
      ctx.arc(cx, cy, outerR, drawStart, drawEnd);
      ctx.arc(cx, cy, innerR, drawEnd, drawStart, true);
      ctx.closePath();
      ctx.fillStyle = entry.color;
      ctx.fill();

      const pct = ((entry.value / totalSum) * 100).toFixed(1);
      slices.push({
        cx,
        cy,
        innerR,
        outerR,
        startAngle,
        endAngle: startAngle + sliceAngle,
        tooltip: `${entry.label}: ${formatCurrency(entry.value)} (${pct}%)`,
      });

      startAngle += sliceAngle;
    });

    chartHitTargets.set(canvas.id, { type: 'donut', items: slices });
  }

  function drawRoundedRectTop(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h);
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
  }

  function drawCategoryBarChart(canvas, totals) {
    if (!canvas) return;
    const { ctx, width, height } = prepareCanvas(canvas, 500, 270);

    const pad = { top: 24, right: 16, bottom: 38, left: 56 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;

    const values = CATEGORIES.map((cat) => totals[cat] || 0);
    const maxVal = Math.max(...values, 10);
    const niceMax = Math.ceil((maxVal * 1.15) / 10) * 10;

    // Horizontal grid lines
    const steps = 4;
    ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    for (let i = 0; i <= steps; i++) {
      const val = (niceMax / steps) * i;
      const y = pad.top + plotH - (val / niceMax) * plotH;

      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(pad.left + plotW, y);
      ctx.strokeStyle = i === 0 ? '#CBD5E1' : '#EEF1F8';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = '#7682A4';
      ctx.fillText(`$${Math.round(val)}`, pad.left - 8, y);
    }

    const slotW = plotW / CATEGORIES.length;
    const barW = Math.min(42, slotW * 0.56);
    const hitBars = [];

    CATEGORIES.forEach((cat, idx) => {
      const val = totals[cat] || 0;
      const barH = (val / niceMax) * plotH;
      const x = pad.left + idx * slotW + (slotW - barW) / 2;
      const y = pad.top + plotH - barH;

      if (barH > 0) {
        drawRoundedRectTop(ctx, x, y, barW, barH, 8);
        ctx.fillStyle = CATEGORY_COLORS[cat];
        ctx.fill();

        ctx.fillStyle = '#111A3B';
        ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(`$${Math.round(val)}`, x + barW / 2, y - 4);
      }

      // X-axis label
      ctx.fillStyle = '#4E597A';
      ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      const shortCat = cat.length > 9 && width < 420 ? `${cat.slice(0, 6)}.` : cat;
      ctx.fillText(shortCat, x + barW / 2, pad.top + plotH + 10);

      hitBars.push({
        x,
        y: pad.top,
        w: barW,
        h: plotH,
        tooltip: `${cat}: ${formatCurrency(val)}`,
      });
    });

    chartHitTargets.set(canvas.id, { type: 'bar', items: hitBars });
  }

  function drawMonthlyTrendChart(canvas) {
    if (!canvas) return;
    const { ctx, width, height } = prepareCanvas(canvas, 860, 270);

    // Build last 6 months including current month, plus any earlier months up to 6
    const monthTotalsMap = new Map();
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      monthTotalsMap.set(key, 0);
    }

    state.expenses.forEach((exp) => {
      const key = exp.date.slice(0, 7);
      monthTotalsMap.set(key, (monthTotalsMap.get(key) || 0) + Number(exp.amount));
    });

    const sortedKeys = Array.from(monthTotalsMap.keys()).sort().slice(-6);
    const series = sortedKeys.map((key) => ({
      key,
      label: formatShortMonth(key),
      fullLabel: formatMonthLabel(key),
      value: monthTotalsMap.get(key) || 0,
    }));

    const pad = { top: 28, right: 20, bottom: 38, left: 62 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;

    const maxSeries = Math.max(...series.map((s) => s.value), state.monthlyBudget, 50);
    const niceMax = Math.ceil((maxSeries * 1.15) / 50) * 50;

    // Grid lines
    const steps = 4;
    ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    for (let i = 0; i <= steps; i++) {
      const val = (niceMax / steps) * i;
      const y = pad.top + plotH - (val / niceMax) * plotH;

      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(pad.left + plotW, y);
      ctx.strokeStyle = i === 0 ? '#CBD5E1' : '#EEF1F8';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = '#7682A4';
      ctx.fillText(`$${Math.round(val)}`, pad.left - 10, y);
    }

    const slotW = plotW / series.length;
    const barW = Math.min(54, slotW * 0.48);
    const hitBars = [];

    series.forEach((item, idx) => {
      const barH = (item.value / niceMax) * plotH;
      const x = pad.left + idx * slotW + (slotW - barW) / 2;
      const y = pad.top + plotH - barH;

      if (barH > 0) {
        drawRoundedRectTop(ctx, x, y, barW, barH, 9);
        const grad = ctx.createLinearGradient(0, y, 0, pad.top + plotH);
        if (item.value > state.monthlyBudget) {
          grad.addColorStop(0, '#EF4444');
          grad.addColorStop(1, '#FCA5A5');
        } else {
          grad.addColorStop(0, '#7C3AED');
          grad.addColorStop(1, '#1E2D6B');
        }
        ctx.fillStyle = grad;
        ctx.fill();

        ctx.fillStyle = '#111A3B';
        ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(formatCurrency(item.value), x + barW / 2, y - 5);
      }

      ctx.fillStyle = '#4E597A';
      ctx.font = '600 11.5px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(item.label, x + barW / 2, pad.top + plotH + 10);

      hitBars.push({
        x,
        y: pad.top,
        w: barW,
        h: plotH,
        tooltip: `${item.fullLabel}: ${formatCurrency(item.value)}`,
      });
    });

    // Budget Reference Dashed Line
    if (state.monthlyBudget > 0 && state.monthlyBudget <= niceMax) {
      const budgetY = pad.top + plotH - (state.monthlyBudget / niceMax) * plotH;
      ctx.save();
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(pad.left, budgetY);
      ctx.lineTo(pad.left + plotW, budgetY);
      ctx.strokeStyle = '#8B5CF6';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#7C3AED';
      ctx.font = '700 10.5px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.fillText(`Budget (${formatCurrency(state.monthlyBudget)})`, pad.left + plotW, budgetY - 4);
    }

    chartHitTargets.set(canvas.id, { type: 'bar', items: hitBars });
  }

  // Interactive Hover Tooltip for Canvases
  function bindCanvasTooltips() {
    const canvases = [dom.dashCategoryChart, dom.reportCategoryDonut, dom.reportCategoryBar, dom.reportMonthlyChart];

    canvases.forEach((canvas) => {
      if (!canvas) return;
      canvas.addEventListener('mousemove', (e) => {
        const meta = chartHitTargets.get(canvas.id);
        if (!meta || meta.items.length === 0) {
          hideTooltip();
          return;
        }

        const rect = canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;
        let hit = null;

        if (meta.type === 'donut') {
          const item0 = meta.items[0];
          const dx = mx - item0.cx;
          const dy = my - item0.cy;
          const dist = Math.hypot(dx, dy);
          if (dist >= item0.innerR && dist <= item0.outerR) {
            let angle = Math.atan2(dy, dx);
            if (angle < -Math.PI / 2) angle += Math.PI * 2;
            hit = meta.items.find((s) => angle >= s.startAngle && angle <= s.endAngle);
          }
        } else if (meta.type === 'bar') {
          hit = meta.items.find(
            (b) => mx >= b.x - 6 && mx <= b.x + b.w + 6 && my >= b.y && my <= b.y + b.h
          );
        }

        if (hit) {
          showTooltip(hit.tooltip, e.clientX, e.clientY);
          canvas.style.cursor = 'pointer';
        } else {
          hideTooltip();
          canvas.style.cursor = 'default';
        }
      });

      canvas.addEventListener('mouseleave', () => {
        hideTooltip();
        canvas.style.cursor = 'default';
      });
    });
  }

  function showTooltip(text, clientX, clientY) {
    dom.chartTooltip.textContent = text;
    dom.chartTooltip.hidden = false;
    const offset = 14;
    const tooltipRect = dom.chartTooltip.getBoundingClientRect();
    let left = clientX + offset;
    let top = clientY - tooltipRect.height - offset;
    if (left + tooltipRect.width > window.innerWidth - 10) {
      left = clientX - tooltipRect.width - offset;
    }
    if (top < 10) {
      top = clientY + offset;
    }
    dom.chartTooltip.style.left = `${left}px`;
    dom.chartTooltip.style.top = `${top}px`;
  }

  function hideTooltip() {
    dom.chartTooltip.hidden = true;
  }

  // =========================================================================
  // Toast & Modal Feedback
  // =========================================================================

  function showToast(message, variant = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${variant}`;
    toast.textContent = message;
    dom.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
      setTimeout(() => toast.remove(), 220);
    }, 3200);
  }

  function openConfirmModal() {
    dom.confirmModal.hidden = false;
    dom.confirmProceedBtn.focus();
  }

  function closeConfirmModal() {
    dom.confirmModal.hidden = true;
  }

  // =========================================================================
  // Forms & User Actions
  // =========================================================================

  function setDefaultExpenseDate() {
    dom.expenseDate.value = toISODateString(new Date());
  }

  function syncCategoryChips(selectedCategory) {
    dom.catQuickPicks.forEach((chip) => {
      chip.classList.toggle('active', chip.dataset.catPick === selectedCategory);
    });
  }

  function clearExpenseFormErrors() {
    [
      [dom.expenseAmount, dom.errorAmount],
      [dom.expenseDate, dom.errorDate],
      [dom.expenseCategory, dom.errorCategory],
      [dom.expenseDescription, dom.errorDescription],
    ].forEach(([input, errEl]) => {
      input.classList.remove('is-invalid');
      errEl.textContent = '';
    });
  }

  function resetExpenseForm() {
    dom.addExpenseForm.reset();
    setDefaultExpenseDate();
    syncCategoryChips('');
    dom.descCharCount.textContent = '0 / 80';
    clearExpenseFormErrors();
  }

  function handleAddExpenseSubmit(e) {
    e.preventDefault();
    clearExpenseFormErrors();
    dom.formSuccessBanner.hidden = true;

    const amountVal = Number(dom.expenseAmount.value);
    const dateVal = dom.expenseDate.value.trim();
    const categoryVal = dom.expenseCategory.value.trim();
    const descVal = dom.expenseDescription.value.trim();

    let isValid = true;

    if (!dom.expenseAmount.value || !Number.isFinite(amountVal) || amountVal <= 0) {
      dom.expenseAmount.classList.add('is-invalid');
      dom.errorAmount.textContent = 'Please enter a valid amount greater than $0.00.';
      isValid = false;
    } else if (amountVal > 1000000) {
      dom.expenseAmount.classList.add('is-invalid');
      dom.errorAmount.textContent = 'Amount must be $1,000,000 or less.';
      isValid = false;
    }

    if (!dateVal || !/^\d{4}-\d{2}-\d{2}$/.test(dateVal)) {
      dom.expenseDate.classList.add('is-invalid');
      dom.errorDate.textContent = 'Please select a valid expense date.';
      isValid = false;
    }

    if (!CATEGORIES.includes(categoryVal)) {
      dom.expenseCategory.classList.add('is-invalid');
      dom.errorCategory.textContent = 'Please choose an expense category.';
      isValid = false;
    }

    if (!descVal) {
      dom.expenseDescription.classList.add('is-invalid');
      dom.errorDescription.textContent = 'Please enter a short description.';
      isValid = false;
    }

    if (!isValid) return;

    const newExpense = {
      id: generateId(),
      amount: Math.round(amountVal * 100) / 100,
      category: categoryVal,
      description: descVal,
      date: dateVal,
    };

    state.expenses.unshift(newExpense);
    saveExpenses();
    renderAll();

    resetExpenseForm();
    dom.formSuccessText.textContent = `Saved "${newExpense.description}" (${formatCurrency(newExpense.amount)}) under ${newExpense.category}!`;
    dom.formSuccessBanner.hidden = false;
    showToast(`Expense added: ${formatCurrency(newExpense.amount)} (${newExpense.category})`, 'success');
  }

  function handleBudgetSubmit(e) {
    e.preventDefault();
    dom.monthlyBudgetInput.classList.remove('is-invalid');
    dom.errorBudget.textContent = '';
    dom.budgetSuccessBanner.hidden = true;

    const val = Number(dom.monthlyBudgetInput.value);
    if (!dom.monthlyBudgetInput.value || !Number.isFinite(val) || val <= 0) {
      dom.monthlyBudgetInput.classList.add('is-invalid');
      dom.errorBudget.textContent = 'Please enter a valid monthly budget greater than $0.';
      return;
    }

    state.monthlyBudget = Math.round(val * 100) / 100;
    saveBudget();
    renderAll();

    dom.budgetSuccessText.textContent = `Monthly budget updated to ${formatCurrency(state.monthlyBudget)}!`;
    dom.budgetSuccessBanner.hidden = false;
    showToast(`Monthly budget set to ${formatCurrency(state.monthlyBudget)}`, 'success');
  }

  function deleteExpenseById(id) {
    const idx = state.expenses.findIndex((item) => item.id === id);
    if (idx === -1) return;
    const [removed] = state.expenses.splice(idx, 1);
    saveExpenses();
    renderAll();
    showToast(`Deleted "${removed.description}"`, 'danger');
  }

  function clearAllTransactions() {
    state.expenses = [];
    saveExpenses();
    closeConfirmModal();
    renderAll();
    showToast('All transactions have been cleared.', 'danger');
  }

  function restoreSampleData() {
    state.expenses = createSampleExpenses();
    saveExpenses();
    renderAll();
    showToast('Sample transactions loaded!', 'success');
  }

  // =========================================================================
  // Event Binding
  // =========================================================================

  function bindEvents() {
    // Navigation triggers across sidebar, welcome banner, links, footer
    dom.navTriggers.forEach((el) => {
      el.addEventListener('click', (e) => {
        const target = el.dataset.nav;
        if (!target) return;
        e.preventDefault();
        switchView(target);
      });
    });

    // Header CTA
    dom.headerAddBtn.addEventListener('click', () => {
      switchView('add-expense');
      setTimeout(() => dom.expenseAmount.focus(), 80);
    });

    // Mobile Sidebar
    dom.sidebarOpenBtn.addEventListener('click', openMobileSidebar);
    dom.sidebarCloseBtn.addEventListener('click', closeMobileSidebar);
    dom.sidebarBackdrop.addEventListener('click', closeMobileSidebar);

    // Dashboard scope toggle
    dom.dashScopeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.dashScope = btn.dataset.dashScope;
        dom.dashScopeBtns.forEach((b) => b.classList.toggle('active', b === btn));
        renderDashboardCharts();
      });
    });

    // Report scope toggle
    dom.reportScopeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.reportScope = btn.dataset.reportScope;
        dom.reportScopeBtns.forEach((b) => b.classList.toggle('active', b === btn));
        renderReportsCharts();
      });
    });

    // Add Expense Form
    dom.addExpenseForm.addEventListener('submit', handleAddExpenseSubmit);
    dom.resetExpenseFormBtn.addEventListener('click', () => {
      resetExpenseForm();
      dom.formSuccessBanner.hidden = true;
    });

    dom.expenseDescription.addEventListener('input', () => {
      dom.descCharCount.textContent = `${dom.expenseDescription.value.length} / 80`;
      dom.expenseDescription.classList.remove('is-invalid');
      dom.errorDescription.textContent = '';
    });

    dom.expenseAmount.addEventListener('input', () => {
      dom.expenseAmount.classList.remove('is-invalid');
      dom.errorAmount.textContent = '';
    });

    dom.expenseDate.addEventListener('input', () => {
      dom.expenseDate.classList.remove('is-invalid');
      dom.errorDate.textContent = '';
    });

    dom.expenseCategory.addEventListener('change', () => {
      syncCategoryChips(dom.expenseCategory.value);
      dom.expenseCategory.classList.remove('is-invalid');
      dom.errorCategory.textContent = '';
    });

    dom.catQuickPicks.forEach((chip) => {
      chip.addEventListener('click', () => {
        const cat = chip.dataset.catPick;
        dom.expenseCategory.value = cat;
        syncCategoryChips(cat);
        dom.expenseCategory.classList.remove('is-invalid');
        dom.errorCategory.textContent = '';
      });
    });

    // History Search, Filter, Sort, Delete
    dom.historySearch.addEventListener('input', (e) => {
      state.filters.search = e.target.value;
      renderHistory();
    });

    dom.historyCategoryFilter.addEventListener('change', (e) => {
      state.filters.category = e.target.value;
      renderHistory();
    });

    dom.historySort.addEventListener('change', (e) => {
      state.filters.sort = e.target.value;
      renderHistory();
    });

    dom.resetFiltersBtn.addEventListener('click', () => {
      state.filters.search = '';
      state.filters.category = 'All';
      state.filters.sort = 'date-desc';
      dom.historySearch.value = '';
      dom.historyCategoryFilter.value = 'All';
      dom.historySort.value = 'date-desc';
      renderHistory();
    });

    dom.historyExpensesTbody.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-delete-id]');
      if (!btn) return;
      deleteExpenseById(btn.dataset.deleteId);
    });

    dom.clearAllBtn.addEventListener('click', () => {
      if (state.expenses.length === 0) return;
      openConfirmModal();
    });

    dom.restoreSampleBtn.addEventListener('click', restoreSampleData);

    // Confirm Modal
    dom.confirmCancelBtn.addEventListener('click', closeConfirmModal);
    dom.confirmProceedBtn.addEventListener('click', clearAllTransactions);
    dom.confirmModal.addEventListener('click', (e) => {
      if (e.target === dom.confirmModal) closeConfirmModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!dom.confirmModal.hidden) closeConfirmModal();
        closeMobileSidebar();
      }
    });

    // Budget Form & Presets
    dom.budgetForm.addEventListener('submit', handleBudgetSubmit);
    dom.monthlyBudgetInput.addEventListener('input', () => {
      dom.monthlyBudgetInput.classList.remove('is-invalid');
      dom.errorBudget.textContent = '';
    });

    dom.budgetPresetChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        dom.monthlyBudgetInput.value = chip.dataset.budgetPreset;
        dom.monthlyBudgetInput.classList.remove('is-invalid');
        dom.errorBudget.textContent = '';
        dom.budgetPresetChips.forEach((c) => c.classList.toggle('active', c === chip));
      });
    });

    // Responsive Chart Redraw on Window Resize
    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (state.activeView === 'dashboard') renderDashboardCharts();
        if (state.activeView === 'reports') renderReportsCharts();
      }, 120);
    });

    bindCanvasTooltips();
  }

  // =========================================================================
  // Initialization
  // =========================================================================

  function init() {
    cacheDom();
    loadStorage();
    setDefaultExpenseDate();
    bindEvents();
    renderAll();
  }

  document.addEventListener('DOMContentLoaded', init);
})();


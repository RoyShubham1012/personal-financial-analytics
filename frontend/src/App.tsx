import { useCallback, useEffect, useMemo, useState } from "react";
import {
  createRecurringPayment,
  createTransaction,
  deleteRecurringPayment,
  deleteTransaction,
  getAllTransactions,
  getRecurringPayments,
  setRecurringPaymentActive,
  updateTransaction,
} from "./api/transactionService";
import type {
  RecurringPayment,
  RecurringPaymentRequest,
  Transaction,
  TransactionRequest,
} from "./types/transaction";
import "./App.css";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const categoryColors = ["#6c63ff", "#ff9f68", "#4fc3a1", "#f06b8b", "#77a7ff", "#c18cff"];
const categories = ["Food", "Housing", "Travel", "Shopping", "Entertainment", "Health", "Utilities", "Other"];

function formatCurrency(amount: number) {
  return currency.format(amount);
}

function formatDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatOrdinalDay(day: number) {
  const lastTwoDigits = day % 100;
  const suffix = lastTwoDigits >= 11 && lastTwoDigits <= 13
    ? "th"
    : day % 10 === 1
      ? "st"
      : day % 10 === 2
        ? "nd"
        : day % 10 === 3
          ? "rd"
          : "th";
  return `${day}${suffix} of the month`;
}

function Icon({ name }: { name: string }) {
  const paths: Record<string, string> = {
    grid: "M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z",
    receipt: "M4 3h16v18l-3-2-3 2-3-2-3 2-4-2V3zm4 5h8m-8 4h8m-8 4h5",
    chart: "M3 3v18h18M8 15l4-4 4 3 5-7",
    wallet: "M4 6.5A2.5 2.5 0 0 1 6.5 4H20v16H5a2 2 0 0 1-2-2V6.5zM3 8h17m-4 5h.01",
    settings: "M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zm0-6v2m0 15v2m9-9h-2M5 12H3m15.36-6.36-1.42 1.42M7.06 16.94l-1.42 1.42m12.72 0-1.42-1.42M7.06 7.06 5.64 5.64",
    arrow: "M5 12h14m-6-6 6 6-6 6",
    plus: "M12 5v14m-7-7h14",
    search: "M20 20l-4.5-4.5m2-5.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0z",
    bell: "M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12h4",
    close: "M18 6 6 18M6 6l12 12",
    sun: "M12 3v2m0 14v2m9-9h-2M5 12H3m15.36-6.36-1.42 1.42M7.06 16.94l-1.42 1.42m12.72 0-1.42-1.42M7.06 7.06 5.64 5.64M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0z",
    moon: "M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5 8.5 8.5 0 1 0 20.5 14.5z",
  };
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name] ?? paths.grid} />
    </svg>
  );
}

function getMonthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function App() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [recurringPayments, setRecurringPayments] = useState<RecurringPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [showRecurringForm, setShowRecurringForm] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [saving, setSaving] = useState(false);
  const [activeNav, setActiveNav] = useState("Overview");
  const [darkMode, setDarkMode] = useState(
    () => window.localStorage.getItem("pennywise-dark-mode") === "true",
  );
  const [recurringForm, setRecurringForm] = useState({
    name: "",
    category: "Housing",
    amount: "",
    firstDebitDate: new Date().toISOString().slice(0, 10),
    dayOfMonth: new Date().getDate(),
  });
  const [form, setForm] = useState({
    name: "",
    category: "Food",
    amount: "",
    transactionDate: new Date().toISOString().slice(0, 10),
    type: "EXPENSE" as Transaction["type"],
  });

  const fetchTransactions = useCallback(() => getAllTransactions(), []);
  const fetchRecurringPayments = useCallback(() => getRecurringPayments(), []);

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      setTransactions(await fetchTransactions());
    } catch (error) {
      console.error("Failed to fetch transactions:", error);
      setLoadError("We couldn't connect to your transactions. Check that the finance server is running, then try again.");
    } finally {
      setLoading(false);
    }
  }, [fetchTransactions]);

  useEffect(() => {
    let cancelled = false;
    fetchTransactions()
      .then((data) => {
        if (!cancelled) setTransactions(data);
      })
      .catch((error: unknown) => {
        console.error("Failed to fetch transactions:", error);
        if (!cancelled) setLoadError("We couldn't connect to your transactions. Check that the finance server is running, then try again.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [fetchTransactions]);

  useEffect(() => {
    let cancelled = false;
    fetchRecurringPayments()
      .then((data) => {
        if (!cancelled) setRecurringPayments(data);
      })
      .catch((error: unknown) => {
        console.error("Failed to fetch recurring payments:", error);
        if (!cancelled) setActionError("Recurring payments couldn't be loaded. Please try again.");
      });
    return () => {
      cancelled = true;
    };
  }, [fetchRecurringPayments]);

  useEffect(() => {
    window.localStorage.setItem("pennywise-dark-mode", String(darkMode));
  }, [darkMode]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      fetchTransactions()
        .then(setTransactions)
        .catch((error: unknown) => {
          console.error("Failed to refresh transactions:", error);
          setActionError("Transactions couldn't be refreshed. Please reload the dashboard.");
        });
      fetchRecurringPayments()
        .then(setRecurringPayments)
        .catch((error: unknown) => {
          console.error("Failed to refresh recurring payments:", error);
          setActionError("Recurring payments couldn't be refreshed. Please reload the dashboard.");
        });
    }, 60_000);
    return () => window.clearInterval(interval);
  }, [fetchRecurringPayments, fetchTransactions]);

  const metrics = useMemo(() => {
    const now = new Date();
    const thisMonth = getMonthKey(now);
    const totals = transactions.reduce(
      (result, transaction) => {
        const amount = Number(transaction.amount) || 0;
        if (transaction.type === "INCOME") result.balance += amount;
        else result.balance -= amount;
        if (transaction.transactionDate?.slice(0, 7) === thisMonth) {
          if (transaction.type === "INCOME") result.income += amount;
          else result.expenses += amount;
        }
        return result;
      },
      { balance: 0, income: 0, expenses: 0 },
    );
    return { ...totals, savings: totals.income - totals.expenses };
  }, [transactions]);

  const monthlyFlow = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 6 }, (_, index) => {
      const month = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
      const key = getMonthKey(month);
      const values = transactions.reduce(
        (totals, transaction) => {
          if (transaction.transactionDate?.slice(0, 7) === key) {
            if (transaction.type === "INCOME") totals.income += Number(transaction.amount) || 0;
            else totals.expenses += Number(transaction.amount) || 0;
          }
          return totals;
        },
        { income: 0, expenses: 0 },
      );
      return {
        label: month.toLocaleDateString("en-IN", { month: "short" }),
        ...values,
      };
    });
  }, [transactions]);

  const spendingByCategory = useMemo(() => {
    const currentMonth = getMonthKey(new Date());
    const totals = transactions.reduce<Record<string, number>>((result, transaction) => {
      if (transaction.type === "EXPENSE" && transaction.transactionDate?.slice(0, 7) === currentMonth) {
        result[transaction.category] = (result[transaction.category] ?? 0) + (Number(transaction.amount) || 0);
      }
      return result;
    }, {});
    return Object.entries(totals)
      .map(([category, amount], index) => ({ category, amount, color: categoryColors[index % categoryColors.length] }))
      .sort((a, b) => b.amount - a.amount);
  }, [transactions]);

  const sortedTransactions = useMemo(
    () => [...transactions].sort((a, b) => b.transactionDate.localeCompare(a.transactionDate)),
    [transactions],
  );

  const chartMaximum = Math.max(1, ...monthlyFlow.flatMap((month) => [month.income, month.expenses]));
  const chartPoints = (key: "income" | "expenses") =>
    monthlyFlow
      .map((month, index) => {
        const x = 30 + index * 100;
        const y = 176 - (month[key] / chartMaximum) * 145;
        return `${x},${y}`;
      })
      .join(" ");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setSaving(true);
    const request: TransactionRequest = {
      ...form,
      amount: Number(form.amount),
    };
    try {
      if (editingTransaction) {
        const updated = await updateTransaction(editingTransaction.id, request);
        setTransactions((current) => current.map((transaction) =>
          transaction.id === updated.id ? updated : transaction,
        ));
      } else {
        const created = await createTransaction(request);
        setTransactions((current) => [created, ...current]);
      }
      setForm({
        name: "",
        category: "Food",
        amount: "",
        transactionDate: new Date().toISOString().slice(0, 10),
        type: "EXPENSE",
      });
      setEditingTransaction(null);
      setShowForm(false);
    } catch (error) {
      console.error("Failed to save transaction:", error);
      setFormError(`Your transaction couldn't be ${editingTransaction ? "updated" : "saved"}. Please check the server connection and try again.`);
    } finally {
      setSaving(false);
    }
  }

  function openCreateForm() {
    setEditingTransaction(null);
    setFormError(null);
    setForm({
      name: "",
      category: "Food",
      amount: "",
      transactionDate: new Date().toISOString().slice(0, 10),
      type: "EXPENSE",
    });
    setShowForm(true);
  }

  function openEditForm(transaction: Transaction) {
    setEditingTransaction(transaction);
    setFormError(null);
    setForm({
      name: transaction.name,
      category: transaction.category,
      amount: String(transaction.amount),
      transactionDate: transaction.transactionDate,
      type: transaction.type,
    });
    setShowForm(true);
  }

  async function handleDeleteTransaction(transaction: Transaction) {
    if (!window.confirm(`Delete "${transaction.name}"? This can't be undone.`)) return;
    setActionError(null);
    try {
      await deleteTransaction(transaction.id);
      setTransactions((current) => current.filter((entry) => entry.id !== transaction.id));
    } catch (error) {
      console.error("Failed to delete transaction:", error);
      setActionError("That transaction couldn't be deleted. Please try again.");
    }
  }

  async function handleRecurringSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setSaving(true);
    const request: RecurringPaymentRequest = {
      ...recurringForm,
      amount: Number(recurringForm.amount),
    };
    try {
      const created = await createRecurringPayment(request);
      setRecurringPayments((current) => [...current, created].sort((a, b) => a.nextRunDate.localeCompare(b.nextRunDate)));
      setRecurringForm({
        name: "",
        category: "Housing",
        amount: "",
        firstDebitDate: new Date().toISOString().slice(0, 10),
        dayOfMonth: new Date().getDate(),
      });
      setShowRecurringForm(false);
    } catch (error) {
      console.error("Failed to create recurring payment:", error);
      setFormError("The monthly payment couldn't be scheduled. Please check the server connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleRecurringStatus(payment: RecurringPayment, active: boolean) {
    setActionError(null);
    try {
      const updated = await setRecurringPaymentActive(payment.id, active);
      setRecurringPayments((current) => current.map((entry) => entry.id === updated.id ? updated : entry));
    } catch (error) {
      console.error("Failed to update recurring payment:", error);
      setActionError("That monthly payment couldn't be updated. Please try again.");
    }
  }

  async function handleDeleteRecurring(payment: RecurringPayment) {
    if (!window.confirm(`Stop future entries for "${payment.name}"? Existing transactions will remain.`)) return;
    setActionError(null);
    try {
      await deleteRecurringPayment(payment.id);
      setRecurringPayments((current) => current.filter((entry) => entry.id !== payment.id));
    } catch (error) {
      console.error("Failed to stop recurring payment:", error);
      setActionError("That monthly payment couldn't be stopped. Please try again.");
    }
  }

  return (
    <div className={darkMode ? "app-shell dark-theme" : "app-shell"}>
      <aside className="sidebar">
        <a className="brand" href="#" onClick={() => setActiveNav("Overview")}>
          <span className="brand-mark"><span /></span>
          <span>pennywise<span className="brand-period">.</span></span>
        </a>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          {[
            { label: "Overview", icon: "grid" },
            { label: "Transactions", icon: "receipt" },
            { label: "Recurring", icon: "wallet" },
            { label: "Analytics", icon: "chart" },
            { label: "My accounts", icon: "wallet" },
          ].map((item) => (
            <a
              key={item.label}
              href={item.label === "Transactions" ? "#transactions" : item.label === "Recurring" ? "#recurring" : item.label === "Analytics" ? "#analytics" : "#overview"}
              className={activeNav === item.label ? "nav-link selected" : "nav-link"}
              onClick={() => setActiveNav(item.label)}
            >
              <Icon name={item.icon} />{item.label}
            </a>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button className="nav-link theme-toggle" onClick={() => setDarkMode((current) => !current)} aria-label={`Switch to ${darkMode ? "light" : "dark"} mode`}>
            <Icon name={darkMode ? "sun" : "moon"} />{darkMode ? "Light mode" : "Dark mode"}
          </button>
          <div className="profile-card">
            <div className="avatar">S</div>
            <div className="profile-copy"><strong>Shubham</strong><span>Personal account</span></div>
            <span className="profile-dots">···</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><span className="crumb-slash">/</span><strong>{activeNav}</strong></div>
          <div className="topbar-actions">
            <div className="date-chip">{new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" })}<span className="chevron">⌄</span></div>
            <button className="icon-button" aria-label="Search"><Icon name="search" /></button>
            <button className="icon-button notification-button" aria-label="Notifications"><Icon name="bell" /><i /></button>
            <button className="icon-button top-theme-toggle" onClick={() => setDarkMode((current) => !current)} aria-label={`Switch to ${darkMode ? "light" : "dark"} mode`}><Icon name={darkMode ? "sun" : "moon"} /></button>
            <div className="top-avatar">S</div>
          </div>
        </header>

        <div className="page-content" id="overview">
          <section className="welcome-row">
            <div>
              <p className="eyebrow">{new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</p>
              <h1>Your money, <span>in focus.</span></h1>
              <p className="welcome-subtitle">A little clarity goes a long way. Here's your financial snapshot.</p>
            </div>
            <button className="primary-button" onClick={openCreateForm}>
              <Icon name="plus" />Add transaction
            </button>
          </section>

          {loadError && (
            <div className="error-banner" role="alert">
              <span>{loadError}</span>
              <button onClick={() => void loadTransactions()}>Try again</button>
            </div>
          )}
          {actionError && <div className="error-banner" role="alert"><span>{actionError}</span><button onClick={() => setActionError(null)}>Dismiss</button></div>}

          <section className="summary-grid" aria-label="Financial summary">
            <article className="summary-card balance-card">
              <div className="card-heading"><span className="card-icon purple"><Icon name="wallet" /></span><span className="card-menu">···</span></div>
              <p className="metric-label">Total balance</p>
              <h2>{loading ? "—" : formatCurrency(metrics.balance)}</h2>
              <p className="metric-footnote"><span className="balance-indicator" />Across all your transactions</p>
              <div className="balance-decoration"><span /><span /><span /></div>
            </article>
            <article className="summary-card">
              <div className="card-heading"><span className="card-icon green"><span className="trend-arrow">↗</span></span><span className="period-label">This month</span></div>
              <p className="metric-label">Total income</p>
              <h2>{loading ? "—" : formatCurrency(metrics.income)}</h2>
              <p className="metric-footnote">Money coming in</p>
              <div className="mini-bars income-bars"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>
            </article>
            <article className="summary-card">
              <div className="card-heading"><span className="card-icon coral"><span className="trend-arrow">↗</span></span><span className="period-label">This month</span></div>
              <p className="metric-label">Total expenses</p>
              <h2>{loading ? "—" : formatCurrency(metrics.expenses)}</h2>
              <p className="metric-footnote">Money going out</p>
              <div className="mini-bars expense-bars"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>
            </article>
            <article className="summary-card">
              <div className="card-heading"><span className="card-icon blue"><span className="trend-arrow">◒</span></span><span className="period-label">This month</span></div>
              <p className="metric-label">Net savings</p>
              <h2>{loading ? "—" : formatCurrency(metrics.savings)}</h2>
              <p className="metric-footnote">Income minus expenses</p>
              <div className="savings-track"><span style={{ width: `${metrics.income > 0 ? Math.max(0, Math.min(100, (metrics.savings / metrics.income) * 100)) : 0}%` }} /></div>
            </article>
          </section>

          <section className="insights-grid" id="analytics">
            <article className="panel cashflow-panel">
              <div className="panel-heading">
                <div><h2>Cash flow</h2><p>Your income and expenses over time</p></div>
                <button className="select-button">Last 6 months <span>⌄</span></button>
              </div>
              <div className="chart-legend"><span><i className="legend-income" />Income</span><span><i className="legend-expense" />Expenses</span></div>
              <div className="line-chart">
                <div className="chart-y-labels"><span>{formatCurrency(chartMaximum)}</span><span>{formatCurrency(chartMaximum / 2)}</span><span>₹0</span></div>
                <svg viewBox="0 0 530 205" role="img" aria-label="Income and expenses over the last six months">
                  <defs>
                    <linearGradient id="incomeFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#6c63ff" stopOpacity=".17" /><stop offset="100%" stopColor="#6c63ff" stopOpacity="0" /></linearGradient>
                    <linearGradient id="expenseFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#ff9f68" stopOpacity=".13" /><stop offset="100%" stopColor="#ff9f68" stopOpacity="0" /></linearGradient>
                  </defs>
                  {[31, 103, 176].map((y) => <line key={y} x1="20" y1={y} x2="520" y2={y} className="chart-gridline" />)}
                  {!loading && monthlyFlow.every((month) => month.income === 0 && month.expenses === 0) ? (
                    <text x="265" y="106" textAnchor="middle" className="chart-empty">Add transactions to see your cash flow</text>
                  ) : (
                    <>
                      <polygon points={`30,176 ${chartPoints("income")} 530,176`} fill="url(#incomeFill)" />
                      <polygon points={`30,176 ${chartPoints("expenses")} 530,176`} fill="url(#expenseFill)" />
                      <polyline points={chartPoints("income")} className="chart-line income-line" />
                      <polyline points={chartPoints("expenses")} className="chart-line expense-line" />
                      {monthlyFlow.map((month, index) => {
                        const x = 30 + index * 100;
                        const incomeY = 176 - (month.income / chartMaximum) * 145;
                        const expenseY = 176 - (month.expenses / chartMaximum) * 145;
                        return <g key={month.label}><circle cx={x} cy={incomeY} r="3.5" className="income-dot" /><circle cx={x} cy={expenseY} r="3.5" className="expense-dot" /></g>;
                      })}
                    </>
                  )}
                  {monthlyFlow.map((month, index) => <text key={month.label} x={30 + index * 100} y="199" textAnchor="middle" className="chart-month">{month.label}</text>)}
                </svg>
              </div>
            </article>

            <article className="panel spending-panel">
              <div className="panel-heading">
                <div><h2>Spending breakdown</h2><p>Where your money goes this month</p></div>
                <button className="more-button" aria-label="More options">···</button>
              </div>
              {spendingByCategory.length ? (
                <>
                  <div className="donut-wrap">
                    <div className="donut" style={{ background: `conic-gradient(${spendingByCategory.map((item, index) => {
                      const total = metrics.expenses || 1;
                      const start = spendingByCategory.slice(0, index).reduce((sum, entry) => sum + entry.amount, 0) / total * 100;
                      const end = start + item.amount / total * 100;
                      return `${item.color} ${start}% ${end}%`;
                    }).join(", ")})` }}>
                      <div><strong>{formatCurrency(metrics.expenses)}</strong><span>Total spent</span></div>
                    </div>
                  </div>
                  <div className="category-list">
                    {spendingByCategory.slice(0, 4).map((item) => (
                      <div className="category-row" key={item.category}>
                        <span className="category-dot" style={{ background: item.color }} />
                        <span className="category-name">{item.category}</span>
                        <strong>{formatCurrency(item.amount)}</strong>
                        <span className="category-percent">{Math.round(item.amount / metrics.expenses * 100)}%</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="empty-breakdown"><div className="empty-ring">◎</div><strong>No spending to break down</strong><span>Your expense categories will show up here.</span></div>
              )}
            </article>
          </section>

          <section className="panel transactions-panel" id="transactions">
            <div className="panel-heading transactions-heading">
              <div><h2>Recent transactions</h2><p>A closer look at your latest activity</p></div>
              <a className="view-all" href="#transactions" onClick={() => setActiveNav("Transactions")}>View all <Icon name="arrow" /></a>
            </div>
            <div className="transaction-table-wrap">
              <table className="transaction-table">
                <thead><tr><th>TRANSACTION</th><th>CATEGORY</th><th>DATE</th><th>AMOUNT</th><th>TYPE</th><th>ACTIONS</th></tr></thead>
                <tbody>
                  {loading ? (
                    <tr><td className="table-state" colSpan={6}>Loading your transactions…</td></tr>
                  ) : sortedTransactions.length === 0 ? (
                    <tr><td className="table-state" colSpan={6}>No transactions yet. Add one to get started.</td></tr>
                  ) : sortedTransactions.slice(0, 6).map((transaction) => (
                    <tr key={transaction.id}>
                      <td><span className={`transaction-avatar ${transaction.type === "INCOME" ? "avatar-income" : "avatar-expense"}`}>{transaction.name.charAt(0).toUpperCase()}</span><strong>{transaction.name}</strong></td>
                      <td><span className="category-pill">{transaction.category}</span></td>
                      <td className="date-cell">{formatDate(transaction.transactionDate)}</td>
                      <td className={transaction.type === "INCOME" ? "amount-income" : "amount-expense"}>{transaction.type === "INCOME" ? "+" : "−"}{formatCurrency(Number(transaction.amount))}</td>
                      <td><span className={`type-badge ${transaction.type === "INCOME" ? "type-income" : "type-expense"}`}>{transaction.type === "INCOME" ? "Income" : "Expense"}</span></td>
                      <td><div className="row-actions"><button onClick={() => openEditForm(transaction)} aria-label={`Edit ${transaction.name}`}>Edit</button><button className="delete-action" onClick={() => void handleDeleteTransaction(transaction)} aria-label={`Delete ${transaction.name}`}>Delete</button></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
          <section className="panel recurring-panel" id="recurring">
            <div className="panel-heading transactions-heading">
              <div><h2>Monthly recurring</h2><p>Automatic expense entries for your regular payments</p></div>
              <button className="secondary-button" onClick={() => { setFormError(null); setShowRecurringForm(true); }}><Icon name="plus" />Add recurring</button>
            </div>
            <p className="recurring-disclaimer">These schedules add entries to your tracker only; they don't debit your bank account.</p>
            {recurringPayments.length === 0 ? (
              <div className="recurring-empty">No monthly payments scheduled yet.</div>
            ) : (
              <div className="recurring-list">
                {recurringPayments.map((payment) => (
                  <article className={`recurring-row${payment.active ? "" : " is-paused"}`} key={payment.id}>
                    <span className="recurring-avatar"><Icon name="receipt" /></span>
                    <div className="recurring-name"><strong>{payment.name}</strong><span>{payment.category} · Monthly on day {payment.dayOfMonth}</span></div>
                    <strong className="recurring-amount">{formatCurrency(Number(payment.amount))}</strong>
                    <div className="recurring-date"><span>{payment.active ? "Next entry" : "Paused"}</span><strong>{payment.active ? formatDate(payment.nextRunDate) : "—"}</strong></div>
                    <div className="recurring-actions">
                      <button onClick={() => void handleRecurringStatus(payment, !payment.active)}>{payment.active ? "Pause" : "Resume"}</button>
                      <button className="delete-action" onClick={() => void handleDeleteRecurring(payment)}>Stop</button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
          <footer className="page-footer"><span>Made for a little more financial peace of mind.</span><span>All amounts in Indian Rupees <b>·</b> Data stays yours</span></footer>
        </div>
      </main>

      {showForm && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowForm(false); }}>
          <section className="transaction-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <div className="modal-header"><div><p className="eyebrow">YOUR FINANCES</p><h2 id="modal-title">{editingTransaction ? "Edit transaction" : "Add a transaction"}</h2></div><button className="icon-button modal-close" onClick={() => setShowForm(false)} aria-label="Close"><Icon name="close" /></button></div>
            <p className="modal-description">{editingTransaction ? "Update the details for this transaction." : "Keep track of where your money is going."}</p>
            <form className="transaction-form" onSubmit={handleSubmit}>
              <div className="type-toggle" aria-label="Transaction type">
                <button type="button" className={form.type === "EXPENSE" ? "toggle-option active expense-active" : "toggle-option"} onClick={() => setForm({ ...form, type: "EXPENSE", category: form.category === "Income" ? "Food" : form.category })}>Expense</button>
                <button type="button" className={form.type === "INCOME" ? "toggle-option active income-active" : "toggle-option"} onClick={() => setForm({ ...form, type: "INCOME", category: "Income" })}>Income</button>
              </div>
              <label>What was it for?
                <input autoFocus type="text" placeholder="e.g. Weekly groceries" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required maxLength={100} />
              </label>
              <div className="form-row">
                <label>Amount
                  <div className="amount-input"><span>₹</span><input type="number" placeholder="0.00" min="0.01" step="0.01" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} required /></div>
                </label>
                <label>Date
                  <input type="date" max={new Date().toISOString().slice(0, 10)} value={form.transactionDate} onChange={(event) => setForm({ ...form, transactionDate: event.target.value })} required />
                </label>
              </div>
              <label>Category
                <select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
                  {(form.type === "INCOME" ? ["Income", "Freelance", "Investment", "Other"] : categories).map((category) => <option key={category}>{category}</option>)}
                </select>
              </label>
              {formError && <p className="form-error" role="alert">{formError}</p>}
              <div className="modal-actions"><button type="button" className="cancel-button" onClick={() => setShowForm(false)}>Cancel</button><button type="submit" className="primary-button" disabled={saving}>{saving ? "Saving…" : editingTransaction ? "Save changes" : "Save transaction"}<Icon name="arrow" /></button></div>
            </form>
          </section>
        </div>
      )}

      {showRecurringForm && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowRecurringForm(false); }}>
          <section className="transaction-modal" role="dialog" aria-modal="true" aria-labelledby="recurring-modal-title">
            <div className="modal-header"><div><p className="eyebrow">MONTHLY SCHEDULE</p><h2 id="recurring-modal-title">Add recurring payment</h2></div><button className="icon-button modal-close" onClick={() => setShowRecurringForm(false)} aria-label="Close"><Icon name="close" /></button></div>
            <p className="modal-description">We’ll add an expense entry on the first debit date and repeat monthly. No money moves from your bank.</p>
            <form className="transaction-form" onSubmit={handleRecurringSubmit}>
              <label>Payment name
                <input autoFocus type="text" placeholder="e.g. Rent" value={recurringForm.name} onChange={(event) => setRecurringForm({ ...recurringForm, name: event.target.value })} required maxLength={100} />
              </label>
              <div className="form-row">
                <label>Amount
                  <div className="amount-input"><span>₹</span><input type="number" placeholder="0.00" min="0.01" step="0.01" value={recurringForm.amount} onChange={(event) => setRecurringForm({ ...recurringForm, amount: event.target.value })} required /></div>
                </label>
                <label>First debit date
                  <input type="date" min={new Date().toISOString().slice(0, 10)} value={recurringForm.firstDebitDate} onChange={(event) => setRecurringForm({ ...recurringForm, firstDebitDate: event.target.value })} required />
                </label>
              </div>
              <label>Repeat every month on
                <select value={recurringForm.dayOfMonth} onChange={(event) => setRecurringForm({ ...recurringForm, dayOfMonth: Number(event.target.value) })}>
                  {Array.from({ length: 31 }, (_, index) => index + 1).map((day) => <option key={day} value={day}>{formatOrdinalDay(day)}</option>)}
                </select>
              </label>
              <p className="recurring-day-hint">For shorter months, the entry is added on the last day; your chosen day resumes next month.</p>
              <label>Category
                <select value={recurringForm.category} onChange={(event) => setRecurringForm({ ...recurringForm, category: event.target.value })}>
                  {categories.map((category) => <option key={category}>{category}</option>)}
                </select>
              </label>
              {formError && <p className="form-error" role="alert">{formError}</p>}
              <div className="modal-actions"><button type="button" className="cancel-button" onClick={() => setShowRecurringForm(false)}>Cancel</button><button type="submit" className="primary-button" disabled={saving}>{saving ? "Scheduling…" : "Schedule monthly"}<Icon name="arrow" /></button></div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

export default App;

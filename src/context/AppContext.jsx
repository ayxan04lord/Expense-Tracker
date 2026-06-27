import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AppContext = createContext();
export const useApp = () => useContext(AppContext);

// Sabit valyuta məzənnələri (AZN əsas)
const EXCHANGE_RATES = { AZN: 1, USD: 0.588, EUR: 0.541, RUB: 53.2, TRY: 19.4, GBP: 0.463 };

const CURRENCY_SYMBOLS = { AZN: '₼', USD: '$', EUR: '€', RUB: '₽', TRY: '₺', GBP: '£' };

export { EXCHANGE_RATES, CURRENCY_SYMBOLS };

export const AppProvider = ({ children }) => {
  // --- Transactions ---
  const [transactions, setTransactions] = useState(() => {
    try { return JSON.parse(localStorage.getItem('transactions') || '[]'); } catch { return []; }
  });

  // --- Recurring transactions ---
  const [recurring, setRecurring] = useState(() => {
    try { return JSON.parse(localStorage.getItem('recurring') || '[]'); } catch { return []; }
  });

  // --- Budget limits per category ---
  const [budgets, setBudgets] = useState(() => {
    try { return JSON.parse(localStorage.getItem('budgets') || '{}'); } catch { return {}; }
  });

  // --- Goals ---
  const [goals, setGoals] = useState(() => {
    try { return JSON.parse(localStorage.getItem('goals') || '[]'); } catch { return []; }
  });

  // --- Theme ---
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');

  // --- Currency ---
  const [currency, setCurrency] = useState(() => localStorage.getItem('currency') || 'AZN');

  // --- Language ---
  const [language, setLanguage] = useState(() => localStorage.getItem('language') || 'az');

  // --- User ---
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('currentUser') || 'null'); } catch { return null; }
  });

  // --- Onboarding ---
  const [onboardingDone, setOnboardingDone] = useState(() =>
    localStorage.getItem('onboardingDone') === 'true'
  );

  // --- Notifications ---
  const [notifications, setNotifications] = useState([]);

  // Persist
  useEffect(() => { localStorage.setItem('transactions', JSON.stringify(transactions)); }, [transactions]);
  useEffect(() => { localStorage.setItem('recurring', JSON.stringify(recurring)); }, [recurring]);
  useEffect(() => { localStorage.setItem('budgets', JSON.stringify(budgets)); }, [budgets]);
  useEffect(() => { localStorage.setItem('goals', JSON.stringify(goals)); }, [goals]);
  useEffect(() => {
    localStorage.setItem('theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);
  useEffect(() => { localStorage.setItem('currency', currency); }, [currency]);
  useEffect(() => { localStorage.setItem('language', language); }, [language]);

  // Auto-apply recurring transactions on login
  useEffect(() => {
    if (!user || recurring.length === 0) return;
    const today = new Date().toISOString().split('T')[0];
    const todayMonth = today.slice(0, 7);
    recurring.forEach((r) => {
      const alreadyAdded = transactions.some(
        (t) => t.recurringId === r.id && t.date.startsWith(todayMonth)
      );
      if (!alreadyAdded) {
        const newT = { ...r, id: Date.now().toString() + Math.random(), recurringId: r.id, date: today, createdAt: new Date().toISOString() };
        setTransactions((prev) => [newT, ...prev]);
        addNotification(`🔄 Avtomatik əlavə: "${r.title}"`, 'info');
      }
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Transaction CRUD
  const addTransaction = useCallback((transaction) => {
    const newT = { ...transaction, id: Date.now().toString(), createdAt: new Date().toISOString() };
    setTransactions((prev) => [newT, ...prev]);

    // Budget alert
    if (transaction.type === 'expense' && budgets[transaction.category]) {
      const limit = Number(budgets[transaction.category]);
      const currentMonth = new Date().toISOString().slice(0, 7);
      setTransactions((prev) => {
        const monthTotal = prev
          .filter((t) => t.type === 'expense' && t.category === transaction.category && t.date.startsWith(currentMonth))
          .reduce((s, t) => s + Number(t.amount), 0) + Number(transaction.amount);
        if (monthTotal >= limit * 0.9) {
          addNotification(`⚠️ "${transaction.category}" büdcəsinə yaxınlaşırsınız! (${monthTotal.toFixed(0)} / ${limit} AZN)`, 'warning');
        }
        return prev;
      });
    }
  }, [budgets]);

  const deleteTransaction = useCallback((id) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const editTransaction = useCallback((id, updated) => {
    setTransactions((prev) => prev.map((t) => (t.id === id ? { ...t, ...updated } : t)));
  }, []);

  const importTransactions = useCallback((list) => {
    const withIds = list.map((t) => ({ ...t, id: Date.now().toString() + Math.random(), createdAt: new Date().toISOString() }));
    setTransactions((prev) => [...withIds, ...prev]);
  }, []);

  // Recurring CRUD
  const addRecurring = useCallback((r) => {
    setRecurring((prev) => [...prev, { ...r, id: Date.now().toString() }]);
  }, []);
  const deleteRecurring = useCallback((id) => {
    setRecurring((prev) => prev.filter((r) => r.id !== id));
  }, []);

  // Budget
  const setBudgetLimit = useCallback((category, amount) => {
    setBudgets((prev) => ({ ...prev, [category]: amount }));
  }, []);
  const removeBudget = useCallback((category) => {
    setBudgets((prev) => { const n = { ...prev }; delete n[category]; return n; });
  }, []);

  // Goals CRUD
  const addGoal = useCallback((goal) => {
    setGoals((prev) => [...prev, { ...goal, id: Date.now().toString(), createdAt: new Date().toISOString(), saved: 0 }]);
  }, []);
  const updateGoalSaved = useCallback((id, amount) => {
    setGoals((prev) => prev.map((g) => g.id === id ? { ...g, saved: Math.min(Number(g.saved) + Number(amount), Number(g.target)) } : g));
  }, []);
  const deleteGoal = useCallback((id) => {
    setGoals((prev) => prev.filter((g) => g.id !== id));
  }, []);

  // Notifications
  const addNotification = useCallback((message, type = 'info') => {
    const id = Date.now().toString();
    setNotifications((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setNotifications((prev) => prev.filter((n) => n.id !== id)), 5000);
  }, []);
  const dismissNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  // Auth
  const login = useCallback((userData) => {
    const withJoin = { ...userData, joinDate: userData.joinDate || new Date().toISOString() };
    setUser(withJoin);
    localStorage.setItem('currentUser', JSON.stringify(withJoin));
  }, []);
  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('currentUser');
  }, []);
  const updateUser = useCallback((fields) => {
    setUser((prev) => {
      const updated = { ...prev, ...fields };
      localStorage.setItem('currentUser', JSON.stringify(updated));
      // Also update users list so login still works
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      const idx = users.findIndex((u) => u.username === updated.username);
      if (idx !== -1) { users[idx] = { ...users[idx], ...fields }; localStorage.setItem('users', JSON.stringify(users)); }
      return updated;
    });
  }, []);

  // Theme / Currency / Language
  const toggleTheme = useCallback(() => setTheme((p) => (p === 'light' ? 'dark' : 'light')), []);

  // Onboarding
  const completeOnboarding = useCallback(() => {
    setOnboardingDone(true);
    localStorage.setItem('onboardingDone', 'true');
  }, []);

  const loadDemoData = useCallback(() => {
    const demo = [
      { title: 'Maaş', amount: 2500, type: 'income', category: 'Maaş', date: new Date().toISOString().split('T')[0], note: 'Aprel maaşı' },
      { title: 'Freelance iş', amount: 800, type: 'income', category: 'Freelance', date: new Date().toISOString().split('T')[0], note: '' },
      { title: 'Supermarket', amount: 120, type: 'expense', category: 'Ərzaq', date: new Date().toISOString().split('T')[0], note: 'Həftəlik alış-veriş' },
      { title: 'Metro / Avtobus', amount: 30, type: 'expense', category: 'Nəqliyyat', date: new Date().toISOString().split('T')[0], note: '' },
      { title: 'Elektrik', amount: 45, type: 'expense', category: 'Kommunal', date: new Date().toISOString().split('T')[0], note: '' },
      { title: 'Kino', amount: 20, type: 'expense', category: 'Əyləncə', date: new Date().toISOString().split('T')[0], note: '' },
    ];
    importTransactions(demo);
    completeOnboarding();
  }, [importTransactions, completeOnboarding]);

  // Computed
  const totalIncome = transactions.filter((t) => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
  const totalExpense = transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
  const balance = totalIncome - totalExpense;

  const convertAmount = useCallback((aznAmount) => {
    const rate = EXCHANGE_RATES[currency] || 1;
    return Number(aznAmount) * rate;
  }, [currency]);

  const formatMoney = useCallback((aznAmount) => {
    const converted = convertAmount(aznAmount);
    const sym = CURRENCY_SYMBOLS[currency] || currency;
    return `${sym}${converted.toLocaleString('az-AZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }, [convertAmount, currency]);

  return (
    <AppContext.Provider value={{
      transactions, addTransaction, deleteTransaction, editTransaction, importTransactions,
      recurring, addRecurring, deleteRecurring,
      budgets, setBudgetLimit, removeBudget,
      goals, addGoal, updateGoalSaved, deleteGoal,
      theme, toggleTheme,
      currency, setCurrency,
      language, setLanguage,
      user, login, logout, updateUser,
      onboardingDone, completeOnboarding, loadDemoData,
      notifications, addNotification, dismissNotification,
      totalIncome, totalExpense, balance,
      convertAmount, formatMoney,
      currencySymbol: CURRENCY_SYMBOLS[currency] || currency,
    }}>
      {children}
    </AppContext.Provider>
  );
};

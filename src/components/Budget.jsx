import { useState } from 'react';
import { useApp } from '../context/AppContext';

const EXPENSE_CATEGORIES = ['Ərzaq', 'Nəqliyyat', 'Mənzil', 'Sağlamlıq', 'Əyləncə', 'Geyim', 'Təhsil', 'Kommunal', 'Digər'];

const Budget = () => {
  const { budgets, setBudgetLimit, removeBudget, transactions, formatMoney } = useApp();
  const [form, setForm] = useState({ category: '', amount: '' });
  const [error, setError] = useState('');

  const currentMonth = new Date().toISOString().slice(0, 7);

  const getSpent = (category) =>
    transactions
      .filter((t) => t.type === 'expense' && t.category === category && t.date.startsWith(currentMonth))
      .reduce((s, t) => s + Number(t.amount), 0);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.category) { setError('Kateqoriya seçin'); return; }
    if (!form.amount || Number(form.amount) <= 0) { setError('Düzgün limit daxil edin'); return; }
    setBudgetLimit(form.category, Number(form.amount));
    setForm({ category: '', amount: '' });
    setError('');
  };

  return (
    <div className="budget-section">
      <div className="section-header">
        <h2 className="section-title">🎯 Büdcə Limitləri</h2>
        <p className="section-sub">Cari ay üçün kateqoriya büdcələri</p>
      </div>

      <div className="budget-form-card">
        <form onSubmit={handleAdd} className="budget-form">
          <div className="form-group">
            <label>Kateqoriya</label>
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              <option value="">Seçin...</option>
              {EXPENSE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Aylıq Limit (AZN)</label>
            <input
              type="number" min="1" step="0.01" placeholder="0.00"
              value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })}
            />
          </div>
          {error && <span className="error-msg">{error}</span>}
          <button type="submit" className="btn btn-primary">Limit Əlavə Et</button>
        </form>
      </div>

      {Object.keys(budgets).length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🎯</div>
          <p>Hələ büdcə limiti yoxdur. Yuxarıdan əlavə edin.</p>
        </div>
      ) : (
        <div className="budget-list">
          {Object.entries(budgets).map(([category, limit]) => {
            const spent = getSpent(category);
            const pct = Math.min((spent / Number(limit)) * 100, 100);
            const isOver = spent > Number(limit);
            const isWarn = !isOver && pct >= 80;

            return (
              <div key={category} className={`budget-item ${isOver ? 'over' : isWarn ? 'warn' : ''}`}>
                <div className="budget-item-header">
                  <span className="budget-category">{category}</span>
                  <div className="budget-amounts">
                    <span className={`budget-spent ${isOver ? 'negative' : ''}`}>{formatMoney(spent)}</span>
                    <span className="budget-separator">/</span>
                    <span className="budget-limit">{formatMoney(Number(limit))}</span>
                  </div>
                  <button className="action-btn delete-btn" onClick={() => removeBudget(category)} title="Sil">🗑️</button>
                </div>
                <div className="budget-bar">
                  <div
                    className={`budget-bar-fill ${isOver ? 'over' : isWarn ? 'warn' : ''}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="budget-footer">
                  <span className={`budget-status ${isOver ? 'negative' : isWarn ? 'warn-text' : 'positive'}`}>
                    {isOver
                      ? `⚠️ Limit ${formatMoney(spent - Number(limit))} aşılıb!`
                      : `✓ Qalıq: ${formatMoney(Number(limit) - spent)}`}
                  </span>
                  <span className="budget-pct">{pct.toFixed(0)}%</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Budget;

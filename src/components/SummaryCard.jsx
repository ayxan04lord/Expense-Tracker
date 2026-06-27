import { useApp } from '../context/AppContext';

const SummaryCard = () => {
  const { balance, totalIncome, totalExpense, formatMoney, transactions } = useApp();

  const currentMonth = new Date().toISOString().slice(0, 7);
  const monthIncome = transactions.filter((t) => t.type === 'income' && t.date.startsWith(currentMonth)).reduce((s, t) => s + Number(t.amount), 0);
  const monthExpense = transactions.filter((t) => t.type === 'expense' && t.date.startsWith(currentMonth)).reduce((s, t) => s + Number(t.amount), 0);
  const savingsRate = totalIncome > 0 ? ((balance / totalIncome) * 100).toFixed(1) : 0;

  return (
    <div className="summary-grid">
      <div className="summary-card balance-card">
        <div className="summary-card-header">
          <span className="summary-icon">💳</span>
          <span className="summary-label">Cari Balans</span>
        </div>
        <div className={`summary-amount ${balance >= 0 ? 'positive' : 'negative'}`}>
          {formatMoney(balance)}
        </div>
        <div className="summary-bar">
          <div
            className="summary-bar-fill"
            style={{ width: totalIncome > 0 ? `${Math.min(Math.max((balance / totalIncome) * 100, 0), 100)}%` : '0%' }}
          />
        </div>
        <div className="summary-meta">Qənaət faizi: {savingsRate}%</div>
      </div>

      <div className="summary-card income-card">
        <div className="summary-card-header">
          <span className="summary-icon">📈</span>
          <span className="summary-label">Ümumi Gəlir</span>
        </div>
        <div className="summary-amount positive">{formatMoney(totalIncome)}</div>
        <div className="summary-meta">Bu ay: {formatMoney(monthIncome)}</div>
      </div>

      <div className="summary-card expense-card">
        <div className="summary-card-header">
          <span className="summary-icon">📉</span>
          <span className="summary-label">Ümumi Xərc</span>
        </div>
        <div className="summary-amount negative">{formatMoney(totalExpense)}</div>
        <div className="summary-meta">Bu ay: {formatMoney(monthExpense)}</div>
      </div>
    </div>
  );
};

export default SummaryCard;

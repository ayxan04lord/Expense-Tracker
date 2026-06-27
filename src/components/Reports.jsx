import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, BarChart, Bar,
} from 'recharts';
import { useApp } from '../context/AppContext';

const Reports = () => {
  const { transactions, formatMoney } = useApp();

  if (transactions.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">📈</div>
        <p>Hesabat üçün əməliyyat əlavə edin.</p>
      </div>
    );
  }

  // Monthly data (last 12 months)
  const monthlyMap = transactions.reduce((acc, t) => {
    const m = t.date.slice(0, 7);
    if (!acc[m]) acc[m] = { month: m, income: 0, expense: 0, balance: 0 };
    if (t.type === 'income') acc[m].income += Number(t.amount);
    else acc[m].expense += Number(t.amount);
    acc[m].balance = acc[m].income - acc[m].expense;
    return acc;
  }, {});

  const monthlyData = Object.values(monthlyMap)
    .sort((a, b) => a.month.localeCompare(b.month))
    .slice(-12);

  // Top 5 expense categories
  const catMap = transactions
    .filter((t) => t.type === 'expense')
    .reduce((acc, t) => { acc[t.category] = (acc[t.category] || 0) + Number(t.amount); return acc; }, {});
  const top5 = Object.entries(catMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, value]) => ({ name, value }));

  // Averages
  const days = new Set(transactions.map((t) => t.date)).size || 1;
  const totalExpense = transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
  const avgDaily = totalExpense / days;

  const months = new Set(transactions.map((t) => t.date.slice(0, 7))).size || 1;
  const avgMonthly = totalExpense / months;

  // Best and worst months
  const sortedMonths = [...monthlyData].sort((a, b) => b.balance - a.balance);
  const bestMonth = sortedMonths[0];
  const worstMonth = sortedMonths[sortedMonths.length - 1];

  return (
    <div className="reports-section">
      <div className="section-header">
        <h2 className="section-title">📈 Hesabat və Analiz</h2>
        <p className="section-sub">Maliyyə vəziyyətinizin dərin təhlili</p>
      </div>

      {/* Stats row */}
      <div className="report-stats-grid">
        <div className="report-stat-card">
          <span className="report-stat-icon">📅</span>
          <div>
            <div className="report-stat-value">{formatMoney(avgDaily)}</div>
            <div className="report-stat-label">Ortalama Gündəlik Xərc</div>
          </div>
        </div>
        <div className="report-stat-card">
          <span className="report-stat-icon">🗓️</span>
          <div>
            <div className="report-stat-value">{formatMoney(avgMonthly)}</div>
            <div className="report-stat-label">Ortalama Aylıq Xərc</div>
          </div>
        </div>
        {bestMonth && (
          <div className="report-stat-card positive-card">
            <span className="report-stat-icon">🏆</span>
            <div>
              <div className="report-stat-value positive">{bestMonth.month}</div>
              <div className="report-stat-label">Ən Yaxşı Ay ({formatMoney(bestMonth.balance)})</div>
            </div>
          </div>
        )}
        {worstMonth && (
          <div className="report-stat-card negative-card">
            <span className="report-stat-icon">📉</span>
            <div>
              <div className="report-stat-value negative">{worstMonth.month}</div>
              <div className="report-stat-label">Ən Pis Ay ({formatMoney(worstMonth.balance)})</div>
            </div>
          </div>
        )}
      </div>

      {/* Trend line chart */}
      {monthlyData.length > 1 && (
        <div className="chart-card">
          <h4>📊 Aylıq Balans Trendi</h4>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={monthlyData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v) => formatMoney(v)} />
              <Legend />
              <Line type="monotone" dataKey="income" name="Gəlir" stroke="#10b981" strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="expense" name="Xərc" stroke="#ef4444" strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="balance" name="Balans" stroke="#6366f1" strokeWidth={2.5} dot={{ r: 4 }} strokeDasharray="5 5" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Top 5 categories */}
      {top5.length > 0 && (
        <div className="chart-card">
          <h4>🏆 Ən Çox Xərc Olunan Top 5 Kateqoriya</h4>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={top5} layout="vertical" margin={{ top: 5, right: 30, left: 60, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v) => formatMoney(v)} />
              <Bar dataKey="value" name="Məbləğ" fill="#6366f1" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Monthly comparison table */}
      {monthlyData.length > 0 && (
        <div className="report-table-card">
          <h4>📋 Aylıq Müqayisə Cədvəli</h4>
          <div className="report-table-wrapper">
            <table className="report-table">
              <thead>
                <tr>
                  <th>Ay</th>
                  <th>Gəlir</th>
                  <th>Xərc</th>
                  <th>Balans</th>
                  <th>Qənaət %</th>
                </tr>
              </thead>
              <tbody>
                {[...monthlyData].reverse().map((row) => {
                  const savePct = row.income > 0 ? ((row.balance / row.income) * 100).toFixed(1) : '0';
                  return (
                    <tr key={row.month}>
                      <td>{row.month}</td>
                      <td className="positive">{formatMoney(row.income)}</td>
                      <td className="negative">{formatMoney(row.expense)}</td>
                      <td className={row.balance >= 0 ? 'positive' : 'negative'}>{formatMoney(row.balance)}</td>
                      <td className={Number(savePct) >= 0 ? 'positive' : 'negative'}>{savePct}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;

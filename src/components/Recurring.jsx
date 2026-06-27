import { useState } from 'react';
import { useApp } from '../context/AppContext';

const CATEGORIES = {
  income: ['Maaş', 'Freelance', 'Biznes', 'İnvestisiya', 'Hədiyyə', 'Digər'],
  expense: ['Ərzaq', 'Nəqliyyat', 'Mənzil', 'Sağlamlıq', 'Əyləncə', 'Geyim', 'Təhsil', 'Kommunal', 'Digər'],
};

const Recurring = () => {
  const { recurring, addRecurring, deleteRecurring, formatMoney } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', amount: '', type: 'expense', category: '', note: '' });
  const [error, setError] = useState('');

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.title.trim()) { setError('Başlıq tələb olunur'); return; }
    if (!form.amount || Number(form.amount) <= 0) { setError('Məbləğ tələb olunur'); return; }
    if (!form.category) { setError('Kateqoriya seçin'); return; }
    addRecurring(form);
    setForm({ title: '', amount: '', type: 'expense', category: '', note: '' });
    setError('');
    setShowForm(false);
  };

  const cats = CATEGORIES[form.type] || [];

  return (
    <div className="recurring-section">
      <div className="section-header">
        <div>
          <h2 className="section-title">🔄 Təkrarlanan Əməliyyatlar</h2>
          <p className="section-sub">Hər ay avtomatik əlavə olunan sabit ödənişlər</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm((s) => !s)}>
          {showForm ? 'Ləğv Et' : '+ Əlavə Et'}
        </button>
      </div>

      {showForm && (
        <div className="transaction-form-card">
          <div className="type-toggle">
            <button type="button" className={`type-btn ${form.type === 'income' ? 'active income' : ''}`}
              onClick={() => setForm({ ...form, type: 'income', category: '' })}>📈 Gəlir</button>
            <button type="button" className={`type-btn ${form.type === 'expense' ? 'active expense' : ''}`}
              onClick={() => setForm({ ...form, type: 'expense', category: '' })}>📉 Xərc</button>
          </div>
          <form onSubmit={handleAdd}>
            <div className="form-row">
              <div className="form-group">
                <label>Başlıq *</label>
                <input type="text" placeholder="İcarə, Abunəlik..." value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Məbləğ (AZN) *</label>
                <input type="number" min="0.01" step="0.01" placeholder="0.00" value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Kateqoriya *</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  <option value="">Seçin...</option>
                  {cats.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Qeyd</label>
                <input type="text" placeholder="Əlavə qeyd..." value={form.note}
                  onChange={(e) => setForm({ ...form, note: e.target.value })} />
              </div>
            </div>
            {error && <span className="error-msg">{error}</span>}
            <div className="form-actions">
              <button type="submit" className="btn btn-primary">Əlavə Et</button>
            </div>
          </form>
        </div>
      )}

      {recurring.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🔄</div>
          <p>Hələ təkrarlanan əməliyyat yoxdur.</p>
        </div>
      ) : (
        <div className="recurring-list">
          {recurring.map((r) => (
            <div key={r.id} className={`transaction-item ${r.type}`}>
              <div className="transaction-icon">🔄</div>
              <div className="transaction-info">
                <span className="transaction-title">{r.title}</span>
                <div className="transaction-meta">
                  <span className="transaction-category">{r.category}</span>
                  <span className="transaction-date">Hər ay avtomatik</span>
                  {r.note && <span className="transaction-note">📝 {r.note}</span>}
                </div>
              </div>
              <div className="transaction-right">
                <span className={`transaction-amount ${r.type}`}>
                  {r.type === 'income' ? '+' : '-'}{formatMoney(r.amount)}
                </span>
                <div className="transaction-actions" style={{ opacity: 1 }}>
                  <button className="action-btn delete-btn" onClick={() => deleteRecurring(r.id)}>🗑️</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Recurring;

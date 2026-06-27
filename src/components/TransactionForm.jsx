import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';

const CATEGORIES = {
  income: ['Maaş', 'Freelance', 'Biznes', 'İnvestisiya', 'Hədiyyə', 'Digər'],
  expense: ['Ərzaq', 'Nəqliyyat', 'Mənzil', 'Sağlamlıq', 'Əyləncə', 'Geyim', 'Təhsil', 'Kommunal', 'Digər'],
};

const SOURCES = ['Bank kartı', 'Nağd', 'Online', 'Köçürmə', 'Digər'];

const emptyForm = {
  title: '',
  amount: '',
  type: 'expense',
  category: '',
  date: new Date().toISOString().split('T')[0],
  note: '',
  source: 'Bank kartı',
};

const TransactionForm = ({ editData, onCancelEdit, autoOpen, onClose }) => {
  const { addTransaction, editTransaction } = useApp();
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (editData) { setForm(editData); setIsOpen(true); }
  }, [editData]);

  useEffect(() => {
    if (autoOpen) setIsOpen(true);
  }, [autoOpen]);

  const validate = () => {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Başlıq tələb olunur';
    if (!form.amount || Number(form.amount) <= 0) errs.amount = 'Düzgün məbləğ daxil edin';
    if (!form.category) errs.category = 'Kateqoriya seçin';
    if (!form.date) errs.date = 'Tarix tələb olunur';
    return errs;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    if (editData) {
      editTransaction(editData.id, form);
      onCancelEdit?.();
    } else {
      addTransaction(form);
    }
    setForm(emptyForm);
    setErrors({});
    setIsOpen(false);
    onClose?.();
  };

  const handleCancel = () => {
    setForm(emptyForm);
    setErrors({});
    setIsOpen(false);
    onCancelEdit?.();
    onClose?.();
  };

  // Keyboard: Escape closes
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape' && isOpen) handleCancel(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const categories = CATEGORIES[form.type] || [];

  return (
    <div className="form-section">
      {!isOpen && !editData ? (
        <button className="btn btn-primary add-btn" onClick={() => setIsOpen(true)}>
          <span>+</span> Əməliyyat Əlavə Et
        </button>
      ) : (
        <div className="transaction-form-card">
          <h3 className="form-title">
            {editData ? '✏️ Əməliyyatı Redaktə Et' : '➕ Yeni Əməliyyat'}
          </h3>

          <div className="type-toggle">
            <button type="button" className={`type-btn ${form.type === 'income' ? 'active income' : ''}`}
              onClick={() => setForm({ ...form, type: 'income', category: '' })}>📈 Gəlir</button>
            <button type="button" className={`type-btn ${form.type === 'expense' ? 'active expense' : ''}`}
              onClick={() => setForm({ ...form, type: 'expense', category: '' })}>📉 Xərc</button>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-row">
              <div className="form-group">
                <label>Başlıq *</label>
                <input type="text" placeholder="Əməliyyat başlığı" value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className={errors.title ? 'error' : ''} autoFocus />
                {errors.title && <span className="error-msg">{errors.title}</span>}
              </div>
              <div className="form-group">
                <label>Məbləğ (AZN) *</label>
                <input type="number" placeholder="0.00" min="0" step="0.01" value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  className={errors.amount ? 'error' : ''} />
                {errors.amount && <span className="error-msg">{errors.amount}</span>}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Kateqoriya *</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className={errors.category ? 'error' : ''}>
                  <option value="">Kateqoriya seçin</option>
                  {categories.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                </select>
                {errors.category && <span className="error-msg">{errors.category}</span>}
              </div>
              <div className="form-group">
                <label>Tarix *</label>
                <input type="date" value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className={errors.date ? 'error' : ''} />
                {errors.date && <span className="error-msg">{errors.date}</span>}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Mənbə</label>
                <select value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })}>
                  {SOURCES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Qeyd</label>
                <input type="text" placeholder="Əlavə qeyd..." value={form.note}
                  onChange={(e) => setForm({ ...form, note: e.target.value })} />
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className={`btn ${form.type === 'income' ? 'btn-income' : 'btn-expense'}`}>
                {editData ? 'Yadda Saxla' : 'Əlavə Et'}
              </button>
              <button type="button" className="btn btn-ghost" onClick={handleCancel}>Ləğv Et</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default TransactionForm;

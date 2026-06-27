import { useState } from 'react';
import { useApp } from '../context/AppContext';

const GOAL_ICONS = ['🏠', '🚗', '✈️', '💻', '📱', '🎓', '💍', '🏖️', '💰', '🎯'];

const Goals = () => {
  const { goals, addGoal, updateGoalSaved, deleteGoal, formatMoney } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [addAmount, setAddAmount] = useState({});
  const [form, setForm] = useState({ title: '', target: '', icon: '🎯', deadline: '' });
  const [error, setError] = useState('');

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.title.trim()) { setError('Başlıq tələb olunur'); return; }
    if (!form.target || Number(form.target) <= 0) { setError('Hədəf məbləğ tələb olunur'); return; }
    addGoal(form);
    setForm({ title: '', target: '', icon: '🎯', deadline: '' });
    setError('');
    setShowForm(false);
  };

  const handleSaveAdd = (goalId) => {
    const amount = addAmount[goalId];
    if (!amount || Number(amount) <= 0) return;
    updateGoalSaved(goalId, amount);
    setAddAmount((prev) => ({ ...prev, [goalId]: '' }));
  };

  return (
    <div className="goals-section">
      <div className="section-header">
        <div>
          <h2 className="section-title">🏆 Maliyyə Hədəfləri</h2>
          <p className="section-sub">Qənaət məqsədlərinizi izləyin</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm((s) => !s)}>
          {showForm ? 'Ləğv Et' : '+ Hədəf Əlavə Et'}
        </button>
      </div>

      {showForm && (
        <div className="goal-form-card">
          <form onSubmit={handleAdd}>
            <div className="form-row">
              <div className="form-group">
                <label>Başlıq *</label>
                <input type="text" placeholder="Ev, Maşın, Tətil..." value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Hədəf Məbləğ (AZN) *</label>
                <input type="number" min="1" placeholder="0.00" value={form.target}
                  onChange={(e) => setForm({ ...form, target: e.target.value })} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Son Tarix</label>
                <input type="date" value={form.deadline}
                  onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
              </div>
              <div className="form-group">
                <label>İkon</label>
                <div className="icon-picker">
                  {GOAL_ICONS.map((ic) => (
                    <button type="button" key={ic}
                      className={`icon-opt ${form.icon === ic ? 'selected' : ''}`}
                      onClick={() => setForm({ ...form, icon: ic })}>
                      {ic}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            {error && <span className="error-msg">{error}</span>}
            <div className="form-actions">
              <button type="submit" className="btn btn-primary">Əlavə Et</button>
            </div>
          </form>
        </div>
      )}

      {goals.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🏆</div>
          <p>Hələ hədəf yoxdur. Yuxarıdan əlavə edin.</p>
        </div>
      ) : (
        <div className="goals-grid">
          {goals.map((goal) => {
            const pct = Math.min((Number(goal.saved) / Number(goal.target)) * 100, 100);
            const done = pct >= 100;
            const remaining = Number(goal.target) - Number(goal.saved);
            const daysLeft = goal.deadline
              ? Math.ceil((new Date(goal.deadline) - new Date()) / (1000 * 60 * 60 * 24))
              : null;

            return (
              <div key={goal.id} className={`goal-card ${done ? 'done' : ''}`}>
                <div className="goal-card-header">
                  <span className="goal-icon">{goal.icon}</span>
                  <div className="goal-info">
                    <span className="goal-title">{goal.title}</span>
                    {done && <span className="goal-badge">✅ Tamamlandı</span>}
                  </div>
                  <button className="action-btn delete-btn" onClick={() => deleteGoal(goal.id)}>🗑️</button>
                </div>

                <div className="goal-amounts">
                  <span className="goal-saved">{formatMoney(goal.saved)}</span>
                  <span className="goal-sep"> / </span>
                  <span className="goal-target">{formatMoney(goal.target)}</span>
                </div>

                <div className="goal-bar">
                  <div className="goal-bar-fill" style={{ width: `${pct}%` }} />
                </div>

                <div className="goal-footer">
                  <span className="goal-pct">{pct.toFixed(0)}%</span>
                  {!done && <span className="goal-remaining">Qalıq: {formatMoney(remaining)}</span>}
                  {daysLeft !== null && !done && (
                    <span className={`goal-deadline ${daysLeft < 0 ? 'negative' : daysLeft < 30 ? 'warn-text' : ''}`}>
                      {daysLeft < 0 ? `${Math.abs(daysLeft)} gün keçdi` : `${daysLeft} gün qaldı`}
                    </span>
                  )}
                </div>

                {!done && (
                  <div className="goal-add-savings">
                    <input
                      type="number" min="0.01" step="0.01" placeholder="Məbləğ əlavə et..."
                      value={addAmount[goal.id] || ''}
                      onChange={(e) => setAddAmount((prev) => ({ ...prev, [goal.id]: e.target.value }))}
                    />
                    <button className="btn btn-income btn-sm" onClick={() => handleSaveAdd(goal.id)}>
                      + Əlavə Et
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Goals;

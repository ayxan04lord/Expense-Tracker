import { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';

const AVATAR_COLORS = [
  '#6366f1', '#10b981', '#f59e0b', '#ef4444', '#3b82f6',
  '#8b5cf6', '#ec4899', '#14b8a6', '#f97316', '#64748b',
];

const Profile = () => {
  const { user, updateUser, logout, transactions, goals, formatMoney, addNotification } = useApp();

  const [editMode, setEditMode] = useState(false);
  const [pwMode, setPwMode] = useState(false);
  const [form, setForm] = useState({ name: user.name, bio: user.bio || '', phone: user.phone || '', avatarColor: user.avatarColor || '#6366f1' });
  const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '' });
  const [pwError, setPwError] = useState('');
  const [formError, setFormError] = useState('');
  const avatarInputRef = useRef();

  // --- Stats ---
  const totalIncome = transactions.filter((t) => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
  const totalExpense = transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
  const balance = totalIncome - totalExpense;
  const goalsCompleted = goals.filter((g) => Number(g.saved) >= Number(g.target)).length;
  const joinDate = user.joinDate ? new Date(user.joinDate).toLocaleDateString('az-AZ', { day: '2-digit', month: 'long', year: 'numeric' }) : '—';
  const mostSpentCat = (() => {
    const map = transactions.filter((t) => t.type === 'expense').reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + Number(t.amount); return acc;
    }, {});
    const sorted = Object.entries(map).sort((a, b) => b[1] - a[1]);
    return sorted[0]?.[0] || '—';
  })();

  // --- Save profile ---
  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim()) { setFormError('Ad tələb olunur'); return; }
    updateUser({ name: form.name.trim(), bio: form.bio, phone: form.phone, avatarColor: form.avatarColor });
    addNotification('✅ Profil yeniləndi!', 'info');
    setFormError('');
    setEditMode(false);
  };

  // --- Change password ---
  const handlePasswordChange = (e) => {
    e.preventDefault();
    setPwError('');
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const idx = users.findIndex((u) => u.username === user.username);
    if (idx === -1) { setPwError('İstifadəçi tapılmadı.'); return; }
    if (users[idx].password !== pwForm.current) { setPwError('Cari şifrə yanlışdır.'); return; }
    if (pwForm.next.length < 6) { setPwError('Yeni şifrə ən azı 6 simvol olmalıdır.'); return; }
    if (pwForm.next !== pwForm.confirm) { setPwError('Şifrələr uyğun gəlmir.'); return; }
    users[idx].password = pwForm.next;
    localStorage.setItem('users', JSON.stringify(users));
    addNotification('🔐 Şifrə uğurla dəyişdirildi!', 'info');
    setPwForm({ current: '', next: '', confirm: '' });
    setPwMode(false);
  };

  // --- Avatar upload (base64) ---
  const handleAvatarFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { addNotification('⚠️ Fayl 2MB-dan böyük ola bilməz.', 'warning'); return; }
    const reader = new FileReader();
    reader.onload = (ev) => {
      updateUser({ avatarImg: ev.target.result });
      addNotification('✅ Profil şəkli yeniləndi!', 'info');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const removeAvatar = () => {
    updateUser({ avatarImg: null });
    addNotification('Profil şəkli silindi.', 'info');
  };

  const initials = (user.name || 'U').split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  const avatarColor = user.avatarColor || '#6366f1';

  return (
    <div className="profile-page">

      {/* ── Hero banner ── */}
      <div className="profile-banner">
        <div className="profile-banner-bg" />
        <div className="profile-hero">

          {/* Avatar */}
          <div className="profile-avatar-wrap">
            {user.avatarImg
              ? <img src={user.avatarImg} alt="avatar" className="profile-avatar-img" />
              : <div className="profile-avatar-circle" style={{ background: avatarColor }}>{initials}</div>
            }
            <button className="avatar-edit-btn" onClick={() => avatarInputRef.current.click()} title="Şəkil yüklə">📷</button>
            <input ref={avatarInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleAvatarFile} />
          </div>

          {/* Name & info */}
          <div className="profile-hero-info">
            <h1 className="profile-name">{user.name}</h1>
            <p className="profile-username">@{user.username}</p>
            {user.bio && <p className="profile-bio">{user.bio}</p>}
            <div className="profile-meta-row">
              {user.phone && <span className="profile-meta-item">📞 {user.phone}</span>}
              <span className="profile-meta-item">📅 Qeydiyyat: {joinDate}</span>
              <span className="profile-meta-item">💰 {transactions.length} əməliyyat</span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="profile-hero-actions">
            <button className="btn btn-primary" onClick={() => { setEditMode((s) => !s); setPwMode(false); }}>
              {editMode ? '✕ Ləğv Et' : '✏️ Redaktə Et'}
            </button>
            <button className="btn btn-ghost" onClick={() => { setPwMode((s) => !s); setEditMode(false); }}>
              🔐 Şifrə Dəyiş
            </button>
            {user.avatarImg && (
              <button className="btn btn-ghost btn-sm" onClick={removeAvatar}>🗑️ Şəkli Sil</button>
            )}
          </div>
        </div>
      </div>

      <div className="profile-body">

        {/* ── Edit form ── */}
        {editMode && (
          <div className="profile-card">
            <h3 className="profile-card-title">✏️ Profili Redaktə Et</h3>
            <form onSubmit={handleSave} className="profile-edit-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Ad Soyad *</label>
                  <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ad Soyad" />
                </div>
                <div className="form-group">
                  <label>Telefon</label>
                  <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+994 50 000 00 00" />
                </div>
              </div>
              <div className="form-group">
                <label>Haqqımda</label>
                <textarea
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  placeholder="Özünüz haqqında qısa məlumat..."
                  rows={3}
                  className="profile-bio-input"
                />
              </div>
              <div className="form-group">
                <label>Avatar Rəngi</label>
                <div className="color-picker">
                  {AVATAR_COLORS.map((c) => (
                    <button
                      key={c} type="button"
                      className={`color-swatch ${form.avatarColor === c ? 'selected' : ''}`}
                      style={{ background: c }}
                      onClick={() => setForm({ ...form, avatarColor: c })}
                    />
                  ))}
                </div>
              </div>
              {formError && <span className="error-msg">{formError}</span>}
              <div className="form-actions">
                <button type="submit" className="btn btn-primary">Yadda Saxla</button>
                <button type="button" className="btn btn-ghost" onClick={() => setEditMode(false)}>Ləğv Et</button>
              </div>
            </form>
          </div>
        )}

        {/* ── Password form ── */}
        {pwMode && (
          <div className="profile-card">
            <h3 className="profile-card-title">🔐 Şifrəni Dəyiş</h3>
            <form onSubmit={handlePasswordChange} className="profile-edit-form">
              <div className="form-group">
                <label>Cari Şifrə</label>
                <input type="password" value={pwForm.current} onChange={(e) => setPwForm({ ...pwForm, current: e.target.value })} placeholder="••••••" required />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Yeni Şifrə</label>
                  <input type="password" value={pwForm.next} onChange={(e) => setPwForm({ ...pwForm, next: e.target.value })} placeholder="Ən azı 6 simvol" required />
                </div>
                <div className="form-group">
                  <label>Şifrəni Təsdiqlə</label>
                  <input type="password" value={pwForm.confirm} onChange={(e) => setPwForm({ ...pwForm, confirm: e.target.value })} placeholder="••••••" required />
                </div>
              </div>
              {pwError && <span className="auth-error" style={{ marginBottom: 4 }}>{pwError}</span>}
              <div className="form-actions">
                <button type="submit" className="btn btn-primary">Dəyiş</button>
                <button type="button" className="btn btn-ghost" onClick={() => { setPwMode(false); setPwError(''); }}>Ləğv Et</button>
              </div>
            </form>
          </div>
        )}

        {/* ── Stats grid ── */}
        <div className="profile-stats-grid">
          {[
            { icon: '💳', label: 'Cari Balans', value: formatMoney(balance), cls: balance >= 0 ? 'positive' : 'negative' },
            { icon: '📈', label: 'Ümumi Gəlir', value: formatMoney(totalIncome), cls: 'positive' },
            { icon: '📉', label: 'Ümumi Xərc', value: formatMoney(totalExpense), cls: 'negative' },
            { icon: '📋', label: 'Əməliyyat Sayı', value: transactions.length, cls: '' },
            { icon: '🏆', label: 'Tamamlanan Hədəf', value: `${goalsCompleted} / ${goals.length}`, cls: '' },
            { icon: '🔥', label: 'Ən Çox Xərc', value: mostSpentCat, cls: '' },
          ].map(({ icon, label, value, cls }) => (
            <div key={label} className="profile-stat-card">
              <span className="profile-stat-icon">{icon}</span>
              <div className="profile-stat-body">
                <span className={`profile-stat-value ${cls}`}>{value}</span>
                <span className="profile-stat-label">{label}</span>
              </div>
            </div>
          ))}
        </div>

        {/* ── Activity: last 5 transactions ── */}
        <div className="profile-card">
          <h3 className="profile-card-title">🕐 Son Əməliyyatlar</h3>
          {transactions.length === 0 ? (
            <p className="profile-empty">Hələ əməliyyat yoxdur.</p>
          ) : (
            <div className="profile-activity-list">
              {[...transactions]
                .sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date))
                .slice(0, 5)
                .map((t) => (
                  <div key={t.id} className={`profile-activity-item ${t.type}`}>
                    <div className="profile-activity-dot" />
                    <div className="profile-activity-info">
                      <span className="profile-activity-title">{t.title}</span>
                      <span className="profile-activity-meta">{t.category} · {t.date}</span>
                    </div>
                    <span className={`profile-activity-amount ${t.type}`}>
                      {t.type === 'income' ? '+' : '-'}{formatMoney(t.amount)}
                    </span>
                  </div>
                ))}
            </div>
          )}
        </div>

        {/* ── Goals progress ── */}
        {goals.length > 0 && (
          <div className="profile-card">
            <h3 className="profile-card-title">🏆 Hədəf Progressi</h3>
            <div className="profile-goals-list">
              {goals.map((g) => {
                const pct = Math.min((Number(g.saved) / Number(g.target)) * 100, 100);
                return (
                  <div key={g.id} className="profile-goal-row">
                    <span className="profile-goal-icon">{g.icon}</span>
                    <div className="profile-goal-body">
                      <div className="profile-goal-header">
                        <span className="profile-goal-title">{g.title}</span>
                        <span className="profile-goal-pct">{pct.toFixed(0)}%</span>
                      </div>
                      <div className="profile-goal-bar">
                        <div className="profile-goal-fill" style={{ width: `${pct}%` }} />
                      </div>
                      <div className="profile-goal-amounts">
                        <span className="positive">{formatMoney(g.saved)}</span>
                        <span className="profile-goal-sep"> / </span>
                        <span style={{ color: 'var(--text-2)' }}>{formatMoney(g.target)}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Danger zone ── */}
        <div className="profile-card danger-card">
          <h3 className="profile-card-title" style={{ color: 'var(--expense)' }}>⚠️ Təhlükəli Zona</h3>
          <div className="danger-row">
            <div>
              <div className="settings-label">Hesabdan Çıxış</div>
              <div className="settings-desc">Bütün sessiyalar bağlanacaq</div>
            </div>
            <button className="btn btn-ghost btn-sm" style={{ borderColor: 'var(--expense)', color: 'var(--expense)' }} onClick={logout}>
              🚪 Çıxış
            </button>
          </div>
          <div className="danger-row">
            <div>
              <div className="settings-label">Bütün Məlumatları Sil</div>
              <div className="settings-desc">Əməliyyatlar, büdcə, hədəflər — geri qaytarılmaz</div>
            </div>
            <button
              className="btn btn-sm"
              style={{ background: 'var(--expense-bg)', color: 'var(--expense)', borderColor: 'var(--expense)' }}
              onClick={() => {
                if (window.confirm('Bütün məlumatlar silinsin? Bu əməliyyat geri qaytarıla bilməz!')) {
                  ['transactions', 'recurring', 'budgets', 'goals'].forEach((k) => localStorage.removeItem(k));
                  window.location.reload();
                }
              }}
            >
              🗑️ Hamısını Sil
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Profile;

import { useRef } from 'react';
import { useApp, EXCHANGE_RATES, CURRENCY_SYMBOLS } from '../context/AppContext';

const LANGUAGES = { az: 'Azərbaycan', en: 'English', ru: 'Русский' };

const Settings = () => {
  const {
    currency, setCurrency,
    language, setLanguage,
    theme, toggleTheme,
    transactions, importTransactions,
    addNotification,
  } = useApp();

  const fileRef = useRef();

  const handleImportCSV = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const text = ev.target.result;
        const lines = text.split('\n').filter((l) => l.trim());
        const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
        const rows = lines.slice(1).map((line) => {
          const vals = line.split(',');
          const obj = {};
          headers.forEach((h, i) => { obj[h] = (vals[i] || '').trim().replace(/"/g, ''); });
          return obj;
        });
        const valid = rows.filter((r) => r.title && r.amount && r.type && r.category && r.date);
        if (valid.length === 0) {
          addNotification('❌ Düzgün format tapılmadı. Başlıq: title,amount,type,category,date', 'warning');
          return;
        }
        importTransactions(valid);
        addNotification(`✅ ${valid.length} əməliyyat idxal edildi!`, 'info');
      } catch {
        addNotification('❌ Fayl oxunarkən xəta baş verdi.', 'warning');
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  };

  const handleExportCSV = () => {
    const headers = ['title', 'amount', 'type', 'category', 'date', 'note'];
    const rows = transactions.map((t) =>
      headers.map((h) => `"${(t[h] || '').toString().replace(/"/g, '')}"`).join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'transactions.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="settings-section">
      <div className="section-header">
        <h2 className="section-title">⚙️ Tənzimləmələr</h2>
        <p className="section-sub">Tətbiq seçimlərini idarə edin</p>
      </div>

      <div className="settings-grid">
        {/* Appearance */}
        <div className="settings-card">
          <h3 className="settings-card-title">🎨 Görünüş</h3>

          <div className="settings-row">
            <div>
              <div className="settings-label">Mövzu</div>
              <div className="settings-desc">Tünd və ya açıq rejim</div>
            </div>
            <button className="theme-toggle-btn" onClick={toggleTheme}>
              {theme === 'light' ? '🌙 Tünd' : '☀️ Açıq'}
            </button>
          </div>

          <div className="settings-row">
            <div>
              <div className="settings-label">Dil</div>
              <div className="settings-desc">İnterfeys dili</div>
            </div>
            <select className="settings-select" value={language} onChange={(e) => setLanguage(e.target.value)}>
              {Object.entries(LANGUAGES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
        </div>

        {/* Currency */}
        <div className="settings-card">
          <h3 className="settings-card-title">💱 Valyuta</h3>
          <p className="settings-desc" style={{ marginBottom: 14 }}>Məbləğlər seçilmiş valyutada göstəriləcək (AZN əsas məzənnə)</p>
          <div className="currency-grid">
            {Object.keys(EXCHANGE_RATES).map((cur) => (
              <button
                key={cur}
                className={`currency-btn ${currency === cur ? 'active' : ''}`}
                onClick={() => setCurrency(cur)}
              >
                <span className="currency-sym">{CURRENCY_SYMBOLS[cur]}</span>
                <span className="currency-code">{cur}</span>
                <span className="currency-rate">1 AZN = {EXCHANGE_RATES[cur]} {cur}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Data */}
        <div className="settings-card">
          <h3 className="settings-card-title">💾 Məlumat İdarəetməsi</h3>

          <div className="settings-row">
            <div>
              <div className="settings-label">CSV İdxal</div>
              <div className="settings-desc">CSV faylından əməliyyatları idxal edin</div>
              <div className="settings-hint">Format: title, amount, type (income/expense), category, date (YYYY-MM-DD)</div>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={() => fileRef.current.click()}>
              📂 Fayl Seç
            </button>
            <input ref={fileRef} type="file" accept=".csv" style={{ display: 'none' }} onChange={handleImportCSV} />
          </div>

          <div className="settings-row">
            <div>
              <div className="settings-label">CSV İxrac</div>
              <div className="settings-desc">Bütün əməliyyatları CSV kimi yüklə</div>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={handleExportCSV}>
              💾 İxrac Et
            </button>
          </div>

          <div className="settings-row settings-row-danger">
            <div>
              <div className="settings-label">Məlumatları Sıfırla</div>
              <div className="settings-desc">Bütün əməliyyatlar silinəcək</div>
            </div>
            <button
              className="btn btn-sm"
              style={{ background: 'var(--expense-bg)', color: 'var(--expense)', borderColor: 'var(--expense)' }}
              onClick={() => {
                if (window.confirm('Bütün məlumatlar silinsin?')) {
                  localStorage.removeItem('transactions');
                  window.location.reload();
                }
              }}
            >
              🗑️ Sıfırla
            </button>
          </div>
        </div>

        {/* Keyboard shortcuts */}
        <div className="settings-card">
          <h3 className="settings-card-title">⌨️ Klaviatura Qısa Yolları</h3>
          <div className="shortcuts-list">
            {[
              { key: 'N', desc: 'Yeni əməliyyat' },
              { key: 'F', desc: 'Filtrə fokuslan' },
              { key: 'T', desc: 'Mövzunu dəyiş' },
              { key: '1', desc: 'Ana Səhifə' },
              { key: '2', desc: 'Əməliyyatlar' },
              { key: '3', desc: 'Statistika' },
              { key: '4', desc: 'Büdcə' },
              { key: '5', desc: 'Hədəflər' },
              { key: 'Esc', desc: 'Formu bağla' },
            ].map(({ key, desc }) => (
              <div key={key} className="shortcut-row">
                <kbd className="kbd">{key}</kbd>
                <span>{desc}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;

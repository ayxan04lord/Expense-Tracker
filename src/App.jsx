import { useState, useEffect, useCallback } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import Onboarding from './components/Onboarding';
import Notifications from './components/Notifications';
import SummaryCard from './components/SummaryCard';
import TransactionForm from './components/TransactionForm';
import TransactionList from './components/TransactionList';
import Charts from './components/Charts';
import Budget from './components/Budget';
import Goals from './components/Goals';
import Recurring from './components/Recurring';
import Reports from './components/Reports';
import Settings from './components/Settings';
import Profile from './components/Profile';
import './App.css';

const TABS = [
  { id: 'dashboard', label: '🏠 Ana Səhifə', key: '1' },
  { id: 'transactions', label: '📋 Əməliyyatlar', key: '2' },
  { id: 'charts', label: '📊 Statistika', key: '3' },
  { id: 'budget', label: '🎯 Büdcə', key: '4' },
  { id: 'goals', label: '🏆 Hədəflər', key: '5' },
  { id: 'reports', label: '📈 Hesabat', key: '6' },
  { id: 'recurring', label: '🔄 Təkrar', key: '7' },
  { id: 'settings', label: '⚙️ Tənzim', key: '8' },
];

const MainApp = () => {
  const { user, logout, theme, toggleTheme, onboardingDone, currency, setCurrency } = useApp();
  const [authMode, setAuthMode] = useState('login');
  const [editData, setEditData] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [newFormOpen, setNewFormOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e) => {
      // Don't trigger when typing in input/select/textarea
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return;

      if (e.key === 'n' || e.key === 'N') { setNewFormOpen(true); setActiveTab('dashboard'); }
      if (e.key === 't' || e.key === 'T') toggleTheme();
      if (e.key === '1') setActiveTab('dashboard');
      if (e.key === '2') setActiveTab('transactions');
      if (e.key === '3') setActiveTab('charts');
      if (e.key === '4') setActiveTab('budget');
      if (e.key === '5') setActiveTab('goals');
      if (e.key === '6') setActiveTab('reports');
      if (e.key === '7') setActiveTab('recurring');
      if (e.key === '8') setActiveTab('settings');
      if (e.key === 'f' || e.key === 'F') {
        setActiveTab('transactions');
        setTimeout(() => document.querySelector('.filter-group input')?.focus(), 100);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [toggleTheme]);

  const handleEdit = useCallback((t) => {
    setEditData(t);
    setActiveTab('dashboard');
  }, []);

  if (!user) {
    return authMode === 'login'
      ? <Login onSwitch={() => setAuthMode('register')} />
      : <Register onSwitch={() => setAuthMode('login')} />;
  }

  if (!onboardingDone) return <Onboarding />;

  return (
    <div className="app-wrapper">
      <Notifications />

      {/* Navbar */}
      <header className="navbar">
        <div className="navbar-brand">
          <span className="brand-icon">💰</span>
          <span className="brand-text">Xərc İzləyici</span>
        </div>

        <nav className="navbar-nav">
          {TABS.map((tab) => (
            <button key={tab.id}
              className={`nav-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => { setActiveTab(tab.id); setMobileMenuOpen(false); }}
              title={`Qısa yol: ${tab.key}`}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="navbar-actions">
          <button className="btn btn-primary btn-sm quick-add-btn"
            onClick={() => { setNewFormOpen(true); setActiveTab('dashboard'); }}
            title="N">
            + Əlavə Et
          </button>

          <select className="currency-quick" value={currency} onChange={(e) => setCurrency(e.target.value)} title="Valyuta">
            {['AZN', 'USD', 'EUR', 'RUB', 'TRY', 'GBP'].map((c) => <option key={c} value={c}>{c}</option>)}
          </select>

          <button className="icon-btn" onClick={toggleTheme} title="T">
            {theme === 'light' ? '🌙' : '☀️'}
          </button>

          <div className="user-badge" onClick={() => setActiveTab('profile')} style={{ cursor: 'pointer' }} title="Profil">
            {user.avatarImg
              ? <img src={user.avatarImg} alt="avatar" className="navbar-avatar-img" />
              : <span className="user-avatar" style={{ background: user.avatarColor || '#6366f1' }}>{user.name?.charAt(0).toUpperCase()}</span>
            }
            <span className="user-name">{user.name}</span>
          </div>

          <button className="btn btn-ghost btn-sm" onClick={logout}>Çıxış</button>

          <button className="mobile-menu-btn icon-btn" onClick={() => setMobileMenuOpen((s) => !s)}>☰</button>
        </div>
      </header>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="mobile-nav">
          {TABS.map((tab) => (
            <button key={tab.id}
              className={`mobile-nav-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => { setActiveTab(tab.id); setMobileMenuOpen(false); }}
            >
              {tab.label}
            </button>
          ))}
          <button
            className={`mobile-nav-btn ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => { setActiveTab('profile'); setMobileMenuOpen(false); }}
          >
            👤 Profil
          </button>
        </div>
      )}

      {/* Main */}
      <main className="main-content">
        {activeTab === 'dashboard' && (
          <div className="dashboard">
            <div className="page-header">
              <h1>Salam, {user.name} 👋</h1>
              <p>Maliyyə vəziyyətinizi izləyin</p>
            </div>
            <SummaryCard />
            <TransactionForm
              editData={editData}
              onCancelEdit={() => setEditData(null)}
              autoOpen={newFormOpen}
              onClose={() => setNewFormOpen(false)}
            />
            <TransactionList onEdit={handleEdit} />
          </div>
        )}

        {activeTab === 'transactions' && (
          <div className="dashboard">
            <div className="page-header">
              <h1>Əməliyyatlar 📋</h1>
              <p>Bütün gəlir və xərclər</p>
            </div>
            <TransactionForm editData={editData} onCancelEdit={() => setEditData(null)} />
            <TransactionList onEdit={handleEdit} />
          </div>
        )}

        {activeTab === 'charts' && (
          <div className="dashboard">
            <div className="page-header">
              <h1>Statistika 📊</h1>
              <p>Kateqoriya və aylıq analiz</p>
            </div>
            <SummaryCard />
            <Charts />
          </div>
        )}

        {activeTab === 'budget' && (
          <div className="dashboard">
            <Budget />
          </div>
        )}

        {activeTab === 'goals' && (
          <div className="dashboard">
            <Goals />
          </div>
        )}

        {activeTab === 'reports' && (
          <div className="dashboard">
            <Reports />
          </div>
        )}

        {activeTab === 'recurring' && (
          <div className="dashboard">
            <Recurring />
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="dashboard">
            <Settings />
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="dashboard">
            <Profile />
          </div>
        )}
      </main>
    </div>
  );
};

const App = () => (
  <AppProvider>
    <MainApp />
  </AppProvider>
);

export default App;

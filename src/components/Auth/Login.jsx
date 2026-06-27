import { useState } from 'react';
import { useApp } from '../../context/AppContext';

const Login = ({ onSwitch }) => {
  const { login } = useApp();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const found = users.find(
      (u) => u.username === form.username && u.password === form.password
    );
    if (found) {
      login({ username: found.username, name: found.name });
    } else {
      setError('İstifadəçi adı və ya şifrə yanlışdır.');
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-icon">💰</div>
        <h2 className="auth-title">Xərc İzləyici</h2>
        <p className="auth-subtitle">Hesabınıza daxil olun</p>
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>İstifadəçi adı</label>
            <input
              type="text"
              placeholder="İstifadəçi adını daxil edin"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Şifrə</label>
            <input
              type="password"
              placeholder="Şifrəni daxil edin"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </div>
          {error && <p className="auth-error">{error}</p>}
          <button type="submit" className="btn btn-primary btn-full">
            Daxil Ol
          </button>
        </form>
        <p className="auth-switch">
          Hesabınız yoxdur?{' '}
          <button onClick={onSwitch} className="link-btn">
            Qeydiyyat
          </button>
        </p>
      </div>
    </div>
  );
};

export default Login;

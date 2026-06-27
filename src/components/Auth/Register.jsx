import { useState } from 'react';
import { useApp } from '../../context/AppContext';

const Register = ({ onSwitch }) => {
  const { login } = useApp();
  const [form, setForm] = useState({ name: '', username: '', password: '', confirm: '' });
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      setError('Şifrələr uyğun gəlmir.');
      return;
    }
    if (form.password.length < 6) {
      setError('Şifrə ən azı 6 simvol olmalıdır.');
      return;
    }
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    if (users.find((u) => u.username === form.username)) {
      setError('Bu istifadəçi adı artıq mövcuddur.');
      return;
    }
    const newUser = { name: form.name, username: form.username, password: form.password };
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    login({ username: newUser.username, name: newUser.name, joinDate: new Date().toISOString() });
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-icon">💰</div>
        <h2 className="auth-title">Xərc İzləyici</h2>
        <p className="auth-subtitle">Yeni hesab yaradın</p>
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>Ad Soyad</label>
            <input
              type="text"
              placeholder="Adınızı daxil edin"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>İstifadəçi adı</label>
            <input
              type="text"
              placeholder="İstifadəçi adını seçin"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Şifrə</label>
            <input
              type="password"
              placeholder="Şifrə daxil edin"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Şifrəni Təsdiqlə</label>
            <input
              type="password"
              placeholder="Şifrəni təkrar daxil edin"
              value={form.confirm}
              onChange={(e) => setForm({ ...form, confirm: e.target.value })}
              required
            />
          </div>
          {error && <p className="auth-error">{error}</p>}
          <button type="submit" className="btn btn-primary btn-full">
            Qeydiyyatdan Keç
          </button>
        </form>
        <p className="auth-switch">
          Artıq hesabınız var?{' '}
          <button onClick={onSwitch} className="link-btn">
            Daxil Ol
          </button>
        </p>
      </div>
    </div>
  );
};

export default Register;

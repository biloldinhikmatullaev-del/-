import React, { useState, useEffect } from 'react';
import { X, Mail, Lock, User, LogIn, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function AuthModal({ isOpen, onClose }) {
  const { loginUser, registerUser, loginWithGoogle } = useApp();
  const [active, setActive] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  
  // Поля формы
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Trigger CSS transition
  useEffect(() => {
    if (isOpen) {
      const t = setTimeout(() => setActive(true), 10);
      return () => clearTimeout(t);
    } else {
      setActive(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleClose = () => {
    setActive(false);
    setError('');
    setEmail('');
    setPassword('');
    setName('');
    setTimeout(onClose, 300); // Wait for transition out
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!email || !password) {
      setError('Пожалуйста, заполните все обязательные поля.');
      return;
    }

    if (isRegister && !name) {
      setError('Пожалуйста, введите ваше имя.');
      return;
    }

    setLoading(true);
    let res;
    if (isRegister) {
      res = await registerUser(email, password, name);
    } else {
      res = await loginUser(email, password);
    }
    setLoading(false);

    if (res.success) {
      handleClose();
    } else {
      setError(res.error || 'Произошла ошибка при авторизации.');
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);
    const res = await loginWithGoogle();
    setLoading(false);
    
    if (res.success) {
      handleClose();
    } else {
      setError(res.error || 'Ошибка входа через Google.');
    }
  };

  return (
    <div 
      className={`modal-overlay ${active ? 'active' : ''}`}
      onClick={handleClose}
    >
      <div 
        className="modal auth-modal-container" 
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '420px', width: '100%', padding: '30px' }}
      >
        <button className="close-btn" onClick={handleClose} title="Закрыть">
          <X size={20} />
        </button>

        <div className="auth-header" style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div className="auth-logo" style={{ fontSize: '24px', fontWeight: '800', fontFamily: 'var(--font-display)', marginBottom: '8px' }}>
            <span style={{ color: 'var(--color-primary)' }}>AE</span>THERIA
          </div>
          <h3 style={{ fontSize: '18px', fontWeight: '600' }}>
            {isRegister ? 'Регистрация аккаунта' : 'Вход в личный кабинет'}
          </h3>
        </div>

        {error && (
          <div className="alert-message error" style={{ padding: '10px', borderRadius: '6px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--color-danger)', color: 'var(--color-danger)', fontSize: '13px', marginBottom: '16px' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          {isRegister && (
            <div className="form-group" style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: '500' }}>Имя</label>
              <div className="input-with-icon" style={{ position: 'relative' }}>
                <User size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input 
                  type="text" 
                  placeholder="Энакин Скайуокер"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px 10px 38px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-input)', color: 'var(--text-primary)' }}
                />
              </div>
            </div>
          )}

          <div className="form-group" style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: '500' }}>Email адрес</label>
            <div className="input-with-icon" style={{ position: 'relative' }}>
              <Mail size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input 
                type="email" 
                placeholder="anakin@jedi.order"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ width: '100%', padding: '10px 12px 10px 38px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-input)', color: 'var(--text-primary)' }}
                required
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: '500' }}>Пароль</label>
            <div className="input-with-icon" style={{ position: 'relative' }}>
              <Lock size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input 
                type="password" 
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ width: '100%', padding: '10px 12px 10px 38px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-input)', color: 'var(--text-primary)' }}
                required
              />
            </div>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary btn-block"
            disabled={loading}
            style={{ width: '100%', marginBottom: '16px', gap: '8px' }}
          >
            <LogIn size={16} />
            <span>{loading ? 'Загрузка...' : isRegister ? 'Зарегистрироваться' : 'Войти в кабинет'}</span>
          </button>
        </form>

        <div className="divider-row" style={{ display: 'flex', alignItems: 'center', margin: '16px 0', fontSize: '12px', color: 'var(--text-muted)' }}>
          <span style={{ flex: '1', height: '1px', background: 'var(--border-color)' }}></span>
          <span style={{ padding: '0 10px' }}>ИЛИ</span>
          <span style={{ flex: '1', height: '1px', background: 'var(--border-color)' }}></span>
        </div>

        {/* Google Login */}
        <button 
          className="btn btn-secondary btn-block"
          onClick={handleGoogleLogin}
          disabled={loading}
          style={{ width: '100%', marginBottom: '20px', gap: '8px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
          </svg>
          Войти через Google
        </button>

        <div className="auth-footer" style={{ textAlign: 'center', fontSize: '13px', color: 'var(--text-secondary)' }}>
          {isRegister ? (
            <span>
              Уже есть аккаунт?{' '}
              <a 
                href="#" 
                onClick={(e) => { e.preventDefault(); setIsRegister(false); setError(''); }}
                style={{ color: 'var(--color-primary)', fontWeight: '600' }}
              >
                Войти
              </a>
            </span>
          ) : (
            <span>
              Нет аккаунта?{' '}
              <a 
                href="#" 
                onClick={(e) => { e.preventDefault(); setIsRegister(true); setError(''); }}
                style={{ color: 'var(--color-primary)', fontWeight: '600' }}
              >
                Создать аккаунт
              </a>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

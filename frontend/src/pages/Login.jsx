import { useState } from 'react';
import { BookOpen, Eye, EyeOff, LockKeyhole } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api, { getErrorMessage } from '../services/api';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    setError('');
    if (!username.trim() || !password) { setError('Enter your username and password to continue.'); return; }
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { username: username.trim(), password });
      localStorage.setItem('library_token', data.token);
      navigate('/', { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally { setLoading(false); }
  }

  return <main className="login-page"><section className="login-art"><div className="login-art-brand"><span className="brand-mark"><BookOpen size={20} /></span><span>bookwise<span className="brand-dot">.</span></span></div><div className="art-copy"><span className="eyebrow light-eyebrow">YOUR LIBRARY, IN SYNC</span><h1>A better way<br />to manage your<br /><em>library.</em></h1><p>Bring your collection, members, and daily operations together in one thoughtful workspace.</p></div><div className="art-decoration"><div className="book-shape book-one" /><div className="book-shape book-two" /><div className="book-shape book-three" /><div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" /></div><div className="art-footer">A little more order. A lot more reading.</div></section><section className="login-form-side"><form className="login-form" onSubmit={submit} noValidate><span className="login-lock"><LockKeyhole size={19} /></span><span className="eyebrow">LIBRARY ADMIN PORTAL</span><h2>Welcome back</h2><p className="login-subtitle">Sign in to manage your library workspace.</p>{error && <div role="alert" className="form-alert">{error}</div>}<label className="field-label" htmlFor="username">Username</label><input id="username" className="form-input" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" placeholder="Enter your username" required /><label className="field-label password-label" htmlFor="password">Password</label><div className="password-field"><input id="password" className="form-input" type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" placeholder="Enter your password" required /><button className="password-toggle" type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div><button className="button button-primary login-submit" disabled={loading}>{loading ? <><span className="spinner" /> Signing in...</> : 'Sign in to dashboard'}</button><p className="login-footnote">Access is limited to authorized library administrators.</p></form><div className="login-copyright">© 2025 Bookwise Library Management</div></section></main>;
}

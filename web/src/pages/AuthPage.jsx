import Logo from '../components/ui/Logo';
import Icon from '../components/ui/Icon';
import loginArt from '../assets/login-art.webp';
import registerArt from '../assets/register-art.webp';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

// Field config keeps the form markup in one place
const FIELDS = [
  { name: 'name', label: 'Full name', register: true, required: true },
  { name: 'headline', label: 'What you do', register: true },
  { name: 'email', label: 'Email', type: 'email', required: true },
  { name: 'password', label: 'Password', type: 'password', required: true, minLength: 8 },
];

export default function AuthPage() {
  const { signIn } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [visible, setVisible] = useState(false);
  const isLogin = mode === 'login';

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await signIn(mode, form);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <main className={`auth ${isLogin ? "login" : "register"}`}>
      <section className="hero">
        <span className="logo"><Logo /></span>
        <div className="hero-copy">
        <h1>Good work deserves<br className="desktop-break"/> to be <em>talked about.</em></h1>
        <p>Share what you are building and hear from people who do it too.</p></div>
        <img className="hero-art" src={isLogin ? loginArt : registerArt} alt=""/>
      </section>

      <div className="auth-side"><form className="auth-form" onSubmit={submit}>
        <Logo />
        <h2>{isLogin ? 'Welcome back' : 'Create your account'}</h2><p className="auth-subtitle">{isLogin ? 'Log in to your account to continue' : 'Join Circle and be part of a creative community.'}</p>
        {FIELDS.filter((f) => !isLogin || !f.register).map(({ name, label, register, ...input }) => (
          <label key={name}>
            {label}
            <span className="field-wrap"><Icon name={{name:"user",headline:"briefcase",email:"mail",password:"lock"}[name]}/><input {...input} type={name === "password" && visible ? "text" : input.type || "text"} placeholder={{name:"Enter your full name",headline:"e.g. Designer, Developer, Creator",email:"Enter your email",password:"Enter your password"}[name]} value={form[name] ?? ''} onChange={(e) => setForm({ ...form, [name]: e.target.value })} />{name === "password" && <button type="button" className="visibility" aria-label={visible ? "Hide password" : "Show password"} onClick={() => setVisible(!visible)}><Icon name={visible ? "eye" : "eyeoff"}/></button>}</span>
          </label>
        ))}
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn" disabled={busy}>{isLogin ? 'Log in' : 'Join Circle'} <Icon name="arrow"/></button>
        <button type="button" className="link" onClick={() => { setMode(isLogin ? 'register' : 'login'); setError(''); }}>
          {isLogin ? 'New here? Create an account' : 'Have an account? Log in'}
        </button>
      </form></div>
    </main>
  );
}

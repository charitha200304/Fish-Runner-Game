import { useState } from 'react';
import { authService } from '../../services/authService';
import { useGameStore } from '../../store/useGameStore';
import Button from '../ui/Button';
import GoogleSignInButton from './GoogleSignInButton';
import LoginBackground3D from './LoginBackground3D';

function Field({ label, ...inputProps }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm text-slate-300">{label}</span>
      <input className="input-field" {...inputProps} />
    </label>
  );
}

function PasswordField({ label, showPassword, onToggleShow, ...inputProps }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm text-slate-300">{label}</span>
      <div className="relative">
        <input
          className="input-field pr-11"
          type={showPassword ? 'text' : 'password'}
          {...inputProps}
        />
        <button
          type="button"
          onClick={onToggleShow}
          tabIndex={-1}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-cyan-300 transition focus:outline-none"
          aria-label={showPassword ? 'Hide password' : 'Show password'}
        >
          {showPassword ? (
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
              <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
              <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
              <line x1="2" x2="22" y1="2" y2="22" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          )}
        </button>
      </div>
    </label>
  );
}

export default function LoginPage() {
  const signIn = useGameStore((s) => s.signIn);
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ displayName: '', email: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const isRegister = mode === 'register';

  const updateField = (name) => (event) => setForm((current) => ({ ...current, [name]: event.target.value }));

  const authenticate = async (action) => {
    setBusy(true);
    setError('');
    try {
      signIn(await action());
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (isRegister && form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    authenticate(() =>
      isRegister
        ? authService.register({ displayName: form.displayName, email: form.email, password: form.password })
        : authService.login({ email: form.email, password: form.password })
    );
  };

  const switchMode = () => {
    setMode(isRegister ? 'login' : 'register');
    setError('');
    setShowPassword(false);
    setShowConfirmPassword(false);
    setForm((current) => ({ ...current, password: '', confirmPassword: '' }));
  };

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden p-4">
      <LoginBackground3D />

      <section className="glass-card relative w-full max-w-md p-8 shadow-2xl backdrop-blur-2xl">
        <h1 className="text-3xl font-bold tracking-tight">Fish Runner</h1>
        <p className="mt-1 text-sm text-slate-400">
          {isRegister ? 'Create an account to save your scores.' : 'Sign in to keep swimming.'}
        </p>

        <div className="mt-6">
          <GoogleSignInButton
            disabled={busy}
            onFailure={setError}
            onAccessToken={(token) => authenticate(() => authService.loginWithGoogle(token))}
          />
        </div>

        <div className="my-5 flex items-center gap-3 text-xs text-slate-500">
          <span className="h-px flex-1 bg-white/10" />
          or continue with email
          <span className="h-px flex-1 bg-white/10" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <Field label="Display name" value={form.displayName} onChange={updateField('displayName')}
              maxLength={40} required autoComplete="nickname" />
          )}
          <Field label="Email" type="email" value={form.email} onChange={updateField('email')}
            required autoComplete="email" />
          <PasswordField
            label="Password"
            showPassword={showPassword}
            onToggleShow={() => setShowPassword((prev) => !prev)}
            value={form.password}
            onChange={updateField('password')}
            minLength={isRegister ? 8 : undefined}
            required
            autoComplete={isRegister ? 'new-password' : 'current-password'}
          />
          {isRegister && (
            <PasswordField
              label="Confirm password"
              showPassword={showConfirmPassword}
              onToggleShow={() => setShowConfirmPassword((prev) => !prev)}
              value={form.confirmPassword}
              onChange={updateField('confirmPassword')}
              minLength={8}
              required
              autoComplete="new-password"
            />
          )}

          {error && (
            <p role="alert" className="rounded-lg border border-rose-400/20 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
              {error}
            </p>
          )}

          <Button type="submit" disabled={busy} className="w-full">
            {busy ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-400">
          {isRegister ? 'Already have an account?' : 'New here?'}{' '}
          <button type="button" onClick={switchMode} className="font-medium text-cyan-300 hover:underline">
            {isRegister ? 'Sign in' : 'Create an account'}
          </button>
        </p>
      </section>
    </main>
  );
}

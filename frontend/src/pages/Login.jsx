import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, register, loading, isAuthenticated } = useAuth();
  const redirectTo = (location.state && location.state.from) || '/';

  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('admin@acmereporting.io');
  const [password, setPassword] = useState('Password123!');
  const [role, setRole] = useState('analyst');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (isRegisterMode) {
      if (!name.trim()) {
        setErrorMsg('Please enter your full name');
        return;
      }
      const res = await register(name, email, password, role);
      if (res.success) {
        setSuccessMsg('Account created successfully! Redirecting...');
        setTimeout(() => navigate(redirectTo, { replace: true }), 800);
      } else {
        setErrorMsg(res.message);
      }
    } else {
      const res = await login(email, password);
      if (res.success) {
        setSuccessMsg('Signed in successfully! Redirecting...');
        setTimeout(() => navigate(redirectTo, { replace: true }), 600);
      } else {
        setErrorMsg(res.message);
      }
    }
  };

  if (isAuthenticated && !successMsg) {
    return <Navigate to={redirectTo} replace />;
  }

  return (
    <div className="bg-surface-container-low font-body text-on-surface antialiased min-h-screen flex items-center justify-center p-3 sm:p-4">
      <main className="w-full max-w-md p-5 sm:p-8 bg-surface shadow-[0_2px_12px_rgba(0,0,0,0.08)] border border-outline-variant">
        <div className="flex flex-col w-full">
          {/* Header */}
          <div className="flex flex-col items-center text-center mb-6">
            <div className="flex items-center justify-center w-14 h-14 bg-surface-container mb-3.5 border border-outline-variant">
              <img
                alt="Acme Reporting Logo"
                className="w-10 h-10 object-contain"
                src="/logo.png"
              />
            </div>
            <div className="flex items-center gap-1.5 mb-1.5">
              <h1 className="text-xl font-semibold text-on-surface tracking-tight">
                Acme Reporting & BI
              </h1>
              <span className="bg-primary-container text-on-primary-fixed-variant text-[10px] font-semibold uppercase px-1.5 py-0.5 tracking-wider">
                MERN
              </span>
            </div>
            <p className="text-xs text-on-surface-variant max-w-xs leading-relaxed">
              {isRegisterMode
                ? 'Create a new account on the MongoDB Atlas cluster'
                : 'Sign in to access enterprise reports and real-time operational analytics'}
            </p>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="flex border-b border-outline-variant mb-6">
            <button
              type="button"
              className={`flex-1 pb-2.5 text-xs font-semibold border-b-2 transition-colors ${
                !isRegisterMode
                  ? 'border-primary text-primary'
                  : 'border-transparent text-secondary hover:text-on-surface'
              }`}
              onClick={() => {
                setIsRegisterMode(false);
                setErrorMsg('');
                setSuccessMsg('');
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`flex-1 pb-2.5 text-xs font-semibold border-b-2 transition-colors ${
                isRegisterMode
                  ? 'border-primary text-primary'
                  : 'border-transparent text-secondary hover:text-on-surface'
              }`}
              onClick={() => {
                setIsRegisterMode(true);
                setErrorMsg('');
                setSuccessMsg('');
              }}
            >
              Create Account
            </button>
          </div>

          {/* Notifications */}
          {errorMsg && (
            <div className="mb-4 p-3 bg-red-50 border-l-4 border-error text-xs text-error font-medium">
              {errorMsg}
            </div>
          )}
          {successMsg && (
            <div className="mb-4 p-3 bg-green-50 border-l-4 border-tertiary text-xs text-tertiary font-medium">
              {successMsg}
            </div>
          )}

          {/* Auth Form */}
          <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            {isRegisterMode && (
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-on-surface" htmlFor="name">
                  Full Name
                </label>
                <div className="relative flex items-center bg-surface-container border border-outline-variant focus-within:border-primary">
                  <span className="material-symbols-outlined absolute left-3 text-secondary text-lg select-none pointer-events-none">person</span>
                  <input
                    id="name"
                    type="text"
                    placeholder="e.g. Alex Morgan"
                    className="w-full h-10 pl-10 pr-3 bg-transparent text-sm text-on-surface font-body outline-none"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required={isRegisterMode}
                  />
                </div>
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-on-surface flex justify-between items-center" htmlFor="email">
                <span>Work Email</span>
                <span className="text-[11px] text-secondary font-mono">Atlas Protected</span>
              </label>
              <div className="relative flex items-center bg-surface-container border border-outline-variant focus-within:border-primary">
                <span className="material-symbols-outlined absolute left-3 text-secondary text-lg select-none pointer-events-none">mail</span>
                <input
                  id="email"
                  type="email"
                  className="w-full h-10 pl-10 pr-3 bg-transparent text-sm text-on-surface font-body outline-none"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-medium text-on-surface" htmlFor="password">Password</label>
                {!isRegisterMode && (
                  <a className="text-xs text-primary hover:underline" href="#forgot">Forgot password?</a>
                )}
              </div>
              <div className="relative flex items-center bg-surface-container border border-outline-variant focus-within:border-primary">
                <span className="material-symbols-outlined absolute left-3 text-secondary text-lg select-none pointer-events-none">lock</span>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  className="w-full h-10 pl-10 pr-10 bg-transparent text-sm text-on-surface font-body outline-none font-mono"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 text-secondary hover:text-on-surface p-1"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  <span className="material-symbols-outlined text-lg">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            {isRegisterMode && (
              <div className="flex flex-col gap-1.5">
                <label htmlFor="role" className="text-xs font-medium text-on-surface">System Role</label>
                <select
                  id="role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full h-10 px-3 bg-surface-container border border-outline-variant text-xs outline-none"
                >
                  <option value="analyst">Analyst (Default: Create & View Reports)</option>
                  <option value="viewer">Viewer (Read-Only Access)</option>
                </select>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 mt-2 bg-primary text-on-primary font-medium text-sm flex items-center justify-between px-4 transition-colors hover:bg-on-primary-fixed-variant"
            >
              <span className="font-semibold">
                {loading
                  ? 'Connecting to Atlas...'
                  : isRegisterMode
                  ? 'Create New Account'
                  : 'Sign In to Workspace'}
              </span>
              <span className="material-symbols-outlined text-lg">arrow_forward</span>
            </button>
          </form>

          {/* Seed Info / Helper */}
          <div className="mt-6 p-3.5 bg-surface-container border-l-4 border-primary flex flex-col gap-1 text-xs">
            <span className="font-semibold text-on-surface">Default Seeded Atlas Admin:</span>
            <span className="font-mono text-secondary">admin@acmereporting.io / Password123!</span>
          </div>
        </div>
      </main>
    </div>
  );
}

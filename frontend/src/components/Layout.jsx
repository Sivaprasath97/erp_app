import { Suspense, useState } from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import PageLoader from './PageLoader';

const PAGE_TITLES = {
  '/': 'Executive Dashboard',
  '/reports': 'Reports',
  '/analytics': 'Analytics',
  '/activity': 'Activity',
  '/roles': 'Roles & Permissions',
  '/users': 'User Provisioning',
  '/settings': 'Settings'
};

const getInitials = (name) => {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  return parts.length >= 2 ? `${parts[0][0]}${parts[1][0]}`.toUpperCase() : name.slice(0, 2).toUpperCase();
};

function NavLinks({ items, pathname, onNavigate }) {
  return (
    <nav className="flex flex-col gap-1">
      {items.map((item) => {
        const isActive = pathname === item.path;
        return (
          <Link
            key={item.path}
            to={item.path}
            onClick={onNavigate}
            aria-current={isActive ? 'page' : undefined}
            className={`flex items-center gap-3 px-3 py-2.5 rounded transition-colors text-sm ${
              isActive
                ? 'bg-primary-container text-on-primary-container font-semibold'
                : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export default function Layout() {
  const { pathname } = useLocation();
  const { user, logout, can } = useAuth();
  const [navOpen, setNavOpen] = useState(false);
  const closeNav = () => setNavOpen(false);

  const navItems = [
    { path: '/', label: 'Dashboard', icon: 'dashboard', show: true },
    { path: '/reports', label: 'Reports', icon: 'description', show: can('viewReports') },
    { path: '/analytics', label: 'Analytics', icon: 'bar_chart', show: can('viewAnalytics') },
    { path: '/activity', label: 'Activity / History', icon: 'history', show: can('viewActivityLog') }
  ].filter((item) => item.show);

  const adminNavItems = [
    { path: '/roles', label: 'Roles & Permissions', icon: 'admin_panel_settings', show: can('manageRoles') },
    { path: '/users', label: 'User Provisioning', icon: 'manage_accounts', show: can('manageUsers') }
  ].filter((item) => item.show);

  const settingsItem = [{ path: '/settings', label: 'Settings', icon: 'settings' }];
  const initials = getInitials(user && user.name);

  return (
    <div className="bg-surface font-body text-on-surface antialiased min-h-screen">
      {/* Mobile backdrop */}
      {navOpen && (
        <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={closeNav} aria-hidden="true" />
      )}

      {/* Sidebar: off-canvas drawer below lg, fixed column on desktop */}
      <aside
        className={`fixed left-0 top-0 h-full w-64 max-w-[85vw] bg-surface-container-low z-50 flex flex-col justify-between border-r border-outline-variant transition-transform duration-200 lg:translate-x-0 ${
          navOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Main navigation"
      >
        <div className="flex flex-col min-h-0">
          {/* Logo Header */}
          <div className="h-16 px-4 flex items-center justify-between bg-surface-container border-b border-outline-variant shrink-0">
            <Link to="/" onClick={closeNav} className="flex items-center gap-3 overflow-hidden">
              <img
                alt="Acme Reporting Logo"
                className="h-8 w-8 object-contain bg-white rounded p-0.5"
                src="/logo.png"
                width="32"
                height="32"
              />
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-semibold tracking-tight text-on-surface truncate">
                  Acme Reporting BI
                </span>
                <span className="text-[10px] text-secondary font-mono">RBAC Enabled</span>
              </div>
            </Link>
            <button
              type="button"
              onClick={closeNav}
              className="lg:hidden p-1.5 rounded text-on-surface-variant hover:bg-surface-container-high"
              aria-label="Close navigation"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
            <span className="hidden lg:inline text-[11px] font-mono px-1.5 py-0.5 bg-secondary-container text-on-secondary-container rounded font-medium">
              v4.8
            </span>
          </div>

          {/* Navigation Links */}
          <div className="px-3 pt-4 pb-2 overflow-y-auto">
            <p className="text-[11px] font-medium tracking-wider text-secondary uppercase px-3 mb-2 font-label">
              Main Navigation
            </p>
            <NavLinks items={navItems} pathname={pathname} onNavigate={closeNav} />

            {adminNavItems.length > 0 && (
              <div className="mt-4 pt-3 border-t border-outline-variant">
                <p className="text-[11px] font-medium tracking-wider text-primary uppercase px-3 mb-2 font-label flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[14px]">shield</span>
                  <span>Admin Controls</span>
                </p>
                <NavLinks items={adminNavItems} pathname={pathname} onNavigate={closeNav} />
              </div>
            )}

            <div className="mt-4 pt-3 border-t border-outline-variant">
              <NavLinks items={settingsItem} pathname={pathname} onNavigate={closeNav} />
            </div>
          </div>
        </div>

        {/* User Profile Footer */}
        <div className="p-3 bg-surface-container border-t border-outline-variant shrink-0">
          <div className="flex items-center justify-between p-2.5 rounded bg-surface shadow-sm">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 shrink-0 rounded-full bg-primary text-white flex items-center justify-center font-bold text-xs uppercase">
                {initials}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-semibold text-on-surface truncate">{user && user.name}</span>
                <span className="text-[11px] text-secondary truncate capitalize">{user && user.role}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={logout}
              className="p-1.5 rounded text-on-surface-variant hover:bg-error-container hover:text-on-error-container transition-colors flex items-center justify-center"
              title="Sign out"
              aria-label="Sign out"
            >
              <span className="material-symbols-outlined text-[18px]">logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Container */}
      <div className="lg:pl-64">
        {/* Top Header */}
        <header className="fixed top-0 left-0 lg:left-64 right-0 h-16 bg-surface/95 shadow-[0_1px_8px_rgba(0,0,0,0.04)] border-b border-outline-variant z-30 px-3 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setNavOpen(true)}
              className="lg:hidden p-2 -ml-1 rounded text-on-surface-variant hover:bg-surface-container-high"
              aria-label="Open navigation"
              aria-expanded={navOpen}
            >
              <span className="material-symbols-outlined text-[22px]">menu</span>
            </button>
            <div className="flex items-center gap-2 text-xs font-medium text-secondary min-w-0">
              <span className="hidden sm:inline text-on-surface-variant">Acme BI Hub</span>
              <span className="hidden sm:inline material-symbols-outlined text-[14px]">chevron_right</span>
              <span className="text-on-surface font-semibold truncate">
                {PAGE_TITLES[pathname] || pathname.replace('/', '')}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-5 shrink-0">
            <div className="hidden lg:flex items-center gap-1.5 text-xs text-secondary font-mono">
              <span className="material-symbols-outlined text-[16px]">calendar_today</span>
              <span>{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs border border-primary/20 uppercase">
                {initials}
              </div>
              <div className="hidden sm:flex flex-col">
                <span className="text-xs font-semibold text-on-surface hidden md:inline">{user && user.name}</span>
                <span className="text-[10px] text-secondary uppercase font-mono">Role: {user && user.role}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Content Outlet */}
        <main className="w-full pt-[5.5rem] pb-8 px-4 sm:px-6 lg:px-8 bg-surface min-h-screen">
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}

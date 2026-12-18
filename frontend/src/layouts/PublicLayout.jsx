import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, Sun, Moon, LayoutDashboard, ShieldCheck } from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo';
import Avatar from '../components/common/Avatar';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const PublicLayout = ({ children }) => {
  const { user, isAdmin } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const navItems = [
    { label: 'Home', to: '/' },
    { label: 'Explore Tasks', to: '/explore' },
    { label: 'Find Talent', to: '/talent' },
    { label: 'How It Works', to: '/how-it-works' },
    { label: 'About Us', to: '/about' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-surface dark:bg-slate-950">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandLogo to="/" />

          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-primary/10 text-primary dark:bg-primary/20 dark:text-indigo-300'
                      : 'text-slatetext hover:bg-slate-100 hover:text-navy dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-2.5">
            <button
              onClick={toggleDarkMode}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
              title="Toggle theme"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {user ? (
              <button
                onClick={() => navigate(isAdmin ? '/admin' : '/dashboard')}
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary-600"
              >
                <Avatar src={user.avatarUrl} name={user.fullName} size="xs" className="ring-white/40" />
                {isAdmin ? (
                  <>
                    <ShieldCheck className="h-4 w-4" /> Admin Panel
                  </>
                ) : (
                  <>
                    <LayoutDashboard className="h-4 w-4" /> Dashboard
                  </>
                )}
              </button>
            ) : (
              <>
                <Link to="/login" className="btn-secondary">
                  Login
                </Link>
                <Link to="/register" className="btn-primary">
                  Get Started
                </Link>
              </>
            )}
          </div>

          <div className="flex lg:hidden items-center gap-2">
            <button
              onClick={toggleDarkMode}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              onClick={() => setMobileOpen((o) => !o)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-navy dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden dark:border-slate-800 dark:bg-slate-950">
            <div className="flex flex-col gap-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                      isActive
                        ? 'bg-primary/10 text-primary'
                        : 'text-slatetext hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <div className="mt-3 flex flex-col gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                {user ? (
                  <Link
                    to={isAdmin ? '/admin' : '/dashboard'}
                    onClick={() => setMobileOpen(false)}
                    className="btn-primary w-full"
                  >
                    Go to {isAdmin ? 'Admin Panel' : 'Dashboard'}
                  </Link>
                ) : (
                  <>
                    <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-secondary w-full">
                      Login
                    </Link>
                    <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-primary w-full">
                      Get Started
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-slate-200 bg-white py-12 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-4">
            <div className="md:col-span-2 space-y-3">
              <BrandLogo showTagline />
              <p className="max-w-md text-sm text-slatetext dark:text-slate-400">
                Connecting verified local task posters with skilled individuals for short-term, flexible opportunities.
                Transparent rule-based matching and direct payment status tracking.
              </p>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-navy dark:text-white">Platform</h4>
              <ul className="mt-3 space-y-2 text-sm text-slatetext dark:text-slate-400">
                <li><Link to="/explore" className="hover:text-primary">Explore Tasks</Link></li>
                <li><Link to="/talent" className="hover:text-primary">Find Talent</Link></li>
                <li><Link to="/how-it-works" className="hover:text-primary">How It Works</Link></li>
                <li><Link to="/about" className="hover:text-primary">About Skill2Earn</Link></li>
                <li><Link to="/terms" className="hover:text-primary">Terms &amp; Conditions</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-navy dark:text-white">Get Started</h4>
              <ul className="mt-3 space-y-2 text-sm text-slatetext dark:text-slate-400">
                <li><Link to="/register" className="hover:text-primary">Create Account</Link></li>
                <li><Link to="/login" className="hover:text-primary">Sign In</Link></li>
                <li><Link to="/dashboard/post-task" className="hover:text-primary">Post a Task</Link></li>
                <li><Link to="/dashboard/verification" className="hover:text-primary">Poster Verification</Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6 text-xs text-slatetext dark:border-slate-800 dark:text-slate-400">
            <p>© {new Date().getFullYear()} Skill2Earn. Turn Your Skills Into Opportunities.</p>
            <p>Built with transparent matching, role-based security & verified local trust.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;

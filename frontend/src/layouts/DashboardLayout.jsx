import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  UserCircle,
  Compass,
  PlusSquare,
  FileText,
  Briefcase,
  MessageSquare,
  Bell,
  CreditCard,
  Wallet,
  Star,
  Settings,
  LogOut,
  ShieldCheck,
  Menu,
  X,
  Sun,
  Moon,
} from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo';
import Avatar from '../components/common/Avatar';
import StatusBadge from '../components/common/StatusBadge';
import NotificationDropdown from '../components/common/NotificationDropdown';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const DashboardLayout = () => {
  const { user, logout, isTaskProvider, isSkillProvider, isAdmin } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const navLinks = [
    { label: 'Overview', to: '/dashboard', icon: LayoutDashboard, end: true, show: true },
    { label: 'My Profile', to: '/dashboard/profile', icon: UserCircle, show: true },
    { label: 'Explore Tasks', to: '/explore', icon: Compass, show: true },
    { label: 'Post a Task', to: '/dashboard/post-task', icon: PlusSquare, show: isTaskProvider },
    { label: 'My Applications', to: '/dashboard/applications', icon: FileText, show: isSkillProvider },
    { label: 'My Work', to: '/dashboard/work', icon: Briefcase, show: true },
    { label: 'Messages', to: '/dashboard/messages', icon: MessageSquare, show: true },
    { label: 'Notifications', to: '/dashboard/notifications', icon: Bell, show: true },
    { label: 'Payments', to: '/dashboard/payments', icon: CreditCard, show: true },
    { label: 'Earnings', to: '/dashboard/earnings', icon: Wallet, show: isSkillProvider },
    { label: 'Reviews', to: '/dashboard/reviews', icon: Star, show: true },
    { label: 'Verification', to: '/dashboard/verification', icon: ShieldCheck, show: true },
    { label: 'Settings', to: '/dashboard/settings', icon: Settings, show: true },
  ].filter((item) => item.show);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex h-16 items-center justify-between px-5 border-b border-slate-100 dark:border-slate-800">
          <BrandLogo to="/" size="sm" />
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden rounded-lg p-1 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-4">
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/70">
            <div className="flex items-center gap-2.5">
              <Avatar src={user?.avatarUrl} name={user?.fullName} size="sm" />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-navy dark:text-white">{user?.fullName}</p>
                <p className="text-[11px] capitalize text-slatetext dark:text-slate-400">
                  {user?.accountType?.replace('_', ' ')}
                </p>
              </div>
            </div>
            <div className="mt-2.5 flex items-center justify-between">
              <span className="text-[11px] text-slatetext dark:text-slate-400">Verification:</span>
              <StatusBadge status={user?.verificationStatus || 'Pending'} size="xs" />
            </div>
          </div>
        </div>

        <nav className="space-y-1 px-3 pb-4">
          {navLinks.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-primary text-white shadow-sm'
                      : 'text-slatetext hover:bg-slate-100 hover:text-navy dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-slate-100 p-3 space-y-1 dark:border-slate-800">
        {isAdmin && (
          <Link
            to="/admin"
            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-primary hover:bg-primary/10"
          >
            <ShieldCheck className="h-4 w-4" />
            Admin Dashboard
          </Link>
        )}
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-danger transition-colors hover:bg-rose-50 dark:hover:bg-rose-950/40"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface dark:bg-slate-950 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="sticky top-0 h-screen overflow-y-auto">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 w-72 bg-white shadow-2xl dark:bg-slate-900 overflow-y-auto">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-6 dark:border-slate-800 dark:bg-slate-900/90">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-navy dark:border-slate-700 dark:text-white"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:block">
              <p className="text-xs font-medium text-slatetext dark:text-slate-400">Skill2Earn Workspace</p>
              <p className="text-sm font-bold text-navy dark:text-white">{user?.location}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {isTaskProvider && (
              <Link to="/dashboard/post-task" className="hidden sm:inline-flex btn-primary py-2">
                <PlusSquare className="h-4 w-4" />
                Post a Task
              </Link>
            )}
            <button
              onClick={toggleDarkMode}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
              title="Toggle theme"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <NotificationDropdown />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;

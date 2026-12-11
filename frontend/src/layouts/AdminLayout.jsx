import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  CalendarCog,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Users,
  X
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useEventData } from '../hooks/useEventData';
import { useToast } from '../hooks/useToast';

const navItems = [
  { to: '/admin', label: 'Overview & Analytics', icon: LayoutDashboard, end: true },
  { to: '/admin/participants', label: 'Participants', icon: Users, end: false },
  { to: '/admin/events', label: 'Event Management', icon: CalendarCog, end: false }
];

const AdminLayout = ({ children, title, subtitle }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { admin, logout } = useAuth();
  const { event } = useEventData();
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.info('You have been logged out.');
    navigate('/admin/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-maroon-900 text-blush-100">
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white text-maroon-800 flex items-center justify-center font-display font-bold text-xl shadow-sm">
            M
          </div>
          <div className="min-w-0">
            <h2 className="font-display font-bold text-lg tracking-wider text-white truncate">
              {event?.eventName || 'MARATHON'}
            </h2>
            <p className="text-[11px] text-blush-300 truncate">Admin Control Panel</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-white text-maroon-900 shadow-sm'
                    : 'text-blush-200 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}

        <div className="pt-4 mt-4 border-t border-white/10">
          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-blush-200 hover:bg-white/10 hover:text-white transition-colors"
          >
            <ExternalLink className="w-4 h-4 shrink-0" />
            <span>Open Public Website</span>
          </Link>
        </div>
      </nav>

      <div className="p-4 border-t border-white/10 bg-maroon-950/40">
        <div className="flex items-center justify-between gap-2 mb-3 px-2">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">{admin?.name || 'Admin'}</p>
            <p className="text-xs text-blush-300 truncate">{admin?.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-rose-600 text-white text-sm font-semibold transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-blush-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 no-print">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-maroon-950/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10 shadow-2xl">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
              className="absolute top-4 right-4 p-1.5 rounded-lg bg-white/10 text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-maroon-200/70 px-4 sm:px-8 py-4 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 rounded-xl border border-maroon-200 text-maroon-800"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-xl sm:text-2xl font-bold text-maroon-950 truncate">
                {title}
              </h1>
              {subtitle && <p className="text-xs sm:text-sm text-maroon-600 truncate">{subtitle}</p>}
            </div>
          </div>

          <span className="hidden sm:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-maroon-100 text-maroon-800 text-xs font-bold">
            Status: {event?.status || 'Registration Open'}
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};

export default AdminLayout;

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Activity,
  LayoutDashboard,
  LogOut,
  Menu,
  Stethoscope,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { logoutAdmin } from '@/services/authService';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/doctors', label: 'Doctors', icon: Stethoscope },
  { href: '/patients', label: 'Patients', icon: Users },
  { href: '/profile', label: 'Profile', icon: UserCog },
];

export default function AppShell({ title, subtitle, actions, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { admin, loading } = useAuth();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logoutAdmin();
    } finally {
      router.replace('/login');
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f7f8f6]">
        <div className="flex items-center gap-3 rounded-2xl border border-[#e6e8e4] bg-white px-5 py-3.5 shadow-xs">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#0e4d45] border-t-transparent" />
          <span className="text-sm font-medium text-[#5c6864]">
            Verifying session...
          </span>
        </div>
      </div>
    );
  }

  if (!admin) return null;

  const initials = admin.name
    ? admin.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'AD';

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white">
      <div>
        <div className="flex h-16 items-center justify-between border-b border-[#e6e8e4] px-5">
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5"
            onClick={() => setMobileNavOpen(false)}
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0e4d45] text-white">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-base font-semibold tracking-tight text-[#161e1c]">
                Doctor Tracker
              </span>
              <span className="block text-[11px] font-medium text-[#87928e]">
                Admin Portal
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="rounded-lg p-1.5 text-[#5c6864] hover:bg-[#f4f5f2] lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1 p-3" aria-label="Primary navigation">
          <p className="px-3 pb-1.5 pt-2 text-[11px] font-semibold tracking-wider text-[#87928e] uppercase">
            Management
          </p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileNavOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition ${
                  active
                    ? 'bg-[#e8f4f0] font-semibold text-[#0e4d45]'
                    : 'font-medium text-[#5c6864] hover:bg-[#f4f5f2] hover:text-[#161e1c]'
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${
                    active ? 'text-[#0e4d45]' : 'text-[#87928e]'
                  }`}
                />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-[#e6e8e4] p-3">
        <Link
          href="/profile"
          onClick={() => setMobileNavOpen(false)}
          className="flex items-center gap-3 rounded-xl bg-[#f7f8f6] px-3 py-2.5 transition hover:bg-[#e8f4f0]"
        >
          {admin.profilePhoto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={admin.profilePhoto}
              alt={admin.name}
              className="h-9 w-9 shrink-0 rounded-full object-cover border border-[#e6e8e4]"
            />
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0e4d45] text-xs font-semibold text-white">
              {initials}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-[#161e1c]">
              {admin.name}
            </p>
            <p className="truncate text-xs text-[#5c6864]">{admin.email}</p>
          </div>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-[#e6e8e4] bg-white px-3.5 py-2 text-sm font-medium text-[#5c6864] transition hover:bg-red-50 hover:text-red-700 hover:border-red-200 disabled:opacity-60"
        >
          <LogOut className="h-4 w-4" />
          {loggingOut ? 'Signing out...' : 'Logout'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#f7f8f6]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#e6e8e4] bg-white lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#161e1c]/40"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-50 w-72 max-w-[85vw] border-r border-[#e6e8e4] bg-white shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-4 border-b border-[#e6e8e4] bg-white/95 px-4 py-3 backdrop-blur-xs sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="rounded-xl border border-[#e6e8e4] bg-white p-2 text-[#161e1c] hover:bg-[#f4f5f2] lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-lg font-semibold text-[#161e1c] sm:text-xl">
                {title}
              </h1>
              {subtitle && (
                <p className="truncate text-xs text-[#5c6864] sm:text-sm">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          {actions && (
            <div className="flex shrink-0 items-center gap-2">{actions}</div>
          )}
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

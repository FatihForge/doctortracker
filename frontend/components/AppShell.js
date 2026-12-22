'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Building2,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Sparkles,
  Stethoscope,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { logoutAdmin } from '@/services/authService';

const PRIMARY_NAV = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/patients', label: 'Patients', icon: Users },
  { href: '/doctors', label: 'Doctors', icon: Stethoscope },
];

const ACCOUNT_NAV = [
  { href: '/profile', label: 'Profile', icon: UserCog },
];

function BrandMark() {
  return (
    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[#0d5248] text-white shadow-[0_2px_6px_rgba(13,82,72,0.22)]">
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" aria-hidden="true">
        <rect x="10.2" y="3.5" width="3.6" height="17" rx="1.8" fill="currentColor" />
        <rect x="3.5" y="10.2" width="17" height="3.6" rx="1.8" fill="currentColor" />
        <circle cx="12" cy="12" r="2.2" fill="#dcf67e" />
      </svg>
    </div>
  );
}

export default function AppShell({
  title,
  sectionLabel = 'Doctor Tracker',
  actions,
  children,
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { admin, loading } = useAuth();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logoutAdmin();
    } finally {
      router.replace('/login');
    }
  }

  function handleQuickSearch(event) {
    event.preventDefault();
    const q = quickQuery.trim();
    if (!q) return;
    router.push(`/patients?search=${encodeURIComponent(q)}`);
    setQuickQuery('');
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4f5f1]">
        <div className="medicore-card flex items-center gap-3 rounded-2xl px-5 py-3.5">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#0d5248] border-t-transparent" />
          <span className="text-sm font-medium text-[#596661]">
            Loading workspace...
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

  const renderNavLink = (item) => {
    const Icon = item.icon;
    const active =
      pathname === item.href ||
      (item.href !== '/dashboard' && pathname.startsWith(`${item.href}/`));
    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={() => setMobileNavOpen(false)}
        className={`flex items-center gap-2.5 rounded-[11px] px-3 py-2 text-[13.5px] transition ${
          active
            ? 'medicore-nav-active font-semibold text-[#141c19]'
            : 'font-medium text-[#596661] hover:bg-white/60 hover:text-[#141c19]'
        }`}
      >
        <Icon
          className={`h-[16px] w-[16px] shrink-0 ${
            active ? 'text-[#0d5248]' : 'text-[#86938e]'
          }`}
          strokeWidth={active ? 2.1 : 1.75}
        />
        <span>{item.label}</span>
      </Link>
    );
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#f4f5f1] px-3 py-4">
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1.5">
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5"
            onClick={() => setMobileNavOpen(false)}
          >
            <BrandMark />
            <span className="text-[16px] font-bold tracking-tight text-[#141c19]">
              Doctor Tracker
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="rounded-lg p-1.5 text-[#596661] hover:bg-white lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Facility pill card matching reference */}
        <div className="medicore-card flex items-center gap-2.5 rounded-[14px] px-3 py-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[#eef5cc] text-[#0d5248]">
            <Building2 className="h-4 w-4" strokeWidth={1.9} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12.5px] font-semibold leading-tight text-[#141c19]">
              Medical Center
            </p>
            <p className="truncate text-[11px] text-[#86938e]">
              Admin registry
            </p>
          </div>
        </div>

        <nav className="space-y-4" aria-label="Primary navigation">
          <div className="space-y-0.5">
            <p className="px-3 pb-1 text-[10.5px] font-semibold tracking-[0.06em] text-[#86938e] uppercase">
              Patient care
            </p>
            {PRIMARY_NAV.map(renderNavLink)}
          </div>

          <div className="space-y-0.5">
            <p className="px-3 pb-1 text-[10.5px] font-semibold tracking-[0.06em] text-[#86938e] uppercase">
              Account
            </p>
            {ACCOUNT_NAV.map(renderNavLink)}
          </div>
        </nav>
      </div>

      {/* Bottom admin profile card + sign out */}
      <div className="space-y-2 pt-3">
        <Link
          href="/profile"
          onClick={() => setMobileNavOpen(false)}
          className="medicore-card flex items-center gap-2.5 rounded-[14px] p-2.5 transition hover:border-[#cfd6cf]"
        >
          {admin.profilePhoto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={admin.profilePhoto}
              alt={admin.name}
              className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-black/5"
            />
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0d5248] text-xs font-semibold text-white">
              {initials}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold leading-tight text-[#141c19]">
              {admin.name}
            </p>
            <p className="truncate text-[11px] text-[#86938e]">
              Administrator
            </p>
          </div>
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex w-full items-center justify-center gap-2 rounded-[11px] px-3 py-2 text-[12.5px] font-medium text-[#596661] transition hover:bg-red-50 hover:text-red-700 disabled:opacity-60"
        >
          <LogOut className="h-3.5 w-3.5" />
          {loggingOut ? 'Signing out...' : 'Logout'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#f4f5f1]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-[238px] shrink-0 lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#141c19]/35 backdrop-blur-[1px]"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-50 w-[264px] max-w-[85vw] bg-[#f4f5f1] shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Framed Workspace matching MediCore reference */}
      <div className="flex min-w-0 flex-1 flex-col p-2 sm:p-3 lg:py-3 lg:pl-0 lg:pr-3">
        <div className="flex min-h-[calc(100vh-24px)] flex-1 flex-col overflow-hidden rounded-[22px] border border-[#e5e8e2] bg-[#fafbf9] shadow-[0_1px_3px_rgba(20,28,25,0.04)]">
          {/* Top Bar */}
          <header className="sticky top-0 z-30 flex h-[64px] items-center justify-between gap-3 border-b border-[#e9ece7] bg-[#fafbf9]/95 px-4 backdrop-blur-sm sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                className="rounded-xl border border-[#e5e8e2] bg-white p-2 text-[#141c19] hover:bg-[#f4f5f1] lg:hidden"
                aria-label="Open navigation"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div className="min-w-0">
                <p className="truncate text-[11px] font-medium leading-tight text-[#86938e]">
                  {sectionLabel}
                </p>
                <h1 className="truncate text-[17px] font-semibold leading-tight tracking-tight text-[#141c19]">
                  {title}
                </h1>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              <form
                onSubmit={handleQuickSearch}
                className="relative hidden md:block"
              >
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#86938e]" />
                <input
                  type="text"
                  value={quickQuery}
                  onChange={(e) => setQuickQuery(e.target.value)}
                  placeholder="Search patients..."
                  className="h-9 w-56 rounded-full border border-[#e5e8e2] bg-white pl-8 pr-4 text-[13px] text-[#141c19] placeholder:text-[#98a39f] outline-none transition focus:w-64 focus:border-[#0d5248]"
                />
              </form>

              <Link
                href="/dashboard"
                className="hidden items-center gap-1.5 rounded-full bg-[#dcf67e] px-3.5 py-1.5 text-[12.5px] font-semibold text-[#141c19] shadow-[0_1px_2px_rgba(20,28,25,0.06)] transition hover:brightness-95 sm:inline-flex"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#0d5248]" />
                Overview
              </Link>

              {actions}
            </div>
          </header>

          <main className="w-full flex-1 p-4 sm:p-6">
            <div className="animate-panel mx-auto w-full max-w-[1260px]">
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

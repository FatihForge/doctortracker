'use client';

import { useEffect, useRef, useState } from 'react';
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
import BrandMark from '@/components/BrandMark';
import { useAuth } from '@/hooks/useAuth';
import { useOverlayBehavior } from '@/lib/overlayHelpers';
import { logoutAdmin } from '@/services/authService';
import { globalSearch } from '@/services/searchService';

const PRIMARY_NAV = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/patients', label: 'Patients', icon: Users },
  { href: '/doctors', label: 'Doctors', icon: Stethoscope },
];

const ACCOUNT_NAV = [
  { href: '/profile', label: 'Profile', icon: UserCog },
];

export default function AppShell({
  title,
  subtitle,
  sectionLabel = 'Doctor Tracker',
  actions,
  children,
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { admin, loading } = useAuth();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [navHidden, setNavHidden] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');
  const [searchResults, setSearchResults] = useState({ doctors: [], patients: [] });
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchBoxRef = useRef(null);
  const mobileSearchRef = useRef(null);
  const mobileSearchToggleRef = useRef(null);
  const mobileDrawerRef = useRef(null);
  const lastScrollYRef = useRef(0);

  useOverlayBehavior(mobileNavOpen, mobileDrawerRef, () =>
    setMobileNavOpen(false)
  );

  useEffect(() => {
    const q = quickQuery.trim();
    if (!q) {
      return;
    }

    let active = true;
    const timer = setTimeout(async () => {
      setSearchLoading(true);
      try {
        const data = await globalSearch(q);
        if (active) {
          setSearchResults({
            doctors: data.doctors || [],
            patients: data.patients || [],
          });
          setSearchOpen(true);
        }
      } catch {
        if (active) {
          setSearchResults({ doctors: [], patients: [] });
        }
      } finally {
        if (active) setSearchLoading(false);
      }
    }, 220);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [quickQuery]);

  // Smart mobile navbar hide on scroll down / show on scroll up
  useEffect(() => {
    lastScrollYRef.current = window.scrollY;
    let ticking = false;

    function handleScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const currentY = window.scrollY;
        const delta = currentY - lastScrollYRef.current;

        if (mobileNavOpen || mobileSearchOpen || currentY < 60) {
          setNavHidden(false);
        } else if (delta > 8 && currentY > 80) {
          setNavHidden(true);
        } else if (delta < -8) {
          setNavHidden(false);
        }

        lastScrollYRef.current = currentY;
        ticking = false;
      });
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [mobileNavOpen, mobileSearchOpen]);

  useEffect(() => {
    function handleOutsideClick(event) {
      const inDesktopSearch =
        searchBoxRef.current && searchBoxRef.current.contains(event.target);
      const inMobileSearch =
        mobileSearchRef.current &&
        mobileSearchRef.current.contains(event.target);
      if (!inDesktopSearch && !inMobileSearch) {
        setSearchOpen(false);
      }
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        if (mobileNavOpen) return;
        if (searchOpen) {
          setSearchOpen(false);
        } else if (mobileSearchOpen) {
          setMobileSearchOpen(false);
          mobileSearchToggleRef.current?.focus({ preventScroll: true });
        }
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileNavOpen, mobileSearchOpen, searchOpen]);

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
    setSearchOpen(false);
    setMobileSearchOpen(false);
    router.push(`/patients?search=${encodeURIComponent(q)}`);
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4f5f1]">
        <div className="medicore-card flex items-center gap-3 rounded-2xl px-5 py-3.5">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#0d5248] border-t-transparent" />
          <span className="text-sm font-medium text-[#33443e]">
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
            : 'font-medium text-[#33443e] hover:bg-white/60 hover:text-[#141c19]'
        }`}
      >
        <Icon
          className={`h-[16px] w-[16px] shrink-0 ${
            active ? 'text-[#0d5248]' : 'text-[#4b5c55]'
          }`}
          strokeWidth={active ? 2.1 : 1.75}
        />
        <span>{item.label}</span>
      </Link>
    );
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between overflow-y-auto bg-[#ebf0ec] px-3 py-4">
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
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#33443e] transition hover:bg-white hover:text-[#141c19] lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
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
            <p className="truncate text-[11px] text-[#4b5c55]">
              Admin registry
            </p>
          </div>
        </div>

        <nav className="space-y-4" aria-label="Primary navigation">
          <div className="space-y-0.5">
            <p className="px-3 pb-1 text-[10.5px] font-semibold tracking-[0.06em] text-[#4b5c55] uppercase">
              Patient care
            </p>
            {PRIMARY_NAV.map(renderNavLink)}
          </div>

          <div className="space-y-0.5">
            <p className="px-3 pb-1 text-[10.5px] font-semibold tracking-[0.06em] text-[#4b5c55] uppercase">
              Account
            </p>
            {ACCOUNT_NAV.map(renderNavLink)}
          </div>
        </nav>
      </div>

      {/* Bottom unified admin profile card + icon-only logout */}
      <div className="pt-3">
        <div className="medicore-card flex items-center gap-1.5 rounded-[14px] p-2 transition hover:border-[#b7c4bc] motion-reduce:transition-none">
          <Link
            href="/profile"
            onClick={() => setMobileNavOpen(false)}
            className="flex min-w-0 flex-1 items-center gap-2.5 rounded-[10px] p-1 transition hover:bg-[#f3f6f4] motion-reduce:transition-none"
          >
            {admin.profilePhoto ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={admin.profilePhoto}
                alt={admin.name}
                className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-black/5"
              />
            ) : (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#09473e] text-xs font-semibold text-white">
                {initials}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold leading-tight text-[#141c19]">
                {admin.name}
              </p>
              <p className="truncate text-[11px] text-[#4b5c55]">
                Administrator
              </p>
            </div>
          </Link>

          <div className="h-7 w-px shrink-0 bg-[#dde3df]" aria-hidden="true" />

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            title="Logout"
            aria-label="Logout"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] text-[#33443e] transition hover:bg-red-50 hover:text-red-600 disabled:opacity-60 motion-reduce:transition-none lg:h-9 lg:w-9"
          >
            {loggingOut ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#33443e] border-t-transparent" />
            ) : (
              <LogOut className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#ebf0ec]">
      {/* Fixed Desktop Sidebar — stays locked while main content scrolls */}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-[238px] lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer — smooth slide-in/out with backdrop */}
      <div
        className={`fixed inset-0 z-40 lg:hidden ${
          mobileNavOpen ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
        aria-hidden={!mobileNavOpen}
      >
        <div
          className={`fixed inset-0 bg-[#0f1715]/45 backdrop-blur-[1px] transition-opacity duration-250 ease-out motion-reduce:transition-none ${
            mobileNavOpen ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={() => setMobileNavOpen(false)}
        />
        <aside
          ref={mobileDrawerRef}
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal={mobileNavOpen ? 'true' : undefined}
          aria-label="Mobile navigation"
          tabIndex={-1}
          inert={!mobileNavOpen}
          className={`fixed inset-y-0 left-0 z-50 w-[272px] max-w-[85vw] bg-[#ebf0ec] shadow-2xl outline-none transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {sidebarContent}
        </aside>
      </div>

      {/* Main Framed Workspace — 12px consistent gap from 238px sidebar on desktop */}
      <div className="flex min-h-screen min-w-0 flex-col p-1.5 sm:p-3 lg:py-3 lg:pl-[250px] lg:pr-3">
        <div className="flex min-h-[calc(100vh-12px)] min-w-0 flex-1 flex-col rounded-[18px] border border-[#cfd7d1] bg-[#f7faf8] shadow-[0_2px_8px_rgba(15,23,21,0.06)] sm:min-h-[calc(100vh-24px)] sm:rounded-[22px]">
          {/* Top Bar — smart hide on scroll down for mobile only */}
          <header
            className={`sticky top-0 z-30 flex h-[56px] items-center justify-between gap-2 rounded-t-[18px] border-b border-[#d5ddd7] bg-white/95 px-3 backdrop-blur-sm transition-transform duration-250 ease-out motion-reduce:transition-none sm:gap-3 sm:rounded-t-[22px] sm:px-6 ${
              subtitle
                ? 'lg:h-auto lg:min-h-[60px] lg:py-1.5'
                : 'lg:h-[60px]'
            } ${
              navHidden ? '-translate-y-full lg:translate-y-0' : 'translate-y-0'
            }`}
          >
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#e5e8e2] bg-white text-[#141c19] transition hover:bg-[#f4f5f1] motion-reduce:transition-none lg:hidden"
                aria-label="Open navigation"
                aria-expanded={mobileNavOpen}
                aria-controls="mobile-nav-drawer"
              >
                <Menu className="h-[18px] w-[18px]" />
              </button>
              {/* Static Brand Logo on mobile header */}
              <Link
                href="/dashboard"
                className="flex shrink-0 items-center lg:hidden"
                aria-label="Doctor Tracker home"
              >
                <BrandMark className="h-9 w-9" iconClassName="h-5 w-5" />
              </Link>

              {/* Dynamic page header text on desktop */}
              <div className="hidden min-w-0 lg:block">
                <p className="truncate text-[11px] font-medium leading-tight text-[#4b5c55]">
                  {sectionLabel}
                </p>
                <h1 className="truncate text-[17px] font-semibold leading-tight tracking-tight text-[#141c19]">
                  {title}
                </h1>
                {subtitle && (
                  <p className="truncate text-[12px] leading-tight text-[#33443e]">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
              {/* Mobile Search Toggle */}
              <button
                ref={mobileSearchToggleRef}
                type="button"
                onClick={() => {
                  setMobileSearchOpen((prev) => !prev);
                  setSearchOpen(false);
                }}
                aria-label={mobileSearchOpen ? 'Close search' : 'Search'}
                aria-expanded={mobileSearchOpen}
                aria-controls="mobile-search-panel"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#e5e8e2] bg-white text-[#141c19] transition hover:bg-[#f4f5f1] motion-reduce:transition-none md:hidden"
              >
                {mobileSearchOpen ? (
                  <X className="h-4 w-4" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
              </button>

              <div ref={searchBoxRef} className="relative hidden md:block">
                <form
                  onSubmit={handleQuickSearch}
                  role="search"
                  aria-label="Global search"
                  className="relative"
                >
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#4b5c55]" />
                  <input
                    type="text"
                    value={quickQuery}
                    onFocus={() => {
                      if (quickQuery.trim()) setSearchOpen(true);
                    }}
                    onChange={(e) => {
                      const val = e.target.value;
                      setQuickQuery(val);
                      if (!val.trim()) {
                        setSearchOpen(false);
                        setSearchResults({ doctors: [], patients: [] });
                      }
                    }}
                    role="combobox"
                    aria-autocomplete="list"
                    aria-label="Search doctors, patients, phone, or hospital"
                    aria-expanded={searchOpen && Boolean(quickQuery.trim())}
                    aria-controls="desktop-search-results"
                    placeholder="Search doctors, patients, phone, hospital..."
                    className="h-9 w-64 rounded-full border border-[#e5e8e2] bg-white pl-8 pr-8 text-[13px] text-[#141c19] placeholder:text-[#4b5c55] outline-none transition focus:w-80 focus:border-[#0d5248] motion-reduce:transition-none"
                  />
                  {quickQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setQuickQuery('');
                        setSearchOpen(false);
                        setSearchResults({ doctors: [], patients: [] });
                      }}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-[#4b5c55] hover:bg-[#ecefe9] hover:text-[#141c19]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </form>

                {searchOpen && quickQuery.trim() && (
                  <div
                    id="desktop-search-results"
                    role="region"
                    aria-label="Search results"
                    className="absolute right-0 top-11 z-50 max-h-[70vh] w-[390px] overflow-y-auto rounded-2xl border border-[#e5e8e2] bg-white p-2 shadow-[0_14px_36px_-12px_rgba(20,28,25,0.2)]"
                  >
                    {searchLoading ? (
                      <div className="px-3 py-4 text-center text-xs text-[#4b5c55]">
                        Searching...
                      </div>
                    ) : searchResults.doctors.length === 0 &&
                      searchResults.patients.length === 0 ? (
                      <div className="px-3 py-5 text-center text-xs text-[#4b5c55]">
                        No matching doctors or patients found.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {searchResults.doctors.length > 0 && (
                          <div>
                            <p className="px-2.5 py-1 text-[10.5px] font-semibold tracking-wider text-[#4b5c55] uppercase">
                              Doctors ({searchResults.doctors.length})
                            </p>
                            <div className="space-y-0.5">
                              {searchResults.doctors.map((doc) => (
                                <Link
                                  key={doc._id}
                                  href={`/doctors/${doc._id}`}
                                  onClick={() => setSearchOpen(false)}
                                  className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 transition hover:bg-[#eef6f4]"
                                >
                                  {doc.photo ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                      src={doc.photo}
                                      alt={doc.name}
                                      className="h-8 w-8 shrink-0 rounded-full object-cover object-top ring-1 ring-black/5"
                                    />
                                  ) : (
                                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e9f3f0] text-[10.5px] font-semibold text-[#0d5248]">
                                      {doc.name.slice(0, 2).toUpperCase()}
                                    </div>
                                  )}
                                  <div className="min-w-0 flex-1">
                                    <p className="truncate text-[13px] font-medium text-[#141c19]">
                                      {doc.name}
                                    </p>
                                    <p className="truncate text-[11px] text-[#33443e]">
                                      {doc.specialization} · {doc.hospital}
                                    </p>
                                  </div>
                                </Link>
                              ))}
                            </div>
                          </div>
                        )}

                        {searchResults.patients.length > 0 && (
                          <div
                            className={
                              searchResults.doctors.length > 0
                                ? 'border-t border-[#f0f2ed] pt-2'
                                : ''
                            }
                          >
                            <p className="px-2.5 py-1 text-[10.5px] font-semibold tracking-wider text-[#4b5c55] uppercase">
                              Patients ({searchResults.patients.length})
                            </p>
                            <div className="space-y-0.5">
                              {searchResults.patients.map((pat) => (
                                <Link
                                  key={pat._id}
                                  href={`/patients/${pat._id}`}
                                  onClick={() => setSearchOpen(false)}
                                  className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 transition hover:bg-[#eef6f4]"
                                >
                                  {pat.photo ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                      src={pat.photo}
                                      alt={pat.name}
                                      className="h-8 w-8 shrink-0 rounded-full object-cover object-top ring-1 ring-black/5"
                                    />
                                  ) : (
                                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#fef4e0] text-[10.5px] font-semibold text-[#a16207]">
                                      {pat.name.slice(0, 2).toUpperCase()}
                                    </div>
                                  )}
                                  <div className="min-w-0 flex-1">
                                    <p className="truncate text-[13px] font-medium text-[#141c19]">
                                      {pat.name}
                                      <span className="ml-1.5 text-[11px] font-normal text-[#4b5c55] tabular-nums">
                                        {pat.phone}
                                      </span>
                                    </p>
                                    <p className="truncate text-[11px] text-[#33443e]">
                                      {pat.condition}
                                      {pat.doctorId?.name
                                        ? ` · ${pat.doctorId.name}`
                                        : ''}
                                    </p>
                                  </div>
                                </Link>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <Link
                href="/dashboard"
                className="hidden items-center gap-1.5 rounded-full bg-[#ccf056] px-3.5 py-1.5 text-[12.5px] font-semibold text-[#0f1715] shadow-[0_1px_2px_rgba(15,23,21,0.1)] transition hover:brightness-95 sm:inline-flex"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#09473e]" />
                Overview
              </Link>

              {actions}
            </div>
          </header>

          {/* Mobile expandable search panel */}
          {mobileSearchOpen && (
            <div
              ref={mobileSearchRef}
              id="mobile-search-panel"
              className="sticky top-[56px] z-30 border-b border-[#d5ddd7] bg-white px-3 py-2.5 shadow-sm md:hidden"
            >
              <form
                onSubmit={handleQuickSearch}
                role="search"
                aria-label="Mobile quick search"
                className="relative"
              >
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4b5c55]" />
                <input
                  type="text"
                  autoFocus
                  value={quickQuery}
                  onFocus={() => {
                    if (quickQuery.trim()) setSearchOpen(true);
                  }}
                  onChange={(e) => {
                    const val = e.target.value;
                    setQuickQuery(val);
                    if (!val.trim()) {
                      setSearchOpen(false);
                      setSearchResults({ doctors: [], patients: [] });
                    }
                  }}
                  role="combobox"
                  aria-autocomplete="list"
                  aria-label="Search doctors, patients, or phone"
                  aria-expanded={searchOpen && Boolean(quickQuery.trim())}
                  aria-controls="mobile-search-results"
                  placeholder="Search doctors, patients, phone..."
                  className="h-10 w-full rounded-xl border border-[#cfd7d1] bg-[#f7faf8] pl-9 pr-9 text-[13.5px] text-[#141c19] placeholder:text-[#4b5c55] outline-none focus:border-[#09473e] focus:bg-white"
                />
                {quickQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuickQuery('');
                      setSearchOpen(false);
                      setSearchResults({ doctors: [], patients: [] });
                    }}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[#4b5c55] hover:bg-[#ecefe9]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </form>

              {searchOpen && quickQuery.trim() && (
                <div
                  id="mobile-search-results"
                  role="region"
                  aria-label="Search results"
                  className="mt-2 max-h-[55vh] overflow-y-auto rounded-xl border border-[#e5e8e2] bg-white p-1.5 shadow-lg"
                >
                  {searchLoading ? (
                    <div className="px-3 py-4 text-center text-xs text-[#4b5c55]">
                      Searching...
                    </div>
                  ) : searchResults.doctors.length === 0 &&
                    searchResults.patients.length === 0 ? (
                    <div className="px-3 py-4 text-center text-xs text-[#4b5c55]">
                      No matching doctors or patients found.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {searchResults.doctors.length > 0 && (
                        <div>
                          <p className="px-2 py-1 text-[10.5px] font-semibold tracking-wider text-[#4b5c55] uppercase">
                            Doctors ({searchResults.doctors.length})
                          </p>
                          <div className="space-y-0.5">
                            {searchResults.doctors.map((doc) => (
                              <Link
                                key={doc._id}
                                href={`/doctors/${doc._id}`}
                                onClick={() => {
                                  setSearchOpen(false);
                                  setMobileSearchOpen(false);
                                }}
                                className="flex items-center gap-2.5 rounded-xl px-2 py-2 hover:bg-[#eef6f4]"
                              >
                                {doc.photo ? (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img
                                    src={doc.photo}
                                    alt={doc.name}
                                    className="h-8 w-8 shrink-0 rounded-full object-cover object-top"
                                  />
                                ) : (
                                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e9f3f0] text-[10.5px] font-semibold text-[#0d5248]">
                                    {doc.name.slice(0, 2).toUpperCase()}
                                  </div>
                                )}
                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-[13px] font-medium text-[#141c19]">
                                    {doc.name}
                                  </p>
                                  <p className="truncate text-[11px] text-[#33443e]">
                                    {doc.specialization} · {doc.hospital}
                                  </p>
                                </div>
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}

                      {searchResults.patients.length > 0 && (
                        <div
                          className={
                            searchResults.doctors.length > 0
                              ? 'border-t border-[#f0f2ed] pt-2'
                              : ''
                          }
                        >
                          <p className="px-2 py-1 text-[10.5px] font-semibold tracking-wider text-[#4b5c55] uppercase">
                            Patients ({searchResults.patients.length})
                          </p>
                          <div className="space-y-0.5">
                            {searchResults.patients.map((pat) => (
                              <Link
                                key={pat._id}
                                href={`/patients/${pat._id}`}
                                onClick={() => {
                                  setSearchOpen(false);
                                  setMobileSearchOpen(false);
                                }}
                                className="flex items-center gap-2.5 rounded-xl px-2 py-2 hover:bg-[#eef6f4]"
                              >
                                {pat.photo ? (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img
                                    src={pat.photo}
                                    alt={pat.name}
                                    className="h-8 w-8 shrink-0 rounded-full object-cover object-top"
                                  />
                                ) : (
                                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#fef4e0] text-[10.5px] font-semibold text-[#a16207]">
                                    {pat.name.slice(0, 2).toUpperCase()}
                                  </div>
                                )}
                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-[13px] font-medium text-[#141c19]">
                                    {pat.name}
                                  </p>
                                  <p className="truncate text-[11px] text-[#33443e]">
                                    {pat.phone} · {pat.condition}
                                  </p>
                                </div>
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <main className="w-full min-w-0 flex-1 px-3 py-3 sm:px-6 sm:py-4">
            <div className="animate-panel mx-auto w-full min-w-0 max-w-[1260px]">
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

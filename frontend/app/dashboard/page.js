'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowUpRight,
  Plus,
  RefreshCw,
  Stethoscope,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import AppShell from '@/components/AppShell';
import DateRangeFilter from '@/components/DateRangeFilter';
import MobileFilterSheet, {
  MobileFilterTrigger,
} from '@/components/MobileFilterSheet';
import CountUp from '@/components/reactbits/CountUp/CountUp';
import { useAuth } from '@/hooks/useAuth';
import { getErrorMessage } from '@/lib/api';
import { getDashboardStats } from '@/services/dashboardService';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

const LOAD_TIERS = [
  { key: 'peak', label: 'Peak', color: '#ccf056', badgeText: '#0f1715' },
  { key: 'high', label: 'High', color: '#0c5f5d', badgeText: '#ffffff' },
  { key: 'balanced', label: 'Balanced', color: '#7fcbb3', badgeText: '#0f1715' },
  { key: 'light', label: 'Light', color: '#b2dfd8', badgeText: '#0f1715' },
];

function getLoadTier(count, maxCount) {
  if (!count || maxCount <= 0) return LOAD_TIERS[3];
  const ratio = count / maxCount;
  if (ratio >= 0.95) return LOAD_TIERS[0];
  if (ratio >= 0.75) return LOAD_TIERS[1];
  if (ratio >= 0.62) return LOAD_TIERS[2];
  return LOAD_TIERS[3];
}

function formatShortDoctorName(name = '') {
  const cleaned = name
    .replace(/^Professor\s+/i, '')
    .replace(/^Prof\.?\s+/i, '')
    .replace(/^Assoc\.?\s+/i, '')
    .replace(/^Asst\.?\s+/i, '')
    .replace(/^Dr\.?\s+/i, '')
    .replace(/\([^)]*\)\s*/g, '')
    .replace(/^Md\.?\s+/i, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return cleaned || name;
  return `${parts[0]} ${parts[parts.length - 1][0]}.`;
}

function CustomTooltip({ active, payload, label, maxCount = 0 }) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0]?.payload;
  const tier =
    row && maxCount > 0 ? getLoadTier(row.patientCount, maxCount) : null;

  return (
    <div className="rounded-xl bg-[#151b18] px-3 py-2 text-[12px] text-white shadow-lg">
      <div className="mb-1 flex items-center gap-2">
        <p className="text-[11px] font-medium text-[#b5c2bc]">{label}</p>
        {tier && (
          <span
            className="inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-semibold"
            style={{ backgroundColor: tier.color, color: tier.badgeText }}
          >
            {tier.label}
          </span>
        )}
      </div>
      {row?.specialization && (
        <p className="mb-1 text-[10.5px] text-[#9eb0a9]">
          {row.specialization}
        </p>
      )}
      {payload.map((entry) => (
        <p key={entry.dataKey} className="font-semibold tabular-nums">
          {entry.value}{' '}
          <span className="font-normal text-[#d4ded9]">{entry.name}</span>
        </p>
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const { admin } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [greeting, setGreeting] = useState('Welcome');
  const [todayLabel, setTodayLabel] = useState('');

  const fetchStats = useCallback(async (dateParams = {}) => {
    setLoading(true);
    setError('');
    try {
      const data = await getDashboardStats(dateParams);
      setStats(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load dashboard statistics'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const data = await getDashboardStats();
        if (active) {
          setStats(data);
          setGreeting(getGreeting());
          setTodayLabel(
            new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })
          );
        }
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err, 'Failed to load dashboard statistics'));
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, []);

  function handleDateRangeApply({ startDate: nextStart, endDate: nextEnd }) {
    setStartDate(nextStart);
    setEndDate(nextEnd);
    const params = {};
    if (nextStart) params.startDate = nextStart;
    if (nextEnd) params.endDate = nextEnd;
    fetchStats(params);
  }

  const totalDoctors = stats?.totalDoctors ?? 0;
  const totalPatients = stats?.totalPatients ?? 0;
  const patientsPerDoctor = stats?.patientsPerDoctor ?? [];
  const dateStats = stats?.dateStats ?? [];
  const avgPatients = totalDoctors > 0 ? totalPatients / totalDoctors : 0;
  const activeDoctorsCount = patientsPerDoctor.filter(
    (d) => d.patientCount > 0
  ).length;
  const unassignedDoctors = Math.max(totalDoctors - activeDoctorsCount, 0);
  const topDoctor = patientsPerDoctor[0];
  const maxPatientCount = Math.max(
    1,
    ...patientsPerDoctor.map((d) => d.patientCount)
  );

  return (
    <AppShell title="Overview" sectionLabel="Northside Registry">
      <div className="space-y-4 md:space-y-5">
        {/* Editorial Greeting Header with inline Date Filter */}
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="min-w-0">
            <h2 className="break-words text-[22px] leading-tight tracking-tight text-[#0f1715] sm:text-[30px]">
              <span className="font-normal text-[#3f4d47]">{greeting},</span>{' '}
              <span className="font-bold text-[#0f1715]">
                {admin?.name?.split(' ')[0] || 'Admin'}
              </span>
            </h2>
            <p className="mt-0.5 text-[12px] text-[#33443e] sm:text-[13px]">
              {todayLabel ? `${todayLabel} · ` : ''}
              {totalDoctors} doctors registered · {totalPatients} patients tracked
            </p>
          </div>

          {/* Mobile compact action row */}
          <div className="flex items-center gap-2 md:hidden">
            <MobileFilterTrigger
              onClick={() => setMobileFilterOpen(true)}
              activeCount={startDate || endDate ? 1 : 0}
              expanded={mobileFilterOpen}
              controlsId="dashboard-mobile-filters"
            />
            <button
              type="button"
              onClick={() =>
                fetchStats({
                  ...(startDate ? { startDate } : {}),
                  ...(endDate ? { endDate } : {}),
                })
              }
              disabled={loading}
              aria-label="Refresh statistics"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#cfd7d1] bg-white text-[#0f1715] shadow-[0_1px_2px_rgba(15,23,21,0.04)] transition hover:bg-[#e3f1ec] disabled:opacity-60"
            >
              <RefreshCw
                className={`h-4 w-4 text-[#3f4d47] ${
                  loading ? 'animate-spin' : ''
                }`}
              />
            </button>
            <Link
              href="/doctors"
              className="ml-auto inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#09473e] px-3.5 text-[12.5px] font-semibold text-white shadow-[0_2px_4px_rgba(9,71,62,0.24)] transition hover:bg-[#06332c]"
            >
              <Plus className="h-4 w-4" />
              Add doctor
            </Link>
          </div>

          {/* Desktop / Tablet original action row */}
          <div className="hidden flex-wrap items-center gap-2 md:flex xl:flex-nowrap">
            <DateRangeFilter
              startDate={startDate}
              endDate={endDate}
              onApply={handleDateRangeApply}
            />

            <button
              type="button"
              onClick={() =>
                fetchStats({
                  ...(startDate ? { startDate } : {}),
                  ...(endDate ? { endDate } : {}),
                })
              }
              disabled={loading}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#cfd7d1] bg-white px-3 text-[13px] font-medium text-[#0f1715] shadow-[0_1px_2px_rgba(15,23,21,0.04)] transition hover:bg-[#e3f1ec] disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 text-[#3f4d47] ${
                  loading ? 'animate-spin' : ''
                }`}
              />
              Refresh
            </button>

            <Link
              href="/doctors"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#09473e] px-4 text-[13px] font-semibold text-white shadow-[0_2px_4px_rgba(9,71,62,0.24)] transition hover:bg-[#06332c]"
            >
              <Plus className="h-4 w-4" />
              Add doctor
            </Link>
          </div>
        </div>

        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* 4 KPI Cards */}
        <div className="grid grid-cols-1 gap-2.5 min-[360px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          <Link
            href="/doctors"
            className="medicore-card group min-w-0 rounded-[16px] p-3.5 transition hover:border-[#cfd7d0] sm:rounded-[18px] sm:p-5"
          >
            <div className="flex items-center justify-between gap-1">
              <span className="inline-flex min-w-0 items-center gap-1.5 text-[12px] font-medium text-[#33443e] sm:gap-2 sm:text-[13px]">
                <Stethoscope className="h-3.5 w-3.5 shrink-0 text-[#0d5248] sm:h-4 sm:w-4" strokeWidth={1.85} />
                <span className="truncate">Total doctors</span>
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#4b5c55] transition group-hover:text-[#0d5248] sm:h-4 sm:w-4" />
            </div>
            <div className="mt-2.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 sm:mt-3.5 sm:gap-2">
              <span className="text-[24px] font-medium leading-none tracking-tight text-[#141c19] tabular-nums sm:text-[32px]">
                {loading ? '—' : <CountUp to={totalDoctors} duration={0.75} trigger="load" />}
              </span>
              <span className="text-[11.5px] text-[#4b5c55] sm:text-[13px]">registered</span>
            </div>
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[#4b5c55] sm:mt-3.5 sm:gap-2 sm:text-[12px]">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#e6f4ec] px-2 py-0.5 font-medium text-[#176e44]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#176e44]" />
                {activeDoctorsCount} active
              </span>
              <span className="hidden sm:inline">with patients</span>
            </div>
          </Link>

          <Link
            href="/patients"
            className="medicore-card group min-w-0 rounded-[16px] p-3.5 transition hover:border-[#cfd7d0] sm:rounded-[18px] sm:p-5"
          >
            <div className="flex items-center justify-between gap-1">
              <span className="inline-flex min-w-0 items-center gap-1.5 text-[12px] font-medium text-[#33443e] sm:gap-2 sm:text-[13px]">
                <Users className="h-3.5 w-3.5 shrink-0 text-[#0d5248] sm:h-4 sm:w-4" strokeWidth={1.85} />
                <span className="truncate">Total patients</span>
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#4b5c55] transition group-hover:text-[#0d5248] sm:h-4 sm:w-4" />
            </div>
            <div className="mt-2.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 sm:mt-3.5 sm:gap-2">
              <span className="text-[24px] font-medium leading-none tracking-tight text-[#141c19] tabular-nums sm:text-[32px]">
                {loading ? '—' : <CountUp to={totalPatients} duration={0.75} trigger="load" />}
              </span>
              <span className="text-[11.5px] text-[#4b5c55] sm:text-[13px]">records</span>
            </div>
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[#4b5c55] sm:mt-3.5 sm:gap-2 sm:text-[12px]">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#e6f4ec] px-2 py-0.5 font-medium text-[#176e44]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#176e44]" />
                Live
              </span>
              <span className="hidden sm:inline">synced from database</span>
            </div>
          </Link>

          <div className="medicore-card min-w-0 rounded-[16px] p-3.5 sm:rounded-[18px] sm:p-5">
            <div className="flex items-center justify-between gap-1">
              <span className="inline-flex min-w-0 items-center gap-1.5 text-[12px] font-medium text-[#33443e] sm:gap-2 sm:text-[13px]">
                <TrendingUp className="h-3.5 w-3.5 shrink-0 text-[#0d5248] sm:h-4 sm:w-4" strokeWidth={1.85} />
                <span className="truncate">Avg load</span>
              </span>
            </div>
            <div className="mt-2.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 sm:mt-3.5 sm:gap-2">
              <span className="text-[24px] font-medium leading-none tracking-tight text-[#141c19] tabular-nums sm:text-[32px]">
                {loading ? (
                  '—'
                ) : (
                  <CountUp
                    to={Number(avgPatients.toFixed(1))}
                    decimals={1}
                    duration={0.75}
                    trigger="load"
                  />
                )}
              </span>
              <span className="text-[11.5px] text-[#4b5c55] sm:text-[13px]">per doctor</span>
            </div>
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[#4b5c55] sm:mt-3.5 sm:gap-2 sm:text-[12px]">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#fef4e0] px-2 py-0.5 font-medium text-[#a16207]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#d97706]" />
                Balance
              </span>
              <span className="hidden sm:inline">across roster</span>
            </div>
          </div>

          <div className="medicore-card min-w-0 rounded-[16px] p-3.5 sm:rounded-[18px] sm:p-5">
            <div className="flex items-center justify-between gap-1">
              <span className="inline-flex min-w-0 items-center gap-1.5 text-[12px] font-medium text-[#33443e] sm:gap-2 sm:text-[13px]">
                <UserCheck className="h-3.5 w-3.5 shrink-0 text-[#0d5248] sm:h-4 sm:w-4" strokeWidth={1.85} />
                <span className="truncate">Available</span>
              </span>
            </div>
            <div className="mt-2.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 sm:mt-3.5 sm:gap-2">
              <span className="text-[24px] font-medium leading-none tracking-tight text-[#141c19] tabular-nums sm:text-[32px]">
                {loading ? (
                  '—'
                ) : (
                  <CountUp to={unassignedDoctors} duration={0.75} trigger="load" />
                )}
              </span>
              <span className="text-[11.5px] text-[#4b5c55] sm:text-[13px]">unassigned</span>
            </div>
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[#4b5c55] sm:mt-3.5 sm:gap-2 sm:text-[12px]">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium ${
                  unassignedDoctors > 0
                    ? 'bg-[#e9f2fe] text-[#1d5bbf]'
                    : 'bg-[#e6f4ec] text-[#176e44]'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    unassignedDoctors > 0 ? 'bg-[#1d5bbf]' : 'bg-[#176e44]'
                  }`}
                />
                {unassignedDoctors > 0 ? 'Open' : 'Full'}
              </span>
              <span className="hidden sm:inline">ready for patients</span>
            </div>
          </div>
        </div>

        {/* Middle Grid: Patient Distribution Chart + Insight & Doctor Load */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <section className="medicore-card min-w-0 overflow-hidden rounded-[18px] p-3.5 sm:p-5 lg:col-span-8">
            <div className="mb-3 flex flex-wrap items-start justify-between gap-2 sm:mb-4">
              <div className="min-w-0">
                <h3 className="text-[14.5px] font-semibold text-[#141c19] sm:text-[15px]">
                  Patients per doctor
                </h3>
                <p className="text-[12px] text-[#4b5c55] sm:text-[12.5px]">
                  Current caseload distribution across practitioners
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-[#33443e] sm:text-[11.5px]">
                {LOAD_TIERS.map((tier) => (
                  <span
                    key={tier.key}
                    className="inline-flex items-center gap-1.5"
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: tier.color }}
                    />
                    {tier.label}
                  </span>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="flex h-[210px] items-center justify-center text-sm text-[#4b5c55] sm:h-[260px]">
                Loading chart...
              </div>
            ) : patientsPerDoctor.length === 0 ? (
              <div className="flex h-[210px] items-center justify-center rounded-xl bg-[#f4f5f1] text-sm text-[#33443e] sm:h-[260px]">
                No doctor records available yet.
              </div>
            ) : (
              <div className="h-[210px] w-full min-w-0 sm:h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={patientsPerDoctor}
                    margin={{ top: 10, right: 6, left: -22, bottom: 4 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#ecefe9"
                    />
                    <XAxis
                      dataKey="name"
                      tickFormatter={formatShortDoctorName}
                      tick={{ fill: '#4b5c55', fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                      interval="preserveStartEnd"
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: '#4b5c55', fontSize: 12 }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      content={<CustomTooltip maxCount={maxPatientCount} />}
                      cursor={{ fill: '#eef6f4' }}
                    />
                    <Bar
                      dataKey="patientCount"
                      name="patients"
                      radius={[8, 8, 4, 4]}
                      maxBarSize={44}
                      cursor="pointer"
                      onClick={(data) => {
                        if (data?.doctorId) {
                          router.push(`/doctors/${data.doctorId}`);
                        }
                      }}
                    >
                      {patientsPerDoctor.map((entry) => (
                        <Cell
                          key={entry.doctorId}
                          fill={getLoadTier(entry.patientCount, maxPatientCount).color}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>

          <div className="flex flex-col gap-4 lg:col-span-4">
            {/* Signature MediCore Lime-to-Mint Insight Card */}
            <div className="medicore-insight flex items-center gap-3.5 rounded-[18px] border border-[#cde0d3] p-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[5px] border-[#0d5248] bg-white/50" />
              <div className="min-w-0 flex-1">
                <p className="text-[10.5px] font-bold tracking-[0.06em] text-[#0d5248] uppercase">
                  Registry insight
                </p>
                <p className="mt-1 text-[13px] font-medium leading-snug text-[#141c19]">
                  {loading
                    ? 'Calculating current caseload...'
                    : topDoctor
                      ? `${topDoctor.name} leads with ${topDoctor.patientCount} patient(s) in ${topDoctor.specialization}.`
                      : 'Add doctors and patients to generate live insights.'}
                </p>
              </div>
            </div>

            {/* Department/Doctor Load Horizontal Bars */}
            <div className="medicore-card flex-1 rounded-[18px] p-5">
              <div className="mb-3.5 flex items-center justify-between">
                <div>
                  <h3 className="text-[15px] font-semibold text-[#141c19]">
                    Doctor load
                  </h3>
                  <p className="text-[12px] text-[#4b5c55]">
                    Top caseloads right now
                  </p>
                </div>
                <Link
                  href="/doctors"
                  className="text-[#4b5c55] transition hover:text-[#0d5248]"
                  aria-label="Open doctors list"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>

              {patientsPerDoctor.length === 0 ? (
                <p className="text-[13px] text-[#4b5c55]">
                  No doctors registered yet.
                </p>
              ) : (
                <div className="space-y-3.5">
                  {patientsPerDoctor.slice(0, 4).map((doc, idx) => {
                    const pct = Math.round(
                      (doc.patientCount / maxPatientCount) * 100
                    );
                    const isPeak = idx === 0 && doc.patientCount > 0;
                    return (
                      <Link
                        key={doc.doctorId}
                        href={`/doctors/${doc.doctorId}`}
                        className="block group"
                      >
                        <div className="mb-1 flex items-center justify-between text-[12.5px]">
                          <span className="truncate font-medium text-[#141c19] group-hover:text-[#0d5248]">
                            {doc.name}
                          </span>
                          <span className="shrink-0 pl-2 font-medium text-[#141c19] tabular-nums">
                            {doc.patientCount}
                            <span className="text-[#4b5c55]">
                              {' '}
                              / {maxPatientCount}
                            </span>
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#ecefe9]">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              isPeak ? 'bg-[#d97706]' : 'bg-[#0d5248]'
                            }`}
                            style={{ width: `${Math.max(pct, doc.patientCount > 0 ? 8 : 0)}%` }}
                          />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Grid: Date Trend Chart + Practitioners Table */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <section className="medicore-card min-w-0 overflow-hidden rounded-[18px] p-3.5 sm:p-5 lg:col-span-6">
            <div className="mb-3 sm:mb-4">
              <h3 className="text-[14.5px] font-semibold text-[#141c19] sm:text-[15px]">
                Date-based statistics
              </h3>
              <p className="text-[12px] text-[#4b5c55] sm:text-[12.5px]">
                Doctors and patients added over time
              </p>
            </div>

            {loading ? (
              <div className="flex h-[200px] items-center justify-center text-sm text-[#4b5c55] sm:h-[240px]">
                Loading chart...
              </div>
            ) : dateStats.length === 0 ? (
              <div className="flex h-[200px] items-center justify-center rounded-xl bg-[#f4f5f1] text-sm text-[#33443e] sm:h-[240px]">
                No records found for the selected range.
              </div>
            ) : (
              <div className="h-[200px] w-full min-w-0 sm:h-[240px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={dateStats}
                    margin={{ top: 10, right: 6, left: -22, bottom: 4 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#ecefe9"
                    />
                    <XAxis
                      dataKey="date"
                      tick={{ fill: '#4b5c55', fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                      interval="preserveStartEnd"
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: '#4b5c55', fontSize: 12 }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="patientsAdded"
                      name="patients added"
                      stroke="#0d5248"
                      fill="#e4f2ed"
                      strokeWidth={2}
                    />
                    <Area
                      type="monotone"
                      dataKey="doctorsAdded"
                      name="doctors added"
                      stroke="#84cc16"
                      fill="#eef8cb"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>

          <section className="medicore-card min-w-0 overflow-hidden rounded-[18px] lg:col-span-6">
            <div className="flex items-center justify-between gap-2 border-b border-[#ecefe9] px-4 py-3.5 sm:px-5 sm:py-4">
              <div className="min-w-0">
                <h3 className="text-[14.5px] font-semibold text-[#141c19] sm:text-[15px]">
                  Practitioner roster
                </h3>
                <p className="text-[11.5px] text-[#4b5c55] sm:text-[12px]">
                  Tap any doctor to open full profile
                </p>
              </div>
              <Link
                href="/doctors"
                className="inline-flex h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-xl border border-[#e5e8e2] bg-white px-2.5 text-[12px] font-medium text-[#141c19] transition hover:bg-[#f4f5f1] sm:h-auto sm:px-3 sm:py-1.5"
              >
                <Stethoscope className="h-3.5 w-3.5 text-[#0d5248]" />
                All doctors
              </Link>
            </div>

            {patientsPerDoctor.length === 0 ? (
              <div className="p-6 text-center text-[13px] text-[#4b5c55] sm:p-8">
                No doctors yet. Add your first doctor from the Doctors page.
              </div>
            ) : (
              <>
                {/* Mobile compact list */}
                <div className="divide-y divide-[#f0f2ed] sm:hidden">
                  {patientsPerDoctor.slice(0, 5).map((doc) => (
                    <Link
                      key={doc.doctorId}
                      href={`/doctors/${doc.doctorId}`}
                      className="flex items-center justify-between gap-3 px-4 py-3 transition hover:bg-[#eef6f4]"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="break-words text-[13.5px] font-medium text-[#141c19]">
                          {doc.name}
                        </p>
                        <p className="break-words text-[11.5px] text-[#33443e]">
                          {doc.specialization}
                        </p>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#e6f4ec] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#176e44] tabular-nums">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#176e44]" />
                        {doc.patientCount}
                      </span>
                    </Link>
                  ))}
                </div>

                {/* Desktop / Tablet table */}
                <div className="hidden overflow-x-auto sm:block">
                  <table className="w-full text-left text-[13px]">
                    <thead>
                      <tr className="border-b border-[#ecefe9] bg-[#f8f9f6] text-[11.5px] font-medium text-[#4b5c55]">
                        <th className="px-5 py-2.5">Doctor</th>
                        <th className="px-5 py-2.5">Specialization</th>
                        <th className="px-5 py-2.5 text-right">Patients</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f0f2ed]">
                      {patientsPerDoctor.slice(0, 5).map((doc) => (
                        <tr
                          key={doc.doctorId}
                          className="transition hover:bg-[#eef6f4]"
                        >
                          <td className="px-5 py-3 font-medium text-[#141c19]">
                            <Link
                              href={`/doctors/${doc.doctorId}`}
                              className="hover:text-[#0d5248] hover:underline"
                            >
                              {doc.name}
                            </Link>
                          </td>
                          <td className="px-5 py-3 text-[#33443e]">
                            {doc.specialization}
                          </td>
                          <td className="px-5 py-3 text-right">
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#e6f4ec] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#176e44] tabular-nums">
                              <span className="h-1.5 w-1.5 rounded-full bg-[#176e44]" />
                              {doc.patientCount}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>
        </div>
      </div>

      {/* Mobile Date Filter Bottom Sheet */}
      {mobileFilterOpen && (
        <MobileFilterSheet
          id="dashboard-mobile-filters"
          open={mobileFilterOpen}
          onClose={() => setMobileFilterOpen(false)}
          title="Filter date range"
          startDate={startDate}
          endDate={endDate}
          onApply={handleDateRangeApply}
          onReset={() => handleDateRangeApply({ startDate: '', endDate: '' })}
        />
      )}
    </AppShell>
  );
}

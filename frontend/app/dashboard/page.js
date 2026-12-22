'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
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

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-xl bg-[#151b18] px-3 py-2 text-[12px] text-white shadow-lg">
      <p className="mb-1 text-[11px] font-medium text-[#b5c2bc]">{label}</p>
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
  const { admin } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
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
      <div className="space-y-5">
        {/* Editorial Greeting Header */}
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <h2 className="text-[28px] leading-tight tracking-tight text-[#141c19] sm:text-[32px]">
              <span className="font-normal text-[#596661]">{greeting},</span>{' '}
              <span className="font-semibold text-[#141c19]">
                {admin?.name?.split(' ')[0] || 'Admin'}
              </span>
            </h2>
            <p className="mt-1 text-[13px] text-[#86938e]">
              {todayLabel ? `${todayLabel} · ` : ''}
              {totalDoctors} doctors registered · {totalPatients} patients tracked
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                fetchStats({
                  ...(startDate ? { startDate } : {}),
                  ...(endDate ? { endDate } : {}),
                })
              }
              disabled={loading}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#e5e8e2] bg-white px-3.5 text-[13px] font-medium text-[#141c19] shadow-[0_1px_2px_rgba(20,28,25,0.03)] transition hover:bg-[#f4f5f1] disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 text-[#596661] ${
                  loading ? 'animate-spin' : ''
                }`}
              />
              Refresh
            </button>

            <Link
              href="/doctors"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#0d5248] px-4 text-[13px] font-semibold text-white shadow-[0_1px_2px_rgba(13,82,72,0.2)] transition hover:bg-[#093e36]"
            >
              <Plus className="h-4 w-4" />
              Add doctor
            </Link>
          </div>
        </div>

        {/* Signature MediCore Segmented Date Control */}
        <div>
          <DateRangeFilter
            startDate={startDate}
            endDate={endDate}
            onApply={handleDateRangeApply}
          />
        </div>

        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* 4 KPI Cards matching dashboard.png */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Link
            href="/doctors"
            className="medicore-card group rounded-[18px] p-5 transition hover:border-[#cfd7d0]"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-[13px] font-medium text-[#596661]">
                <Stethoscope className="h-4 w-4 text-[#0d5248]" strokeWidth={1.85} />
                Total doctors
              </span>
              <ArrowUpRight className="h-4 w-4 text-[#98a39f] transition group-hover:text-[#0d5248]" />
            </div>
            <div className="mt-3.5 flex items-baseline gap-2">
              <span className="text-[32px] font-medium leading-none tracking-tight text-[#141c19] tabular-nums">
                {loading ? '—' : <CountUp to={totalDoctors} duration={0.75} trigger="load" />}
              </span>
              <span className="text-[13px] text-[#86938e]">registered</span>
            </div>
            <div className="mt-3.5 flex items-center gap-2 text-[12px] text-[#86938e]">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#e6f4ec] px-2 py-0.5 font-medium text-[#176e44]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#176e44]" />
                {activeDoctorsCount} active
              </span>
              <span>with patients</span>
            </div>
          </Link>

          <Link
            href="/patients"
            className="medicore-card group rounded-[18px] p-5 transition hover:border-[#cfd7d0]"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-[13px] font-medium text-[#596661]">
                <Users className="h-4 w-4 text-[#0d5248]" strokeWidth={1.85} />
                Total patients
              </span>
              <ArrowUpRight className="h-4 w-4 text-[#98a39f] transition group-hover:text-[#0d5248]" />
            </div>
            <div className="mt-3.5 flex items-baseline gap-2">
              <span className="text-[32px] font-medium leading-none tracking-tight text-[#141c19] tabular-nums">
                {loading ? '—' : <CountUp to={totalPatients} duration={0.75} trigger="load" />}
              </span>
              <span className="text-[13px] text-[#86938e]">records</span>
            </div>
            <div className="mt-3.5 flex items-center gap-2 text-[12px] text-[#86938e]">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#e6f4ec] px-2 py-0.5 font-medium text-[#176e44]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#176e44]" />
                Live
              </span>
              <span>synced from database</span>
            </div>
          </Link>

          <div className="medicore-card rounded-[18px] p-5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-[13px] font-medium text-[#596661]">
                <TrendingUp className="h-4 w-4 text-[#0d5248]" strokeWidth={1.85} />
                Avg load
              </span>
            </div>
            <div className="mt-3.5 flex items-baseline gap-2">
              <span className="text-[32px] font-medium leading-none tracking-tight text-[#141c19] tabular-nums">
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
              <span className="text-[13px] text-[#86938e]">per doctor</span>
            </div>
            <div className="mt-3.5 flex items-center gap-2 text-[12px] text-[#86938e]">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#fef4e0] px-2 py-0.5 font-medium text-[#a16207]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#d97706]" />
                Balance
              </span>
              <span>across roster</span>
            </div>
          </div>

          <div className="medicore-card rounded-[18px] p-5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-[13px] font-medium text-[#596661]">
                <UserCheck className="h-4 w-4 text-[#0d5248]" strokeWidth={1.85} />
                Available doctors
              </span>
            </div>
            <div className="mt-3.5 flex items-baseline gap-2">
              <span className="text-[32px] font-medium leading-none tracking-tight text-[#141c19] tabular-nums">
                {loading ? (
                  '—'
                ) : (
                  <CountUp to={unassignedDoctors} duration={0.75} trigger="load" />
                )}
              </span>
              <span className="text-[13px] text-[#86938e]">unassigned</span>
            </div>
            <div className="mt-3.5 flex items-center gap-2 text-[12px] text-[#86938e]">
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
              <span>ready for patients</span>
            </div>
          </div>
        </div>

        {/* Middle Grid: Patient Distribution Chart + Insight & Doctor Load */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <section className="medicore-card rounded-[18px] p-5 lg:col-span-8">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-[15px] font-semibold text-[#141c19]">
                  Patients per doctor
                </h3>
                <p className="text-[12.5px] text-[#86938e]">
                  Current caseload distribution across practitioners
                </p>
              </div>
              <div className="flex items-center gap-3 text-[11.5px] font-medium text-[#596661]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#b6e63b]" />
                  Highest
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#0d5248]" />
                  Assigned
                </span>
              </div>
            </div>

            {loading ? (
              <div className="flex h-[260px] items-center justify-center text-sm text-[#86938e]">
                Loading chart...
              </div>
            ) : patientsPerDoctor.length === 0 ? (
              <div className="flex h-[260px] items-center justify-center rounded-xl bg-[#f4f5f1] text-sm text-[#596661]">
                No doctor records available yet.
              </div>
            ) : (
              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={patientsPerDoctor}
                    margin={{ top: 10, right: 8, left: -18, bottom: 4 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#ecefe9"
                    />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: '#86938e', fontSize: 12 }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: '#86938e', fontSize: 12 }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      content={<CustomTooltip />}
                      cursor={{ fill: '#eef6f4' }}
                    />
                    <Bar
                      dataKey="patientCount"
                      name="patients"
                      radius={[8, 8, 4, 4]}
                      maxBarSize={44}
                    >
                      {patientsPerDoctor.map((entry, idx) => (
                        <Cell
                          key={entry.doctorId}
                          fill={
                            idx === 0 && entry.patientCount > 0
                              ? '#b6e63b'
                              : '#0d5248'
                          }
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
                  <p className="text-[12px] text-[#86938e]">
                    Top caseloads right now
                  </p>
                </div>
                <Link
                  href="/doctors"
                  className="text-[#86938e] transition hover:text-[#0d5248]"
                  aria-label="Open doctors list"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>

              {patientsPerDoctor.length === 0 ? (
                <p className="text-[13px] text-[#86938e]">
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
                            <span className="text-[#98a39f]">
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
          <section className="medicore-card rounded-[18px] p-5 lg:col-span-6">
            <div className="mb-4">
              <h3 className="text-[15px] font-semibold text-[#141c19]">
                Date-based statistics
              </h3>
              <p className="text-[12.5px] text-[#86938e]">
                Doctors and patients added over time
              </p>
            </div>

            {loading ? (
              <div className="flex h-[240px] items-center justify-center text-sm text-[#86938e]">
                Loading chart...
              </div>
            ) : dateStats.length === 0 ? (
              <div className="flex h-[240px] items-center justify-center rounded-xl bg-[#f4f5f1] text-sm text-[#596661]">
                No records found for the selected range.
              </div>
            ) : (
              <div className="h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={dateStats}
                    margin={{ top: 10, right: 8, left: -18, bottom: 4 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#ecefe9"
                    />
                    <XAxis
                      dataKey="date"
                      tick={{ fill: '#86938e', fontSize: 12 }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: '#86938e', fontSize: 12 }}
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

          <section className="medicore-card overflow-hidden rounded-[18px] lg:col-span-6">
            <div className="flex items-center justify-between border-b border-[#ecefe9] px-5 py-4">
              <div>
                <h3 className="text-[15px] font-semibold text-[#141c19]">
                  Practitioner roster
                </h3>
                <p className="text-[12px] text-[#86938e]">
                  Click any doctor to open full profile
                </p>
              </div>
              <Link
                href="/doctors"
                className="inline-flex items-center gap-1 rounded-xl border border-[#e5e8e2] bg-white px-3 py-1.5 text-[12px] font-medium text-[#141c19] transition hover:bg-[#f4f5f1]"
              >
                <Stethoscope className="h-3.5 w-3.5 text-[#0d5248]" />
                All doctors
              </Link>
            </div>

            {patientsPerDoctor.length === 0 ? (
              <div className="p-8 text-center text-[13px] text-[#86938e]">
                No doctors yet. Add your first doctor from the Doctors page.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-[#ecefe9] bg-[#f8f9f6] text-[11.5px] font-medium text-[#86938e]">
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
                        <td className="px-5 py-3 text-[#596661]">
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
            )}
          </section>
        </div>
      </div>
    </AppShell>
  );
}

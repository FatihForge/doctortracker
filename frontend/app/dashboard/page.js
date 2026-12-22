'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowUpRight,
  Calendar,
  RefreshCw,
  Stethoscope,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import AppShell from '@/components/AppShell';
import { getErrorMessage } from '@/lib/api';
import { getDashboardStats } from '@/services/dashboardService';

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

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
        if (active) setStats(data);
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

  function handleApplyDates(event) {
    event.preventDefault();
    const params = {};
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;
    fetchStats(params);
  }

  function handleClearDates() {
    setStartDate('');
    setEndDate('');
    fetchStats();
  }

  const totalDoctors = stats?.totalDoctors ?? 0;
  const totalPatients = stats?.totalPatients ?? 0;
  const patientsPerDoctor = stats?.patientsPerDoctor ?? [];
  const dateStats = stats?.dateStats ?? [];
  const avgPatients =
    totalDoctors > 0 ? (totalPatients / totalDoctors).toFixed(1) : '0.0';
  const activeDoctorsCount = patientsPerDoctor.filter(
    (d) => d.patientCount > 0
  ).length;

  return (
    <AppShell
      title="Overview"
      subtitle="Real-time doctor and patient analytics"
      actions={
        <button
          type="button"
          onClick={() =>
            fetchStats({
              ...(startDate ? { startDate } : {}),
              ...(endDate ? { endDate } : {}),
            })
          }
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-[#e6e8e4] bg-white px-3.5 py-2 text-sm font-medium text-[#161e1c] transition hover:bg-[#f4f5f2] disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      }
    >
      <div className="space-y-6">
        {/* Date Filter Bar */}
        <form
          onSubmit={handleApplyDates}
          className="flex flex-col gap-3 rounded-2xl border border-[#e6e8e4] bg-white p-4 sm:flex-row sm:items-end"
        >
          <div className="flex items-center gap-2 text-sm font-medium text-[#161e1c] sm:pb-2">
            <Calendar className="h-4 w-4 text-[#0e4d45]" />
            <span>Date-based stats:</span>
          </div>
          <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 md:max-w-md">
            <div>
              <label
                htmlFor="dash-start"
                className="mb-1 block text-xs font-medium text-[#5c6864]"
              >
                Start Date
              </label>
              <input
                id="dash-start"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3 py-2 text-sm text-[#161e1c] outline-none focus:border-[#0e4d45] focus:bg-white"
              />
            </div>
            <div>
              <label
                htmlFor="dash-end"
                className="mb-1 block text-xs font-medium text-[#5c6864]"
              >
                End Date
              </label>
              <input
                id="dash-end"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3 py-2 text-sm text-[#161e1c] outline-none focus:border-[#0e4d45] focus:bg-white"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded-xl bg-[#0e4d45] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#0a3b35]"
            >
              Apply
            </button>
            {(startDate || endDate) && (
              <button
                type="button"
                onClick={handleClearDates}
                className="rounded-xl border border-[#e6e8e4] bg-white px-3.5 py-2 text-sm font-medium text-[#5c6864] transition hover:bg-[#f4f5f2]"
              >
                Clear
              </button>
            )}
          </div>
        </form>

        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Link
            href="/doctors"
            className="group rounded-2xl border border-[#e6e8e4] bg-white p-5 transition hover:border-[#0e4d45]/40"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-sm font-medium text-[#5c6864]">
                <Stethoscope className="h-4 w-4 text-[#0e4d45]" />
                Total Doctors
              </span>
              <ArrowUpRight className="h-4 w-4 text-[#87928e] transition group-hover:text-[#0e4d45]" />
            </div>
            <p className="mt-3 text-3xl font-semibold tracking-tight text-[#161e1c]">
              {loading ? '—' : totalDoctors}
            </p>
            <p className="mt-1 text-xs text-[#5c6864]">
              Registered practitioners
            </p>
          </Link>

          <Link
            href="/patients"
            className="group rounded-2xl border border-[#e6e8e4] bg-white p-5 transition hover:border-[#0e4d45]/40"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-sm font-medium text-[#5c6864]">
                <Users className="h-4 w-4 text-[#0e4d45]" />
                Total Patients
              </span>
              <ArrowUpRight className="h-4 w-4 text-[#87928e] transition group-hover:text-[#0e4d45]" />
            </div>
            <p className="mt-3 text-3xl font-semibold tracking-tight text-[#161e1c]">
              {loading ? '—' : totalPatients}
            </p>
            <p className="mt-1 text-xs text-[#5c6864]">
              Active patient records
            </p>
          </Link>

          <div className="rounded-2xl border border-[#e6e8e4] bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-sm font-medium text-[#5c6864]">
                <TrendingUp className="h-4 w-4 text-[#0e4d45]" />
                Avg Patients / Doctor
              </span>
            </div>
            <p className="mt-3 text-3xl font-semibold tracking-tight text-[#161e1c]">
              {loading ? '—' : avgPatients}
            </p>
            <p className="mt-1 text-xs text-[#5c6864]">
              Across all doctors
            </p>
          </div>

          <div className="rounded-2xl border border-[#e6e8e4] bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-sm font-medium text-[#5c6864]">
                <UserCheck className="h-4 w-4 text-[#0e4d45]" />
                Doctors With Patients
              </span>
            </div>
            <p className="mt-3 text-3xl font-semibold tracking-tight text-[#161e1c]">
              {loading ? '—' : activeDoctorsCount}
            </p>
            <p className="mt-1 text-xs text-[#5c6864]">
              Out of {totalDoctors} total doctors
            </p>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Patients per Doctor BarChart */}
          <section className="rounded-2xl border border-[#e6e8e4] bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-[#161e1c]">
                  Patients per Doctor
                </h2>
                <p className="text-xs text-[#5c6864]">
                  Patient distribution across doctors
                </p>
              </div>
              <Link
                href="/doctors"
                className="text-xs font-medium text-[#0e4d45] hover:underline"
              >
                View doctors
              </Link>
            </div>

            {loading ? (
              <div className="flex h-64 items-center justify-center text-sm text-[#5c6864]">
                Loading chart...
              </div>
            ) : patientsPerDoctor.length === 0 ? (
              <div className="flex h-64 items-center justify-center rounded-xl bg-[#f7f8f6] text-sm text-[#5c6864]">
                No doctor records available yet.
              </div>
            ) : (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={patientsPerDoctor}
                    margin={{ top: 8, right: 12, left: -12, bottom: 8 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e6e8e4" />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: '#5c6864', fontSize: 12 }}
                      tickLine={false}
                      axisLine={{ stroke: '#e6e8e4' }}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: '#5c6864', fontSize: 12 }}
                      tickLine={false}
                      axisLine={{ stroke: '#e6e8e4' }}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #e6e8e4',
                        fontSize: '12px',
                      }}
                    />
                    <Bar
                      dataKey="patientCount"
                      name="Patients"
                      fill="#0e4d45"
                      radius={[8, 8, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>

          {/* Date-based Statistics AreaChart */}
          <section className="rounded-2xl border border-[#e6e8e4] bg-white p-5">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-[#161e1c]">
                Date-based Statistics
              </h2>
              <p className="text-xs text-[#5c6864]">
                Doctors and patients added by date
              </p>
            </div>

            {loading ? (
              <div className="flex h-64 items-center justify-center text-sm text-[#5c6864]">
                Loading chart...
              </div>
            ) : dateStats.length === 0 ? (
              <div className="flex h-64 items-center justify-center rounded-xl bg-[#f7f8f6] text-sm text-[#5c6864]">
                No records found for the selected date range.
              </div>
            ) : (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={dateStats}
                    margin={{ top: 8, right: 12, left: -12, bottom: 8 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e6e8e4" />
                    <XAxis
                      dataKey="date"
                      tick={{ fill: '#5c6864', fontSize: 12 }}
                      tickLine={false}
                      axisLine={{ stroke: '#e6e8e4' }}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: '#5c6864', fontSize: 12 }}
                      tickLine={false}
                      axisLine={{ stroke: '#e6e8e4' }}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #e6e8e4',
                        fontSize: '12px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="patientsAdded"
                      name="Patients Added"
                      stroke="#0e4d45"
                      fill="#e8f4f0"
                      strokeWidth={2}
                    />
                    <Area
                      type="monotone"
                      dataKey="doctorsAdded"
                      name="Doctors Added"
                      stroke="#65a30d"
                      fill="#ecfccb"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>
        </div>

        {/* Patients per Doctor Summary Table */}
        <section className="overflow-hidden rounded-2xl border border-[#e6e8e4] bg-white">
          <div className="flex items-center justify-between border-b border-[#e6e8e4] px-5 py-4">
            <h2 className="text-base font-semibold text-[#161e1c]">
              Doctor Workload Breakdown
            </h2>
            <Link
              href="/doctors"
              className="text-xs font-medium text-[#0e4d45] hover:underline"
            >
              Manage doctors
            </Link>
          </div>

          {patientsPerDoctor.length === 0 ? (
            <div className="p-6 text-center text-sm text-[#5c6864]">
              No doctors found. Create a doctor from the Doctors page.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#e6e8e4] bg-[#f7f8f6] text-xs font-semibold text-[#5c6864] uppercase">
                  <tr>
                    <th className="px-5 py-3">Doctor</th>
                    <th className="px-5 py-3">Specialization</th>
                    <th className="px-5 py-3">Hospital</th>
                    <th className="px-5 py-3 text-right">Patients</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e6e8e4]">
                  {patientsPerDoctor.map((doc) => (
                    <tr key={doc.doctorId} className="hover:bg-[#f7f8f6]/70">
                      <td className="px-5 py-3.5 font-medium text-[#161e1c]">
                        {doc.name}
                      </td>
                      <td className="px-5 py-3.5 text-[#5c6864]">
                        {doc.specialization}
                      </td>
                      <td className="px-5 py-3.5 text-[#5c6864]">
                        {doc.hospital}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <span className="inline-flex rounded-full bg-[#e8f4f0] px-2.5 py-0.5 text-xs font-semibold text-[#0e4d45]">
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
    </AppShell>
  );
}

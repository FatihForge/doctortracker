'use client';

import { Fragment, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRightLeft,
  ChevronDown,
  Eye,
  Pencil,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Stethoscope,
  Trash2,
  Users,
} from 'lucide-react';
import AppShell from '@/components/AppShell';
import ConfirmDialog from '@/components/ConfirmDialog';
import DateRangeFilter from '@/components/DateRangeFilter';
import ImageUpload from '@/components/ImageUpload';
import MobileFilterSheet, {
  MobileFilterTrigger,
} from '@/components/MobileFilterSheet';
import Modal from '@/components/Modal';
import Pagination from '@/components/Pagination';
import { getErrorMessage } from '@/lib/api';
import { getConditionStyle } from '@/lib/conditionStyles';
import {
  getDateBounds,
  PHONE_PATTERN,
  sanitizePhoneInput,
} from '@/lib/inputHelpers';
import { getDoctors } from '@/services/doctorService';
import {
  deletePatient,
  getPatients,
  reassignPatientDoctor,
  updatePatient,
} from '@/services/patientService';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const GENDERS = ['Male', 'Female', 'Other'];

export default function PatientsPage() {
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [condition, setCondition] = useState('');
  const [doctorIdFilter, setDoctorIdFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);

  // Mobile Filter Sheet
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [mobileSearch, setMobileSearch] = useState('');
  const [mobileCondition, setMobileCondition] = useState('');
  const [mobileDoctorId, setMobileDoctorId] = useState('');

  // Edit Patient Modal
  const [editingPatient, setEditingPatient] = useState(null);
  const [editForm, setEditForm] = useState({
    name: '',
    condition: '',
    phone: '',
    address: '',
    age: '',
    gender: '',
    bloodGroup: '',
    email: '',
    photo: '',
    doctorId: '',
  });
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState('');
  const [editDateBounds, setEditDateBounds] = useState({
    todayStr: '',
    oneMonthAheadStr: '',
  });

  // Reassign Doctor Modal
  const [reassignTarget, setReassignTarget] = useState(null);
  const [newDoctorId, setNewDoctorId] = useState('');
  const [reassigning, setReassigning] = useState(false);
  const [reassignError, setReassignError] = useState('');

  // Delete Patient Confirm
  const [patientToDelete, setPatientToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const fetchPatients = useCallback(async (targetPage = 1, filters = {}) => {
    setLoading(true);
    setError('');
    try {
      const params = { page: targetPage, limit: 10 };
      if (filters.search?.trim()) params.search = filters.search.trim();
      if (filters.condition?.trim()) params.condition = filters.condition.trim();
      if (filters.doctorIdFilter) params.doctorId = filters.doctorIdFilter;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;

      const data = await getPatients(params);
      setPatients(data.patients || []);
      setPagination(data.pagination || null);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load patients'));
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshDoctors = useCallback(async () => {
    try {
      const data = await getDoctors({ page: 1, limit: 100 });
      setDoctors(data.doctors || []);
    } catch {
      // Non-blocking for patient listing
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function loadDoctors() {
      try {
        const data = await getDoctors({ page: 1, limit: 100 });
        if (active) setDoctors(data.doctors || []);
      } catch {
        // Non-blocking for patient listing
      }
    }
    loadDoctors();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    async function loadPatients() {
      try {
        const urlSearch =
          typeof window !== 'undefined'
            ? new URLSearchParams(window.location.search).get('search') || ''
            : '';
        const effectiveSearch = search.trim() || urlSearch.trim();
        const params = { page, limit: 10 };
        if (effectiveSearch) params.search = effectiveSearch;
        if (condition.trim()) params.condition = condition.trim();
        if (doctorIdFilter) params.doctorId = doctorIdFilter;
        if (startDate) params.startDate = startDate;
        if (endDate) params.endDate = endDate;

        const data = await getPatients(params);
        if (active) {
          if (urlSearch && !search) setSearch(urlSearch);
          setPatients(data.patients || []);
          setPagination(data.pagination || null);
          setError('');
        }
      } catch (err) {
        if (active) setError(getErrorMessage(err, 'Failed to load patients'));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadPatients();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  function handleFilterSubmit(event) {
    event.preventDefault();
    setPage(1);
    fetchPatients(1, {
      search,
      condition,
      doctorIdFilter,
      startDate,
      endDate,
    });
  }

  function openMobileFilterSheet() {
    setMobileSearch(search);
    setMobileCondition(condition);
    setMobileDoctorId(doctorIdFilter);
    setMobileFilterOpen(true);
  }

  function handleMobileFilterApply({ startDate: nextStart, endDate: nextEnd }) {
    setSearch(mobileSearch);
    setCondition(mobileCondition);
    setDoctorIdFilter(mobileDoctorId);
    setStartDate(nextStart);
    setEndDate(nextEnd);
    setPage(1);
    fetchPatients(1, {
      search: mobileSearch,
      condition: mobileCondition,
      doctorIdFilter: mobileDoctorId,
      startDate: nextStart,
      endDate: nextEnd,
    });
  }

  function handleResetFilters() {
    setSearch('');
    setCondition('');
    setDoctorIdFilter('');
    setStartDate('');
    setEndDate('');
    setMobileSearch('');
    setMobileCondition('');
    setMobileDoctorId('');
    setPage(1);
    fetchPatients(1, {});
  }

  function toggleInlineEdit(patient) {
    if (editingPatient?._id === patient._id) {
      setEditingPatient(null);
      setEditError('');
      return;
    }
    setEditingPatient(patient);
    const bounds = getDateBounds();
    setEditDateBounds({
      todayStr: bounds.todayStr,
      oneMonthAheadStr: bounds.oneMonthAheadStr,
    });
    setEditForm({
      name: patient.name || '',
      condition: patient.condition || '',
      phone: patient.phone || '',
      address: patient.address || '',
      age: patient.age ?? '',
      gender: patient.gender || '',
      bloodGroup: patient.bloodGroup || '',
      email: patient.email || '',
      photo: patient.photo || '',
      visitDate: patient.visitDate ? String(patient.visitDate).slice(0, 10) : '',
      doctorId: patient.doctorId?._id || patient.doctorId || '',
    });
    setEditError('');
  }

  async function handleSaveEdit(event) {
    event.preventDefault();
    if (!editingPatient) return;
    setSavingEdit(true);
    setEditError('');
    try {
      await updatePatient(editingPatient._id, {
        ...editForm,
        age: Number(editForm.age),
      });
      setEditingPatient(null);
      setSuccessMsg('Patient updated successfully.');
      refreshDoctors();
      fetchPatients(page, {
        search,
        condition,
        doctorIdFilter,
        startDate,
        endDate,
      });
    } catch (err) {
      setEditError(getErrorMessage(err, 'Failed to update patient'));
    } finally {
      setSavingEdit(false);
    }
  }

  function openReassignModal(patient) {
    setReassignTarget(patient);
    setNewDoctorId(patient.doctorId?._id || patient.doctorId || '');
    setReassignError('');
  }

  async function handleConfirmReassign(event) {
    event.preventDefault();
    if (!reassignTarget) return;
    setReassigning(true);
    setReassignError('');
    try {
      await reassignPatientDoctor(reassignTarget._id, newDoctorId);
      setReassignTarget(null);
      setSuccessMsg('Patient reassigned to new doctor.');
      refreshDoctors();
      fetchPatients(page, {
        search,
        condition,
        doctorIdFilter,
        startDate,
        endDate,
      });
    } catch (err) {
      setReassignError(getErrorMessage(err, 'Failed to reassign doctor'));
    } finally {
      setReassigning(false);
    }
  }

  async function handleConfirmDelete() {
    if (!patientToDelete) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await deletePatient(patientToDelete._id);
      setPatientToDelete(null);
      setSuccessMsg('Patient deleted successfully.');
      refreshDoctors();
      fetchPatients(page, {
        search,
        condition,
        doctorIdFilter,
        startDate,
        endDate,
      });
    } catch (err) {
      setDeleteError(getErrorMessage(err, 'Failed to delete patient'));
    } finally {
      setDeleting(false);
    }
  }

  const activeFilterCount = [
    search.trim(),
    condition.trim(),
    doctorIdFilter,
    startDate || endDate,
  ].filter(Boolean).length;

  const hasActiveFilters = activeFilterCount > 0;

  return (
    <AppShell
      title="Patients"
      sectionLabel="Patient care"
    >
      <div className="space-y-4 md:space-y-5">
        {/* Editorial Count Header + compact spacing */}
        <div className="flex items-start justify-between gap-2 sm:items-center">
          <div className="min-w-0 flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
            <h2 className="text-[22px] leading-tight tracking-tight text-[#0f1715] sm:text-[26px]">
              <span className="font-bold tabular-nums">
                {pagination?.total ?? patients.length}
              </span>{' '}
              <span className="font-normal text-[#33443e]">patients</span>
            </h2>
            <p className="hidden text-[12.5px] text-[#33443e] sm:block">
              One record per person across every doctor and condition.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <div className="md:hidden">
              <MobileFilterTrigger
                onClick={openMobileFilterSheet}
                activeCount={activeFilterCount}
                expanded={mobileFilterOpen}
                controlsId="patients-mobile-filters"
              />
            </div>
            <Link
              href="/doctors"
              className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#09473e] px-3 text-[12.5px] font-semibold text-white shadow-[0_2px_4px_rgba(9,71,62,0.24)] transition hover:bg-[#06332c] sm:h-9 sm:rounded-[10px] sm:px-3.5 sm:text-[13px]"
            >
              <Stethoscope className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">Add via doctor</span>
              <span className="sm:hidden">Add</span>
            </Link>
          </div>
        </div>

        <p className="text-[12px] text-[#33443e] sm:hidden">
          One record per person across every doctor and condition.
        </p>

        {successMsg && (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-[12.5px] text-emerald-800 sm:px-4 sm:text-[13px]">
            <span className="min-w-0 break-words">{successMsg}</span>
            <button
              type="button"
              onClick={() => setSuccessMsg('')}
              className="shrink-0 text-xs font-semibold underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Unboxed Single-Row MediCore Toolbar (Desktop / Tablet) */}
        <form onSubmit={handleFilterSubmit} className="hidden w-full md:block">
          <div className="flex flex-col gap-2.5 xl:flex-row xl:flex-nowrap xl:items-center xl:justify-between xl:gap-3">
            <DateRangeFilter
              startDate={startDate}
              endDate={endDate}
              onApply={({ startDate: nextStart, endDate: nextEnd }) => {
                setStartDate(nextStart);
                setEndDate(nextEnd);
                setPage(1);
                fetchPatients(1, {
                  search,
                  condition,
                  doctorIdFilter,
                  startDate: nextStart,
                  endDate: nextEnd,
                });
              }}
            />

            <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center xl:shrink-0 xl:flex-nowrap">
              <div className="relative min-w-0 sm:w-[155px] xl:w-[150px] 2xl:w-[180px]">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#4b5c55]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search patient..."
                  className="h-8.5 w-full rounded-[10px] border border-[#cfd7d1] bg-white pl-8 pr-3 text-[12.5px] font-medium text-[#0f1715] placeholder:font-normal placeholder:text-[#4b5c55] shadow-[0_1px_2px_rgba(15,23,21,0.03)] outline-none transition focus:border-[#09473e]"
                />
              </div>

              <div className="relative min-w-0 sm:w-[125px] xl:w-[118px] 2xl:w-[140px]">
                <SlidersHorizontal className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#4b5c55]" />
                <input
                  type="text"
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                  placeholder="Condition"
                  className="h-8.5 w-full rounded-[10px] border border-[#cfd7d1] bg-white pl-8 pr-2.5 text-[12.5px] font-medium text-[#0f1715] placeholder:font-normal placeholder:text-[#4b5c55] shadow-[0_1px_2px_rgba(15,23,21,0.03)] outline-none transition focus:border-[#09473e]"
                />
              </div>

              <div className="relative min-w-0 sm:w-[155px] xl:w-[155px] 2xl:w-[185px]">
                <Stethoscope className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#4b5c55]" />
                <select
                  value={doctorIdFilter}
                  title={
                    doctors.find((d) => d._id === doctorIdFilter)?.name ||
                    'Filter by doctor'
                  }
                  onChange={(e) => {
                    const nextDoc = e.target.value;
                    setDoctorIdFilter(nextDoc);
                    setPage(1);
                    fetchPatients(1, {
                      search,
                      condition,
                      doctorIdFilter: nextDoc,
                      startDate,
                      endDate,
                    });
                  }}
                  className="h-8.5 w-full appearance-none truncate rounded-[10px] border border-[#cfd7d1] bg-white pl-8 pr-7 text-[12.5px] font-medium text-[#0f1715] shadow-[0_1px_2px_rgba(15,23,21,0.03)] outline-none transition hover:bg-[#f0f4f1] focus:border-[#09473e]"
                >
                  <option value="">Doctor</option>
                  {doctors.map((doc) => (
                    <option key={doc._id} value={doc._id}>
                      {doc.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#4b5c55]" />
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="submit"
                  className="inline-flex h-8.5 flex-1 shrink-0 items-center justify-center whitespace-nowrap rounded-[10px] border border-[#cfd7d1] bg-white px-3 text-[12.5px] font-medium text-[#0f1715] shadow-[0_1px_2px_rgba(15,23,21,0.03)] transition hover:bg-[#f0f4f1] sm:flex-initial"
                >
                  Filter
                </button>

                <button
                  type="button"
                  onClick={handleResetFilters}
                  disabled={!hasActiveFilters}
                  title="Reset filters"
                  aria-label="Reset filters"
                  className={`inline-flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-[10px] border transition ${
                    hasActiveFilters
                      ? 'border-[#cfd7d1] bg-white text-[#3f4d47] hover:bg-[#dfe6e1] hover:text-[#0f1715]'
                      : 'cursor-not-allowed border-transparent bg-transparent text-[#4b5c55]/50'
                  }`}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </form>

        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Patients List */}
        <div className="medicore-card overflow-hidden rounded-[18px]">
          {loading ? (
            <div className="p-10 text-center text-sm text-[#33443e]">
              Loading patients...
            </div>
          ) : patients.length === 0 ? (
            <div className="p-10 text-center">
              <Users className="mx-auto h-8 w-8 text-[#4b5c55]" />
              <p className="mt-2 text-sm font-medium text-[#141c19]">
                No patients found
              </p>
              <p className="mt-1 text-xs text-[#4b5c55]">
                Try adjusting your search or add patients under a doctor on the
                Doctors page.
              </p>
            </div>
          ) : (
            <>
              {/* Balanced Desktop Table with Inline Expandable Edit Row */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full table-fixed text-left text-[13px]">
                  <thead className="border-b border-[#ecefe9] bg-[#f8f9f6] text-[12px] font-medium text-[#4b5c55]">
                    <tr>
                      <th className="w-[22%] px-4 py-3">Patient</th>
                      <th className="w-[12%] px-4 py-3">Age / Blood</th>
                      <th className="w-[20%] px-4 py-3">Contact &amp; address</th>
                      <th className="w-[15%] px-4 py-3">Condition</th>
                      <th className="w-[17%] px-4 py-3">Primary doctor</th>
                      <th className="w-[14%] px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f0f2ed]">
                    {patients.map((pat) => {
                      const isExpanded = editingPatient?._id === pat._id;
                      return (
                        <Fragment key={pat._id}>
                          <tr
                            className={`transition ${
                              isExpanded
                                ? 'bg-[#eef6f4]'
                                : 'hover:bg-[#eef6f4]/80'
                            }`}
                          >
                            <td className="px-4 py-3">
                              <Link
                                href={`/patients/${pat._id}`}
                                className="group flex min-w-0 items-center gap-2.5"
                              >
                                {pat.photo ? (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img
                                    src={pat.photo}
                                    alt={pat.name}
                                    className="h-9 w-9 shrink-0 rounded-full object-cover object-top ring-1 ring-black/5"
                                  />
                                ) : (
                                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e9f3f0] text-xs font-semibold text-[#0d5248]">
                                    {pat.name.slice(0, 2).toUpperCase()}
                                  </div>
                                )}
                                <div className="min-w-0">
                                  <div className="truncate font-medium text-[#141c19] group-hover:text-[#0d5248] group-hover:underline">
                                    {pat.name}
                                  </div>
                                  <div className="truncate text-[11px] text-[#4b5c55]">
                                    {new Date(pat.createdAt).toLocaleDateString()}
                                  </div>
                                </div>
                              </Link>
                            </td>

                            <td className="px-4 py-3 text-[12px] text-[#33443e]">
                              <div className="truncate tabular-nums">
                                {pat.age !== undefined ? `${pat.age}y` : '—'}
                                {pat.gender ? ` · ${pat.gender}` : ''}
                              </div>
                              {pat.bloodGroup && (
                                <span className="mt-0.5 inline-flex rounded-full bg-[#e5f5ec] px-2 py-0.5 text-[10.5px] font-semibold text-[#13603a]">
                                  {pat.bloodGroup}
                                </span>
                              )}
                            </td>

                            <td className="px-4 py-3 text-[12px] text-[#33443e]">
                              <div className="truncate tabular-nums">
                                {pat.phone || '—'}
                              </div>
                              <div
                                className="truncate text-[11px] text-[#4b5c55]"
                                title={pat.address}
                              >
                                {pat.address || '—'}
                              </div>
                            </td>

                            <td className="px-4 py-3">
                              {(() => {
                                const condStyle = getConditionStyle(pat.condition);
                                return (
                                  <span
                                    className={`inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11.5px] font-medium ${condStyle.bg} ${condStyle.text}`}
                                    title={pat.condition}
                                  >
                                    <span
                                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${condStyle.dot}`}
                                    />
                                    <span className="truncate">{pat.condition}</span>
                                  </span>
                                );
                              })()}
                            </td>

                            <td className="px-4 py-3">
                              {pat.doctorId ? (
                                <Link
                                  href={`/doctors/${pat.doctorId._id}`}
                                  className="group flex min-w-0 items-center gap-2"
                                >
                                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0d5248] text-[9.5px] font-semibold text-white">
                                    {pat.doctorId.name
                                      .replace(/^Prof\.?\s*/i, '')
                                      .replace(/^Dr\.?\s*/i, '')
                                      .slice(0, 2)
                                      .toUpperCase()}
                                  </span>
                                  <div className="min-w-0">
                                    <div className="truncate text-[12.5px] font-medium text-[#141c19] group-hover:text-[#0d5248] group-hover:underline">
                                      {pat.doctorId.name}
                                    </div>
                                    <div className="truncate text-[10.5px] text-[#4b5c55]">
                                      {pat.doctorId.specialization}
                                    </div>
                                  </div>
                                </Link>
                              ) : (
                                <span className="text-xs text-[#4b5c55]">
                                  Unassigned
                                </span>
                              )}
                            </td>

                            <td className="px-4 py-3 text-right">
                              <div className="inline-flex items-center justify-end gap-1">
                                <Link
                                  href={`/patients/${pat._id}`}
                                  title="View profile"
                                  aria-label={`View ${pat.name}`}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e5e8e2] bg-white text-[#33443e] transition hover:border-[#0d5248]/40 hover:text-[#0d5248]"
                                >
                                  <Eye className="h-3.5 w-3.5" />
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => toggleInlineEdit(pat)}
                                  title={isExpanded ? 'Close edit' : 'Edit patient'}
                                  aria-label={`Edit ${pat.name}`}
                                  className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition ${
                                    isExpanded
                                      ? 'border-[#0d5248] bg-[#0d5248] text-white'
                                      : 'border-[#e5e8e2] bg-white text-[#33443e] hover:border-[#0d5248]/40 hover:text-[#0d5248]'
                                  }`}
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openReassignModal(pat)}
                                  title="Reassign doctor"
                                  aria-label={`Reassign ${pat.name}`}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e5e8e2] bg-white text-[#33443e] transition hover:border-[#0d5248]/40 hover:text-[#0d5248]"
                                >
                                  <ArrowRightLeft className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDeleteError('');
                                    setPatientToDelete(pat);
                                  }}
                                  title="Delete patient"
                                  aria-label={`Delete ${pat.name}`}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 bg-white text-red-600 transition hover:bg-red-50"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>

                          {isExpanded && (
                            <tr className="bg-[#f8faf8]">
                              <td colSpan={6} className="px-5 py-5">
                                <form
                                  onSubmit={handleSaveEdit}
                                  className="space-y-4 rounded-2xl border border-[#dce6df] bg-white p-5 shadow-xs"
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ecefe9] pb-3">
                                    <div>
                                      <h3 className="text-[14px] font-semibold text-[#141c19]">
                                        Edit {pat.name}
                                      </h3>
                                      <p className="text-[11.5px] text-[#4b5c55]">
                                        Update details below and save to collapse
                                      </p>
                                    </div>
                                    <div className="flex gap-2">
                                      <button
                                        type="button"
                                        onClick={() => setEditingPatient(null)}
                                        disabled={savingEdit}
                                        className="rounded-xl border border-[#e5e8e2] bg-white px-3.5 py-1.5 text-xs font-medium text-[#141c19] hover:bg-[#f4f5f1]"
                                      >
                                        Cancel
                                      </button>
                                      <button
                                        type="submit"
                                        disabled={savingEdit}
                                        className="rounded-xl bg-[#0d5248] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#093e36] disabled:opacity-60"
                                      >
                                        {savingEdit ? 'Saving...' : 'Save changes'}
                                      </button>
                                    </div>
                                  </div>

                                  {editError && (
                                    <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-700">
                                      {editError}
                                    </div>
                                  )}

                                  <ImageUpload
                                    value={editForm.photo}
                                    onChange={(url) =>
                                      setEditForm((prev) => ({
                                        ...prev,
                                        photo: url,
                                      }))
                                    }
                                    fallbackText={editForm.name || 'PT'}
                                    label="Patient photo (optional)"
                                  />

                                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                                    <div>
                                      <label className="mb-1 block text-xs font-medium text-[#33443e]">
                                        Name <span className="text-red-500">*</span>
                                      </label>
                                      <input
                                        type="text"
                                        required
                                        value={editForm.name}
                                        onChange={(e) =>
                                          setEditForm({
                                            ...editForm,
                                            name: e.target.value,
                                          })
                                        }
                                        className="w-full rounded-xl border border-[#e5e8e2] bg-[#f8f9f6] px-3 py-2 text-xs outline-none focus:border-[#0d5248] focus:bg-white"
                                      />
                                    </div>

                                    <div>
                                      <label className="mb-1 block text-xs font-medium text-[#33443e]">
                                        Condition{' '}
                                        <span className="text-red-500">*</span>
                                      </label>
                                      <input
                                        type="text"
                                        required
                                        value={editForm.condition}
                                        onChange={(e) =>
                                          setEditForm({
                                            ...editForm,
                                            condition: e.target.value,
                                          })
                                        }
                                        className="w-full rounded-xl border border-[#e5e8e2] bg-[#f8f9f6] px-3 py-2 text-xs outline-none focus:border-[#0d5248] focus:bg-white"
                                      />
                                    </div>

                                    <div>
                                      <label className="mb-1 block text-xs font-medium text-[#33443e]">
                                        Mobile{' '}
                                        <span className="text-red-500">*</span>
                                      </label>
                                      <input
                                        type="tel"
                                        inputMode="numeric"
                                        required
                                        maxLength={16}
                                        pattern={PHONE_PATTERN}
                                        value={editForm.phone}
                                        onChange={(e) =>
                                          setEditForm({
                                            ...editForm,
                                            phone: sanitizePhoneInput(
                                              e.target.value
                                            ),
                                          })
                                        }
                                        className="w-full rounded-xl border border-[#e5e8e2] bg-[#f8f9f6] px-3 py-2 text-xs outline-none focus:border-[#0d5248] focus:bg-white"
                                      />
                                    </div>

                                    <div>
                                      <label className="mb-1 block text-xs font-medium text-[#33443e]">
                                        Age <span className="text-red-500">*</span>
                                      </label>
                                      <input
                                        type="number"
                                        required
                                        min={0}
                                        max={150}
                                        value={editForm.age}
                                        onChange={(e) =>
                                          setEditForm({
                                            ...editForm,
                                            age: e.target.value,
                                          })
                                        }
                                        className="w-full rounded-xl border border-[#e5e8e2] bg-[#f8f9f6] px-3 py-2 text-xs outline-none focus:border-[#0d5248] focus:bg-white"
                                      />
                                    </div>

                                    <div>
                                      <label className="mb-1 block text-xs font-medium text-[#33443e]">
                                        Gender
                                      </label>
                                      <select
                                        value={editForm.gender}
                                        onChange={(e) =>
                                          setEditForm({
                                            ...editForm,
                                            gender: e.target.value,
                                          })
                                        }
                                        className="w-full rounded-xl border border-[#e5e8e2] bg-[#f8f9f6] px-3 py-2 text-xs outline-none focus:border-[#0d5248] focus:bg-white"
                                      >
                                        <option value="">Not specified</option>
                                        {GENDERS.map((g) => (
                                          <option key={g} value={g}>
                                            {g}
                                          </option>
                                        ))}
                                      </select>
                                    </div>

                                    <div>
                                      <label className="mb-1 block text-xs font-medium text-[#33443e]">
                                        Blood group
                                      </label>
                                      <select
                                        value={editForm.bloodGroup}
                                        onChange={(e) =>
                                          setEditForm({
                                            ...editForm,
                                            bloodGroup: e.target.value,
                                          })
                                        }
                                        className="w-full rounded-xl border border-[#e5e8e2] bg-[#f8f9f6] px-3 py-2 text-xs outline-none focus:border-[#0d5248] focus:bg-white"
                                      >
                                        <option value="">Not specified</option>
                                        {BLOOD_GROUPS.map((bg) => (
                                          <option key={bg} value={bg}>
                                            {bg}
                                          </option>
                                        ))}
                                      </select>
                                    </div>

                                    <div>
                                      <label className="mb-1 block text-xs font-medium text-[#33443e]">
                                        Email
                                      </label>
                                      <input
                                        type="email"
                                        value={editForm.email}
                                        onChange={(e) =>
                                          setEditForm({
                                            ...editForm,
                                            email: e.target.value,
                                          })
                                        }
                                        className="w-full rounded-xl border border-[#e5e8e2] bg-[#f8f9f6] px-3 py-2 text-xs outline-none focus:border-[#0d5248] focus:bg-white"
                                      />
                                    </div>

                                    <div>
                                      <label className="mb-1 block text-xs font-medium text-[#33443e]">
                                        Assigned doctor
                                      </label>
                                      <select
                                        value={editForm.doctorId}
                                        onChange={(e) =>
                                          setEditForm({
                                            ...editForm,
                                            doctorId: e.target.value,
                                          })
                                        }
                                        className="w-full rounded-xl border border-[#e5e8e2] bg-[#f8f9f6] px-3 py-2 text-xs outline-none focus:border-[#0d5248] focus:bg-white"
                                      >
                                        {doctors.map((doc) => (
                                          <option key={doc._id} value={doc._id}>
                                            {doc.name} ({doc.specialization}) — {doc.patientCount ?? 0} {(doc.patientCount ?? 0) === 1 ? 'patient' : 'patients'}
                                          </option>
                                        ))}
                                      </select>
                                    </div>

                                    <div className="sm:col-span-2 lg:col-span-4">
                                      <label className="mb-1 block text-xs font-medium text-[#33443e]">
                                        Address{' '}
                                        <span className="text-red-500">*</span>
                                      </label>
                                      <input
                                        type="text"
                                        required
                                        value={editForm.address}
                                        onChange={(e) =>
                                          setEditForm({
                                            ...editForm,
                                            address: e.target.value,
                                          })
                                        }
                                        className="w-full rounded-xl border border-[#e5e8e2] bg-[#f8f9f6] px-3 py-2 text-xs outline-none focus:border-[#0d5248] focus:bg-white"
                                      />
                                    </div>
                                  </div>
                                </form>
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="divide-y divide-[#e6e8e4] md:hidden">
                {patients.map((pat) => (
                  <div key={pat._id} className="space-y-2.5 p-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/patients/${pat._id}`}
                        className="flex min-w-0 flex-1 items-start gap-2.5"
                      >
                        {pat.photo ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={pat.photo}
                            alt={pat.name}
                            className="h-10 w-10 shrink-0 rounded-full border border-[#e6e8e4] object-cover object-top"
                          />
                        ) : (
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e8f4f0] text-xs font-semibold text-[#0e4d45]">
                            {pat.name.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="break-words text-[14px] font-semibold leading-snug text-[#161e1c]">
                            {pat.name}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            {(() => {
                              const condStyle = getConditionStyle(pat.condition);
                              return (
                                <span
                                  className={`inline-flex max-w-full items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${condStyle.bg} ${condStyle.text}`}
                                >
                                  <span
                                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${condStyle.dot}`}
                                  />
                                  <span className="break-words">{pat.condition}</span>
                                </span>
                              );
                            })()}
                            {pat.bloodGroup && (
                              <span className="inline-flex rounded-full bg-[#e5f5ec] px-2 py-0.5 text-[10.5px] font-semibold text-[#13603a]">
                                {pat.bloodGroup}
                              </span>
                            )}
                          </div>
                        </div>
                      </Link>
                      <span className="shrink-0 text-[11px] text-[#4b5c55] tabular-nums">
                        {new Date(pat.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-1 rounded-xl bg-[#f7faf8] px-3 py-2 text-[12px] text-[#4b5a54]">
                      <p className="break-words tabular-nums">
                        <span className="font-medium text-[#4b5c55]">Age: </span>
                        {pat.age !== undefined ? `${pat.age}y` : '—'}
                        {pat.gender ? ` · ${pat.gender}` : ''}
                        {pat.visitDate
                          ? ` · Visit: ${new Date(pat.visitDate).toLocaleDateString()}`
                          : ''}
                      </p>
                      <p className="break-all tabular-nums">
                        <span className="font-medium text-[#4b5c55]">Mobile: </span>
                        {pat.phone || '—'}
                      </p>
                      <p className="break-words">
                        <span className="font-medium text-[#4b5c55]">Address: </span>
                        {pat.address || '—'}
                      </p>
                      {pat.email && (
                        <p className="break-all">
                          <span className="font-medium text-[#4b5c55]">Email: </span>
                          {pat.email}
                        </p>
                      )}
                      <p className="flex min-w-0 items-start gap-1.5 pt-0.5">
                        <Stethoscope className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0e4d45]" />
                        <span className="break-words font-medium text-[#141c19]">
                          {pat.doctorId
                            ? `${pat.doctorId.name} (${pat.doctorId.specialization})`
                            : 'Unassigned'}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 pt-0.5">
                      <Link
                        href={`/patients/${pat._id}`}
                        aria-label={`View ${pat.name}`}
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#e6e8e4] bg-white text-[#3f4d47] transition hover:bg-[#f0f4f1]"
                      >
                        <Eye className="h-4 w-4 text-[#0e4d45]" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => toggleInlineEdit(pat)}
                        className={`flex h-10 flex-1 items-center justify-center gap-1 rounded-xl border px-2 text-[12px] font-medium transition ${
                          editingPatient?._id === pat._id
                            ? 'border-[#09473e] bg-[#09473e] text-white'
                            : 'border-[#e6e8e4] bg-white text-[#161e1c]'
                        }`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        {editingPatient?._id === pat._id ? 'Close' : 'Edit'}
                      </button>
                      <button
                        type="button"
                        onClick={() => openReassignModal(pat)}
                        className="flex h-10 flex-1 items-center justify-center gap-1 rounded-xl border border-[#e6e8e4] bg-white px-2 text-[12px] font-medium text-[#161e1c]"
                      >
                        <ArrowRightLeft className="h-3.5 w-3.5 text-[#0e4d45]" />
                        Reassign
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteError('');
                          setPatientToDelete(pat);
                        }}
                        aria-label={`Delete ${pat.name}`}
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-red-200 bg-white text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    {editingPatient?._id === pat._id && (
                      <form
                        onSubmit={handleSaveEdit}
                        className="mt-2.5 space-y-3 rounded-xl border border-[#dce6df] bg-[#f8faf8] p-3"
                      >
                        {editError && (
                          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                            {editError}
                          </div>
                        )}
                        <ImageUpload
                          value={editForm.photo}
                          onChange={(url) =>
                            setEditForm((prev) => ({ ...prev, photo: url }))
                          }
                          fallbackText={editForm.name || 'PT'}
                          label="Photo"
                        />
                        <div className="grid grid-cols-1 gap-2.5">
                          <input
                            type="text"
                            required
                            value={editForm.name}
                            onChange={(e) =>
                              setEditForm({ ...editForm, name: e.target.value })
                            }
                            placeholder="Patient name *"
                            className="h-10 rounded-xl border border-[#e5e8e2] bg-white px-3 text-[13px] outline-none focus:border-[#0d5248]"
                          />
                          <input
                            type="text"
                            required
                            value={editForm.condition}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                condition: e.target.value,
                              })
                            }
                            placeholder="Condition *"
                            className="h-10 rounded-xl border border-[#e5e8e2] bg-white px-3 text-[13px] outline-none focus:border-[#0d5248]"
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="tel"
                              inputMode="numeric"
                              required
                              maxLength={16}
                              pattern={PHONE_PATTERN}
                              value={editForm.phone}
                              onChange={(e) =>
                                setEditForm({
                                  ...editForm,
                                  phone: sanitizePhoneInput(e.target.value),
                                })
                              }
                              placeholder="Mobile *"
                              className="h-10 min-w-0 rounded-xl border border-[#e5e8e2] bg-white px-3 text-[13px] outline-none focus:border-[#0d5248]"
                            />
                            <input
                              type="number"
                              required
                              min={0}
                              max={150}
                              value={editForm.age}
                              onChange={(e) =>
                                setEditForm({ ...editForm, age: e.target.value })
                              }
                              placeholder="Age *"
                              className="h-10 min-w-0 rounded-xl border border-[#e5e8e2] bg-white px-3 text-[13px] outline-none focus:border-[#0d5248]"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <select
                              value={editForm.gender}
                              onChange={(e) =>
                                setEditForm({
                                  ...editForm,
                                  gender: e.target.value,
                                })
                              }
                              aria-label="Gender"
                              className="h-10 min-w-0 rounded-xl border border-[#e5e8e2] bg-white px-2.5 text-[13px] outline-none focus:border-[#0d5248]"
                            >
                              <option value="">Gender</option>
                              {GENDERS.map((g) => (
                                <option key={g} value={g}>
                                  {g}
                                </option>
                              ))}
                            </select>
                            <select
                              value={editForm.bloodGroup}
                              onChange={(e) =>
                                setEditForm({
                                  ...editForm,
                                  bloodGroup: e.target.value,
                                })
                              }
                              aria-label="Blood group"
                              className="h-10 min-w-0 rounded-xl border border-[#e5e8e2] bg-white px-2.5 text-[13px] outline-none focus:border-[#0d5248]"
                            >
                              <option value="">Blood</option>
                              {BLOOD_GROUPS.map((bg) => (
                                <option key={bg} value={bg}>
                                  {bg}
                                </option>
                              ))}
                            </select>
                          </div>
                          <input
                            type="email"
                            value={editForm.email}
                            onChange={(e) =>
                              setEditForm({ ...editForm, email: e.target.value })
                            }
                            placeholder="Email (optional)"
                            className="h-10 rounded-xl border border-[#e5e8e2] bg-white px-3 text-[13px] outline-none focus:border-[#0d5248]"
                          />
                          <select
                            value={editForm.doctorId}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                doctorId: e.target.value,
                              })
                            }
                            aria-label="Assigned doctor"
                            className="h-10 w-full rounded-xl border border-[#e5e8e2] bg-white px-3 text-[13px] outline-none focus:border-[#0d5248]"
                          >
                            {doctors.map((doc) => (
                              <option key={doc._id} value={doc._id}>
                                {doc.name} ({doc.specialization}) — {doc.patientCount ?? 0} {(doc.patientCount ?? 0) === 1 ? 'patient' : 'patients'}
                              </option>
                            ))}
                          </select>
                          <input
                            type="date"
                            min={editDateBounds.todayStr || undefined}
                            max={editDateBounds.oneMonthAheadStr || undefined}
                            value={editForm.visitDate || ''}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                visitDate: e.target.value,
                              })
                            }
                            aria-label="Visit date"
                            className="h-10 w-full rounded-xl border border-[#e5e8e2] bg-white px-3 text-[13px] outline-none focus:border-[#0d5248]"
                          />
                          <input
                            type="text"
                            required
                            value={editForm.address}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                address: e.target.value,
                              })
                            }
                            placeholder="Address *"
                            className="h-10 rounded-xl border border-[#e5e8e2] bg-white px-3 text-[13px] outline-none focus:border-[#0d5248]"
                          />
                        </div>
                        <div className="flex justify-end gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setEditingPatient(null)}
                            className="h-10 rounded-xl border border-[#e5e8e2] bg-white px-4 text-[12.5px] font-medium text-[#141c19]"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={savingEdit}
                            className="h-10 rounded-xl bg-[#0d5248] px-4 text-[12.5px] font-semibold text-white disabled:opacity-60"
                          >
                            {savingEdit ? 'Saving...' : 'Save'}
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

          <Pagination
            pagination={pagination}
            onPageChange={(nextPage) => setPage(nextPage)}
          />
        </div>
      </div>

      {/* Mobile Filter Bottom Sheet */}
      {mobileFilterOpen && (
        <MobileFilterSheet
          id="patients-mobile-filters"
          open={mobileFilterOpen}
          onClose={() => setMobileFilterOpen(false)}
          title="Filter patients"
          startDate={startDate}
          endDate={endDate}
          onApply={handleMobileFilterApply}
          onReset={handleResetFilters}
        >
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-[12px] font-semibold text-[#3f4d47]">
                Search patient
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4b5c55]" />
                <input
                  type="text"
                  value={mobileSearch}
                  onChange={(e) => setMobileSearch(e.target.value)}
                  placeholder="Name, phone, address..."
                  className="h-10 w-full rounded-xl border border-[#cfd7d1] bg-[#f7faf8] pl-9 pr-3 text-[13px] text-[#0f1715] outline-none focus:border-[#09473e] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-semibold text-[#3f4d47]">
                Condition
              </label>
              <div className="relative">
                <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4b5c55]" />
                <input
                  type="text"
                  value={mobileCondition}
                  onChange={(e) => setMobileCondition(e.target.value)}
                  placeholder="e.g. Diabetes, Asthma..."
                  className="h-10 w-full rounded-xl border border-[#cfd7d1] bg-[#f7faf8] pl-9 pr-3 text-[13px] text-[#0f1715] outline-none focus:border-[#09473e] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-semibold text-[#3f4d47]">
                Assigned doctor
              </label>
              <div className="relative">
                <Stethoscope className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4b5c55]" />
                <select
                  value={mobileDoctorId}
                  onChange={(e) => setMobileDoctorId(e.target.value)}
                  className="h-10 w-full appearance-none truncate rounded-xl border border-[#cfd7d1] bg-[#f7faf8] pl-9 pr-8 text-[13px] text-[#0f1715] outline-none focus:border-[#09473e] focus:bg-white"
                >
                  <option value="">All doctors</option>
                  {doctors.map((doc) => (
                    <option key={doc._id} value={doc._id}>
                      {doc.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4b5c55]" />
              </div>
            </div>
          </div>
        </MobileFilterSheet>
      )}

      {/* Reassign Doctor Modal */}
      <Modal
        open={Boolean(reassignTarget)}
        onClose={() => setReassignTarget(null)}
        title="Reassign Doctor"
        subtitle={
          reassignTarget ? `Select a new doctor for ${reassignTarget.name}` : ''
        }
        maxWidth="max-w-md"
      >
        <form onSubmit={handleConfirmReassign} className="space-y-4">
          {reassignError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {reassignError}
            </div>
          )}

          <div>
            <label className="mb-1 block text-sm font-medium text-[#161e1c]">
              New Doctor <span className="text-red-500">*</span>
            </label>
            <select
              required
              value={newDoctorId}
              onChange={(e) => setNewDoctorId(e.target.value)}
              className="w-full rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3.5 py-2 text-sm outline-none focus:border-[#0e4d45] focus:bg-white"
            >
              <option value="">Select doctor</option>
              {doctors.map((doc) => {
                const count = doc.patientCount ?? 0;
                return (
                  <option key={doc._id} value={doc._id}>
                    {doc.name} ({doc.specialization}) — {count}{' '}
                    {count === 1 ? 'patient' : 'patients'}
                  </option>
                );
              })}
            </select>
            {(() => {
              const selectedDoc = doctors.find((d) => d._id === newDoctorId);
              if (!selectedDoc) return null;
              const count = selectedDoc.patientCount ?? 0;
              const isCurrent =
                selectedDoc._id ===
                (reassignTarget?.doctorId?._id || reassignTarget?.doctorId);
              return (
                <p className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-[#dce6df] bg-[#f7faf8] px-3 py-2 text-xs text-[#33443e]">
                  <span>
                    {isCurrent
                      ? 'Currently assigned doctor'
                      : `Pending under ${selectedDoc.name}`}
                  </span>
                  <span className="inline-flex shrink-0 items-center rounded-full bg-[#e3f4f2] px-2 py-0.5 font-semibold text-[#0b584e] tabular-nums">
                    {count} {count === 1 ? 'patient' : 'patients'}
                  </span>
                </p>
              );
            })()}
          </div>

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setReassignTarget(null)}
              className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-[#e6e8e4] bg-white px-4 py-2 text-sm font-medium text-[#161e1c] hover:bg-[#f4f5f2] sm:min-h-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={reassigning}
              className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-[#0e4d45] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0a3b35] disabled:opacity-60 sm:min-h-0"
            >
              {reassigning ? 'Reassigning...' : 'Confirm Reassignment'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Patient Confirmation */}
      <ConfirmDialog
        open={Boolean(patientToDelete)}
        onClose={() => setPatientToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Patient"
        message={
          patientToDelete
            ? `Are you sure you want to permanently delete "${patientToDelete.name}"?`
            : ''
        }
        loading={deleting}
        error={deleteError}
      />
    </AppShell>
  );
}

'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRightLeft,
  Eye,
  Pencil,
  Search,
  Stethoscope,
  Trash2,
  Users,
} from 'lucide-react';
import AppShell from '@/components/AppShell';
import ConfirmDialog from '@/components/ConfirmDialog';
import DateRangeFilter from '@/components/DateRangeFilter';
import ImageUpload from '@/components/ImageUpload';
import Modal from '@/components/Modal';
import Pagination from '@/components/Pagination';
import { getErrorMessage } from '@/lib/api';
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

  function handleResetFilters() {
    setSearch('');
    setCondition('');
    setDoctorIdFilter('');
    setStartDate('');
    setEndDate('');
    setPage(1);
    fetchPatients(1, {});
  }

  function openEditModal(patient) {
    setEditingPatient(patient);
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

  return (
    <AppShell
      title="Patients"
      sectionLabel="Patient care"
    >
      <div className="space-y-5">
        {/* Editorial Count Header matching MediCore patients.png */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-[28px] leading-tight tracking-tight text-[#141c19] sm:text-[32px]">
              <span className="font-semibold tabular-nums">
                {pagination?.total ?? patients.length}
              </span>{' '}
              <span className="font-normal text-[#7c8883]">patients</span>
            </h2>
            <p className="mt-1 text-[13px] text-[#86938e]">
              One record per patient across every doctor and medical condition.
            </p>
          </div>
          <Link
            href="/doctors"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-[#0d5248] px-4 text-[13px] font-semibold text-white shadow-[0_1px_2px_rgba(13,82,72,0.2)] transition hover:bg-[#093e36]"
          >
            <Stethoscope className="h-4 w-4" />
            <span>Add via doctor</span>
          </Link>
        </div>

        {successMsg && (
          <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <span>{successMsg}</span>
            <button
              type="button"
              onClick={() => setSuccessMsg('')}
              className="text-xs font-semibold underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Search & Filters */}
        <form
          onSubmit={handleFilterSubmit}
          className="rounded-2xl border border-[#e6e8e4] bg-white p-4"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div className="relative lg:col-span-2">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#87928e]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search patient name or condition..."
                className="w-full rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] py-2 pl-9 pr-3 text-sm text-[#161e1c] outline-none focus:border-[#0e4d45] focus:bg-white"
              />
            </div>

            <input
              type="text"
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
              placeholder="Filter condition"
              className="w-full rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3 py-2 text-sm text-[#161e1c] outline-none focus:border-[#0e4d45] focus:bg-white"
            />

            <select
              value={doctorIdFilter}
              onChange={(e) => setDoctorIdFilter(e.target.value)}
              className="w-full rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3 py-2 text-sm text-[#161e1c] outline-none focus:border-[#0e4d45] focus:bg-white"
            >
              <option value="">All Doctors</option>
              {doctors.map((doc) => (
                <option key={doc._id} value={doc._id}>
                  {doc.name}
                </option>
              ))}
            </select>

            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 rounded-xl bg-[#0e4d45] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#0a3b35]"
              >
                Apply
              </button>
              <button
                type="button"
                onClick={handleResetFilters}
                className="rounded-xl border border-[#e6e8e4] bg-white px-3 py-2 text-sm font-medium text-[#5c6864] transition hover:bg-[#f4f5f2]"
              >
                Reset
              </button>
            </div>
          </div>

          <div className="mt-3">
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
          </div>
        </form>

        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Patients List */}
        <div className="overflow-hidden rounded-2xl border border-[#e6e8e4] bg-white">
          {loading ? (
            <div className="p-10 text-center text-sm text-[#5c6864]">
              Loading patients...
            </div>
          ) : patients.length === 0 ? (
            <div className="p-10 text-center">
              <Users className="mx-auto h-8 w-8 text-[#87928e]" />
              <p className="mt-2 text-sm font-medium text-[#161e1c]">
                No patients found
              </p>
              <p className="mt-1 text-xs text-[#5c6864]">
                Try adjusting your search or add patients under a doctor on the
                Doctors page.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left text-[13.5px]">
                  <thead className="border-b border-[#ecefe9] bg-[#f8f9f6] text-[12px] font-medium text-[#86938e]">
                    <tr>
                      <th className="px-5 py-3">Patient</th>
                      <th className="px-5 py-3">Age / Blood</th>
                      <th className="px-5 py-3">Contact &amp; address</th>
                      <th className="px-5 py-3">Condition</th>
                      <th className="px-5 py-3">Primary doctor</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f0f2ed]">
                    {patients.map((pat) => (
                      <tr key={pat._id} className="transition hover:bg-[#eef6f4]">
                        <td className="px-5 py-3.5">
                          <Link
                            href={`/patients/${pat._id}`}
                            className="group flex items-center gap-3"
                          >
                            {pat.photo ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={pat.photo}
                                alt={pat.name}
                                className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-black/5"
                              />
                            ) : (
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e9f3f0] text-xs font-semibold text-[#0d5248]">
                                {pat.name.slice(0, 2).toUpperCase()}
                              </div>
                            )}
                            <div>
                              <div className="font-medium text-[#141c19] group-hover:text-[#0d5248] group-hover:underline">
                                {pat.name}
                              </div>
                              <div className="text-[11.5px] text-[#86938e]">
                                Added{' '}
                                {new Date(pat.createdAt).toLocaleDateString()}
                              </div>
                            </div>
                          </Link>
                        </td>
                        <td className="px-5 py-3.5 text-[12.5px] text-[#596661]">
                          <div className="tabular-nums">
                            {pat.age !== undefined ? `${pat.age} yrs` : '—'}
                            {pat.gender ? ` · ${pat.gender}` : ''}
                          </div>
                          {pat.bloodGroup && (
                            <span className="mt-0.5 inline-flex rounded-full bg-[#fdecec] px-2 py-0.5 text-[11px] font-semibold text-[#b42318]">
                              {pat.bloodGroup}
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-[12.5px] text-[#596661]">
                          <div className="tabular-nums">{pat.phone || '—'}</div>
                          <div
                            className="max-w-[180px] truncate text-[11.5px] text-[#86938e]"
                            title={pat.address}
                          >
                            {pat.address || '—'}
                          </div>
                          {pat.email && (
                            <div className="text-[11.5px] text-[#86938e]">
                              {pat.email}
                            </div>
                          )}
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fef4e0] px-2.5 py-0.5 text-[12px] font-medium text-[#a16207]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#d97706]" />
                            {pat.condition}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-[#596661]">
                          {pat.doctorId ? (
                            <Link
                              href={`/doctors/${pat.doctorId._id}`}
                              className="group flex items-center gap-2"
                            >
                              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0d5248] text-[10px] font-semibold text-white">
                                {pat.doctorId.name
                                  .replace(/^Dr\.?\s*/i, '')
                                  .slice(0, 2)
                                  .toUpperCase()}
                              </span>
                              <div className="min-w-0">
                                <div className="truncate text-[13px] font-medium text-[#141c19] group-hover:text-[#0d5248] group-hover:underline">
                                  {pat.doctorId.name}
                                </div>
                                <div className="truncate text-[11px] text-[#86938e]">
                                  {pat.doctorId.specialization}
                                </div>
                              </div>
                            </Link>
                          ) : (
                            'Unassigned'
                          )}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <Link
                              href={`/patients/${pat._id}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#e6e8e4] bg-white px-2.5 py-1.5 text-xs font-medium text-[#161e1c] transition hover:bg-[#f4f5f2]"
                            >
                              <Eye className="h-3.5 w-3.5 text-[#0e4d45]" />
                              View
                            </Link>
                            <button
                              type="button"
                              onClick={() => openEditModal(pat)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#e6e8e4] bg-white px-2.5 py-1.5 text-xs font-medium text-[#161e1c] transition hover:bg-[#f4f5f2]"
                            >
                              <Pencil className="h-3.5 w-3.5 text-[#0e4d45]" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => openReassignModal(pat)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#e6e8e4] bg-white px-2.5 py-1.5 text-xs font-medium text-[#161e1c] transition hover:bg-[#f4f5f2]"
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
                              className="inline-flex items-center rounded-lg border border-red-200 bg-white p-1.5 text-red-600 transition hover:bg-red-50"
                              aria-label={`Delete ${pat.name}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="divide-y divide-[#e6e8e4] md:hidden">
                {patients.map((pat) => (
                  <div key={pat._id} className="space-y-2.5 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/patients/${pat._id}`}
                        className="flex items-center gap-3"
                      >
                        {pat.photo ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={pat.photo}
                            alt={pat.name}
                            className="h-10 w-10 shrink-0 rounded-full border border-[#e6e8e4] object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e8f4f0] text-xs font-semibold text-[#0e4d45]">
                            {pat.name.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <p className="font-semibold text-[#161e1c]">
                            {pat.name}
                          </p>
                          <span className="mt-0.5 inline-flex rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                            {pat.condition}
                          </span>
                        </div>
                      </Link>
                      <span className="text-xs text-[#87928e]">
                        {new Date(pat.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="space-y-1 text-xs text-[#5c6864]">
                      <p>
                        Age: {pat.age ?? '—'}
                        {pat.bloodGroup ? ` • Blood: ${pat.bloodGroup}` : ''}
                      </p>
                      <p>Mobile: {pat.phone || '—'}</p>
                      <p>Address: {pat.address || '—'}</p>
                      {pat.email && <p>Email: {pat.email}</p>}
                      <p className="flex items-center gap-1.5 pt-0.5">
                        <Stethoscope className="h-3.5 w-3.5 text-[#0e4d45]" />
                        {pat.doctorId
                          ? `${pat.doctorId.name} (${pat.doctorId.specialization})`
                          : 'Unassigned'}
                      </p>
                    </div>

                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(pat)}
                        className="flex flex-1 items-center justify-center gap-1 rounded-xl border border-[#e6e8e4] bg-white px-3 py-2 text-xs font-medium text-[#161e1c]"
                      >
                        <Pencil className="h-3.5 w-3.5 text-[#0e4d45]" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => openReassignModal(pat)}
                        className="flex flex-1 items-center justify-center gap-1 rounded-xl border border-[#e6e8e4] bg-white px-3 py-2 text-xs font-medium text-[#161e1c]"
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
                        className="inline-flex items-center justify-center rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-medium text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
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

      {/* Edit Patient Modal */}
      <Modal
        open={Boolean(editingPatient)}
        onClose={() => setEditingPatient(null)}
        title="Edit Patient"
        subtitle="Update patient details"
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          {editError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {editError}
            </div>
          )}

          <ImageUpload
            value={editForm.photo}
            onChange={(url) =>
              setEditForm((prev) => ({ ...prev, photo: url }))
            }
            fallbackText={editForm.name || 'PT'}
            label="Patient Photo (optional)"
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-[#161e1c]">
                Patient Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={editForm.name}
                onChange={(e) =>
                  setEditForm({ ...editForm, name: e.target.value })
                }
                className="w-full rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3.5 py-2 text-sm outline-none focus:border-[#0e4d45] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-[#161e1c]">
                Condition <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={editForm.condition}
                onChange={(e) =>
                  setEditForm({ ...editForm, condition: e.target.value })
                }
                className="w-full rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3.5 py-2 text-sm outline-none focus:border-[#0e4d45] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-[#161e1c]">
                Mobile Number <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                inputMode="numeric"
                required
                maxLength={16}
                pattern={PHONE_PATTERN}
                title="10 to 15 digits (optional leading +)"
                value={editForm.phone}
                onChange={(e) =>
                  setEditForm({
                    ...editForm,
                    phone: sanitizePhoneInput(e.target.value),
                  })
                }
                className="w-full rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3.5 py-2 text-sm outline-none focus:border-[#0e4d45] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-[#161e1c]">
                Age <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                required
                min={0}
                max={150}
                value={editForm.age}
                onChange={(e) =>
                  setEditForm({ ...editForm, age: e.target.value })
                }
                className="w-full rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3.5 py-2 text-sm outline-none focus:border-[#0e4d45] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-[#161e1c]">
              Address <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={editForm.address}
              onChange={(e) =>
                setEditForm({ ...editForm, address: e.target.value })
              }
              className="w-full rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3.5 py-2 text-sm outline-none focus:border-[#0e4d45] focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-[#161e1c]">
                Gender
              </label>
              <select
                value={editForm.gender}
                onChange={(e) =>
                  setEditForm({ ...editForm, gender: e.target.value })
                }
                className="w-full rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3.5 py-2 text-sm outline-none focus:border-[#0e4d45] focus:bg-white"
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
              <label className="mb-1 block text-sm font-medium text-[#161e1c]">
                Blood Group
              </label>
              <select
                value={editForm.bloodGroup}
                onChange={(e) =>
                  setEditForm({ ...editForm, bloodGroup: e.target.value })
                }
                className="w-full rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3.5 py-2 text-sm outline-none focus:border-[#0e4d45] focus:bg-white"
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
              <label className="mb-1 block text-sm font-medium text-[#161e1c]">
                Email
              </label>
              <input
                type="email"
                value={editForm.email}
                onChange={(e) =>
                  setEditForm({ ...editForm, email: e.target.value })
                }
                className="w-full rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3.5 py-2 text-sm outline-none focus:border-[#0e4d45] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-[#161e1c]">
              Assigned Doctor
            </label>
            <select
              value={editForm.doctorId}
              onChange={(e) =>
                setEditForm({ ...editForm, doctorId: e.target.value })
              }
              className="w-full rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3.5 py-2 text-sm outline-none focus:border-[#0e4d45] focus:bg-white"
            >
              {doctors.map((doc) => (
                <option key={doc._id} value={doc._id}>
                  {doc.name} ({doc.specialization})
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setEditingPatient(null)}
              className="rounded-xl border border-[#e6e8e4] bg-white px-4 py-2 text-sm font-medium text-[#161e1c] hover:bg-[#f4f5f2]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingEdit}
              className="rounded-xl bg-[#0e4d45] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0a3b35] disabled:opacity-60"
            >
              {savingEdit ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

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
              {doctors.map((doc) => (
                <option key={doc._id} value={doc._id}>
                  {doc.name} ({doc.specialization})
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setReassignTarget(null)}
              className="rounded-xl border border-[#e6e8e4] bg-white px-4 py-2 text-sm font-medium text-[#161e1c] hover:bg-[#f4f5f2]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={reassigning}
              className="rounded-xl bg-[#0e4d45] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0a3b35] disabled:opacity-60"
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

'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Building2,
  Eye,
  Mail,
  Pencil,
  Phone,
  Plus,
  Search,
  Stethoscope,
  Trash2,
} from 'lucide-react';
import AppShell from '@/components/AppShell';
import ConfirmDialog from '@/components/ConfirmDialog';
import DateRangeFilter from '@/components/DateRangeFilter';
import ImageUpload from '@/components/ImageUpload';
import Modal from '@/components/Modal';
import Pagination from '@/components/Pagination';
import { getErrorMessage } from '@/lib/api';
import { PHONE_PATTERN, sanitizePhoneInput } from '@/lib/inputHelpers';
import {
  createDoctor,
  deleteDoctor,
  getDoctors,
  updateDoctor,
} from '@/services/doctorService';

const INITIAL_DOCTOR_FORM = {
  name: '',
  specialization: '',
  hospital: '',
  phone: '',
  email: '',
  photo: '',
};

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [hospital, setHospital] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);

  // Create / Edit Doctor Modal
  const [doctorModalOpen, setDoctorModalOpen] = useState(false);
  const [editingDoctorId, setEditingDoctorId] = useState(null);
  const [doctorForm, setDoctorForm] = useState(INITIAL_DOCTOR_FORM);
  const [savingDoctor, setSavingDoctor] = useState(false);
  const [doctorFormError, setDoctorFormError] = useState('');

  // Delete Doctor Confirm
  const [doctorToDelete, setDoctorToDelete] = useState(null);
  const [deletingDoctor, setDeletingDoctor] = useState(false);
  const [deleteDoctorError, setDeleteDoctorError] = useState('');

  const fetchDoctors = useCallback(async (targetPage = 1, filters = {}) => {
    setLoading(true);
    setError('');
    try {
      const params = { page: targetPage, limit: 10 };
      if (filters.search?.trim()) params.search = filters.search.trim();
      if (filters.specialization?.trim()) {
        params.specialization = filters.specialization.trim();
      }
      if (filters.hospital?.trim()) params.hospital = filters.hospital.trim();
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;

      const data = await getDoctors(params);
      setDoctors(data.doctors || []);
      setPagination(data.pagination || null);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load doctors'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const params = { page, limit: 10 };
        if (search.trim()) params.search = search.trim();
        if (specialization.trim()) {
          params.specialization = specialization.trim();
        }
        if (hospital.trim()) params.hospital = hospital.trim();
        if (startDate) params.startDate = startDate;
        if (endDate) params.endDate = endDate;

        const data = await getDoctors(params);
        if (active) {
          setDoctors(data.doctors || []);
          setPagination(data.pagination || null);
          setError('');
        }
      } catch (err) {
        if (active) setError(getErrorMessage(err, 'Failed to load doctors'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  function handleFilterSubmit(event) {
    event.preventDefault();
    setPage(1);
    fetchDoctors(1, { search, specialization, hospital, startDate, endDate });
  }

  function handleResetFilters() {
    setSearch('');
    setSpecialization('');
    setHospital('');
    setStartDate('');
    setEndDate('');
    setPage(1);
    fetchDoctors(1, {});
  }

  function openCreateDoctorModal() {
    setEditingDoctorId(null);
    setDoctorForm(INITIAL_DOCTOR_FORM);
    setDoctorFormError('');
    setDoctorModalOpen(true);
  }

  function openEditDoctorModal(doctor) {
    setEditingDoctorId(doctor._id);
    setDoctorForm({
      name: doctor.name || '',
      specialization: doctor.specialization || '',
      hospital: doctor.hospital || '',
      phone: doctor.phone || '',
      email: doctor.email || '',
      photo: doctor.photo || '',
    });
    setDoctorFormError('');
    setDoctorModalOpen(true);
  }

  async function handleSaveDoctor(event) {
    event.preventDefault();
    setDoctorFormError('');
    setSavingDoctor(true);
    try {
      if (editingDoctorId) {
        await updateDoctor(editingDoctorId, doctorForm);
        setSuccessMsg('Doctor updated successfully.');
      } else {
        await createDoctor(doctorForm);
        setSuccessMsg('Doctor created successfully.');
        setPage(1);
      }
      setDoctorModalOpen(false);
      setDoctorForm(INITIAL_DOCTOR_FORM);
      setEditingDoctorId(null);
      fetchDoctors(editingDoctorId ? page : 1, {
        search,
        specialization,
        hospital,
        startDate,
        endDate,
      });
    } catch (err) {
      setDoctorFormError(
        getErrorMessage(
          err,
          editingDoctorId ? 'Failed to update doctor' : 'Failed to create doctor'
        )
      );
    } finally {
      setSavingDoctor(false);
    }
  }

  async function handleConfirmDeleteDoctor() {
    if (!doctorToDelete) return;
    setDeletingDoctor(true);
    setDeleteDoctorError('');
    try {
      await deleteDoctor(doctorToDelete._id);
      setDoctorToDelete(null);
      setSuccessMsg('Doctor deleted successfully.');
      fetchDoctors(page, {
        search,
        specialization,
        hospital,
        startDate,
        endDate,
      });
    } catch (err) {
      setDeleteDoctorError(getErrorMessage(err, 'Failed to delete doctor'));
    } finally {
      setDeletingDoctor(false);
    }
  }

  return (
    <AppShell
      title="Doctors"
      sectionLabel="Patient care"
    >
      <div className="space-y-5">
        {/* Editorial Count Header matching MediCore patients.png */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-[28px] leading-tight tracking-tight text-[#141c19] sm:text-[32px]">
              <span className="font-semibold tabular-nums">
                {pagination?.total ?? doctors.length}
              </span>{' '}
              <span className="font-normal text-[#7c8883]">doctors</span>
            </h2>
            <p className="mt-1 text-[13px] text-[#86938e]">
              One profile per practitioner with full patient roster and contact details.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreateDoctorModal}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-[#0d5248] px-4 text-[13px] font-semibold text-white shadow-[0_1px_2px_rgba(13,82,72,0.2)] transition hover:bg-[#093e36]"
          >
            <Plus className="h-4 w-4" />
            <span>Add doctor</span>
          </button>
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
                placeholder="Search name, specialization, hospital, email..."
                className="w-full rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] py-2 pl-9 pr-3 text-sm text-[#161e1c] outline-none focus:border-[#0e4d45] focus:bg-white"
              />
            </div>

            <input
              type="text"
              value={specialization}
              onChange={(e) => setSpecialization(e.target.value)}
              placeholder="Filter specialization"
              className="w-full rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3 py-2 text-sm text-[#161e1c] outline-none focus:border-[#0e4d45] focus:bg-white"
            />

            <input
              type="text"
              value={hospital}
              onChange={(e) => setHospital(e.target.value)}
              placeholder="Filter hospital"
              className="w-full rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3 py-2 text-sm text-[#161e1c] outline-none focus:border-[#0e4d45] focus:bg-white"
            />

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
                fetchDoctors(1, {
                  search,
                  specialization,
                  hospital,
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

        {/* Doctors List */}
        <div className="overflow-hidden rounded-2xl border border-[#e6e8e4] bg-white">
          {loading ? (
            <div className="p-10 text-center text-sm text-[#5c6864]">
              Loading doctors...
            </div>
          ) : doctors.length === 0 ? (
            <div className="p-10 text-center">
              <Stethoscope className="mx-auto h-8 w-8 text-[#87928e]" />
              <p className="mt-2 text-sm font-medium text-[#161e1c]">
                No doctors found
              </p>
              <p className="mt-1 text-xs text-[#5c6864]">
                Try adjusting your filters or add a new doctor.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left text-[13.5px]">
                  <thead className="border-b border-[#ecefe9] bg-[#f8f9f6] text-[12px] font-medium text-[#86938e]">
                    <tr>
                      <th className="px-5 py-3">Doctor</th>
                      <th className="px-5 py-3">Specialization</th>
                      <th className="px-5 py-3">Hospital</th>
                      <th className="px-5 py-3">Contact</th>
                      <th className="px-5 py-3">Added</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f0f2ed]">
                    {doctors.map((doc) => (
                      <tr key={doc._id} className="transition hover:bg-[#eef6f4]">
                        <td className="px-5 py-3.5">
                          <Link
                            href={`/doctors/${doc._id}`}
                            className="group flex items-center gap-3"
                          >
                            {doc.photo ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={doc.photo}
                                alt={doc.name}
                                className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-black/5"
                              />
                            ) : (
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e9f3f0] text-xs font-semibold text-[#0d5248]">
                                {doc.name.slice(0, 2).toUpperCase()}
                              </div>
                            )}
                            <span className="font-medium text-[#141c19] group-hover:text-[#0d5248] group-hover:underline">
                              {doc.name}
                            </span>
                          </Link>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e6f4ec] px-2.5 py-0.5 text-[12px] font-medium text-[#176e44]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#176e44]" />
                            {doc.specialization}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-[#5c6864]">
                          {doc.hospital}
                        </td>
                        <td className="px-5 py-4 text-xs text-[#5c6864]">
                          <div>{doc.phone}</div>
                          <div className="text-[#87928e]">{doc.email}</div>
                        </td>
                        <td className="px-5 py-4 text-xs text-[#5c6864]">
                          {new Date(doc.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <Link
                              href={`/doctors/${doc._id}`}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[#e6e8e4] bg-white px-2.5 py-1.5 text-xs font-medium text-[#161e1c] transition hover:bg-[#f4f5f2]"
                            >
                              <Eye className="h-3.5 w-3.5 text-[#0e4d45]" />
                              View
                            </Link>
                            <button
                              type="button"
                              onClick={() => openEditDoctorModal(doc)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#e6e8e4] bg-white px-2.5 py-1.5 text-xs font-medium text-[#161e1c] transition hover:bg-[#f4f5f2]"
                            >
                              <Pencil className="h-3.5 w-3.5 text-[#0e4d45]" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setDeleteDoctorError('');
                                setDoctorToDelete(doc);
                              }}
                              className="inline-flex items-center rounded-lg border border-red-200 bg-white p-1.5 text-red-600 transition hover:bg-red-50"
                              aria-label={`Delete ${doc.name}`}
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
                {doctors.map((doc) => (
                  <div key={doc._id} className="space-y-2.5 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/doctors/${doc._id}`}
                        className="flex items-center gap-3"
                      >
                        {doc.photo ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={doc.photo}
                            alt={doc.name}
                            className="h-10 w-10 shrink-0 rounded-full border border-[#e6e8e4] object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e8f4f0] text-xs font-semibold text-[#0e4d45]">
                            {doc.name.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <p className="font-semibold text-[#161e1c]">
                            {doc.name}
                          </p>
                          <span className="mt-0.5 inline-flex rounded-full bg-[#e8f4f0] px-2.5 py-0.5 text-xs font-medium text-[#0e4d45]">
                            {doc.specialization}
                          </span>
                        </div>
                      </Link>
                      <span className="text-xs text-[#87928e]">
                        {new Date(doc.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="space-y-1 text-xs text-[#5c6864]">
                      <p className="flex items-center gap-1.5">
                        <Building2 className="h-3.5 w-3.5 text-[#87928e]" />
                        {doc.hospital}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 text-[#87928e]" />
                        {doc.phone}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Mail className="h-3.5 w-3.5 text-[#87928e]" />
                        {doc.email}
                      </p>
                    </div>

                    <div className="flex gap-2 pt-1">
                      <Link
                        href={`/doctors/${doc._id}`}
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#e6e8e4] bg-white px-3 py-2 text-xs font-medium text-[#161e1c]"
                      >
                        <Eye className="h-3.5 w-3.5 text-[#0e4d45]" />
                        Profile
                      </Link>
                      <button
                        type="button"
                        onClick={() => openEditDoctorModal(doc)}
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#e6e8e4] bg-white px-3 py-2 text-xs font-medium text-[#161e1c]"
                      >
                        <Pencil className="h-3.5 w-3.5 text-[#0e4d45]" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteDoctorError('');
                          setDoctorToDelete(doc);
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

      {/* Create / Edit Doctor Modal */}
      <Modal
        open={doctorModalOpen}
        onClose={() => setDoctorModalOpen(false)}
        title={editingDoctorId ? 'Edit Doctor' : 'Add New Doctor'}
        subtitle={
          editingDoctorId
            ? 'Update practitioner details'
            : 'Register a practitioner in Doctor Tracker'
        }
      >
        <form onSubmit={handleSaveDoctor} className="space-y-4">
          {doctorFormError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {doctorFormError}
            </div>
          )}

          <ImageUpload
            value={doctorForm.photo}
            onChange={(url) =>
              setDoctorForm((prev) => ({ ...prev, photo: url }))
            }
            fallbackText={doctorForm.name || 'DR'}
            label="Doctor Photo (optional)"
          />

          <div>
            <label className="mb-1 block text-sm font-medium text-[#161e1c]">
              Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={doctorForm.name}
              onChange={(e) =>
                setDoctorForm({ ...doctorForm, name: e.target.value })
              }
              placeholder="Dr. Ayesha Rahman"
              className="w-full rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3.5 py-2 text-sm outline-none focus:border-[#0e4d45] focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-[#161e1c]">
                Specialization <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={doctorForm.specialization}
                onChange={(e) =>
                  setDoctorForm({
                    ...doctorForm,
                    specialization: e.target.value,
                  })
                }
                placeholder="Cardiology"
                className="w-full rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3.5 py-2 text-sm outline-none focus:border-[#0e4d45] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-[#161e1c]">
                Hospital <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={doctorForm.hospital}
                onChange={(e) =>
                  setDoctorForm({ ...doctorForm, hospital: e.target.value })
                }
                placeholder="City General Hospital"
                className="w-full rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3.5 py-2 text-sm outline-none focus:border-[#0e4d45] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-[#161e1c]">
                Phone <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                inputMode="numeric"
                required
                maxLength={16}
                pattern={PHONE_PATTERN}
                title="10 to 15 digits (optional leading +)"
                value={doctorForm.phone}
                onChange={(e) =>
                  setDoctorForm({
                    ...doctorForm,
                    phone: sanitizePhoneInput(e.target.value),
                  })
                }
                placeholder="01711000000"
                className="w-full rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3.5 py-2 text-sm outline-none focus:border-[#0e4d45] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-[#161e1c]">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                required
                value={doctorForm.email}
                onChange={(e) =>
                  setDoctorForm({ ...doctorForm, email: e.target.value })
                }
                placeholder="doctor@hospital.com"
                className="w-full rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3.5 py-2 text-sm outline-none focus:border-[#0e4d45] focus:bg-white"
              />
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setDoctorModalOpen(false)}
              className="rounded-xl border border-[#e6e8e4] bg-white px-4 py-2 text-sm font-medium text-[#161e1c] hover:bg-[#f4f5f2]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingDoctor}
              className="rounded-xl bg-[#0e4d45] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0a3b35] disabled:opacity-60"
            >
              {savingDoctor
                ? 'Saving...'
                : editingDoctorId
                  ? 'Save Changes'
                  : 'Create Doctor'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(doctorToDelete)}
        onClose={() => setDoctorToDelete(null)}
        onConfirm={handleConfirmDeleteDoctor}
        title="Delete Doctor"
        message={
          doctorToDelete
            ? `Are you sure you want to delete ${doctorToDelete.name}? Doctors with assigned patients cannot be deleted until patients are reassigned.`
            : ''
        }
        loading={deletingDoctor}
        error={deleteDoctorError}
      />
    </AppShell>
  );
}

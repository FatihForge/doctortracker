'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Building2,
  Mail,
  Phone,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Stethoscope,
  Trash2,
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
import { PHONE_PATTERN, sanitizePhoneInput } from '@/lib/inputHelpers';
import {
  createDoctor,
  deleteDoctor,
  getDoctors,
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

  // Mobile Filter Sheet
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [mobileSearch, setMobileSearch] = useState('');
  const [mobileSpecialization, setMobileSpecialization] = useState('');
  const [mobileHospital, setMobileHospital] = useState('');

  // Create Doctor Modal
  const [doctorModalOpen, setDoctorModalOpen] = useState(false);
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

  function openMobileFilterSheet() {
    setMobileSearch(search);
    setMobileSpecialization(specialization);
    setMobileHospital(hospital);
    setMobileFilterOpen(true);
  }

  function handleMobileFilterApply({ startDate: nextStart, endDate: nextEnd }) {
    setSearch(mobileSearch);
    setSpecialization(mobileSpecialization);
    setHospital(mobileHospital);
    setStartDate(nextStart);
    setEndDate(nextEnd);
    setPage(1);
    fetchDoctors(1, {
      search: mobileSearch,
      specialization: mobileSpecialization,
      hospital: mobileHospital,
      startDate: nextStart,
      endDate: nextEnd,
    });
  }

  function handleResetFilters() {
    setSearch('');
    setSpecialization('');
    setHospital('');
    setStartDate('');
    setEndDate('');
    setMobileSearch('');
    setMobileSpecialization('');
    setMobileHospital('');
    setPage(1);
    fetchDoctors(1, {});
  }

  function openCreateDoctorModal() {
    setDoctorForm(INITIAL_DOCTOR_FORM);
    setDoctorFormError('');
    setDoctorModalOpen(true);
  }

  async function handleSaveDoctor(event) {
    event.preventDefault();
    setDoctorFormError('');
    setSavingDoctor(true);
    try {
      await createDoctor(doctorForm);
      setSuccessMsg('Doctor created successfully.');
      setPage(1);
      setDoctorModalOpen(false);
      setDoctorForm(INITIAL_DOCTOR_FORM);
      fetchDoctors(1, {
        search,
        specialization,
        hospital,
        startDate,
        endDate,
      });
    } catch (err) {
      setDoctorFormError(getErrorMessage(err, 'Failed to create doctor'));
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

  const activeFilterCount = [
    search.trim(),
    specialization.trim(),
    hospital.trim(),
    startDate || endDate,
  ].filter(Boolean).length;

  const hasActiveFilters = activeFilterCount > 0;

  return (
    <AppShell
      title="Doctors"
      sectionLabel="Patient care"
    >
      <div className="space-y-4 md:space-y-5">
        {/* Editorial Count Header + compact spacing */}
        <div className="flex items-start justify-between gap-2 sm:items-center">
          <div className="min-w-0 flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
            <h2 className="text-[22px] leading-tight tracking-tight text-[#0f1715] sm:text-[26px]">
              <span className="font-bold tabular-nums">
                {pagination?.total ?? doctors.length}
              </span>{' '}
              <span className="font-normal text-[#33443e]">doctors</span>
            </h2>
            <p className="hidden text-[12.5px] text-[#33443e] sm:block">
              One profile per practitioner with full patient roster.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <div className="md:hidden">
              <MobileFilterTrigger
                onClick={openMobileFilterSheet}
                activeCount={activeFilterCount}
                expanded={mobileFilterOpen}
                controlsId="doctors-mobile-filters"
              />
            </div>
            <button
              type="button"
              onClick={openCreateDoctorModal}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#09473e] px-3 text-[12.5px] font-semibold text-white shadow-[0_2px_4px_rgba(9,71,62,0.24)] transition hover:bg-[#06332c] sm:h-9 sm:rounded-[10px] sm:px-3.5 sm:text-[13px]"
            >
              <Plus className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">Add doctor</span>
              <span className="sm:hidden">Add</span>
            </button>
          </div>
        </div>

        <p className="text-[12px] text-[#33443e] sm:hidden">
          One profile per practitioner with full patient roster.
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
                fetchDoctors(1, {
                  search,
                  specialization,
                  hospital,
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
                  placeholder="Search doctor..."
                  className="h-8.5 w-full rounded-[10px] border border-[#cfd7d1] bg-white pl-8 pr-3 text-[12.5px] font-medium text-[#0f1715] placeholder:font-normal placeholder:text-[#4b5c55] shadow-[0_1px_2px_rgba(15,23,21,0.03)] outline-none transition focus:border-[#09473e]"
                />
              </div>

              <div className="relative min-w-0 sm:w-[125px] xl:w-[120px] 2xl:w-[145px]">
                <SlidersHorizontal className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#4b5c55]" />
                <input
                  type="text"
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                  placeholder="Specialty"
                  className="h-8.5 w-full rounded-[10px] border border-[#cfd7d1] bg-white pl-8 pr-2.5 text-[12.5px] font-medium text-[#0f1715] placeholder:font-normal placeholder:text-[#4b5c55] shadow-[0_1px_2px_rgba(15,23,21,0.03)] outline-none transition focus:border-[#09473e]"
                />
              </div>

              <div className="relative min-w-0 sm:w-[130px] xl:w-[125px] 2xl:w-[150px]">
                <Building2 className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#4b5c55]" />
                <input
                  type="text"
                  value={hospital}
                  onChange={(e) => setHospital(e.target.value)}
                  placeholder="Hospital"
                  className="h-8.5 w-full rounded-[10px] border border-[#cfd7d1] bg-white pl-8 pr-2.5 text-[12.5px] font-medium text-[#0f1715] placeholder:font-normal placeholder:text-[#4b5c55] shadow-[0_1px_2px_rgba(15,23,21,0.03)] outline-none transition focus:border-[#09473e]"
                />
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

        {/* Doctors Card Grid */}
        {loading ? (
          <div className="medicore-card rounded-[18px] p-10 text-center text-sm text-[#33443e]">
            Loading doctors...
          </div>
        ) : doctors.length === 0 ? (
          <div className="medicore-card rounded-[18px] p-10 text-center">
            <Stethoscope className="mx-auto h-8 w-8 text-[#4b5c55]" />
            <p className="mt-2 text-sm font-medium text-[#141c19]">
              No doctors found
            </p>
            <p className="mt-1 text-xs text-[#4b5c55]">
              Try adjusting your filters or add a new doctor.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
              {doctors.map((doc) => {
                const initials = doc.name
                  .replace(/^Prof\.?\s*/i, '')
                  .replace(/^Dr\.?\s*/i, '')
                  .split(' ')
                  .filter(Boolean)
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase();

                return (
                  <Link
                    key={doc._id}
                    href={`/doctors/${doc._id}`}
                    className="group medicore-card flex min-w-0 flex-col justify-between rounded-[18px] p-4 transition duration-200 hover:-translate-y-0.5 hover:border-[#0d5248]/45 hover:shadow-[0_12px_28px_-14px_rgba(13,82,72,0.28)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-5"
                  >
                    <div className="min-w-0">
                      <div className="flex items-start justify-between gap-2.5 sm:gap-3">
                        <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-3.5">
                          {doc.photo ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={doc.photo}
                              alt={doc.name}
                              className="h-12 w-12 shrink-0 rounded-2xl object-cover object-top ring-1 ring-black/5 transition duration-200 group-hover:ring-[#0d5248]/30 sm:h-14 sm:w-14"
                            />
                          ) : (
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#e9f3f0] text-sm font-semibold text-[#0d5248] sm:h-14 sm:w-14">
                              {initials || 'DR'}
                            </div>
                          )}

                          <div className="min-w-0 flex-1">
                            <h3 className="break-words text-[14.5px] font-semibold leading-snug text-[#141c19] transition group-hover:text-[#0d5248] sm:truncate sm:text-[15px]">
                              {doc.name}
                            </h3>
                            <span className="mt-1 inline-flex max-w-full items-center gap-1.5 rounded-full bg-[#e6f4ec] px-2.5 py-0.5 text-[11px] font-medium text-[#176e44] sm:text-[11.5px]">
                              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#176e44]" />
                              <span className="break-words sm:truncate">
                                {doc.specialization}
                              </span>
                            </span>
                          </div>
                        </div>

                        <ArrowUpRight className="h-4 w-4 shrink-0 text-[#4b5c55] transition duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0d5248]" />
                      </div>

                      <div className="mt-3.5 space-y-1.5 text-[12px] text-[#33443e] sm:mt-4 sm:text-[12.5px]">
                        <p className="flex min-w-0 items-start gap-2 sm:items-center">
                          <Building2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4b5c55] sm:mt-0" />
                          <span className="break-words sm:truncate">
                            {doc.hospital}
                          </span>
                        </p>
                        <p className="flex min-w-0 items-center gap-2 tabular-nums">
                          <Phone className="h-3.5 w-3.5 shrink-0 text-[#4b5c55]" />
                          <span className="break-all">{doc.phone}</span>
                        </p>
                        <p className="flex min-w-0 items-start gap-2 sm:items-center">
                          <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4b5c55] sm:mt-0" />
                          <span className="break-all sm:truncate">
                            {doc.email}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="mt-3.5 flex items-center justify-between border-t border-[#f0f2ed] pt-3 sm:mt-4 sm:pt-3.5">
                      <span className="text-[12px] font-medium text-[#4b5c55] transition group-hover:text-[#0d5248]">
                        View full profile
                      </span>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setDeleteDoctorError('');
                          setDoctorToDelete(doc);
                        }}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-red-200 bg-white text-red-600 transition hover:bg-red-50 sm:h-8 sm:w-8 sm:rounded-lg"
                        aria-label={`Delete ${doc.name}`}
                        title="Delete doctor"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </Link>
                );
              })}
            </div>

            <div className="medicore-card overflow-hidden rounded-[18px]">
              <Pagination
                pagination={pagination}
                onPageChange={(nextPage) => setPage(nextPage)}
              />
            </div>
          </div>
        )}
      </div>

      {/* Mobile Filter Bottom Sheet */}
      {mobileFilterOpen && (
        <MobileFilterSheet
          id="doctors-mobile-filters"
          open={mobileFilterOpen}
          onClose={() => setMobileFilterOpen(false)}
          title="Filter doctors"
          startDate={startDate}
          endDate={endDate}
          onApply={handleMobileFilterApply}
          onReset={handleResetFilters}
        >
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-[12px] font-semibold text-[#3f4d47]">
                Search doctor
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4b5c55]" />
                <input
                  type="text"
                  value={mobileSearch}
                  onChange={(e) => setMobileSearch(e.target.value)}
                  placeholder="Name, phone, email..."
                  className="h-10 w-full rounded-xl border border-[#cfd7d1] bg-[#f7faf8] pl-9 pr-3 text-[13px] text-[#0f1715] outline-none focus:border-[#09473e] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-semibold text-[#3f4d47]">
                Specialization
              </label>
              <div className="relative">
                <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4b5c55]" />
                <input
                  type="text"
                  value={mobileSpecialization}
                  onChange={(e) => setMobileSpecialization(e.target.value)}
                  placeholder="e.g. Cardiology, Neurology..."
                  className="h-10 w-full rounded-xl border border-[#cfd7d1] bg-[#f7faf8] pl-9 pr-3 text-[13px] text-[#0f1715] outline-none focus:border-[#09473e] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-semibold text-[#3f4d47]">
                Hospital
              </label>
              <div className="relative">
                <Building2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4b5c55]" />
                <input
                  type="text"
                  value={mobileHospital}
                  onChange={(e) => setMobileHospital(e.target.value)}
                  placeholder="Hospital name..."
                  className="h-10 w-full rounded-xl border border-[#cfd7d1] bg-[#f7faf8] pl-9 pr-3 text-[13px] text-[#0f1715] outline-none focus:border-[#09473e] focus:bg-white"
                />
              </div>
            </div>
          </div>
        </MobileFilterSheet>
      )}

      {/* Create Doctor Modal */}
      <Modal
        open={doctorModalOpen}
        onClose={() => setDoctorModalOpen(false)}
        title="Add New Doctor"
        subtitle="Register a practitioner in Doctor Tracker"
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
              className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-[#e6e8e4] bg-white px-4 py-2 text-sm font-medium text-[#161e1c] hover:bg-[#f4f5f2] sm:min-h-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingDoctor}
              className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-[#0e4d45] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0a3b35] disabled:opacity-60 sm:min-h-0"
            >
              {savingDoctor ? 'Saving...' : 'Create Doctor'}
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

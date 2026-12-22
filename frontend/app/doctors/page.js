'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Building2,
  Eye,
  Mail,
  Phone,
  Plus,
  Search,
  Stethoscope,
  Trash2,
  UserPlus,
} from 'lucide-react';
import AppShell from '@/components/AppShell';
import ConfirmDialog from '@/components/ConfirmDialog';
import Modal from '@/components/Modal';
import Pagination from '@/components/Pagination';
import { getErrorMessage } from '@/lib/api';
import {
  addPatientToDoctor,
  createDoctor,
  deleteDoctor,
  deletePatientFromDoctor,
  getDoctorById,
  getDoctorPatients,
  getDoctors,
} from '@/services/doctorService';

const INITIAL_DOCTOR_FORM = {
  name: '',
  specialization: '',
  hospital: '',
  phone: '',
  email: '',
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

  // Create Doctor Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [doctorForm, setDoctorForm] = useState(INITIAL_DOCTOR_FORM);
  const [creatingDoctor, setCreatingDoctor] = useState(false);
  const [createError, setCreateError] = useState('');

  // Doctor Details & Patients Modal
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [doctorPatients, setDoctorPatients] = useState([]);
  const [patientsPagination, setPatientsPagination] = useState(null);
  const [patientsPage, setPatientsPage] = useState(1);
  const [loadingPatients, setLoadingPatients] = useState(false);
  const [patientForm, setPatientForm] = useState({ name: '', condition: '' });
  const [addingPatient, setAddingPatient] = useState(false);
  const [patientError, setPatientError] = useState('');

  // Delete Doctor Confirm
  const [doctorToDelete, setDoctorToDelete] = useState(null);
  const [deletingDoctor, setDeletingDoctor] = useState(false);
  const [deleteDoctorError, setDeleteDoctorError] = useState('');

  // Delete Patient from Doctor Confirm
  const [patientToDelete, setPatientToDelete] = useState(null);
  const [deletingPatient, setDeletingPatient] = useState(false);
  const [deletePatientError, setDeletePatientError] = useState('');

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

  async function handleCreateDoctor(event) {
    event.preventDefault();
    setCreateError('');
    setCreatingDoctor(true);
    try {
      await createDoctor(doctorForm);
      setCreateOpen(false);
      setDoctorForm(INITIAL_DOCTOR_FORM);
      setSuccessMsg('Doctor created successfully.');
      setPage(1);
      fetchDoctors(1, { search, specialization, hospital, startDate, endDate });
    } catch (err) {
      setCreateError(getErrorMessage(err, 'Failed to create doctor'));
    } finally {
      setCreatingDoctor(false);
    }
  }

  const loadDoctorPatients = useCallback(async (doctorId, targetPage = 1) => {
    setLoadingPatients(true);
    setPatientError('');
    try {
      const data = await getDoctorPatients(doctorId, {
        page: targetPage,
        limit: 5,
      });
      setDoctorPatients(data.patients || []);
      setPatientsPagination(data.pagination || null);
    } catch (err) {
      setPatientError(getErrorMessage(err, 'Failed to load patients'));
    } finally {
      setLoadingPatients(false);
    }
  }, []);

  async function openDoctorDetails(doctor) {
    setSelectedDoctor(doctor);
    setDetailsOpen(true);
    setPatientsPage(1);
    setPatientForm({ name: '', condition: '' });
    setPatientError('');
    try {
      const fresh = await getDoctorById(doctor._id);
      if (fresh?.doctor) setSelectedDoctor(fresh.doctor);
    } catch {
      // Keep row data if detail refresh fails
    }
    loadDoctorPatients(doctor._id, 1);
  }

  async function handleAddPatient(event) {
    event.preventDefault();
    if (!selectedDoctor) return;
    setPatientError('');
    setAddingPatient(true);
    try {
      await addPatientToDoctor(selectedDoctor._id, patientForm);
      setPatientForm({ name: '', condition: '' });
      setPatientsPage(1);
      await loadDoctorPatients(selectedDoctor._id, 1);
    } catch (err) {
      setPatientError(getErrorMessage(err, 'Failed to add patient'));
    } finally {
      setAddingPatient(false);
    }
  }

  async function handleConfirmDeletePatient() {
    if (!selectedDoctor || !patientToDelete) return;
    setDeletingPatient(true);
    setDeletePatientError('');
    try {
      await deletePatientFromDoctor(selectedDoctor._id, patientToDelete._id);
      setPatientToDelete(null);
      await loadDoctorPatients(selectedDoctor._id, patientsPage);
    } catch (err) {
      setDeletePatientError(getErrorMessage(err, 'Failed to delete patient'));
    } finally {
      setDeletingPatient(false);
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
      subtitle="Manage practitioners and their assigned patients"
      actions={
        <button
          type="button"
          onClick={() => {
            setCreateError('');
            setDoctorForm(INITIAL_DOCTOR_FORM);
            setCreateOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0e4d45] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0a3b35]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Doctor</span>
        </button>
      }
    >
      <div className="space-y-5">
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

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:max-w-md">
            <div>
              <label
                htmlFor="doc-start-date"
                className="mb-1 block text-xs font-medium text-[#5c6864]"
              >
                From Date
              </label>
              <input
                id="doc-start-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3 py-1.5 text-sm text-[#161e1c] outline-none focus:border-[#0e4d45] focus:bg-white"
              />
            </div>
            <div>
              <label
                htmlFor="doc-end-date"
                className="mb-1 block text-xs font-medium text-[#5c6864]"
              >
                To Date
              </label>
              <input
                id="doc-end-date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3 py-1.5 text-sm text-[#161e1c] outline-none focus:border-[#0e4d45] focus:bg-white"
              />
            </div>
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
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#e6e8e4] bg-[#f7f8f6] text-xs font-semibold text-[#5c6864] uppercase">
                    <tr>
                      <th className="px-5 py-3.5">Doctor</th>
                      <th className="px-5 py-3.5">Specialization</th>
                      <th className="px-5 py-3.5">Hospital</th>
                      <th className="px-5 py-3.5">Contact</th>
                      <th className="px-5 py-3.5">Added</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e6e8e4]">
                    {doctors.map((doc) => (
                      <tr key={doc._id} className="hover:bg-[#f7f8f6]/70">
                        <td className="px-5 py-4 font-medium text-[#161e1c]">
                          {doc.name}
                        </td>
                        <td className="px-5 py-4">
                          <span className="inline-flex rounded-full bg-[#e8f4f0] px-2.5 py-0.5 text-xs font-medium text-[#0e4d45]">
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
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openDoctorDetails(doc)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[#e6e8e4] bg-white px-2.5 py-1.5 text-xs font-medium text-[#161e1c] transition hover:bg-[#f4f5f2]"
                            >
                              <Eye className="h-3.5 w-3.5 text-[#0e4d45]" />
                              Patients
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
                      <div>
                        <p className="font-semibold text-[#161e1c]">
                          {doc.name}
                        </p>
                        <span className="mt-1 inline-flex rounded-full bg-[#e8f4f0] px-2.5 py-0.5 text-xs font-medium text-[#0e4d45]">
                          {doc.specialization}
                        </span>
                      </div>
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
                      <button
                        type="button"
                        onClick={() => openDoctorDetails(doc)}
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#e6e8e4] bg-white px-3 py-2 text-xs font-medium text-[#161e1c]"
                      >
                        <Eye className="h-3.5 w-3.5 text-[#0e4d45]" />
                        View Patients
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

      {/* Create Doctor Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Add New Doctor"
        subtitle="Register a practitioner in Doctor Tracker"
      >
        <form onSubmit={handleCreateDoctor} className="space-y-4">
          {createError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {createError}
            </div>
          )}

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
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-[#161e1c]">
                Phone <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={doctorForm.phone}
                onChange={(e) =>
                  setDoctorForm({ ...doctorForm, phone: e.target.value })
                }
                placeholder="+8801711000000"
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
              onClick={() => setCreateOpen(false)}
              className="rounded-xl border border-[#e6e8e4] bg-white px-4 py-2 text-sm font-medium text-[#161e1c] hover:bg-[#f4f5f2]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creatingDoctor}
              className="rounded-xl bg-[#0e4d45] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0a3b35] disabled:opacity-60"
            >
              {creatingDoctor ? 'Saving...' : 'Create Doctor'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Doctor Details & Patients Modal */}
      <Modal
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        title={selectedDoctor ? selectedDoctor.name : 'Doctor Details'}
        subtitle={
          selectedDoctor
            ? `${selectedDoctor.specialization} • ${selectedDoctor.hospital}`
            : ''
        }
        maxWidth="max-w-2xl"
      >
        {selectedDoctor && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-2 rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] p-3.5 text-xs text-[#5c6864] sm:grid-cols-2">
              <p className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-[#0e4d45]" />
                {selectedDoctor.phone}
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-[#0e4d45]" />
                {selectedDoctor.email}
              </p>
            </div>

            {/* Add Patient Under Doctor Form */}
            <form
              onSubmit={handleAddPatient}
              className="rounded-xl border border-[#e6e8e4] p-4"
            >
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#161e1c]">
                <UserPlus className="h-4 w-4 text-[#0e4d45]" />
                Add Patient Under {selectedDoctor.name}
              </h3>

              {patientError && (
                <div className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {patientError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  required
                  value={patientForm.name}
                  onChange={(e) =>
                    setPatientForm({ ...patientForm, name: e.target.value })
                  }
                  placeholder="Patient name *"
                  className="rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3 py-2 text-sm outline-none focus:border-[#0e4d45] focus:bg-white"
                />
                <input
                  type="text"
                  required
                  value={patientForm.condition}
                  onChange={(e) =>
                    setPatientForm({
                      ...patientForm,
                      condition: e.target.value,
                    })
                  }
                  placeholder="Condition *"
                  className="rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3 py-2 text-sm outline-none focus:border-[#0e4d45] focus:bg-white"
                />
                <button
                  type="submit"
                  disabled={addingPatient}
                  className="rounded-xl bg-[#0e4d45] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0a3b35] disabled:opacity-60"
                >
                  {addingPatient ? 'Adding...' : 'Add Patient'}
                </button>
              </div>
            </form>

            {/* Doctor's Patients List */}
            <div className="overflow-hidden rounded-xl border border-[#e6e8e4]">
              <div className="border-b border-[#e6e8e4] bg-[#f7f8f6] px-4 py-2.5 text-xs font-semibold text-[#5c6864] uppercase">
                Assigned Patients
              </div>

              {loadingPatients ? (
                <div className="p-6 text-center text-sm text-[#5c6864]">
                  Loading patients...
                </div>
              ) : doctorPatients.length === 0 ? (
                <div className="p-6 text-center text-sm text-[#5c6864]">
                  No patients assigned to this doctor yet.
                </div>
              ) : (
                <div className="divide-y divide-[#e6e8e4]">
                  {doctorPatients.map((pat) => (
                    <div
                      key={pat._id}
                      className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
                    >
                      <div>
                        <p className="font-medium text-[#161e1c]">{pat.name}</p>
                        <p className="text-xs text-[#5c6864]">
                          Condition: {pat.condition}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setDeletePatientError('');
                          setPatientToDelete(pat);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 text-xs font-medium text-red-600 transition hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <Pagination
                pagination={patientsPagination}
                onPageChange={(nextPage) => {
                  setPatientsPage(nextPage);
                  loadDoctorPatients(selectedDoctor._id, nextPage);
                }}
              />
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Doctor Confirmation */}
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

      {/* Delete Patient from Doctor Confirmation */}
      <ConfirmDialog
        open={Boolean(patientToDelete)}
        onClose={() => setPatientToDelete(null)}
        onConfirm={handleConfirmDeletePatient}
        title="Remove Patient"
        message={
          patientToDelete
            ? `Delete patient "${patientToDelete.name}" from ${selectedDoctor?.name}'s list?`
            : ''
        }
        loading={deletingPatient}
        error={deletePatientError}
      />
    </AppShell>
  );
}

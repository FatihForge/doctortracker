'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Building2,
  Calendar,
  Mail,
  Pencil,
  Phone,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import AppShell from '@/components/AppShell';
import ConfirmDialog from '@/components/ConfirmDialog';
import ImageUpload from '@/components/ImageUpload';
import Pagination from '@/components/Pagination';
import { getErrorMessage } from '@/lib/api';
import {
  getDateBounds,
  PHONE_PATTERN,
  sanitizePhoneInput,
} from '@/lib/inputHelpers';
import {
  addPatientToDoctor,
  deleteDoctor,
  deletePatientFromDoctor,
  getDoctorById,
  getDoctorPatients,
  updateDoctor,
} from '@/services/doctorService';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const GENDERS = ['Male', 'Female', 'Other'];

const INITIAL_PATIENT_FORM = {
  name: '',
  condition: '',
  phone: '',
  address: '',
  age: '',
  gender: '',
  bloodGroup: '',
  email: '',
  photo: '',
  visitDate: '',
};

function DoctorProfileContent() {
  const { id } = useParams();
  const router = useRouter();
  const { todayStr, oneMonthAheadStr } = getDateBounds();

  const [doctor, setDoctor] = useState(null);
  const [loadingDoctor, setLoadingDoctor] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Assigned patients
  const [patients, setPatients] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [patientsPage, setPatientsPage] = useState(1);
  const [loadingPatients, setLoadingPatients] = useState(true);

  // Add patient form
  const [patientForm, setPatientForm] = useState(INITIAL_PATIENT_FORM);
  const [addingPatient, setAddingPatient] = useState(false);
  const [addPatientError, setAddPatientError] = useState('');

  // Inline Edit doctor state
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    specialization: '',
    hospital: '',
    phone: '',
    email: '',
    photo: '',
  });
  const [savingDoctor, setSavingDoctor] = useState(false);
  const [editError, setEditError] = useState('');

  // Delete doctor confirm
  const [deleteDoctorOpen, setDeleteDoctorOpen] = useState(false);
  const [deletingDoctor, setDeletingDoctor] = useState(false);
  const [deleteDoctorError, setDeleteDoctorError] = useState('');

  // Delete patient confirm
  const [patientToDelete, setPatientToDelete] = useState(null);
  const [deletingPatient, setDeletingPatient] = useState(false);
  const [deletePatientError, setDeletePatientError] = useState('');

  const loadPatients = useCallback(
    async (targetPage = 1) => {
      if (!id) return;
      setLoadingPatients(true);
      try {
        const data = await getDoctorPatients(id, {
          page: targetPage,
          limit: 10,
        });
        setPatients(data.patients || []);
        setPagination(data.pagination || null);
      } catch (err) {
        setError(getErrorMessage(err, 'Failed to load assigned patients'));
      } finally {
        setLoadingPatients(false);
      }
    },
    [id]
  );

  useEffect(() => {
    if (!id) return;
    let active = true;

    async function load() {
      try {
        const [docRes, patRes] = await Promise.all([
          getDoctorById(id),
          getDoctorPatients(id, { page: 1, limit: 10 }),
        ]);
        if (active) {
          setDoctor(docRes.doctor);
          setPatients(patRes.patients || []);
          setPagination(patRes.pagination || null);
        }
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err, 'Failed to load doctor profile'));
        }
      } finally {
        if (active) {
          setLoadingDoctor(false);
          setLoadingPatients(false);
        }
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [id]);

  function startEditing() {
    if (!doctor) return;
    setEditForm({
      name: doctor.name || '',
      specialization: doctor.specialization || '',
      hospital: doctor.hospital || '',
      phone: doctor.phone || '',
      email: doctor.email || '',
      photo: doctor.photo || '',
    });
    setEditError('');
    setIsEditing(true);
  }

  function cancelEditing() {
    setEditError('');
    setIsEditing(false);
  }

  async function handleSaveDoctor(event) {
    event.preventDefault();
    setSavingDoctor(true);
    setEditError('');
    try {
      const data = await updateDoctor(id, editForm);
      setDoctor(data.doctor);
      setIsEditing(false);
      setSuccessMsg('Doctor profile updated successfully.');
    } catch (err) {
      setEditError(getErrorMessage(err, 'Failed to update doctor'));
    } finally {
      setSavingDoctor(false);
    }
  }

  async function handleConfirmDeleteDoctor() {
    setDeletingDoctor(true);
    setDeleteDoctorError('');
    try {
      await deleteDoctor(id);
      router.replace('/doctors');
    } catch (err) {
      setDeleteDoctorError(getErrorMessage(err, 'Failed to delete doctor'));
    } finally {
      setDeletingDoctor(false);
    }
  }

  async function handleAddPatient(event) {
    event.preventDefault();
    setAddPatientError('');
    setAddingPatient(true);
    try {
      await addPatientToDoctor(id, {
        ...patientForm,
        age: Number(patientForm.age),
      });
      setPatientForm(INITIAL_PATIENT_FORM);
      setPatientsPage(1);
      setSuccessMsg('Patient added successfully.');
      await loadPatients(1);
    } catch (err) {
      setAddPatientError(getErrorMessage(err, 'Failed to add patient'));
    } finally {
      setAddingPatient(false);
    }
  }

  async function handleConfirmDeletePatient() {
    if (!patientToDelete) return;
    setDeletingPatient(true);
    setDeletePatientError('');
    try {
      await deletePatientFromDoctor(id, patientToDelete._id);
      setPatientToDelete(null);
      setSuccessMsg('Patient removed from doctor.');
      await loadPatients(patientsPage);
    } catch (err) {
      setDeletePatientError(getErrorMessage(err, 'Failed to remove patient'));
    } finally {
      setDeletingPatient(false);
    }
  }

  const initials = (doctor?.name || 'DR')
    .replace(/^Dr\.?\s*/i, '')
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <AppShell
      title={doctor ? doctor.name : 'Doctor Profile'}
      subtitle={
        doctor
          ? `${doctor.specialization} • ${doctor.hospital}`
          : 'Practitioner details and assigned patients'
      }
      actions={
        <Link
          href="/doctors"
          className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#e6e8e4] bg-white px-2.5 text-[12.5px] font-medium text-[#161e1c] transition hover:bg-[#f4f5f2] sm:h-auto sm:gap-2 sm:px-3.5 sm:py-2 sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" />
          <span className="hidden sm:inline">All Doctors</span>
          <span className="sm:hidden">Doctors</span>
        </Link>
      }
    >
      <div className="space-y-4 md:space-y-5">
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

        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loadingDoctor ? (
          <div className="rounded-2xl border border-[#e6e8e4] bg-white p-10 text-center text-sm text-[#33443e]">
            Loading doctor profile...
          </div>
        ) : !doctor ? (
          <div className="rounded-2xl border border-[#e6e8e4] bg-white p-10 text-center">
            <p className="text-sm font-medium text-[#161e1c]">
              Doctor not found
            </p>
            <Link
              href="/doctors"
              className="mt-3 inline-flex rounded-xl bg-[#0e4d45] px-4 py-2 text-sm font-medium text-white"
            >
              Back to Doctors
            </Link>
          </div>
        ) : (
          <>
            {/* Doctor Full Profile Card (with inline Edit mode — no popup) */}
            <section className="medicore-card min-w-0 rounded-[18px] p-4 sm:p-6">
              {isEditing ? (
                <form onSubmit={handleSaveDoctor} className="space-y-5">
                  <div className="flex flex-col justify-between gap-3 border-b border-[#ecefe9] pb-4 sm:flex-row sm:items-center">
                    <div>
                      <h2 className="text-lg font-semibold text-[#141c19]">
                        Edit Doctor Details
                      </h2>
                      <p className="text-xs text-[#4b5c55]">
                        Update fields below and click Save changes
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={cancelEditing}
                        disabled={savingDoctor}
                        className="rounded-xl border border-[#e5e8e2] bg-white px-4 py-2 text-sm font-medium text-[#141c19] transition hover:bg-[#f4f5f1] disabled:opacity-60"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={savingDoctor}
                        className="rounded-xl bg-[#0d5248] px-4 py-2 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(13,82,72,0.2)] transition hover:bg-[#093e36] disabled:opacity-60"
                      >
                        {savingDoctor ? 'Saving...' : 'Save changes'}
                      </button>
                    </div>
                  </div>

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
                    fallbackText={editForm.name || 'DR'}
                    label="Doctor Photo (optional)"
                  />

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#33443e]">
                        Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={editForm.name}
                        onChange={(e) =>
                          setEditForm({ ...editForm, name: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#e5e8e2] bg-[#f8f9f6] px-3.5 py-2 text-sm text-[#141c19] outline-none focus:border-[#0d5248] focus:bg-white"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#33443e]">
                        Specialization <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={editForm.specialization}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            specialization: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-[#e5e8e2] bg-[#f8f9f6] px-3.5 py-2 text-sm text-[#141c19] outline-none focus:border-[#0d5248] focus:bg-white"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#33443e]">
                        Hospital <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={editForm.hospital}
                        onChange={(e) =>
                          setEditForm({ ...editForm, hospital: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#e5e8e2] bg-[#f8f9f6] px-3.5 py-2 text-sm text-[#141c19] outline-none focus:border-[#0d5248] focus:bg-white"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#33443e]">
                        Phone <span className="text-red-500">*</span>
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
                        className="w-full rounded-xl border border-[#e5e8e2] bg-[#f8f9f6] px-3.5 py-2 text-sm text-[#141c19] outline-none focus:border-[#0d5248] focus:bg-white"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-medium text-[#33443e]">
                        Email <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        value={editForm.email}
                        onChange={(e) =>
                          setEditForm({ ...editForm, email: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#e5e8e2] bg-[#f8f9f6] px-3.5 py-2 text-sm text-[#141c19] outline-none focus:border-[#0d5248] focus:bg-white"
                      />
                    </div>
                  </div>
                </form>
              ) : (
                <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:items-start sm:gap-5 sm:text-left">
                  <div className="flex min-w-0 flex-col items-center gap-3.5 sm:flex-row sm:items-center sm:gap-4">
                    {doctor.photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={doctor.photo}
                        alt={doctor.name}
                        className="h-20 w-20 shrink-0 rounded-2xl border border-[#e5e8e2] object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-[#0d5248] text-2xl font-semibold text-white">
                        {initials}
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start sm:gap-2.5">
                        <h2 className="break-words text-lg font-semibold text-[#141c19] sm:text-xl">
                          {doctor.name}
                        </h2>
                        <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-[#e6f4ec] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#176e44] sm:px-3 sm:text-xs">
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#176e44]" />
                          <span className="break-words">{doctor.specialization}</span>
                        </span>
                      </div>

                      <div className="mt-2.5 grid grid-cols-1 gap-1.5 text-[13px] text-[#33443e] sm:grid-cols-2 sm:gap-2 sm:text-sm">
                        <p className="flex min-w-0 items-center justify-center gap-2 sm:justify-start">
                          <Building2 className="h-4 w-4 shrink-0 text-[#0d5248]" />
                          <span className="break-words">{doctor.hospital}</span>
                        </p>
                        <p className="flex min-w-0 items-center justify-center gap-2 tabular-nums sm:justify-start">
                          <Phone className="h-4 w-4 shrink-0 text-[#0d5248]" />
                          <span className="break-all">{doctor.phone}</span>
                        </p>
                        <p className="flex min-w-0 items-center justify-center gap-2 sm:justify-start">
                          <Mail className="h-4 w-4 shrink-0 text-[#0d5248]" />
                          <span className="break-all">{doctor.email}</span>
                        </p>
                        <p className="flex min-w-0 items-center justify-center gap-2 sm:justify-start">
                          <Calendar className="h-4 w-4 shrink-0 text-[#0d5248]" />
                          <span>Joined {new Date(doctor.createdAt).toLocaleDateString()}</span>
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 justify-center gap-2 sm:justify-start">
                    <button
                      type="button"
                      onClick={startEditing}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#e5e8e2] bg-white px-3.5 py-2 text-[13px] font-medium text-[#141c19] transition hover:bg-[#f4f5f1] sm:min-h-0 sm:text-sm"
                    >
                      <Pencil className="h-4 w-4 text-[#0d5248]" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDeleteDoctorError('');
                        setDeleteDoctorOpen(true);
                      }}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 py-2 text-[13px] font-medium text-red-600 transition hover:bg-red-50 sm:min-h-0 sm:text-sm"
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </section>

            {/* Add Patient Under Doctor */}
            <section className="rounded-2xl border border-[#e6e8e4] bg-white p-4 sm:p-6">
              <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-[#161e1c]">
                <UserPlus className="h-5 w-5 text-[#0e4d45]" />
                Add Patient Under {doctor.name}
              </h3>

              {addPatientError && (
                <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                  {addPatientError}
                </div>
              )}

              <form onSubmit={handleAddPatient} className="space-y-4">
                <ImageUpload
                  value={patientForm.photo}
                  onChange={(url) =>
                    setPatientForm((prev) => ({ ...prev, photo: url }))
                  }
                  fallbackText={patientForm.name || 'PT'}
                  label="Patient Photo (optional)"
                />

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <input
                    type="text"
                    required
                    value={patientForm.name}
                    onChange={(e) =>
                      setPatientForm({ ...patientForm, name: e.target.value })
                    }
                    placeholder="Patient name *"
                    className="rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3.5 py-2 text-sm outline-none focus:border-[#0e4d45] focus:bg-white"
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
                    className="rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3.5 py-2 text-sm outline-none focus:border-[#0e4d45] focus:bg-white"
                  />
                  <input
                    type="tel"
                    inputMode="numeric"
                    required
                    maxLength={16}
                    pattern={PHONE_PATTERN}
                    title="10 to 15 digits (optional leading +)"
                    value={patientForm.phone}
                    onChange={(e) =>
                      setPatientForm({
                        ...patientForm,
                        phone: sanitizePhoneInput(e.target.value),
                      })
                    }
                    placeholder="Mobile number *"
                    className="rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3.5 py-2 text-sm outline-none focus:border-[#0e4d45] focus:bg-white"
                  />
                  <input
                    type="number"
                    required
                    min={0}
                    max={150}
                    value={patientForm.age}
                    onChange={(e) =>
                      setPatientForm({ ...patientForm, age: e.target.value })
                    }
                    placeholder="Age *"
                    className="rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3.5 py-2 text-sm outline-none focus:border-[#0e4d45] focus:bg-white"
                  />
                  <select
                    value={patientForm.gender}
                    onChange={(e) =>
                      setPatientForm({
                        ...patientForm,
                        gender: e.target.value,
                      })
                    }
                    className="rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3.5 py-2 text-sm outline-none focus:border-[#0e4d45] focus:bg-white"
                  >
                    <option value="">Gender (optional)</option>
                    {GENDERS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                  <select
                    value={patientForm.bloodGroup}
                    onChange={(e) =>
                      setPatientForm({
                        ...patientForm,
                        bloodGroup: e.target.value,
                      })
                    }
                    className="rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3.5 py-2 text-sm outline-none focus:border-[#0e4d45] focus:bg-white"
                  >
                    <option value="">Blood group (optional)</option>
                    {BLOOD_GROUPS.map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                  <input
                    type="email"
                    value={patientForm.email}
                    onChange={(e) =>
                      setPatientForm({ ...patientForm, email: e.target.value })
                    }
                    placeholder="Email (optional)"
                    className="rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3.5 py-2 text-sm outline-none focus:border-[#0e4d45] focus:bg-white"
                  />
                  <input
                    type="text"
                    required
                    value={patientForm.address}
                    onChange={(e) =>
                      setPatientForm({
                        ...patientForm,
                        address: e.target.value,
                      })
                    }
                    placeholder="Address *"
                    className="rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3.5 py-2 text-sm outline-none focus:border-[#0e4d45] focus:bg-white sm:col-span-2"
                  />
                  <div>
                    <input
                      type="date"
                      min={todayStr}
                      max={oneMonthAheadStr}
                      value={patientForm.visitDate}
                      onChange={(e) =>
                        setPatientForm({
                          ...patientForm,
                          visitDate: e.target.value,
                        })
                      }
                      title="Visit date (today up to 1 month ahead)"
                      className="w-full rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3.5 py-2 text-sm outline-none focus:border-[#0e4d45] focus:bg-white"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={addingPatient}
                    className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-[#0e4d45] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#0a3b35] disabled:opacity-60 sm:min-h-0"
                  >
                    {addingPatient ? 'Adding...' : 'Add Patient'}
                  </button>
                </div>
              </form>
            </section>

            {/* Assigned Patients List */}
            <section className="overflow-hidden rounded-2xl border border-[#e6e8e4] bg-white">
              <div className="flex items-center justify-between border-b border-[#e6e8e4] px-4 py-3.5 sm:px-6 sm:py-4">
                <h3 className="flex items-center gap-2 text-[15px] font-semibold text-[#161e1c] sm:text-base">
                  <Users className="h-4 w-4 shrink-0 text-[#0e4d45] sm:h-5 sm:w-5" />
                  <span>Assigned Patients ({pagination?.total ?? patients.length})</span>
                </h3>
              </div>

              {loadingPatients ? (
                <div className="p-8 text-center text-sm text-[#33443e]">
                  Loading patients...
                </div>
              ) : patients.length === 0 ? (
                <div className="p-8 text-center text-sm text-[#33443e]">
                  No patients assigned to this doctor yet.
                </div>
              ) : (
                <div className="divide-y divide-[#e6e8e4]">
                  {patients.map((pat) => (
                    <div
                      key={pat._id}
                      className="flex flex-col justify-between gap-2.5 px-4 py-3.5 sm:flex-row sm:items-center sm:gap-3 sm:px-6 sm:py-4"
                    >
                      <Link
                        href={`/patients/${pat._id}`}
                        className="group flex min-w-0 flex-1 items-start gap-3 sm:items-center sm:gap-3.5"
                      >
                        {pat.photo ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={pat.photo}
                            alt={pat.name}
                            className="h-10 w-10 shrink-0 rounded-full border border-[#e6e8e4] object-cover object-top sm:h-11 sm:w-11"
                          />
                        ) : (
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e8f4f0] text-xs font-semibold text-[#0e4d45] sm:h-11 sm:w-11">
                            {pat.name.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="break-words text-[14px] font-semibold text-[#161e1c] group-hover:text-[#0e4d45] group-hover:underline sm:text-[15px]">
                            {pat.name}
                            {pat.age !== undefined && (
                              <span className="ml-1.5 text-xs font-normal text-[#33443e]">
                                ({pat.age} yrs
                                {pat.bloodGroup ? ` • ${pat.bloodGroup}` : ''})
                              </span>
                            )}
                          </p>
                          <p className="break-words text-[12px] text-[#33443e]">
                            {pat.condition} • {pat.phone} • {pat.address}
                          </p>
                        </div>
                      </Link>

                      <div className="flex shrink-0 items-center gap-2">
                        <Link
                          href={`/patients/${pat._id}`}
                          className="inline-flex min-h-[38px] items-center justify-center rounded-xl border border-[#e6e8e4] bg-white px-3 py-1.5 text-xs font-medium text-[#161e1c] hover:bg-[#f4f5f2] sm:min-h-0"
                        >
                          View Details
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            setDeletePatientError('');
                            setPatientToDelete(pat);
                          }}
                          className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-xl border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 sm:min-h-0"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <Pagination
                pagination={pagination}
                onPageChange={(nextPage) => {
                  setPatientsPage(nextPage);
                  loadPatients(nextPage);
                }}
              />
            </section>
          </>
        )}
      </div>

      <ConfirmDialog
        open={deleteDoctorOpen}
        onClose={() => setDeleteDoctorOpen(false)}
        onConfirm={handleConfirmDeleteDoctor}
        title="Delete Doctor"
        message={`Are you sure you want to delete ${doctor?.name}? Doctors with assigned patients cannot be deleted until patients are reassigned.`}
        loading={deletingDoctor}
        error={deleteDoctorError}
      />

      <ConfirmDialog
        open={Boolean(patientToDelete)}
        onClose={() => setPatientToDelete(null)}
        onConfirm={handleConfirmDeletePatient}
        title="Remove Patient"
        message={
          patientToDelete
            ? `Delete patient "${patientToDelete.name}" from ${doctor?.name}'s list?`
            : ''
        }
        loading={deletingPatient}
        error={deletePatientError}
      />
    </AppShell>
  );
}

export default function DoctorProfilePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f7f8f6]" />}>
      <DoctorProfileContent />
    </Suspense>
  );
}

'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRightLeft,
  Building2,
  Calendar,
  Droplets,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Stethoscope,
  Trash2,
} from 'lucide-react';
import AppShell from '@/components/AppShell';
import ConfirmDialog from '@/components/ConfirmDialog';
import ImageUpload from '@/components/ImageUpload';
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
  getPatientById,
  reassignPatientDoctor,
  updatePatient,
} from '@/services/patientService';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const GENDERS = ['Male', 'Female', 'Other'];

function PatientProfileContent() {
  const { id } = useParams();
  const router = useRouter();
  const { todayStr, oneMonthAheadStr } = getDateBounds();

  const [patient, setPatient] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Inline Edit patient state
  const [isEditing, setIsEditing] = useState(false);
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

  // Reassign doctor
  const [newDoctorId, setNewDoctorId] = useState('');
  const [reassigning, setReassigning] = useState(false);

  // Delete confirm
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    if (!id) return;
    let active = true;

    async function load() {
      try {
        const [patRes, docRes] = await Promise.all([
          getPatientById(id),
          getDoctors({ page: 1, limit: 100 }),
        ]);
        if (active) {
          setPatient(patRes.patient);
          setNewDoctorId(patRes.patient?.doctorId?._id || '');
          setDoctors(docRes.doctors || []);
        }
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err, 'Failed to load patient profile'));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [id]);

  function startEditing() {
    if (!patient) return;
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
    setIsEditing(true);
  }

  async function handleSaveEdit(event) {
    event.preventDefault();
    setSavingEdit(true);
    setEditError('');
    try {
      const data = await updatePatient(id, {
        ...editForm,
        age: Number(editForm.age),
      });
      setPatient(data.patient);
      setNewDoctorId(data.patient?.doctorId?._id || '');
      setIsEditing(false);
      setSuccessMsg('Patient details updated successfully.');
    } catch (err) {
      setEditError(getErrorMessage(err, 'Failed to update patient'));
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleReassign(event) {
    event.preventDefault();
    if (!newDoctorId) return;
    setReassigning(true);
    setError('');
    setSuccessMsg('');
    try {
      await reassignPatientDoctor(id, newDoctorId);
      const [fresh, docsRes] = await Promise.all([
        getPatientById(id),
        getDoctors({ page: 1, limit: 100 }),
      ]);
      setPatient(fresh.patient);
      setDoctors(docsRes.doctors || []);
      setSuccessMsg('Patient reassigned to new doctor.');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to reassign doctor'));
    } finally {
      setReassigning(false);
    }
  }

  async function handleConfirmDelete() {
    setDeleting(true);
    setDeleteError('');
    try {
      await deletePatient(id);
      router.replace('/patients');
    } catch (err) {
      setDeleteError(getErrorMessage(err, 'Failed to delete patient'));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <AppShell
      title={patient ? patient.name : 'Patient Profile'}
      subtitle={
        patient
          ? `Condition: ${patient.condition}`
          : 'Full patient record and assigned doctor'
      }
      actions={
        <Link
          href="/patients"
          className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#e6e8e4] bg-white px-2.5 text-[12.5px] font-medium text-[#161e1c] transition hover:bg-[#f4f5f2] sm:h-auto sm:gap-2 sm:px-3.5 sm:py-2 sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" />
          <span className="hidden sm:inline">All Patients</span>
          <span className="sm:hidden">Patients</span>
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

        {loading ? (
          <div className="rounded-2xl border border-[#e6e8e4] bg-white p-10 text-center text-sm text-[#33443e]">
            Loading patient profile...
          </div>
        ) : !patient ? (
          <div className="rounded-2xl border border-[#e6e8e4] bg-white p-10 text-center">
            <p className="text-sm font-medium text-[#161e1c]">
              Patient not found
            </p>
            <Link
              href="/patients"
              className="mt-3 inline-flex rounded-xl bg-[#0e4d45] px-4 py-2 text-sm font-medium text-white"
            >
              Back to Patients
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-5">
            {/* Patient Details Card (with inline Edit mode — no popup) */}
            <section className="medicore-card min-w-0 rounded-[18px] p-4 sm:p-6 lg:col-span-2">
              {isEditing ? (
                <form onSubmit={handleSaveEdit} className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ecefe9] pb-4">
                    <div>
                      <h2 className="text-lg font-semibold text-[#141c19]">
                        Edit Patient Details
                      </h2>
                      <p className="text-xs text-[#4b5c55]">
                        Update fields below and click Save changes
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setIsEditing(false)}
                        disabled={savingEdit}
                        className="rounded-xl border border-[#e5e8e2] bg-white px-4 py-2 text-sm font-medium text-[#141c19] hover:bg-[#f4f5f1]"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={savingEdit}
                        className="rounded-xl bg-[#0d5248] px-4 py-2 text-sm font-semibold text-white hover:bg-[#093e36] disabled:opacity-60"
                      >
                        {savingEdit ? 'Saving...' : 'Save changes'}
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
                    fallbackText={editForm.name || 'PT'}
                    label="Patient Photo (optional)"
                  />

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                        className="w-full rounded-xl border border-[#e5e8e2] bg-[#f8f9f6] px-3.5 py-2 text-sm outline-none focus:border-[#0d5248] focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#33443e]">
                        Condition <span className="text-red-500">*</span>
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
                        className="w-full rounded-xl border border-[#e5e8e2] bg-[#f8f9f6] px-3.5 py-2 text-sm outline-none focus:border-[#0d5248] focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#33443e]">
                        Mobile Number <span className="text-red-500">*</span>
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
                            phone: sanitizePhoneInput(e.target.value),
                          })
                        }
                        className="w-full rounded-xl border border-[#e5e8e2] bg-[#f8f9f6] px-3.5 py-2 text-sm outline-none focus:border-[#0d5248] focus:bg-white"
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
                          setEditForm({ ...editForm, age: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#e5e8e2] bg-[#f8f9f6] px-3.5 py-2 text-sm outline-none focus:border-[#0d5248] focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#33443e]">
                        Gender
                      </label>
                      <select
                        value={editForm.gender}
                        onChange={(e) =>
                          setEditForm({ ...editForm, gender: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#e5e8e2] bg-[#f8f9f6] px-3.5 py-2 text-sm outline-none focus:border-[#0d5248] focus:bg-white"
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
                        Blood Group
                      </label>
                      <select
                        value={editForm.bloodGroup}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            bloodGroup: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-[#e5e8e2] bg-[#f8f9f6] px-3.5 py-2 text-sm outline-none focus:border-[#0d5248] focus:bg-white"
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
                          setEditForm({ ...editForm, email: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#e5e8e2] bg-[#f8f9f6] px-3.5 py-2 text-sm outline-none focus:border-[#0d5248] focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#33443e]">
                        Doctor Visit Date
                      </label>
                      <input
                        type="date"
                        min={todayStr}
                        max={oneMonthAheadStr}
                        value={editForm.visitDate || ''}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            visitDate: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-[#e5e8e2] bg-[#f8f9f6] px-3.5 py-2 text-sm outline-none focus:border-[#0d5248] focus:bg-white"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-medium text-[#33443e]">
                        Address <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={editForm.address}
                        onChange={(e) =>
                          setEditForm({ ...editForm, address: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#e5e8e2] bg-[#f8f9f6] px-3.5 py-2 text-sm outline-none focus:border-[#0d5248] focus:bg-white"
                      />
                    </div>
                  </div>
                </form>
              ) : (
                <>
                  <div className="flex flex-col items-center justify-between gap-4 border-b border-[#ecefe9] pb-5 text-center sm:flex-row sm:items-start sm:text-left">
                    <div className="flex flex-col items-center gap-3.5 sm:flex-row sm:items-center sm:gap-4">
                      {patient.photo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={patient.photo}
                          alt={patient.name}
                          className="h-20 w-20 shrink-0 rounded-2xl border border-[#e5e8e2] object-cover object-top"
                        />
                      ) : (
                        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-[#0d5248] text-2xl font-semibold text-white">
                          {patient.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <h2 className="break-words text-lg font-semibold text-[#141c19] sm:text-xl">
                          {patient.name}
                        </h2>
                        <div className="mt-1.5 flex flex-wrap justify-center gap-2 sm:justify-start">
                          {(() => {
                            const condStyle = getConditionStyle(patient.condition);
                            return (
                              <span
                                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-xs font-semibold ${condStyle.bg} ${condStyle.text}`}
                              >
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${condStyle.dot}`}
                                />
                                {patient.condition}
                              </span>
                            );
                          })()}
                          {patient.bloodGroup && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#e5f5ec] px-3 py-0.5 text-xs font-semibold text-[#13603a]">
                              <Droplets className="h-3 w-3" />
                              {patient.bloodGroup}
                            </span>
                          )}
                          <span className="inline-flex rounded-full bg-[#f4f5f1] px-3 py-0.5 text-xs font-medium text-[#33443e]">
                            Age: {patient.age ?? '—'} yrs
                            {patient.gender ? ` · ${patient.gender}` : ''}
                          </span>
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
                          setDeleteError('');
                          setDeleteOpen(true);
                        }}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 py-2 text-[13px] font-medium text-red-600 transition hover:bg-red-50 sm:min-h-0 sm:text-sm"
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete
                      </button>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
                    <div className="min-w-0 rounded-xl border border-[#f2e2b8] bg-[#fef8e7] p-3 sm:p-3.5">
                      <p className="text-[11px] font-medium text-[#926b17]">
                        Mobile number
                      </p>
                      <p className="mt-1 flex min-w-0 items-center gap-2 font-semibold text-[#141c19] tabular-nums">
                        <Phone className="h-4 w-4 shrink-0 text-[#b4690e]" />
                        <span className="break-all">{patient.phone || '—'}</span>
                      </p>
                    </div>

                    <div className="min-w-0 rounded-xl bg-[#f5f6f2] p-3 sm:p-3.5">
                      <p className="text-[11px] font-medium text-[#4b5c55]">
                        Email
                      </p>
                      <p className="mt-1 flex min-w-0 items-center gap-2 font-medium text-[#141c19]">
                        <Mail className="h-4 w-4 shrink-0 text-[#0d5248]" />
                        <span className="break-all sm:truncate">
                          {patient.email || 'Not provided'}
                        </span>
                      </p>
                    </div>

                    <div className="min-w-0 rounded-xl bg-[#f5f6f2] p-3 sm:p-3.5">
                      <p className="text-[11px] font-medium text-[#4b5c55]">
                        Visit date
                      </p>
                      <p className="mt-1 flex items-center gap-2 font-medium text-[#141c19] tabular-nums">
                        <Calendar className="h-4 w-4 shrink-0 text-[#0d5248]" />
                        {patient.visitDate
                          ? new Date(patient.visitDate).toLocaleDateString()
                          : new Date(patient.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="min-w-0 rounded-xl bg-[#f5f6f2] p-3 sm:col-span-2 sm:p-3.5 lg:col-span-3">
                      <p className="text-[11px] font-medium text-[#4b5c55]">
                        Address
                      </p>
                      <p className="mt-1 flex min-w-0 items-start gap-2 font-medium text-[#141c19]">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0d5248]" />
                        <span className="break-words">{patient.address || '—'}</span>
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#f5f6f2] p-3.5">
                      <p className="text-[11px] font-medium text-[#4b5c55]">
                        Registered
                      </p>
                      <p className="mt-1 flex items-center gap-2 font-medium text-[#141c19] tabular-nums">
                        <Calendar className="h-4 w-4 text-[#0d5248]" />
                        {new Date(patient.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#f5f6f2] p-3.5">
                      <p className="text-[11px] font-medium text-[#4b5c55]">
                        Last updated
                      </p>
                      <p className="mt-1 flex items-center gap-2 font-medium text-[#141c19] tabular-nums">
                        <Calendar className="h-4 w-4 text-[#0d5248]" />
                        {new Date(patient.updatedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </>
              )}
            </section>

            {/* Assigned Doctor & Reassignment */}
            <section className="min-w-0 space-y-5 rounded-2xl border border-[#e6e8e4] bg-white p-4 sm:p-6">
              <div>
                <h3 className="flex items-center gap-2 text-base font-semibold text-[#161e1c]">
                  <Stethoscope className="h-5 w-5 text-[#0e4d45]" />
                  Assigned Doctor
                </h3>

                {patient.doctorId ? (
                  <Link
                    href={`/doctors/${patient.doctorId._id}`}
                    className="mt-3 block rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] p-4 transition hover:border-[#0e4d45]/50"
                  >
                    <p className="font-semibold text-[#161e1c]">
                      {patient.doctorId.name}
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-[#0e4d45]">
                      {patient.doctorId.specialization}
                    </p>
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-[#33443e]">
                      <Building2 className="h-3.5 w-3.5" />
                      {patient.doctorId.hospital}
                    </p>
                  </Link>
                ) : (
                  <p className="mt-3 text-sm text-[#33443e]">Unassigned</p>
                )}
              </div>

              <form
                onSubmit={handleReassign}
                className="border-t border-[#e6e8e4] pt-4 space-y-3"
              >
                <label className="flex items-center gap-2 text-sm font-semibold text-[#161e1c]">
                  <ArrowRightLeft className="h-4 w-4 text-[#0e4d45]" />
                  Reassign to Another Doctor
                </label>
                <select
                  required
                  value={newDoctorId}
                  onChange={(e) => setNewDoctorId(e.target.value)}
                  className="w-full rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3 py-2 text-sm outline-none focus:border-[#0e4d45] focus:bg-white"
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
                  const isCurrent = selectedDoc._id === patient.doctorId?._id;
                  return (
                    <p className="flex items-center justify-between gap-2 rounded-xl border border-[#dce6df] bg-[#f7faf8] px-3 py-2 text-xs text-[#33443e]">
                      <span className="truncate">
                        {isCurrent
                          ? 'Currently assigned doctor'
                          : 'Pending patients'}
                      </span>
                      <span className="inline-flex shrink-0 items-center rounded-full bg-[#e3f4f2] px-2 py-0.5 font-semibold text-[#0b584e] tabular-nums">
                        {count} {count === 1 ? 'patient' : 'patients'}
                      </span>
                    </p>
                  );
                })()}
                <button
                  type="submit"
                  disabled={
                    reassigning ||
                    !newDoctorId ||
                    newDoctorId === patient.doctorId?._id
                  }
                  className="inline-flex min-h-[42px] w-full items-center justify-center rounded-xl bg-[#0e4d45] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0a3b35] disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-0"
                >
                  {reassigning ? 'Reassigning...' : 'Reassign Doctor'}
                </button>
              </form>
            </section>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Patient"
        message={`Are you sure you want to permanently delete "${patient?.name}"?`}
        loading={deleting}
        error={deleteError}
      />
    </AppShell>
  );
}

export default function PatientProfilePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f7f8f6]" />}>
      <PatientProfileContent />
    </Suspense>
  );
}

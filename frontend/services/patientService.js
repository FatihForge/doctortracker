import api from '@/lib/api';

export async function getPatients(params = {}) {
  const { data } = await api.get('/patients', { params });
  return data;
}

export async function getPatientById(patientId) {
  const { data } = await api.get(`/patients/${patientId}`);
  return data;
}

export async function updatePatient(patientId, payload) {
  const { data } = await api.put(`/patients/${patientId}`, payload);
  return data;
}

export async function reassignPatientDoctor(patientId, doctorId) {
  const { data } = await api.patch(`/patients/${patientId}/doctor`, {
    doctorId,
  });
  return data;
}

export async function deletePatient(patientId) {
  const { data } = await api.delete(`/patients/${patientId}`);
  return data;
}

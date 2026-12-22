import api from '@/lib/api';

export async function getDoctors(params = {}) {
  const { data } = await api.get('/doctors', { params });
  return data;
}

export async function createDoctor(payload) {
  const { data } = await api.post('/doctors', payload);
  return data;
}

export async function getDoctorById(id) {
  const { data } = await api.get(`/doctors/${id}`);
  return data;
}

export async function updateDoctor(id, payload) {
  const { data } = await api.put(`/doctors/${id}`, payload);
  return data;
}

export async function deleteDoctor(id) {
  const { data } = await api.delete(`/doctors/${id}`);
  return data;
}

export async function getDoctorPatients(doctorId, params = {}) {
  const { data } = await api.get(`/doctors/${doctorId}/patients`, { params });
  return data;
}

export async function addPatientToDoctor(doctorId, payload) {
  const { data } = await api.post(`/doctors/${doctorId}/patients`, payload);
  return data;
}

export async function deletePatientFromDoctor(doctorId, patientId) {
  const { data } = await api.delete(
    `/doctors/${doctorId}/patients/${patientId}`
  );
  return data;
}

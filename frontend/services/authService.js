import api from '@/lib/api';

export async function loginAdmin(credentials) {
  const { data } = await api.post('/auth/login', credentials);
  return data;
}

export async function logoutAdmin() {
  const { data } = await api.post('/auth/logout');
  return data;
}

export async function getCurrentAdmin() {
  const { data } = await api.get('/auth/me');
  return data;
}

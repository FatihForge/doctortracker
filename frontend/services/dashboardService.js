import api from '@/lib/api';

export async function getDashboardStats(params = {}) {
  const { data } = await api.get('/dashboard/stats', { params });
  return data;
}

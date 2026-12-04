import api from './api';

export const fetchAdminStats = async () => {
  const { data } = await api.get('/admin/stats');
  return data;
};

export const fetchAdminUsers = async () => {
  const { data } = await api.get('/admin/users');
  return data;
};

export const updateAdminUserRole = async (id, role) => {
  const { data } = await api.patch(`/admin/users/${id}/role`, { role });
  return data;
};

export const deleteAdminUser = async (id) => {
  const { data } = await api.delete(`/admin/users/${id}`);
  return data;
};

export const fetchAdminBooks = async () => {
  const { data } = await api.get('/admin/books');
  return data;
};

export const deleteAdminBook = async (id) => {
  const { data } = await api.delete(`/admin/books/${id}`);
  return data;
};

export const fetchAdminReports = async () => {
  const { data } = await api.get('/admin/reports');
  return data;
};

export const updateAdminReportStatus = async (id, status) => {
  const { data } = await api.patch(`/admin/reports/${id}`, { status });
  return data;
};

export const createAdminCategory = async (payload) => {
  const { data } = await api.post('/admin/categories', payload);
  return data;
};

export const deleteAdminCategory = async (id) => {
  const { data } = await api.delete(`/admin/categories/${id}`);
  return data;
};

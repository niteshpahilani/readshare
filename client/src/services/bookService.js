import api from './api';

export const fetchBooks = async (params = {}) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined)
  );
  const { data } = await api.get('/books', { params: cleanParams });
  return data;
};

export const fetchNearbyBooks = async (params = {}) => {
  const { data } = await api.get('/books/nearby', { params });
  return data;
};

export const fetchCommunityStats = async () => {
  const { data } = await api.get('/books/stats');
  return data;
};

export const fetchBookById = async (id, coords = null) => {
  const params = coords ? { lat: coords.lat, lng: coords.lng } : {};
  const { data } = await api.get(`/books/${id}`, { params });
  return data;
};

export const createBook = async (formData) => {
  const { data } = await api.post('/books', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
};

export const updateBook = async (id, formData) => {
  const isFormData = formData instanceof FormData;
  const { data } = await api.put(`/books/${id}`, formData, {
    headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
  });
  return data;
};

export const deleteBook = async (id) => {
  const { data } = await api.delete(`/books/${id}`);
  return data;
};

export const reportBook = async (id, payload) => {
  const { data } = await api.post(`/books/${id}/report`, payload);
  return data;
};

export const fetchUserDashboard = async () => {
  const { data } = await api.get('/users/dashboard');
  return data;
};

export const fetchMyListings = async (status = 'All') => {
  const params = status && status !== 'All' ? { status } : {};
  const { data } = await api.get('/users/my-listings', { params });
  return data;
};

export const fetchCategories = async () => {
  const { data } = await api.get('/categories');
  return data;
};

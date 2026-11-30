import apiClient from './apiClient';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');

export const resolveProfileImageUrl = (picturePath) => {
  if (!picturePath) return '';
  if (picturePath.startsWith('http://') || picturePath.startsWith('https://')) {
    return picturePath;
  }
  return `${BACKEND_ORIGIN}${picturePath.startsWith('/') ? '' : '/'}${picturePath}`;
};

export const getUsers = async ({ search = '', status = '', page = 1, limit = 10 } = {}) => {
  const params = { page, limit };
  if (search.trim()) {
    params.search = search.trim();
  }
  if (status) {
    params.status = status;
  }

  const response = await apiClient.get('/users', { params });
  return response.data;
};

export const getUserById = async (id) => {
  const response = await apiClient.get(`/users/${id}`);
  return response.data;
};

export const createUser = async (formData) => {
  const response = await apiClient.post('/users', formData);
  return response.data;
};

export const updateUser = async (id, formData) => {
  const response = await apiClient.put(`/users/${id}`, formData);
  return response.data;
};

export const deleteUser = async (id) => {
  const response = await apiClient.delete(`/users/${id}`);
  return response.data;
};

export const updateUserStatus = async (id, status) => {
  const response = await apiClient.patch(`/users/${id}/status`, { status });
  return response.data;
};

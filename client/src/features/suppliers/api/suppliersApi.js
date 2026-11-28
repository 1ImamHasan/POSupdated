import apiClient from '@/services/apiClient';

export const getSuppliers = async (page = 1, limit = 50, search = '') => {
  const { data } = await apiClient.get('/suppliers', { params: { page, limit, search } });
  return data;
};

export const getSupplierById = async (id) => {
  const { data } = await apiClient.get('/suppliers/' + id);
  return data;
};

export const createSupplier = async (payload) => {
  const { data } = await apiClient.post('/suppliers', payload);
  return data;
};

export const updateSupplier = async (id, payload) => {
  const { data } = await apiClient.put('/suppliers/' + id, payload);
  return data;
};

export const deleteSupplier = async (id) => {
  const { data } = await apiClient.delete('/suppliers/' + id);
  return data;
};

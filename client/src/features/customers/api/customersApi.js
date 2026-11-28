import apiClient from '@/services/apiClient';

export const getCustomers = async (page = 1, limit = 20, filters = {}) => {
  const { data } = await apiClient.get('/customers', { params: { page, limit, ...filters } });
  return data;
};

export const getAllCustomers = async () => {
  const { data } = await apiClient.get('/customers', { params: { page: 1, limit: 1000 } });
  return data?.data || (Array.isArray(data) ? data : []);
};

export const getCustomerById = async id => {
  const { data } = await apiClient.get(`/customers/${id}`);
  return data;
};

export const createCustomer = async payload => {
  const { data } = await apiClient.post('/customers', payload);
  return data;
};

export const updateCustomer = async (id, payload) => {
  const { data } = await apiClient.put(`/customers/${id}`, payload);
  return data;
};

export const deleteCustomerById = async id => {
  const { data } = await apiClient.delete(`/customers/${id}`);
  return data;
};

import apiClient from '@/services/apiClient';

export const getExpenses = async (page = 1, limit = 20, filters = {}) => {
  const { data } = await apiClient.get('/expenses', { params: { page, limit, ...filters } });
  return data;
};

export const createExpense = async payload => {
  const { data } = await apiClient.post('/expenses', payload);
  return data;
};

export const updateExpenseById = async (id, payload) => {
  const { data } = await apiClient.put(`/expenses/${id}`, payload);
  return data;
};

export const deleteExpenseById = async id => {
  const { data } = await apiClient.delete(`/expenses/${id}`);
  return data;
};

export const getExpenseById = async id => {
  const { data } = await apiClient.get(`/expenses/${id}`);
  return data;
};

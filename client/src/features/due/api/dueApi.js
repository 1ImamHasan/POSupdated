import apiClient from '@/services/apiClient';

export const getDueSales = async () => {
  const { data } = await apiClient.get('/sales/due/list');
  return data?.data || [];
};

export const getDueReport = async (params = {}) => {
  const { data } = await apiClient.get('/sales/due/report', { params });
  return data;
};

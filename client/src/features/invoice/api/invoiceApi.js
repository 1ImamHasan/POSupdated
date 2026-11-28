import apiClient from '@/services/apiClient';

export const getInvoiceById = async (id) => {
  const { data } = await apiClient.get(`/sales/${id}/invoice`);
  return data;
};

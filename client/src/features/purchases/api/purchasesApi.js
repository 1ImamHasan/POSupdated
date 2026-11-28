import apiClient from '@/services/apiClient';

export const getPurchases = async (page = 1, limit = 20) => {
  const { data } = await apiClient.get('/purchases', { params: { page, limit } });
  return data;
};

export const createPurchase = async (payload) => {
  const { data } = await apiClient.post('/purchases', payload);
  return data;
};

export const deletePurchase = async (id) => {
  const { data } = await apiClient.delete(`/purchases/${id}`);
  return data;
};

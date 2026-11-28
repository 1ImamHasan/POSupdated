import apiClient from '@/services/apiClient';

export const createReturn = async (saleId, payload) => {
  const { data } = await apiClient.post('/returns/' + saleId, payload);
  return data;
};

export const getReturns = async (page = 1, limit = 20) => {
  const { data } = await apiClient.get('/returns', { params: { page, limit } });
  return data;
};

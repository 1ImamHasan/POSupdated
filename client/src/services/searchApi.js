import apiClient from '@/services/apiClient';

export const globalSearch = async (query) => {
  const { data } = await apiClient.get('/search', { params: { q: query } });
  return data;
};

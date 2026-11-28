import apiClient from '@/services/apiClient';

export const getDashboardData = async () => {
  const { data } = await apiClient.get('/dashboard');
  return data;
};

import apiClient from '@/services/apiClient';

export const getSettings = async () => {
  const { data } = await apiClient.get('/settings');
  return data;
};

export const saveSettings = async payload => {
  const { data } = await apiClient.put('/settings', payload);
  return data;
};

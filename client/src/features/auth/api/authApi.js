import apiClient from '@/services/apiClient';

export const updateProfile = async (payload) => {
  const { data } = await apiClient.put('/auth/profile', payload);
  return data;
};

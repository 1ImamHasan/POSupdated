import apiClient from '@/services/apiClient';

export const uploadLogo = async (file) => {
  const formData = new FormData();
  formData.append('logo', file);
  const { data } = await apiClient.post('/logo', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
};

export const removeLogo = async () => {
  const { data } = await apiClient.delete('/logo');
  return data;
};

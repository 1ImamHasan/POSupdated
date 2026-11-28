import apiClient from '@/services/apiClient';

export const getProducts = async (params = {}) => {
  const { data } = await apiClient.get('/products', { params });
  return data;
};

export const getAllProducts = async () => {
  const { data } = await apiClient.get('/products', { params: { page: 1, limit: 1000 } });
  return data?.data || (Array.isArray(data) ? data : []);
};

export const getProductById = async productId => {
  const { data } = await apiClient.get(`/products/${productId}`);
  return data;
};

// Pricing Safety Assistant: read-only preview of profit/markup for a
// hypothetical salePrice. All math happens server-side (see
// server/utils/pricingHelper.js) — this just relays the query.
export const getPricingPreview = async (productId, salePrice) => {
  const params = salePrice !== undefined && salePrice !== '' ? { salePrice } : {};
  const { data } = await apiClient.get(`/products/${productId}/pricing-preview`, { params });
  return data;
};

export const createProduct = async payload => {
  const { data } = await apiClient.post('/products', payload);
  return data;
};

export const updateProductById = async (productId, payload) => {
  const { data } = await apiClient.put(`/products/${productId}`, payload);
  return data;
};

export const deleteProductById = async productId => {
  const { data } = await apiClient.delete(`/products/${productId}`);
  return data;
};

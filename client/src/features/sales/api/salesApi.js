import apiClient from '@/services/apiClient';
import { getAllProducts } from '@/features/products/api/productsApi';
import { getAllCustomers } from '@/features/customers/api/customersApi';

export const getSales = async (page = 1, limit = 20) => {
  const { data } = await apiClient.get('/sales', { params: { page, limit } });
  return data;
};

export const getSaleById = async id => {
  const { data } = await apiClient.get(`/sales/${id}`);
  return data;
};

export const createSale = async payload => {
  const { data } = await apiClient.post('/sales', payload);
  return data;
};

export const updateSale = async (id, payload) => {
  const { data } = await apiClient.put(`/sales/${id}`, payload);
  return data;
};

export const collectDuePayment = async (id, amount) => {
  const { data } = await apiClient.patch(`/sales/${id}/collect`, { amount });
  return data;
};

// Delegates to the canonical implementations (products/customers features)
// instead of duplicating the same limit:1000 raw-fetch logic here.
export const getProducts = getAllProducts;
export const getCustomers = getAllCustomers;

export const deleteSaleById = async id => {
  const { data } = await apiClient.delete(`/sales/${id}`);
  return data;
};

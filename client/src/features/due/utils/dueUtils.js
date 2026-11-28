export const formatDate = value => {
  if (!value) return '-';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('en-GB');
};

export const getDueTone = amount => {
  const value = Number(amount || 0);

  if (value >= 10000) return 'text-red-700 bg-red-50 border-red-100';
  if (value >= 5000) return 'text-red-600 bg-red-50 border-red-100';
  if (value >= 1000) return 'text-amber-700 bg-amber-50 border-amber-100';
  return 'text-orange-700 bg-orange-50 border-orange-100';
};

export { formatCurrency } from '@/utils/format';

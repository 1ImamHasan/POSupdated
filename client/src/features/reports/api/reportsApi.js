import apiClient from '@/services/apiClient';

export const getReportStats = async ({ filterType, startDate, endDate } = {}) => {
  const params = {};
  if (filterType)  params.filterType = filterType;
  if (startDate)   params.startDate  = startDate;
  if (endDate)     params.endDate    = endDate;
  const { data } = await apiClient.get('/sales/stats/reports', { params });
  return data;
};

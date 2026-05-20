import api from './api';
import type { DashboardStats, DashboardCharts, ApiResponse, SearchResponse } from '../types';

export const dashboardService = {
  getStats: async (): Promise<ApiResponse<DashboardStats>> => {
    const { data } = await api.get('/dashboard/stats');
    return data;
  },

  getCharts: async (): Promise<ApiResponse<DashboardCharts>> => {
    const { data } = await api.get('/dashboard/charts');
    return data;
  },

  getInsights: async (refresh = false): Promise<ApiResponse<{ insights: string[] }>> => {
    const { data } = await api.get(`/insights${refresh ? '?refresh=true' : ''}`);
    return data;
  },

  search: async (query: string): Promise<SearchResponse> => {
    const { data } = await api.post('/search/query', { query });
    return data;
  },
};

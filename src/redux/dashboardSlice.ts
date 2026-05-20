import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { dashboardService } from '../services/dashboardService';
import type { DashboardStats, DashboardCharts, Transaction } from '../types';

interface DashboardState {
  stats: DashboardStats | null;
  charts: DashboardCharts | null;
  insights: string[];
  searchResults: Transaction[];
  searchQuery: string;
  loadingStats: boolean;
  loadingCharts: boolean;
  loadingInsights: boolean;
  loadingSearch: boolean;
  error: string | null;
}

const initialState: DashboardState = {
  stats: null,
  charts: null,
  insights: [],
  searchResults: [],
  searchQuery: '',
  loadingStats: false,
  loadingCharts: false,
  loadingInsights: false,
  loadingSearch: false,
  error: null,
};

export const fetchStats = createAsyncThunk('dashboard/fetchStats', async (_, { rejectWithValue }) => {
  try {
    const response = await dashboardService.getStats();
    return response.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch stats');
  }
});

export const fetchCharts = createAsyncThunk('dashboard/fetchCharts', async (_, { rejectWithValue }) => {
  try {
    const response = await dashboardService.getCharts();
    return response.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch charts');
  }
});

export const fetchInsights = createAsyncThunk(
  'dashboard/fetchInsights',
  async (refresh: boolean = false, { rejectWithValue }) => {
    try {
      const response = await dashboardService.getInsights(refresh);
      return response.data!.insights;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch insights');
    }
  }
);

export const searchTransactions = createAsyncThunk(
  'dashboard/search',
  async (query: string, { rejectWithValue }) => {
    try {
      const response = await dashboardService.search(query);
      return { query, results: response.data.results };
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Search failed');
    }
  }
);

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    clearSearch: (state) => {
      state.searchResults = [];
      state.searchQuery = '';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStats.pending, (state) => { state.loadingStats = true; })
      .addCase(fetchStats.fulfilled, (state, action) => {
        state.loadingStats = false;
        state.stats = action.payload as DashboardStats;
      })
      .addCase(fetchStats.rejected, (state, action) => {
        state.loadingStats = false;
        state.error = action.payload as string;
      })
      .addCase(fetchCharts.pending, (state) => { state.loadingCharts = true; })
      .addCase(fetchCharts.fulfilled, (state, action) => {
        state.loadingCharts = false;
        state.charts = action.payload as DashboardCharts;
      })
      .addCase(fetchCharts.rejected, (state, action) => {
        state.loadingCharts = false;
        state.error = action.payload as string;
      })
      .addCase(fetchInsights.pending, (state) => { state.loadingInsights = true; })
      .addCase(fetchInsights.fulfilled, (state, action) => {
        state.loadingInsights = false;
        state.insights = action.payload;
      })
      .addCase(fetchInsights.rejected, (state, action) => {
        state.loadingInsights = false;
        state.error = action.payload as string;
      })
      .addCase(searchTransactions.pending, (state) => { state.loadingSearch = true; })
      .addCase(searchTransactions.fulfilled, (state, action) => {
        state.loadingSearch = false;
        state.searchQuery = action.payload.query;
        state.searchResults = action.payload.results;
      })
      .addCase(searchTransactions.rejected, (state, action) => {
        state.loadingSearch = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearSearch } = dashboardSlice.actions;
export default dashboardSlice.reducer;

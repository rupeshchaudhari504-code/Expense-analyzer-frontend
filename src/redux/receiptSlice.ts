import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { receiptService } from '../services/receiptService';
import type { Receipt, Pagination, ExtractedData } from '../types';

interface ReceiptState {
  receipts: Receipt[];
  pagination: Pagination | null;
  currentReceipt: Receipt | null;
  extractedData: ExtractedData | null;
  ocrText: string | null;
  uploadProgress: number;
  loading: boolean;
  extracting: boolean;
  saving: boolean;
  error: string | null;
}

const initialState: ReceiptState = {
  receipts: [],
  pagination: null,
  currentReceipt: null,
  extractedData: null,
  ocrText: null,
  uploadProgress: 0,
  loading: false,
  extracting: false,
  saving: false,
  error: null,
};

export const fetchReceipts = createAsyncThunk(
  'receipt/fetchHistory',
  async (params: { page?: number; limit?: number } = {}, { rejectWithValue }) => {
    try {
      const response = await receiptService.getHistory(params.page, params.limit);
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch receipts');
    }
  }
);

export const uploadReceipt = createAsyncThunk(
  'receipt/upload',
  async (file: File, { rejectWithValue, dispatch }) => {
    try {
      const response = await receiptService.upload(file, (progress) => {
        dispatch(setUploadProgress(progress));
      });
      return response.data!.receipt;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Upload failed');
    }
  }
);

export const extractReceipt = createAsyncThunk(
  'receipt/extract',
  async (receiptId: number, { rejectWithValue }) => {
    try {
      const response = await receiptService.extract(receiptId);
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Extraction failed');
    }
  }
);

export const saveTransaction = createAsyncThunk(
  'receipt/saveTransaction',
  async (
    data: {
      receipt_id: number;
      merchant: string;
      amount: number;
      transaction_date: string;
      category: string;
      payment_method: string;
      confidence_score: number;
      notes?: string;
    },
    { rejectWithValue }
  ) => {
    try {
      const response = await receiptService.saveTransaction(data);
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Save failed');
    }
  }
);

const receiptSlice = createSlice({
  name: 'receipt',
  initialState,
  reducers: {
    setUploadProgress: (state, action) => {
      state.uploadProgress = action.payload;
    },
    resetUpload: (state) => {
      state.currentReceipt = null;
      state.extractedData = null;
      state.ocrText = null;
      state.uploadProgress = 0;
      state.error = null;
    },
    updateExtractedData: (state, action) => {
      if (state.extractedData) {
        state.extractedData = { ...state.extractedData, ...action.payload };
      }
    },
    clearReceiptError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch receipts
      .addCase(fetchReceipts.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchReceipts.fulfilled, (state, action) => {
        state.loading = false;
        state.receipts = action.payload.receipts;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchReceipts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Upload
      .addCase(uploadReceipt.pending, (state) => {
        state.loading = true;
        state.uploadProgress = 0;
        state.error = null;
      })
      .addCase(uploadReceipt.fulfilled, (state, action) => {
        state.loading = false;
        state.currentReceipt = action.payload;
        state.uploadProgress = 100;
      })
      .addCase(uploadReceipt.rejected, (state, action) => {
        state.loading = false;
        state.uploadProgress = 0;
        state.error = action.payload as string;
      })
      // Extract
      .addCase(extractReceipt.pending, (state) => {
        state.extracting = true;
        state.error = null;
      })
      .addCase(extractReceipt.fulfilled, (state, action) => {
        state.extracting = false;
        state.extractedData = action.payload.extracted;
        state.ocrText = action.payload.ocr_text;
      })
      .addCase(extractReceipt.rejected, (state, action) => {
        state.extracting = false;
        state.error = action.payload as string;
      })
      // Save
      .addCase(saveTransaction.pending, (state) => {
        state.saving = true;
      })
      .addCase(saveTransaction.fulfilled, (state) => {
        state.saving = false;
        state.currentReceipt = null;
        state.extractedData = null;
        state.ocrText = null;
      })
      .addCase(saveTransaction.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload as string;
      });
  },
});

export const { setUploadProgress, resetUpload, updateExtractedData, clearReceiptError } = receiptSlice.actions;
export default receiptSlice.reducer;

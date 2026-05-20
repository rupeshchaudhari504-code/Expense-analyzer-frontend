import api from './api';
import type { PaginatedResponse, Receipt, ExtractionResponse, ApiResponse, Transaction } from '../types';

export const receiptService = {
  upload: async (file: File, onProgress?: (progress: number) => void): Promise<ApiResponse<{ receipt: Receipt }>> => {
    const formData = new FormData();
    formData.append('receipt', file);

    const { data } = await api.post('/receipts/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (progressEvent) => {
        if (progressEvent.total && onProgress) {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(percent);
        }
      },
    });
    return data;
  },

  getHistory: async (page = 1, limit = 10): Promise<PaginatedResponse<Receipt>> => {
    const { data } = await api.get(`/receipts/history?page=${page}&limit=${limit}`);
    return data;
  },

  getById: async (id: number): Promise<ApiResponse<{ receipt: Receipt }>> => {
    const { data } = await api.get(`/receipts/${id}`);
    return data;
  },

  delete: async (id: number): Promise<ApiResponse> => {
    const { data } = await api.delete(`/receipts/${id}`);
    return data;
  },

  extract: async (receiptId: number): Promise<ExtractionResponse> => {
    const { data } = await api.post('/ai/extract', { receipt_id: receiptId });
    return data;
  },

  saveTransaction: async (transactionData: {
    receipt_id: number;
    merchant: string;
    amount: number;
    transaction_date: string;
    category: string;
    payment_method: string;
    confidence_score: number;
    notes?: string;
  }): Promise<ApiResponse<{ transaction: Transaction }>> => {
    const { data } = await api.post('/ai/save', transactionData);
    return data;
  },
};

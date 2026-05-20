// ── User ──
export interface User {
  id: number;
  name: string;
  email: string;
  created_at?: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
    token: string;
  };
}

// ── Receipt ──
export interface Receipt {
  id: number;
  user_id: number;
  file_url: string;
  original_filename: string;
  ocr_text: string | null;
  status: 'uploaded' | 'processing' | 'extracted' | 'failed';
  created_at: string;
  updated_at: string;
  transactions?: Transaction[];
}

// ── Transaction ──
export interface Transaction {
  id: number;
  receipt_id: number;
  user_id: number;
  merchant: string;
  amount: number;
  transaction_date: string;
  category: string;
  payment_method: string;
  confidence_score: number;
  notes: string | null;
  created_at: string;
}

export interface ExtractedData {
  merchant: string;
  amount: number;
  transaction_date: string;
  category: string;
  payment_method: string;
  confidence_score: number;
}

export interface ExtractionResponse {
  success: boolean;
  message: string;
  data: {
    receipt_id: number;
    ocr_text: string;
    extracted: ExtractedData;
  };
}

// ── Dashboard ──
export interface DashboardStats {
  totalExpenses: number;
  monthlyExpenses: number;
  totalReceipts: number;
  topCategory: string;
  topCategoryAmount: number;
  avgTransaction: number;
}

export interface ChartDataPoint {
  month?: string;
  week?: string;
  category?: string;
  payment_method?: string;
  total: string | number;
  count: string | number;
}

export interface DashboardCharts {
  monthlyTrend: ChartDataPoint[];
  categoryBreakdown: ChartDataPoint[];
  weeklyAnalytics: ChartDataPoint[];
  recentTransactions: Transaction[];
  paymentMethods: ChartDataPoint[];
}

// ── Pagination ──
export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: {
    receipts: T[];
    pagination: Pagination;
  };
}

// ── API Response ──
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
}

// ── Search ──
export interface SearchResponse {
  success: boolean;
  data: {
    query: string;
    results: Transaction[];
    count: number;
  };
}

// ── Categories ──
export const EXPENSE_CATEGORIES = [
  'Food & Dining',
  'Groceries',
  'Shopping',
  'Transportation',
  'Entertainment',
  'Healthcare',
  'Utilities',
  'Education',
  'Travel',
  'Other',
] as const;

export const PAYMENT_METHODS = [
  'Cash',
  'Credit Card',
  'Debit Card',
  'UPI',
  'Net Banking',
  'Wallet',
  'Other',
] as const;

export type ExpenseCategory = typeof EXPENSE_CATEGORIES[number];
export type PaymentMethod = typeof PAYMENT_METHODS[number];

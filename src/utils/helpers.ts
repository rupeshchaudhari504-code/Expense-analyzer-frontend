/**
 * Format a number as Indian currency (₹).
 */
export const formatCurrency = (amount: number): string => {
  return `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

/**
 * Format a date string to a readable format.
 */
export const formatDate = (date: string): string => {
  return new Date(date).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

/**
 * Format a date for input fields (YYYY-MM-DD).
 */
export const formatDateForInput = (date: string): string => {
  const d = new Date(date);
  return d.toISOString().split('T')[0];
};

/**
 * Get category color for charts.
 */
export const getCategoryColor = (category: string): string => {
  const colors: Record<string, string> = {
    'Food & Dining': '#f59e0b',
    'Groceries': '#10b981',
    'Shopping': '#6366f1',
    'Transportation': '#3b82f6',
    'Entertainment': '#ec4899',
    'Healthcare': '#ef4444',
    'Utilities': '#8b5cf6',
    'Education': '#14b8a6',
    'Travel': '#f97316',
    'Other': '#6b7280',
  };
  return colors[category] || '#6b7280';
};

/**
 * Get confidence level badge color.
 */
export const getConfidenceLevel = (score: number): { label: string; color: string } => {
  if (score >= 0.8) return { label: 'High', color: 'badge-success' };
  if (score >= 0.5) return { label: 'Medium', color: 'badge-warning' };
  return { label: 'Low', color: 'badge-danger' };
};

/**
 * Truncate text to max length.
 */
export const truncate = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
};

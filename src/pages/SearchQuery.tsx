import React, { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks/useRedux';
import { searchTransactions, clearSearch } from '../redux/dashboardSlice';
import { formatCurrency, formatDate, getCategoryColor } from '../utils/helpers';
import { Search, Loader2, Sparkles, MessageSquare, Tag, Eye } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { receiptService } from '../services/receiptService';
import type { Receipt } from '../types/index';

const SearchQuery: React.FC = () => {
  const dispatch = useAppDispatch();
  const { searchResults, searchQuery, loadingSearch } = useAppSelector((state) => state.dashboard);
  
  const [query, setQuery] = useState('');
  
  // Details Modal state
  const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) {
      toast.error('Please enter a query');
      return;
    }
    dispatch(searchTransactions(query.trim()));
  };

  const handleClear = () => {
    setQuery('');
    dispatch(clearSearch());
  };

  const handleOpenDetails = async (receiptId: number) => {
    toast.loading('Loading receipt details...', { id: 'details-toast' });
    try {
      const response = await receiptService.getById(receiptId);
      toast.dismiss('details-toast');
      if (response.success && response.data?.receipt) {
        setSelectedReceipt(response.data.receipt);
        setViewModalOpen(true);
      }
    } catch {
      toast.dismiss('details-toast');
      toast.error('Failed to load details.');
    }
  };

  const examplePrompts = [
    'Show food expenses from last month',
    'Show transactions above ₹500',
    'Show Amazon purchases',
    'List all groceries paid via UPI',
  ];

  return (
    <div className="space-y-8 page-transition">
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight">
          AI Natural Language <span className="gradient-text">Search</span>
        </h1>
        <p className="text-surface-200/60 text-sm mt-1">
          Ask questions about your spending in plain English. Our AI converts your prompt into structured database queries.
        </p>
      </div>

      {/* Search Input Bar */}
      <div className="glass-card p-6 border border-primary-500/10">
        <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-surface-200/40">
              <Search className="w-5 h-5" />
            </span>
            <input
              type="text"
              required
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. Show Amazon purchases above ₹1000 in Groceries..."
              className="input-field pl-12 py-3.5 text-base"
            />
          </div>
          <div className="flex gap-2">
            {searchQuery && (
              <button
                type="button"
                onClick={handleClear}
                className="btn-secondary whitespace-nowrap"
              >
                Clear
              </button>
            )}
            <button
              type="submit"
              disabled={loadingSearch}
              className="btn-primary whitespace-nowrap min-w-[120px]"
            >
              {loadingSearch ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Searching...
                </>
              ) : (
                'Search'
              )}
            </button>
          </div>
        </form>

        {/* Quick Suggestion Prompts */}
        <div className="mt-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-surface-200/40 block mb-2">
            Try asking:
          </span>
          <div className="flex flex-wrap gap-2">
            {examplePrompts.map((prompt, index) => (
              <button
                key={index}
                type="button"
                onClick={() => setQuery(prompt)}
                className="text-xs py-1.5 px-3 rounded-lg bg-white/5 border border-primary-500/5 hover:border-primary-500/20 hover:bg-white/10 text-surface-200/80 transition-all text-left"
              >
                "{prompt}"
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Section */}
      {searchQuery && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400" /> Search Results for "{searchQuery}"
            </h3>
            <span className="text-xs text-surface-200/60 font-semibold bg-white/5 px-2.5 py-1 rounded-lg">
              Found {searchResults.length} matching transactions
            </span>
          </div>

          <div className="glass-card border border-primary-500/10 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-primary-500/10 text-xs font-semibold uppercase tracking-wider text-surface-200/40 bg-white/5">
                    <th className="p-4">Merchant</th>
                    <th className="p-4">Date</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Payment Method</th>
                    <th className="p-4 text-right">Amount</th>
                    <th className="p-4 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-primary-500/5 text-sm">
                  {searchResults.length > 0 ? (
                    searchResults.map((tx) => (
                      <tr key={tx.id} className="hover:bg-white/5 transition-colors group">
                        <td className="p-4 font-medium text-white group-hover:text-primary-300 transition-colors">
                          {tx.merchant}
                        </td>
                        <td className="p-4 text-surface-200/60">
                          {formatDate(tx.transaction_date)}
                        </td>
                        <td className="p-4">
                          <span
                            className="badge text-[10px] font-semibold"
                            style={{
                              backgroundColor: `${getCategoryColor(tx.category)}15`,
                              color: getCategoryColor(tx.category),
                            }}
                          >
                            {tx.category}
                          </span>
                        </td>
                        <td className="p-4 text-surface-200/60">
                          {tx.payment_method}
                        </td>
                        <td className="p-4 text-right font-bold text-white">
                          {formatCurrency(parseFloat(tx.amount as any))}
                        </td>
                        <td className="p-4 text-right">
                          <button
                            onClick={() => handleOpenDetails(tx.receipt_id)}
                            className="p-1.5 rounded-lg bg-white/5 hover:bg-primary-500/15 text-surface-200 hover:text-primary-300 transition-colors"
                            title="View receipt data"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="p-12 text-center text-surface-200/40">
                        <MessageSquare className="w-12 h-12 text-surface-200/20 mx-auto mb-3" />
                        <h4 className="font-semibold text-white">No expenses matched your search</h4>
                        <p className="text-xs text-surface-200/40 mt-1">
                          Try adjusting your words or upload a new bill to match this category.
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {viewModalOpen && selectedReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="glass-card max-w-2xl w-full border border-primary-500/20 overflow-hidden shadow-2xl">
            {/* Modal Header */}
            <div className="p-5 border-b border-primary-500/10 bg-white/5 flex justify-between items-center">
              <div>
                <h3 className="text-lg font-bold text-white truncate max-w-[450px]">
                  {selectedReceipt.original_filename}
                </h3>
                <p className="text-xs text-surface-200/40 mt-1">
                  Uploaded on {formatDate(selectedReceipt.created_at)}
                </p>
              </div>
              <button
                onClick={() => setViewModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 text-surface-200 font-semibold"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6 max-h-[500px] overflow-y-auto">
              {selectedReceipt.transactions && selectedReceipt.transactions.length > 0 && (
                selectedReceipt.transactions.map((tx) => (
                  <div key={tx.id} className="space-y-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="p-3 bg-white/5 rounded-xl border border-primary-500/5">
                        <span className="text-[10px] uppercase font-semibold tracking-wider text-surface-200/40">Amount</span>
                        <p className="text-lg font-bold text-white mt-1">{formatCurrency(parseFloat(tx.amount as any))}</p>
                      </div>
                      <div className="p-3 bg-white/5 rounded-xl border border-primary-500/5">
                        <span className="text-[10px] uppercase font-semibold tracking-wider text-surface-200/40">Category</span>
                        <p className="text-sm font-semibold text-white mt-1 truncate" style={{ color: getCategoryColor(tx.category) }}>
                          {tx.category}
                        </p>
                      </div>
                      <div className="p-3 bg-white/5 rounded-xl border border-primary-500/5">
                        <span className="text-[10px] uppercase font-semibold tracking-wider text-surface-200/40">Date</span>
                        <p className="text-sm font-semibold text-white mt-1">{formatDate(tx.transaction_date)}</p>
                      </div>
                      <div className="p-3 bg-white/5 rounded-xl border border-primary-500/5">
                        <span className="text-[10px] uppercase font-semibold tracking-wider text-surface-200/40">Method</span>
                        <p className="text-sm font-semibold text-white mt-1">{tx.payment_method}</p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <span className="text-xs font-semibold text-surface-200/60 uppercase tracking-wider block mb-1">Merchant</span>
                        <div className="p-3 rounded-lg bg-surface-950/60 border border-primary-500/10 text-white font-medium">
                          {tx.merchant}
                        </div>
                      </div>

                      {tx.notes && (
                        <div>
                          <span className="text-xs font-semibold text-surface-200/60 uppercase tracking-wider block mb-1">Notes</span>
                          <div className="p-3 rounded-lg bg-surface-950/60 border border-primary-500/10 text-surface-200/80 text-sm">
                            {tx.notes}
                          </div>
                        </div>
                      )}

                      <div>
                        <span className="text-xs font-semibold text-surface-200/60 uppercase tracking-wider block mb-1">Receipt URL</span>
                        <a
                          href={selectedReceipt.file_url}
                          target="_blank"
                          rel="noreferrer"
                          className="p-3 rounded-lg bg-primary-500/5 border border-primary-500/15 text-primary-400 font-semibold text-sm hover:bg-primary-500/10 block text-center transition-colors"
                        >
                          Open Original File / PDF
                        </a>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="p-4 border-t border-primary-500/10 bg-white/5 flex justify-end">
              <button
                onClick={() => setViewModalOpen(false)}
                className="btn-secondary text-xs py-2 px-4"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchQuery;

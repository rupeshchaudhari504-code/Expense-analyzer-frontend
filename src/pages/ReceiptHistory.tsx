import React, { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks/useRedux';
import { fetchReceipts } from '../redux/receiptSlice';
import { receiptService } from '../services/receiptService';
import { toast } from 'react-hot-toast';
import {
  formatCurrency,
  formatDate,
  getCategoryColor,
} from '../utils/helpers';
import {
  FileText,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Calendar,
  Layers,
  MapPin,
  TrendingDown,
  Info,
  Loader2,
} from 'lucide-react';
import type { Receipt } from '../types';

const ReceiptHistory: React.FC = () => {
  const dispatch = useAppDispatch();
  const { receipts, pagination, loading } = useAppSelector((state) => state.receipt);

  const [currentPage, setCurrentPage] = useState(1);
  const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    dispatch(fetchReceipts({ page: currentPage, limit: 8 }));
  }, [dispatch, currentPage]);

  const handlePageChange = (page: number) => {
    if (pagination && page >= 1 && page <= pagination.totalPages) {
      setCurrentPage(page);
    }
  };

  const handleOpenDetails = async (receipt: Receipt) => {
    toast.loading('Loading full receipt details...', { id: 'details-toast' });
    try {
      const response = await receiptService.getById(receipt.id);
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

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this receipt and its transactions?')) {
      return;
    }

    setDeletingId(id);
    try {
      const response = await receiptService.delete(id);
      if (response.success) {
        toast.success('Receipt deleted successfully');
        dispatch(fetchReceipts({ page: currentPage, limit: 8 }));
        if (selectedReceipt?.id === id) {
          setViewModalOpen(false);
        }
      } else {
        toast.error(response.message || 'Delete failed');
      }
    } catch {
      toast.error('Failed to delete receipt.');
    } finally {
      setDeletingId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'extracted':
        return <span className="badge badge-success">Extracted</span>;
      case 'processing':
        return <span className="badge badge-warning flex gap-1 items-center"><Loader2 className="w-3 h-3 animate-spin" /> Processing</span>;
      case 'failed':
        return <span className="badge badge-danger">Failed</span>;
      default:
        return <span className="badge badge-primary">Uploaded</span>;
    }
  };

  return (
    <div className="space-y-8 page-transition">
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight">
          Receipt <span className="gradient-text">History</span>
        </h1>
        <p className="text-surface-200/60 text-sm mt-1">
          Review, analyze, and delete your past uploads and transaction records.
        </p>
      </div>

      {/* Receipts Table / List */}
      <div className="glass-card border border-primary-500/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-primary-500/10 text-xs font-semibold uppercase tracking-wider text-surface-200/40 bg-white/5">
                <th className="p-4">Original Filename</th>
                <th className="p-4">Uploaded Date</th>
                <th className="p-4">Status</th>
                <th className="p-4">Extracted Amount</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary-500/5 text-sm">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={5} className="p-4">
                      <div className="h-10 skeleton w-full" />
                    </td>
                  </tr>
                ))
              ) : receipts && receipts.length > 0 ? (
                receipts.map((receipt) => {
                  const savedTx = receipt.transactions?.[0];
                  return (
                    <tr key={receipt.id} className="hover:bg-white/5 transition-colors group">
                      <td className="p-4 font-medium text-white max-w-[200px] truncate flex items-center gap-2">
                        <FileText className="w-4 h-4 text-primary-400 shrink-0" />
                        <span className="truncate">{receipt.original_filename}</span>
                      </td>
                      <td className="p-4 text-surface-200/60">
                        {formatDate(receipt.created_at)}
                      </td>
                      <td className="p-4">
                        {getStatusBadge(receipt.status)}
                      </td>
                      <td className="p-4 font-bold text-white">
                        {savedTx ? formatCurrency(parseFloat(savedTx.amount as any)) : '—'}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handleOpenDetails(receipt)}
                            className="p-1.5 rounded-lg bg-white/5 hover:bg-primary-500/15 text-surface-200 hover:text-primary-300 transition-colors"
                            title="View receipt data"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(receipt.id)}
                            disabled={deletingId === receipt.id}
                            className="p-1.5 rounded-lg bg-white/5 hover:bg-danger-500/15 text-surface-200 hover:text-danger-400 transition-colors"
                            title="Delete receipt"
                          >
                            {deletingId === receipt.id ? (
                              <Loader2 className="w-4 h-4 animate-spin text-danger-400" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-surface-200/40">
                    No receipt records found. Upload a receipt to start.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Server side Pagination bar */}
        {pagination && pagination.totalPages > 1 && (
          <div className="p-4 border-t border-primary-500/10 flex justify-between items-center bg-white/5">
            <span className="text-xs text-surface-200/50">
              Showing page {pagination.page} of {pagination.totalPages} ({pagination.total} receipts total)
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1 || loading}
                className="btn-secondary py-1.5 px-3 text-xs"
              >
                <ChevronLeft className="w-4 h-4" /> Prev
              </button>
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === pagination.totalPages || loading}
                className="btn-secondary py-1.5 px-3 text-xs"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* View Details Modal */}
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
              {/* If processed successfully */}
              {selectedReceipt.transactions && selectedReceipt.transactions.length > 0 ? (
                selectedReceipt.transactions.map((tx) => (
                  <div key={tx.id} className="space-y-6">
                    {/* Big Stats Row */}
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

                    {/* Metadata fields */}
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

                      {/* Receipt File Link */}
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
              ) : (
                <div className="text-center py-10">
                  <Info className="w-12 h-12 text-warning-400 mx-auto mb-3" />
                  <h4 className="text-md font-bold text-white">No Transaction Saved</h4>
                  <p className="text-sm text-surface-200/50 mt-1 max-w-sm mx-auto">
                    This receipt has status "{selectedReceipt.status}". Extracted details were either not saved or failed processing.
                  </p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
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

export default ReceiptHistory;

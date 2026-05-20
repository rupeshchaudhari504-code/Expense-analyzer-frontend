import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { useAppDispatch, useAppSelector } from '../hooks/useRedux';
import {
  uploadReceipt,
  extractReceipt,
  saveTransaction,
  updateExtractedData,
  resetUpload,
} from '../redux/receiptSlice';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import {
  Upload,
  FileText,
  Image as ImageIcon,
  Loader2,
  CheckCircle,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  Sparkles,
  Info,
} from 'lucide-react';
import { EXPENSE_CATEGORIES, PAYMENT_METHODS } from '../types';
import { getConfidenceLevel } from '../utils/helpers';

const UploadReceipt: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const {
    currentReceipt,
    extractedData,
    ocrText,
    uploadProgress,
    loading,
    extracting,
    saving,
    error,
  } = useAppSelector((state) => state.receipt);

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [showOcrText, setShowOcrText] = useState(false);

  // Notes state
  const [notes, setNotes] = useState('');

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      const selectedFile = acceptedFiles[0];
      if (!selectedFile) return;

      setFile(selectedFile);
      dispatch(resetUpload());

      // Create local preview if image
      if (selectedFile.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setPreviewUrl(reader.result as string);
        };
        reader.readAsDataURL(selectedFile);
      } else {
        setPreviewUrl(null); // PDF or other
      }

      try {
        // Step 1: Upload
        const uploadResultAction = await dispatch(uploadReceipt(selectedFile));
        if (uploadReceipt.fulfilled.match(uploadResultAction)) {
          const receipt = uploadResultAction.payload;
          toast.success('File uploaded successfully!');

          // Step 2: Extract AI Data
          toast.loading('AI is processing and extracting details...', { id: 'extract-toast' });
          const extractAction = await dispatch(extractReceipt(receipt.id));
          toast.dismiss('extract-toast');

          if (extractReceipt.fulfilled.match(extractAction)) {
            toast.success('Transaction details extracted!');
          } else {
            toast.error((extractAction.payload as string) || 'AI extraction failed');
          }
        } else {
          toast.error((uploadResultAction.payload as string) || 'File upload failed');
        }
      } catch (err) {
        toast.dismiss('extract-toast');
        toast.error('An unexpected error occurred during processing.');
      }
    },
    [dispatch]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxFiles: 1,
    accept: {
      'image/*': [],
      'application/pdf': [],
    },
  });

  const handleFieldChange = (field: string, value: any) => {
    dispatch(updateExtractedData({ [field]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentReceipt || !extractedData) return;

    if (!extractedData.merchant.trim()) {
      toast.error('Merchant name cannot be empty');
      return;
    }
    if (isNaN(extractedData.amount) || extractedData.amount <= 0) {
      toast.error('Please enter a valid amount greater than 0');
      return;
    }
    if (!extractedData.transaction_date) {
      toast.error('Transaction date is required');
      return;
    }

    try {
      const resultAction = await dispatch(
        saveTransaction({
          receipt_id: currentReceipt.id,
          merchant: extractedData.merchant,
          amount: extractedData.amount,
          transaction_date: extractedData.transaction_date,
          category: extractedData.category,
          payment_method: extractedData.payment_method,
          confidence_score: extractedData.confidence_score,
          notes,
        })
      );

      if (saveTransaction.fulfilled.match(resultAction)) {
        toast.success('Transaction saved successfully!');
        dispatch(resetUpload());
        setFile(null);
        setPreviewUrl(null);
        setNotes('');
        navigate('/dashboard');
      } else {
        toast.error((resultAction.payload as string) || 'Failed to save transaction');
      }
    } catch (err) {
      toast.error('Failed to save transaction.');
    }
  };

  const handleReset = () => {
    dispatch(resetUpload());
    setFile(null);
    setPreviewUrl(null);
    setNotes('');
  };

  const confidenceInfo = extractedData ? getConfidenceLevel(extractedData.confidence_score) : null;

  return (
    <div className="space-y-8 page-transition max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight">
          Analyze <span className="gradient-text">Receipt</span>
        </h1>
        <p className="text-surface-200/60 text-sm mt-1">
          Upload receipt/bill images or PDFs. Our AI will automatically extract transaction details.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Upload Zone & Preview (Left 5 Columns) */}
        <div className="lg:col-span-5 space-y-6">
          {!file ? (
            <div
              {...getRootProps()}
              className={`upload-zone h-80 flex flex-col justify-center items-center gap-4 ${
                isDragActive ? 'active' : ''
              }`}
            >
              <input {...getInputProps()} />
              <div className="p-4 bg-primary-500/10 rounded-2xl border border-primary-500/20 text-primary-300">
                <Upload className="w-8 h-8" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">
                  {isDragActive ? 'Drop your receipt here!' : 'Drag & drop your receipt'}
                </p>
                <p className="text-xs text-surface-200/40 mt-1">Images or PDFs up to 10MB</p>
              </div>
              <button type="button" className="btn-secondary py-2 text-xs">
                Browse Files
              </button>
            </div>
          ) : (
            <div className="glass-card overflow-hidden border border-primary-500/10">
              <div className="p-4 border-b border-primary-500/10 bg-white/5 flex justify-between items-center">
                <span className="text-xs font-semibold text-white truncate max-w-[200px]">
                  {file.name}
                </span>
                <button
                  onClick={handleReset}
                  className="text-xs text-danger-400 hover:text-danger-300 font-semibold"
                >
                  Remove
                </button>
              </div>
              <div className="p-6 bg-surface-950/40 flex items-center justify-center min-h-[300px] max-h-[450px] overflow-hidden">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Receipt Preview"
                    className="max-h-[350px] object-contain rounded-lg border border-primary-500/10"
                  />
                ) : (
                  <div className="text-center p-8 text-surface-200/40 flex flex-col items-center">
                    <FileText className="w-16 h-16 mb-3 text-primary-400" />
                    <p className="text-sm font-semibold">PDF File Uploaded</p>
                    <p className="text-xs mt-1">Ready for text extraction</p>
                  </div>
                )}
              </div>

              {/* Upload Progress Indicator */}
              {loading && uploadProgress < 100 && (
                <div className="p-4 bg-white/5 border-t border-primary-500/10">
                  <div className="flex justify-between text-xs text-surface-200/60 mb-1.5 font-medium">
                    <span>Uploading receipt...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-surface-900 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-primary-500 to-primary-300 transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Verification Form / Extracted Details (Right 7 Columns) */}
        <div className="lg:col-span-7">
          {/* Default state when nothing is uploaded */}
          {!file && (
            <div className="glass-card p-12 text-center border border-primary-500/10 flex flex-col items-center justify-center min-h-[350px]">
              <Sparkles className="w-12 h-12 text-indigo-400 mb-4 animate-pulse" />
              <h3 className="text-lg font-bold text-white mb-1">Upload to start analysis</h3>
              <p className="text-sm text-surface-200/50 max-w-sm">
                Once uploaded, our OCR and deep AI will read the bill, parse items, merchants, payment methods, and compute confidence.
              </p>
            </div>
          )}

          {/* Extracting Loading skeleton */}
          {file && extracting && (
            <div className="glass-card p-8 border border-primary-500/10 space-y-6">
              <div className="flex items-center gap-3">
                <Loader2 className="w-5 h-5 text-primary-400 animate-spin" />
                <h3 className="text-md font-bold text-white">AI is reading your receipt...</h3>
              </div>
              <div className="space-y-4">
                <div className="h-10 skeleton w-full" />
                <div className="h-10 skeleton w-3/4" />
                <div className="h-10 skeleton w-full" />
                <div className="h-24 skeleton w-full" />
              </div>
            </div>
          )}

          {/* Extracted Form Editor */}
          {file && !extracting && extractedData && (
            <div className="glass-card p-8 border border-primary-500/10 space-y-6">
              <div className="flex justify-between items-center border-b border-primary-500/10 pb-4">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-indigo-400" /> Verify Extracted Details
                  </h3>
                  <p className="text-xs text-surface-200/50 mt-1">
                    AI values shown below. Please check and correct errors before saving.
                  </p>
                </div>
                {confidenceInfo && (
                  <div className="text-right">
                    <span className={`badge ${confidenceInfo.color}`}>
                      {confidenceInfo.label} Confidence
                    </span>
                    <p className="text-[10px] text-surface-200/40 mt-1">
                      Score: {(extractedData.confidence_score * 100).toFixed(0)}%
                    </p>
                  </div>
                )}
              </div>

              <form onSubmit={handleSave} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Merchant Name */}
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-surface-200/70 uppercase tracking-wider mb-2">
                      Merchant Name
                    </label>
                    <input
                      type="text"
                      required
                      value={extractedData.merchant}
                      onChange={(e) => handleFieldChange('merchant', e.target.value)}
                      className="input-field"
                    />
                  </div>

                  {/* Transaction Amount */}
                  <div>
                    <label className="block text-xs font-semibold text-surface-200/70 uppercase tracking-wider mb-2">
                      Amount (₹)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={extractedData.amount || ''}
                      onChange={(e) => handleFieldChange('amount', parseFloat(e.target.value))}
                      className="input-field"
                    />
                  </div>

                  {/* Transaction Date */}
                  <div>
                    <label className="block text-xs font-semibold text-surface-200/70 uppercase tracking-wider mb-2">
                      Transaction Date
                    </label>
                    <input
                      type="date"
                      required
                      value={extractedData.transaction_date}
                      onChange={(e) => handleFieldChange('transaction_date', e.target.value)}
                      className="input-field"
                    />
                  </div>

                  {/* Expense Category */}
                  <div>
                    <label className="block text-xs font-semibold text-surface-200/70 uppercase tracking-wider mb-2">
                      Category
                    </label>
                    <select
                      value={extractedData.category}
                      onChange={(e) => handleFieldChange('category', e.target.value)}
                      className="input-field py-3 text-surface-200"
                    >
                      {EXPENSE_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat} className="bg-surface-900">
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Payment Method */}
                  <div>
                    <label className="block text-xs font-semibold text-surface-200/70 uppercase tracking-wider mb-2">
                      Payment Method
                    </label>
                    <select
                      value={extractedData.payment_method}
                      onChange={(e) => handleFieldChange('payment_method', e.target.value)}
                      className="input-field py-3 text-surface-200"
                    >
                      {PAYMENT_METHODS.map((method) => (
                        <option key={method} value={method} className="bg-surface-900">
                          {method}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Additional Notes */}
                <div>
                  <label className="block text-xs font-semibold text-surface-200/70 uppercase tracking-wider mb-2">
                    Additional Notes (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Enter any additional items list, context or tags..."
                    className="input-field resize-none"
                  />
                </div>

                {/* OCR Text Accordion (Advanced troubleshooting) */}
                {ocrText && (
                  <div className="border border-primary-500/10 rounded-xl overflow-hidden bg-white/5">
                    <button
                      type="button"
                      onClick={() => setShowOcrText(!showOcrText)}
                      className="w-full px-4 py-3 flex justify-between items-center text-xs font-semibold text-surface-200/60 uppercase tracking-wider hover:bg-white/5 transition-colors"
                    >
                      <span>Show OCR Text (Raw extracted text)</span>
                      <span>{showOcrText ? 'Collapse' : 'Expand'}</span>
                    </button>
                    {showOcrText && (
                      <div className="p-4 bg-surface-950/80 max-h-40 overflow-y-auto border-t border-primary-500/10 text-xs font-mono text-surface-200/70 whitespace-pre-wrap">
                        {ocrText}
                      </div>
                    )}
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-4 pt-4">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="btn-secondary flex-1"
                    disabled={saving}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary flex-1" disabled={saving}>
                    {saving ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        Save Transaction <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Handling failed state */}
          {file && !extracting && !extractedData && error && (
            <div className="glass-card p-8 border border-danger-500/20 bg-danger-500/5 text-center flex flex-col items-center">
              <AlertTriangle className="w-12 h-12 text-danger-400 mb-3" />
              <h3 className="text-lg font-bold text-white mb-1">Extraction Failed</h3>
              <p className="text-sm text-surface-200/60 max-w-sm mb-6">{error}</p>
              <div className="flex gap-4 w-full max-w-xs">
                <button onClick={handleReset} className="btn-secondary flex-1 text-xs">
                  Upload another
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UploadReceipt;

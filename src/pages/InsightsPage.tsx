import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks/useRedux';
import { fetchInsights } from '../redux/dashboardSlice';
import { Sparkles, RefreshCw, Loader2, BarChart, Info, AlertCircle } from 'lucide-react';

const InsightsPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { insights, loadingInsights } = useAppSelector((state) => state.dashboard);

  useEffect(() => {
    dispatch(fetchInsights());
  }, [dispatch]);

  const handleRefresh = () => {
    dispatch(fetchInsights(true));
  };

  return (
    <div className="space-y-8 page-transition">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">
            Smart AI <span className="gradient-text">Insights</span>
          </h1>
          <p className="text-surface-200/60 text-sm mt-1">
            Deep-dive financial advisor parsing your overall records to identify leaks, changes, and optimization opportunities.
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={loadingInsights}
          className="btn-primary"
        >
          {loadingInsights ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Analyzing patterns...
            </>
          ) : (
            <>
              <RefreshCw className="w-4 h-4" />
              Regenerate Insights
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Explanation Card */}
        <div className="glass-card p-6 border border-indigo-500/20 bg-indigo-500/5 space-y-4 md:col-span-1 h-fit">
          <div className="p-3 bg-indigo-500/10 rounded-xl border border-indigo-500/20 w-fit text-indigo-400">
            <Sparkles className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white">How it works</h3>
          <p className="text-sm text-surface-200/70 leading-relaxed">
            Our finance engine regularly analyzes your transaction behavior across multiple angles:
          </p>
          <ul className="space-y-3.5 text-xs text-surface-200/60 list-disc list-inside">
            <li>Month-over-month category deviations.</li>
            <li>Weekend vs Weekday shopping patterns.</li>
            <li>Vendor frequency and high concentration warnings.</li>
            <li>Deep semantic review of items listed on invoices.</li>
          </ul>
          <div className="pt-2 flex gap-2 items-center text-xs text-indigo-300">
            <Info className="w-4 h-4" />
            <span>Updated in real-time as you upload bills.</span>
          </div>
        </div>

        {/* Generated list of cards */}
        <div className="md:col-span-2 space-y-4">
          {loadingInsights ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-28 skeleton w-full" />
            ))
          ) : insights && insights.length > 0 ? (
            insights.map((insight, index) => {
              // Extract icon type or category based on keyword
              let icon = '📊';
              let title = 'Spending Insight';
              let borderClass = 'border-primary-500/10 hover:border-primary-500/25';
              let badgeColor = 'badge-primary';

              if (insight.includes('📈') || insight.includes('increased')) {
                icon = '📈';
                title = 'Spending Alert';
                borderClass = 'border-warning-500/20 hover:border-warning-500/35 bg-warning-500/5';
                badgeColor = 'badge-warning';
              } else if (insight.includes('📉') || insight.includes('decreased')) {
                icon = '📉';
                title = 'Savings Achievement';
                borderClass = 'border-success-500/20 hover:border-success-500/35 bg-success-500/5';
                badgeColor = 'badge-success';
              } else if (insight.includes('🏪') || insight.includes('purchases')) {
                icon = '🏪';
                title = 'Merchant Frequency';
                borderClass = 'border-indigo-500/15 hover:border-indigo-500/30';
                badgeColor = 'badge-primary';
              }

              // Strip the leading emoji if present for cleaner styling
              const cleanInsight = insight.replace(/^[📈📉🏪🗓️🏷️🤖]\s*/, '');

              return (
                <div
                  key={index}
                  className={`glass-card p-6 border flex gap-4 items-start transition-all duration-200 ${borderClass}`}
                >
                  <div className="text-3xl p-2.5 bg-white/5 rounded-xl shrink-0">{icon}</div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className={`badge text-[9px] uppercase tracking-wider ${badgeColor}`}>
                        {title}
                      </span>
                    </div>
                    <p className="text-sm md:text-base font-medium text-white leading-relaxed">
                      {cleanInsight}
                    </p>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="glass-card p-12 border border-primary-500/10 text-center flex flex-col items-center justify-center">
              <AlertCircle className="w-12 h-12 text-surface-200/20 mb-3" />
              <h4 className="font-bold text-white">No Insights Found</h4>
              <p className="text-sm text-surface-200/50 mt-1 max-w-xs">
                We need a few transaction records to analyze your spending. Try uploading some receipts first!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InsightsPage;

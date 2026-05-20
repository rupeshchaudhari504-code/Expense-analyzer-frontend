import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks/useRedux';
import { fetchStats, fetchCharts, fetchInsights } from '../redux/dashboardSlice';
import { formatCurrency, formatDate, getCategoryColor } from '../utils/helpers';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from 'recharts';
import {
  IndianRupee,
  Calendar,
  Tag,
  Receipt,
  ArrowUpRight,
  TrendingUp,
  Sparkles,
  RefreshCw,
  Loader2,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard: React.FC = () => {
  const dispatch = useAppDispatch();
  const {
    stats,
    charts,
    insights,
    loadingStats,
    loadingCharts,
    loadingInsights,
  } = useAppSelector((state) => state.dashboard);

  const { user } = useAppSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchStats());
    dispatch(fetchCharts());
    dispatch(fetchInsights());
  }, [dispatch]);

  const handleRefreshInsights = () => {
    dispatch(fetchInsights(true));
  };

  const isPageLoading = loadingStats || loadingCharts;

  return (
    <div className="space-y-8 page-transition">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">
            Hi, <span className="gradient-text">{user?.name || 'User'}</span>
          </h1>
          <p className="text-surface-200/60 text-sm mt-1">
            Here's a breakdown of your transaction analytics and smart insights.
          </p>
        </div>
        <Link to="/upload" className="btn-primary">
          <Receipt className="w-4 h-4" />
          Analyze New Receipt
        </Link>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {isPageLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="kpi-card h-32 skeleton" />
          ))
        ) : (
          <>
            {/* Total Expenses */}
            <div className="kpi-card">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-surface-200/60">
                    Total Expenses
                  </p>
                  <h3 className="text-2xl font-bold text-white mt-2">
                    {formatCurrency(stats?.totalExpenses || 0)}
                  </h3>
                </div>
                <div className="p-3 bg-primary-500/10 rounded-xl border border-primary-500/20">
                  <IndianRupee className="w-5 h-5 text-primary-300" />
                </div>
              </div>
              <p className="text-xs text-surface-200/50 mt-4 flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5 text-accent-400" /> Cumulative spending tracked
              </p>
            </div>

            {/* Monthly Expenses */}
            <div className="kpi-card">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-surface-200/60">
                    Monthly Expenses
                  </p>
                  <h3 className="text-2xl font-bold text-white mt-2">
                    {formatCurrency(stats?.monthlyExpenses || 0)}
                  </h3>
                </div>
                <div className="p-3 bg-accent-500/10 rounded-xl border border-accent-500/20">
                  <Calendar className="w-5 h-5 text-accent-300" />
                </div>
              </div>
              <p className="text-xs text-surface-200/50 mt-4">For the current calendar month</p>
            </div>

            {/* Top Spending Category */}
            <div className="kpi-card">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-surface-200/60">
                    Top Category
                  </p>
                  <h3 className="text-2xl font-bold text-white mt-2 truncate max-w-[160px]">
                    {stats?.topCategory || 'N/A'}
                  </h3>
                </div>
                <div className="p-3 bg-warning-500/10 rounded-xl border border-warning-500/20">
                  <Tag className="w-5 h-5 text-warning-400" />
                </div>
              </div>
              <p className="text-xs text-surface-200/50 mt-4 truncate">
                {stats?.topCategoryAmount ? `${formatCurrency(stats.topCategoryAmount)} spent` : 'No data available'}
              </p>
            </div>

            {/* Total Receipts */}
            <div className="kpi-card">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-surface-200/60">
                    Total Receipts
                  </p>
                  <h3 className="text-2xl font-bold text-white mt-2">
                    {stats?.totalReceipts || 0}
                  </h3>
                </div>
                <div className="p-3 bg-indigo-500/10 rounded-xl border border-indigo-500/20">
                  <Receipt className="w-5 h-5 text-indigo-300" />
                </div>
              </div>
              <p className="text-xs text-surface-200/50 mt-4">Verified digital transactions</p>
            </div>
          </>
        )}
      </div>

      {/* Main Charts & Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Spending Trend (Area Chart) */}
        <div className="lg:col-span-2 glass-card p-6 border border-primary-500/10">
          <h3 className="text-lg font-bold text-white mb-6">Monthly Spending Trend</h3>
          <div className="h-80 w-full">
            {isPageLoading ? (
              <div className="w-full h-full skeleton" />
            ) : charts?.monthlyTrend && charts.monthlyTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={charts.monthlyTrend}>
                  <defs>
                    <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" stroke="#64748b" fontSize={11} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      borderColor: 'rgba(99, 102, 241, 0.2)',
                      borderRadius: '0.75rem',
                      color: '#fff',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="total"
                    stroke="#6366f1"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorTotal)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-surface-200/40">
                <TrendingUp className="w-12 h-12 mb-2" />
                <p>Not enough trend data to visualize.</p>
              </div>
            )}
          </div>
        </div>

        {/* Category Breakdown (Pie Chart) */}
        <div className="glass-card p-6 border border-primary-500/10">
          <h3 className="text-lg font-bold text-white mb-6">Category Allocation</h3>
          <div className="h-80 w-full flex flex-col items-center justify-center">
            {isPageLoading ? (
              <div className="w-full h-full skeleton" />
            ) : charts?.categoryBreakdown && charts.categoryBreakdown.length > 0 ? (
              <>
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={charts.categoryBreakdown}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={4}
                        dataKey="total"
                        nameKey="category"
                      >
                        {charts.categoryBreakdown.map((entry: any, index: number) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={getCategoryColor(entry.category || 'Other')}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value: any) => [`₹${parseFloat(value).toLocaleString()}`, 'Spent']}
                        contentStyle={{
                          backgroundColor: '#1e293b',
                          borderColor: 'rgba(99, 102, 241, 0.2)',
                          borderRadius: '0.75rem',
                          color: '#fff',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                {/* Category Custom Legend */}
                <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 mt-4 max-h-20 overflow-y-auto w-full px-2">
                  {charts.categoryBreakdown.slice(0, 5).map((entry: any, idx: number) => (
                    <div key={idx} className="flex items-center gap-1.5 text-xs text-surface-200/70">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: getCategoryColor(entry.category || 'Other') }}
                      />
                      <span>{entry.category}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center text-surface-200/40">
                <Tag className="w-12 h-12 mb-2" />
                <p>No category breakdown available.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* AI Insights & Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Smart AI Insights */}
        <div className="glass-card p-6 border border-primary-500/10 lg:col-span-1">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400" /> Smart AI Insights
            </h3>
            <button
              onClick={handleRefreshInsights}
              disabled={loadingInsights}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-surface-200 transition-colors"
              title="Refresh AI insights"
            >
              {loadingInsights ? (
                <Loader2 className="w-4 h-4 animate-spin text-primary-400" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
            </button>
          </div>

          <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1">
            {loadingInsights ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-16 skeleton" />
              ))
            ) : insights && insights.length > 0 ? (
              insights.map((insight, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/10 text-sm text-surface-200/90 flex gap-3 leading-relaxed hover:border-indigo-500/25 transition-colors"
                >
                  <div>{insight}</div>
                </div>
              ))
            ) : (
              <div className="text-center py-12 text-surface-200/40 text-sm">
                No insights generated yet. Add transactions or refresh to generate details.
              </div>
            )}
          </div>
        </div>

        {/* Recent Transactions List */}
        <div className="glass-card p-6 border border-primary-500/10 lg:col-span-2">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-white">Recent Transactions</h3>
            <Link
              to="/receipts"
              className="text-xs text-primary-400 hover:text-primary-300 font-semibold flex items-center gap-1"
            >
              View History <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-primary-500/10 text-xs font-semibold uppercase tracking-wider text-surface-200/40">
                  <th className="pb-3 font-semibold">Merchant</th>
                  <th className="pb-3 font-semibold">Date</th>
                  <th className="pb-3 font-semibold">Category</th>
                  <th className="pb-3 font-semibold text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-primary-500/5 text-sm">
                {isPageLoading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <tr key={i}>
                      <td colSpan={4} className="py-4">
                        <div className="h-8 skeleton w-full" />
                      </td>
                    </tr>
                  ))
                ) : charts?.recentTransactions && charts.recentTransactions.length > 0 ? (
                  charts.recentTransactions.slice(0, 5).map((tx) => (
                    <tr key={tx.id} className="hover:bg-white/5 transition-colors group">
                      <td className="py-3.5 font-medium text-white group-hover:text-primary-300 transition-colors">
                        {tx.merchant}
                      </td>
                      <td className="py-3.5 text-surface-200/60">{formatDate(tx.transaction_date)}</td>
                      <td className="py-3.5">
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
                      <td className="py-3.5 text-right font-bold text-white">
                        {formatCurrency(parseFloat(tx.amount as any))}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-surface-200/40">
                      No transactions recorded yet. Click above to analyze a receipt.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

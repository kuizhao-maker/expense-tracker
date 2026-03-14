'use client';

import { useMemo } from 'react';
import { Expense, CATEGORY_CONFIG } from '../types/expense';

interface DashboardProps {
  expenses: Expense[];
  onNavigateToAdd: () => void;
  onNavigateToExpenses: () => void;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
}

function formatCurrencyCompact(amount: number): string {
  if (amount >= 10000) return `$${(amount / 1000).toFixed(1)}k`;
  return formatCurrency(amount);
}

// ── Donut Chart ──────────────────────────────────────────────────────────────
interface DonutSlice {
  label: string;
  value: number;
  color: string;
}

function DonutChart({ data, total }: { data: DonutSlice[]; total: number }) {
  const cx = 80;
  const cy = 80;
  const r = 58;
  const strokeWidth = 22;
  const circumference = 2 * Math.PI * r;
  const gap = 3;

  // Pre-compute segments: compute cumulative start angle without mutation
  const filteredData = data.filter(item => item.value / total >= 0.005);
  const segments = filteredData.map((item, i, arr) => {
    const cumPercent = arr.slice(0, i).reduce((sum, d) => sum + d.value / total, 0);
    const percent = item.value / total;
    const startAngle = cumPercent * 360 - 90;
    return { ...item, percent, startAngle };
  });

  return (
    <svg viewBox="0 0 160 160" width="160" height="160" className="shrink-0">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#F1F5F9" strokeWidth={strokeWidth} />
      {segments.map((seg, i) => {
        const dashLength = Math.max(0, seg.percent * circumference - gap);
        return (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={seg.color}
            strokeWidth={strokeWidth}
            strokeDasharray={`${dashLength} ${circumference}`}
            transform={`rotate(${seg.startAngle} ${cx} ${cy})`}
          />
        );
      })}
      <text x={cx} y={cy - 6} textAnchor="middle" fontSize="15" fontWeight="700" fill="#0F172A">
        {formatCurrencyCompact(total)}
      </text>
      <text x={cx} y={cy + 12} textAnchor="middle" fontSize="10" fill="#94A3B8">
        total
      </text>
    </svg>
  );
}

// ── Bar Chart ────────────────────────────────────────────────────────────────
interface BarData {
  label: string;
  value: number;
}

function BarChart({ data }: { data: BarData[] }) {
  const max = Math.max(...data.map(d => d.value), 1);
  const barWidth = 32;
  const barGap = 12;
  const paddingLeft = 52;
  const paddingRight = 12;
  const paddingBottom = 28;
  const paddingTop = 12;
  const chartHeight = 120;
  const totalWidth = paddingLeft + data.length * (barWidth + barGap) - barGap + paddingRight;
  const totalHeight = chartHeight + paddingBottom + paddingTop;
  const numTicks = 4;
  const ticks = Array.from({ length: numTicks + 1 }, (_, i) => (max * i) / numTicks);

  return (
    <svg
      viewBox={`0 0 ${totalWidth} ${totalHeight}`}
      width="100%"
      preserveAspectRatio="xMidYMid meet"
      style={{ maxHeight: 200 }}
    >
      {ticks.map((tick, i) => {
        const y = paddingTop + chartHeight - (tick / max) * chartHeight;
        return (
          <g key={i}>
            <line x1={paddingLeft} y1={y} x2={totalWidth - paddingRight} y2={y} stroke="#F1F5F9" strokeWidth="1" />
            <text x={paddingLeft - 6} y={y + 4} textAnchor="end" fontSize="9" fill="#94A3B8">
              {tick >= 1000 ? `$${(tick / 1000).toFixed(1)}k` : `$${Math.round(tick)}`}
            </text>
          </g>
        );
      })}
      {data.map((item, i) => {
        const x = paddingLeft + i * (barWidth + barGap);
        const barHeight = max > 0 ? (item.value / max) * chartHeight : 0;
        const y = paddingTop + chartHeight - barHeight;
        return (
          <g key={i}>
            <rect x={x} y={paddingTop} width={barWidth} height={chartHeight} fill="#F8FAFC" rx="4" />
            {item.value > 0 && (
              <rect x={x} y={y} width={barWidth} height={barHeight} fill="#4F46E5" rx="4" opacity="0.85" />
            )}
            <text x={x + barWidth / 2} y={totalHeight - 8} textAnchor="middle" fontSize="10" fill="#64748B">
              {item.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// ── Dashboard ────────────────────────────────────────────────────────────────
export default function Dashboard({ expenses, onNavigateToAdd, onNavigateToExpenses }: DashboardProps) {
  const stats = useMemo(() => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    const total = expenses.reduce((sum, e) => sum + e.amount, 0);

    const thisMonthExpenses = expenses.filter(e => {
      const d = new Date(e.date);
      return d.getFullYear() === currentYear && d.getMonth() === currentMonth;
    });
    const thisMonthTotal = thisMonthExpenses.reduce((sum, e) => sum + e.amount, 0);

    const lastMonthDate = new Date(currentYear, currentMonth - 1, 1);
    const lastMonthExpenses = expenses.filter(e => {
      const d = new Date(e.date);
      return d.getFullYear() === lastMonthDate.getFullYear() && d.getMonth() === lastMonthDate.getMonth();
    });
    const lastMonthTotal = lastMonthExpenses.reduce((sum, e) => sum + e.amount, 0);

    // Monthly average (based on distinct months with data)
    const monthSet = new Set(expenses.map(e => e.date.substring(0, 7)));
    const avgMonthly = monthSet.size > 0 ? total / monthSet.size : 0;

    // By category
    const byCategory: Record<string, number> = {};
    expenses.forEach(e => {
      byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;
    });
    const sortedCategories = Object.entries(byCategory)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 6);

    // Last 6 months bar chart data
    const monthlyData: BarData[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(currentYear, currentMonth - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleString('default', { month: 'short' });
      const value = expenses
        .filter(e => e.date.startsWith(key))
        .reduce((sum, e) => sum + e.amount, 0);
      monthlyData.push({ label, value });
    }

    // Month-over-month change
    const momChange = lastMonthTotal > 0
      ? ((thisMonthTotal - lastMonthTotal) / lastMonthTotal) * 100
      : null;

    return { total, thisMonthTotal, lastMonthTotal, avgMonthly, sortedCategories, monthlyData, momChange };
  }, [expenses]);

  if (expenses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="w-20 h-20 bg-indigo-50 rounded-2xl flex items-center justify-center mb-6">
          <svg className="w-10 h-10 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">No expenses yet</h2>
        <p className="text-slate-500 mb-8 max-w-sm">
          Start tracking your spending to unlock insights, charts, and analytics.
        </p>
        <button
          onClick={onNavigateToAdd}
          className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-500/25"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add your first expense
        </button>
      </div>
    );
  }

  const donutData = stats.sortedCategories.map(([category, value]) => ({
    label: category,
    value,
    color: CATEGORY_CONFIG[category]?.color ?? '#6B7280',
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-500 text-sm mt-0.5">Your spending at a glance</p>
        </div>
        <button
          onClick={onNavigateToAdd}
          className="hidden sm:flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-500/20"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Expense
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="All-time Total"
          value={formatCurrency(stats.total)}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          }
          iconBg="bg-indigo-50"
          iconColor="text-indigo-600"
          sub={`${expenses.length} transactions`}
        />
        <StatCard
          label="This Month"
          value={formatCurrency(stats.thisMonthTotal)}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          }
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
          sub={
            stats.momChange !== null ? (
              <span className={stats.momChange >= 0 ? 'text-red-500' : 'text-emerald-600'}>
                {stats.momChange >= 0 ? '↑' : '↓'} {Math.abs(stats.momChange).toFixed(0)}% vs last month
              </span>
            ) : (
              'First month of data'
            )
          }
        />
        <StatCard
          label="Last Month"
          value={formatCurrency(stats.lastMonthTotal)}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          }
          iconBg="bg-violet-50"
          iconColor="text-violet-600"
          sub="Previous month"
        />
        <StatCard
          label="Avg / Month"
          value={formatCurrency(stats.avgMonthly)}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          }
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
          sub="Monthly average"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category breakdown */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h2 className="text-base font-semibold text-slate-900 mb-5">Spending by Category</h2>
          {stats.sortedCategories.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-8">No data</p>
          ) : (
            <div className="flex items-start gap-6">
              <DonutChart data={donutData} total={stats.total} />
              <div className="flex-1 space-y-2.5 min-w-0">
                {stats.sortedCategories.map(([category, amount]) => {
                  const config = CATEGORY_CONFIG[category];
                  const pct = (amount / stats.total) * 100;
                  return (
                    <div key={category}>
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: config?.color ?? '#6B7280' }}
                          />
                          <span className="text-xs text-slate-600 truncate">{category}</span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 ml-2">
                          <span className="text-xs font-semibold text-slate-900">{formatCurrency(amount)}</span>
                          <span className="text-xs text-slate-400 w-9 text-right">{pct.toFixed(0)}%</span>
                        </div>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${pct}%`, backgroundColor: config?.color ?? '#6B7280' }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Monthly trend */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h2 className="text-base font-semibold text-slate-900 mb-5">Monthly Trend</h2>
          <BarChart data={stats.monthlyData} />
        </div>
      </div>

      {/* Recent transactions */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold text-slate-900">Recent Transactions</h2>
          <button
            onClick={onNavigateToExpenses}
            className="text-sm text-indigo-600 font-medium hover:text-indigo-700 transition-colors"
          >
            View all →
          </button>
        </div>
        <div className="space-y-1">
          {expenses.slice(0, 6).map(expense => {
            const config = CATEGORY_CONFIG[expense.category];
            return (
              <div
                key={expense.id}
                className="flex items-center gap-3 py-2.5 px-3 rounded-xl hover:bg-slate-50 transition-colors"
              >
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-base shrink-0"
                  style={{ backgroundColor: config?.bgColor ?? '#F3F4F6' }}
                >
                  {config?.icon ?? '📦'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{expense.description}</p>
                  <p className="text-xs text-slate-400">
                    {new Date(expense.date + 'T00:00:00').toLocaleDateString('en-US', {
                      month: 'short', day: 'numeric', year: 'numeric',
                    })}{' '}
                    · {expense.category}
                  </p>
                </div>
                <span className="text-sm font-semibold text-slate-900 shrink-0">
                  {formatCurrency(expense.amount)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── Stat Card ────────────────────────────────────────────────────────────────
interface StatCardProps {
  label: string;
  value: string;
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
  sub: React.ReactNode;
}

function StatCard({ label, value, icon, iconBg, iconColor, sub }: StatCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
      <div className="flex items-start justify-between mb-3">
        <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</p>
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${iconBg} ${iconColor}`}>
          {icon}
        </div>
      </div>
      <p className="text-2xl font-bold text-slate-900 mb-1">{value}</p>
      <p className="text-xs text-slate-400">{sub}</p>
    </div>
  );
}

'use client';

import { useState, useMemo } from 'react';
import { Expense, CATEGORIES, CATEGORY_CONFIG } from '../types/expense';

interface ExpenseListProps {
  expenses: Expense[];
  onDelete: (id: string) => void;
  onEdit: (expense: Expense) => void;
  onAdd: () => void;
}

type SortField = 'date' | 'amount' | 'category';
type SortOrder = 'asc' | 'desc';

function SortIcon({ field, sortField, sortOrder }: { field: SortField; sortField: SortField; sortOrder: SortOrder }) {
  return (
    <svg
      className={`w-3.5 h-3.5 inline ml-1 transition-opacity ${sortField === field ? 'opacity-100' : 'opacity-30'}`}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d={sortField === field && sortOrder === 'asc' ? 'M5 15l7-7 7 7' : 'M19 9l-7 7-7-7'}
      />
    </svg>
  );
}

function exportToCSV(expenses: Expense[]) {
  const headers = ['Date', 'Description', 'Category', 'Amount', 'Payment Method', 'Notes'];
  const rows = expenses.map(e => [
    e.date,
    e.description,
    e.category,
    e.amount.toFixed(2),
    e.paymentMethod,
    e.notes ?? '',
  ]);
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')),
  ].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `expenses-${new Date().toISOString().split('T')[0]}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
}

function formatDate(dateStr: string) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });
}

export default function ExpenseList({ expenses, onDelete, onEdit, onAdd }: ExpenseListProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return expenses
      .filter(e => {
        const q = search.toLowerCase();
        const matchesSearch =
          !search ||
          e.description.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q) ||
          e.paymentMethod.toLowerCase().includes(q) ||
          (e.notes ?? '').toLowerCase().includes(q);
        const matchesCategory = !categoryFilter || e.category === categoryFilter;
        const matchesFrom = !dateFrom || e.date >= dateFrom;
        const matchesTo = !dateTo || e.date <= dateTo;
        return matchesSearch && matchesCategory && matchesFrom && matchesTo;
      })
      .sort((a, b) => {
        const mul = sortOrder === 'asc' ? 1 : -1;
        if (sortField === 'date') return mul * a.date.localeCompare(b.date);
        if (sortField === 'amount') return mul * (a.amount - b.amount);
        if (sortField === 'category') return mul * a.category.localeCompare(b.category);
        return 0;
      });
  }, [expenses, search, categoryFilter, dateFrom, dateTo, sortField, sortOrder]);

  const filteredTotal = filtered.reduce((sum, e) => sum + e.amount, 0);
  const hasFilters = search || categoryFilter || dateFrom || dateTo;

  const clearFilters = () => {
    setSearch('');
    setCategoryFilter('');
    setDateFrom('');
    setDateTo('');
  };

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(o => (o === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };


  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">All Expenses</h1>
          <p className="text-slate-500 text-sm mt-0.5">
            {expenses.length} total · {formatCurrency(expenses.reduce((s, e) => s + e.amount, 0))} spent
          </p>
        </div>
        <div className="flex items-center gap-2">
          {expenses.length > 0 && (
            <button
              onClick={() => exportToCSV(filtered)}
              className="flex items-center gap-2 px-3.5 py-2.5 border border-slate-200 bg-white text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              <span className="hidden sm:inline">Export CSV</span>
            </button>
          )}
          <button
            onClick={onAdd}
            className="flex items-center gap-2 px-3.5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-500/20"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span className="hidden sm:inline">Add Expense</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 space-y-3">
        {/* Search */}
        <div className="relative">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by description, category, or payment method…"
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 transition-colors"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Category filter */}
          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 transition-colors bg-white text-slate-700"
          >
            <option value="">All Categories</option>
            {CATEGORIES.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          {/* Date from */}
          <div className="relative">
            <label className="absolute left-3 top-1 text-xs text-slate-400 leading-none">From</label>
            <input
              type="date"
              value={dateFrom}
              onChange={e => setDateFrom(e.target.value)}
              className="w-full px-3 pt-4 pb-1.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 transition-colors"
            />
          </div>

          {/* Date to */}
          <div className="relative">
            <label className="absolute left-3 top-1 text-xs text-slate-400 leading-none">To</label>
            <input
              type="date"
              value={dateTo}
              onChange={e => setDateTo(e.target.value)}
              className="w-full px-3 pt-4 pb-1.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 transition-colors"
            />
          </div>
        </div>

        {hasFilters && (
          <div className="flex items-center justify-between pt-1">
            <p className="text-sm text-slate-500">
              Showing <span className="font-semibold text-slate-700">{filtered.length}</span> of{' '}
              {expenses.length} · Total:{' '}
              <span className="font-semibold text-slate-700">{formatCurrency(filteredTotal)}</span>
            </p>
            <button
              onClick={clearFilters}
              className="text-xs text-indigo-600 font-medium hover:text-indigo-700 transition-colors"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* Empty state */}
      {expenses.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-16 text-center">
          <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-1">No expenses yet</h3>
          <p className="text-slate-400 text-sm mb-6">Add your first expense to get started</p>
          <button
            onClick={onAdd}
            className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors"
          >
            Add Expense
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-12 text-center">
          <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center mx-auto mb-3">
            <svg className="w-6 h-6 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <h3 className="text-base font-semibold text-slate-900 mb-1">No results found</h3>
          <p className="text-slate-400 text-sm">Try adjusting your search or filters</p>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  <th
                    className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider cursor-pointer hover:text-slate-700 select-none"
                    onClick={() => toggleSort('date')}
                  >
                    Date <SortIcon field="date" sortField={sortField} sortOrder={sortOrder} />
                  </th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Description
                  </th>
                  <th
                    className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider cursor-pointer hover:text-slate-700 select-none"
                    onClick={() => toggleSort('category')}
                  >
                    Category <SortIcon field="category" sortField={sortField} sortOrder={sortOrder} />
                  </th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden lg:table-cell">
                    Payment
                  </th>
                  <th
                    className="text-right px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider cursor-pointer hover:text-slate-700 select-none"
                    onClick={() => toggleSort('amount')}
                  >
                    Amount <SortIcon field="amount" sortField={sortField} sortOrder={sortOrder} />
                  </th>
                  <th className="text-right px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map(expense => {
                  const config = CATEGORY_CONFIG[expense.category];
                  const isDeleting = deleteConfirmId === expense.id;
                  return (
                    <tr key={expense.id} className="hover:bg-slate-50/60 transition-colors group">
                      <td className="px-5 py-4 text-sm text-slate-500 whitespace-nowrap">
                        {formatDate(expense.date)}
                      </td>
                      <td className="px-5 py-4">
                        <div>
                          <p className="text-sm font-medium text-slate-900">{expense.description}</p>
                          {expense.notes && (
                            <p className="text-xs text-slate-400 mt-0.5 truncate max-w-xs">{expense.notes}</p>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
                          style={{ backgroundColor: config?.bgColor, color: config?.textColor }}
                        >
                          <span>{config?.icon}</span>
                          {expense.category}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-500 hidden lg:table-cell">
                        {expense.paymentMethod}
                      </td>
                      <td className="px-5 py-4 text-sm font-semibold text-slate-900 text-right whitespace-nowrap">
                        {formatCurrency(expense.amount)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        {isDeleting ? (
                          <div className="flex items-center justify-end gap-2">
                            <span className="text-xs text-slate-500">Delete?</span>
                            <button
                              onClick={() => { onDelete(expense.id); setDeleteConfirmId(null); }}
                              className="text-xs font-semibold text-red-600 hover:text-red-700 transition-colors"
                            >
                              Yes
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(null)}
                              className="text-xs font-semibold text-slate-500 hover:text-slate-700 transition-colors"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => onEdit(expense)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(expense.id)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t border-slate-100 bg-slate-50/50">
                  <td colSpan={4} className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    {filtered.length} {filtered.length === 1 ? 'expense' : 'expenses'}
                  </td>
                  <td className="px-5 py-3 text-sm font-bold text-slate-900 text-right">
                    {formatCurrency(filteredTotal)}
                  </td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {filtered.map(expense => {
              const config = CATEGORY_CONFIG[expense.category];
              const isDeleting = deleteConfirmId === expense.id;
              return (
                <div
                  key={expense.id}
                  className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4"
                >
                  <div className="flex items-start gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-base shrink-0"
                      style={{ backgroundColor: config?.bgColor }}
                    >
                      {config?.icon ?? '📦'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-medium text-slate-900 text-sm truncate">{expense.description}</p>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {formatDate(expense.date)} · {expense.paymentMethod}
                          </p>
                        </div>
                        <span className="text-sm font-bold text-slate-900 shrink-0">
                          {formatCurrency(expense.amount)}
                        </span>
                      </div>
                      {expense.notes && (
                        <p className="text-xs text-slate-400 mt-1 line-clamp-2">{expense.notes}</p>
                      )}
                      <div className="flex items-center justify-between mt-2.5">
                        <span
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium"
                          style={{ backgroundColor: config?.bgColor, color: config?.textColor }}
                        >
                          {config?.icon} {expense.category}
                        </span>
                        {isDeleting ? (
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-400">Delete?</span>
                            <button
                              onClick={() => { onDelete(expense.id); setDeleteConfirmId(null); }}
                              className="text-xs font-semibold text-red-600"
                            >Yes</button>
                            <button
                              onClick={() => setDeleteConfirmId(null)}
                              className="text-xs font-semibold text-slate-500"
                            >No</button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => onEdit(expense)}
                              className="px-2.5 py-1 rounded-lg text-xs font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 transition-colors"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(expense.id)}
                              className="px-2.5 py-1 rounded-lg text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 transition-colors"
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
            <div className="text-center py-3 text-sm font-semibold text-slate-600">
              {filtered.length} expenses · {formatCurrency(filteredTotal)}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

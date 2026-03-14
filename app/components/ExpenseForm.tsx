'use client';

import { useState } from 'react';
import { Expense, CATEGORIES, PAYMENT_METHODS, CATEGORY_CONFIG } from '../types/expense';

interface ExpenseFormProps {
  onSubmit: (expense: Expense) => void;
  initialData?: Expense;
  onCancel: () => void;
}

interface FormErrors {
  description?: string;
  amount?: string;
  category?: string;
  date?: string;
  paymentMethod?: string;
}

function validateField(name: string, value: string): string {
  switch (name) {
    case 'description':
      if (!value.trim()) return 'Description is required';
      if (value.trim().length < 2) return 'At least 2 characters required';
      return '';
    case 'amount': {
      if (!value) return 'Amount is required';
      const num = parseFloat(value);
      if (isNaN(num) || num <= 0) return 'Enter a positive amount';
      if (num > 999999) return 'Amount is too large';
      return '';
    }
    case 'category':
      if (!value) return 'Please select a category';
      return '';
    case 'date':
      if (!value) return 'Date is required';
      return '';
    case 'paymentMethod':
      if (!value) return 'Please select a payment method';
      return '';
    default:
      return '';
  }
}

export default function ExpenseForm({ onSubmit, initialData, onCancel }: ExpenseFormProps) {
  const today = new Date().toISOString().split('T')[0];

  const [description, setDescription] = useState(initialData?.description ?? '');
  const [amount, setAmount] = useState(initialData ? initialData.amount.toString() : '');
  const [category, setCategory] = useState(initialData?.category ?? '');
  const [date, setDate] = useState(initialData?.date ?? today);
  const [paymentMethod, setPaymentMethod] = useState(initialData?.paymentMethod ?? '');
  const [notes, setNotes] = useState(initialData?.notes ?? '');
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const handleBlur = (name: string, value: string) => {
    setTouched(prev => ({ ...prev, [name]: true }));
    const err = validateField(name, value);
    setErrors(prev => ({ ...prev, [name]: err }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fields = { description, amount, category, date, paymentMethod };
    const newErrors: FormErrors = {};
    let hasError = false;

    (Object.keys(fields) as (keyof typeof fields)[]).forEach(key => {
      const err = validateField(key, fields[key]);
      if (err) {
        newErrors[key] = err;
        hasError = true;
      }
    });

    setErrors(newErrors);
    setTouched({ description: true, amount: true, category: true, date: true, paymentMethod: true });

    if (hasError) return;

    const expense: Expense = {
      id: initialData?.id ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      description: description.trim(),
      amount: parseFloat(amount),
      category,
      date,
      paymentMethod,
      notes: notes.trim() || undefined,
    };

    onSubmit(expense);
  };

  const isEditing = Boolean(initialData);

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <button
          type="button"
          onClick={onCancel}
          className="p-2 rounded-xl text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {isEditing ? 'Edit Expense' : 'Add New Expense'}
          </h1>
          <p className="text-slate-500 text-sm mt-0.5">
            {isEditing ? 'Update the details below' : 'Fill in the details to track your expense'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-5">

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Description <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={description}
              onChange={e => {
                setDescription(e.target.value);
                if (touched.description) {
                  setErrors(prev => ({ ...prev, description: validateField('description', e.target.value) }));
                }
              }}
              onBlur={e => handleBlur('description', e.target.value)}
              placeholder="e.g. Grocery shopping, Netflix subscription"
              className={`w-full px-4 py-2.5 rounded-xl border text-sm transition-colors outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                errors.description
                  ? 'border-red-300 bg-red-50 focus:border-red-400'
                  : 'border-slate-200 bg-white focus:border-indigo-400'
              }`}
            />
            {errors.description && (
              <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                {errors.description}
              </p>
            )}
          </div>

          {/* Amount & Date row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Amount <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-medium">$</span>
                <input
                  type="number"
                  value={amount}
                  onChange={e => {
                    setAmount(e.target.value);
                    if (touched.amount) {
                      setErrors(prev => ({ ...prev, amount: validateField('amount', e.target.value) }));
                    }
                  }}
                  onBlur={e => handleBlur('amount', e.target.value)}
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  className={`w-full pl-8 pr-4 py-2.5 rounded-xl border text-sm transition-colors outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                    errors.amount
                      ? 'border-red-300 bg-red-50 focus:border-red-400'
                      : 'border-slate-200 bg-white focus:border-indigo-400'
                  }`}
                />
              </div>
              {errors.amount && (
                <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {errors.amount}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={date}
                onChange={e => {
                  setDate(e.target.value);
                  if (touched.date) {
                    setErrors(prev => ({ ...prev, date: validateField('date', e.target.value) }));
                  }
                }}
                onBlur={e => handleBlur('date', e.target.value)}
                className={`w-full px-4 py-2.5 rounded-xl border text-sm transition-colors outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                  errors.date
                    ? 'border-red-300 bg-red-50 focus:border-red-400'
                    : 'border-slate-200 bg-white focus:border-indigo-400'
                }`}
              />
              {errors.date && (
                <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {errors.date}
                </p>
              )}
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Category <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {CATEGORIES.map(cat => {
                const config = CATEGORY_CONFIG[cat];
                const selected = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCategory(cat);
                      setTouched(prev => ({ ...prev, category: true }));
                      setErrors(prev => ({ ...prev, category: '' }));
                    }}
                    className={`flex flex-col items-center gap-1 px-2 py-3 rounded-xl border-2 text-xs font-medium transition-all ${
                      selected
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-lg">{config?.icon ?? '📦'}</span>
                    <span className="leading-tight text-center">{cat.split(' ')[0]}</span>
                  </button>
                );
              })}
            </div>
            {errors.category && (
              <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                {errors.category}
              </p>
            )}
          </div>

          {/* Payment Method */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Payment Method <span className="text-red-500">*</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {PAYMENT_METHODS.map(method => {
                const selected = paymentMethod === method;
                return (
                  <button
                    key={method}
                    type="button"
                    onClick={() => {
                      setPaymentMethod(method);
                      setTouched(prev => ({ ...prev, paymentMethod: true }));
                      setErrors(prev => ({ ...prev, paymentMethod: '' }));
                    }}
                    className={`px-3.5 py-2 rounded-xl border-2 text-xs font-medium transition-all ${
                      selected
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {method}
                  </button>
                );
              })}
            </div>
            {errors.paymentMethod && (
              <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                {errors.paymentMethod}
              </p>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Notes <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Any additional notes about this expense..."
              rows={3}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm transition-colors outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 resize-none"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 mt-6">
          <button
            type="submit"
            className="flex-1 sm:flex-none sm:min-w-[160px] py-3 px-6 bg-indigo-600 text-white rounded-xl font-semibold text-sm hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-500/20 flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={isEditing ? 'M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15' : 'M12 4v16m8-8H4'} />
            </svg>
            {isEditing ? 'Update Expense' : 'Add Expense'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 sm:flex-none sm:min-w-[120px] py-3 px-6 bg-white text-slate-700 border border-slate-200 rounded-xl font-semibold text-sm hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

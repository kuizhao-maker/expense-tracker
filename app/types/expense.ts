export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: string;
  date: string;
  paymentMethod: string;
  notes?: string;
}

export const CATEGORIES = [
  'Food & Dining',
  'Transportation',
  'Entertainment',
  'Shopping',
  'Bills & Utilities',
  'Healthcare',
  'Education',
  'Travel',
  'Other',
] as const;

export type Category = (typeof CATEGORIES)[number];

export const PAYMENT_METHODS = [
  'Cash',
  'Credit Card',
  'Debit Card',
  'Bank Transfer',
  'Digital Wallet',
] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export interface CategoryConfig {
  color: string;
  bgColor: string;
  textColor: string;
  icon: string;
}

export const CATEGORY_CONFIG: Record<string, CategoryConfig> = {
  'Food & Dining':     { color: '#F59E0B', bgColor: '#FEF3C7', textColor: '#92400E', icon: '🍔' },
  'Transportation':    { color: '#3B82F6', bgColor: '#DBEAFE', textColor: '#1E40AF', icon: '🚗' },
  'Entertainment':     { color: '#8B5CF6', bgColor: '#EDE9FE', textColor: '#5B21B6', icon: '🎬' },
  'Shopping':          { color: '#EC4899', bgColor: '#FCE7F3', textColor: '#9D174D', icon: '🛍️' },
  'Bills & Utilities': { color: '#EF4444', bgColor: '#FEE2E2', textColor: '#991B1B', icon: '📄' },
  'Healthcare':        { color: '#10B981', bgColor: '#D1FAE5', textColor: '#065F46', icon: '💊' },
  'Education':         { color: '#06B6D4', bgColor: '#CFFAFE', textColor: '#164E63', icon: '📚' },
  'Travel':            { color: '#F97316', bgColor: '#FFEDD5', textColor: '#7C2D12', icon: '✈️' },
  'Other':             { color: '#6B7280', bgColor: '#F3F4F6', textColor: '#374151', icon: '📦' },
};

export type View = 'dashboard' | 'expenses' | 'add' | 'edit';

export enum TransactionType {
  EXPENSE = 'EXPENSE',
  INCOME = 'INCOME'
}

export interface Currency {
  code: string;
  symbol: string;
  name: string;
}

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  category: string;
  type: TransactionType;
}

export interface FinancialInsight {
  title: string;
  advice: string;
  severity: 'low' | 'medium' | 'high';
  type?: 'prediction' | 'anomaly' | 'strategy';
}

export interface Prediction {
  category: string;
  expectedAmount: number;
  confidence: number;
  reason: string;
}

export interface ExecutiveSummary {
  headline: string;
  savingsGoalProgress: number;
  unusualSpikes: string[];
  peerComparison: string;
}

export interface DashboardStats {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  categoryBreakdown: { name: string; value: number }[];
  dailySpending: { date: string; amount: number }[];
}
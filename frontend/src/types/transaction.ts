export interface Transaction {
  id: string;
  name: string;
  category: string;
  amount: number;
  type: 'INCOME' | 'EXPENSE';
  transactionDate: string; // ISO date string
}
export type TransactionRequest = Omit<Transaction, 'id'>;

export type UpdateTransactionRequest = Partial<TransactionRequest>;

export interface RecurringPayment {
  id: string;
  name: string;
  category: string;
  amount: number;
  dayOfMonth: number;
  nextRunDate: string;
  active: boolean;
}

export interface RecurringPaymentRequest {
  name: string;
  category: string;
  amount: number;
  firstDebitDate: string;
  dayOfMonth: number;
}
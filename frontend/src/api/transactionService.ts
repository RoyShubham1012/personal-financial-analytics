import axios from 'axios';
import type{
    Transaction,
    TransactionRequest,
    RecurringPayment,
    RecurringPaymentRequest,
    UpdateTransactionRequest
} from '../types/transaction';

const API_BASE_URL = 'http://localhost:8080/transactions';
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});
const recurringPaymentClient = axios.create({
  baseURL: 'http://localhost:8080/recurring-payments',
  headers: {
    'Content-Type': 'application/json',
  },
});

//GET all transactions
export const getAllTransactions = async (): Promise<Transaction[]> => {
  const response = await apiClient.get<Transaction[]>('');
  return response.data;
};

//GET transaction by ID
export const getTransactionById = async (id: string): Promise<Transaction> => {
  const response = await apiClient.get<Transaction>(`/${id}`);
  return response.data;
};

//CREATE a new transaction
export const createTransaction = async (transaction: TransactionRequest): Promise<Transaction> => {
  const response = await apiClient.post<Transaction>('', transaction);
  return response.data;
};

//UPDATE a transaction
export const updateTransaction = async (id: string, transaction: UpdateTransactionRequest): 
Promise<Transaction> => {
  const response = await apiClient.patch<Transaction>(`/${id}`, transaction);
  return response.data;
};

//DELETE a transaction
export const deleteTransaction = async (id: string): Promise<void> => {
  await apiClient.delete(`/${id}`);
};

export const getRecurringPayments = async (): Promise<RecurringPayment[]> => {
  const response = await recurringPaymentClient.get<RecurringPayment[]>('');
  return response.data;
};

export const createRecurringPayment = async (
  payment: RecurringPaymentRequest,
): Promise<RecurringPayment> => {
  const response = await recurringPaymentClient.post<RecurringPayment>('', payment);
  return response.data;
};

export const setRecurringPaymentActive = async (
  id: string,
  active: boolean,
): Promise<RecurringPayment> => {
  const response = await recurringPaymentClient.patch<RecurringPayment>(`/${id}`, { active });
  return response.data;
};

export const deleteRecurringPayment = async (id: string): Promise<void> => {
  await recurringPaymentClient.delete(`/${id}`);
};
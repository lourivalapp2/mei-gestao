
export type TransactionType = 'INCOME' | 'EXPENSE';
export type TransactionStatus = 'PENDING' | 'PAID' | 'CANCELED';
export type ContactType = 'CLIENT' | 'SUPPLIER';

export interface BankAccount {
  id: string;
  name: string;
  bankName: string;
  balance: number;
}

export interface Contact {
  id: string;
  name: string;
  type: ContactType;
  document?: string;
  email?: string;
  phone?: string;
  address?: string;
  responsible?: string;
  observations?: string;
}

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  date: string; // Data de competência ou recebimento efetivo
  dueDate: string; // Data de vencimento
  category: string;
  type: TransactionType;
  status: TransactionStatus;
  contactId?: string;
  bankAccountId: string;
  description?: string;
  paymentMethod: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  businessName: string;
}

export interface FinancialSummary {
  totalBalance: number;
  totalPayable: number;
  totalReceivable: number;
  monthlyCashFlow: number;
}

export interface AppSettings {
  categories: {
    income: string[];
    expense: string[];
  };
  paymentMethods: string[];
}

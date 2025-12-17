export interface QuoteItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface ClientInfo {
  name: string;
  email: string;
  phone: string;
  address: string;
}

export interface CompanyInfo {
  name: string;
  email: string;
  phone: string;
  website: string;
  logoUrl?: string;
  address?: string;
  cnpj?: string;
}

export type PaymentMethod = 'PIX' | 'CREDIT' | 'CASH';
export type QuoteStatus = 'PENDING' | 'APPROVED';

export interface Quote {
  id: string;
  quoteNumber: string;
  date: string;
  dueDate: string;
  client: ClientInfo;
  company: CompanyInfo;
  items: QuoteItem[];
  notes: string;
  reminders: string;
  paymentMethod: PaymentMethod;
  installments: number;
  taxRate: number;
  discount: number;
  currency: string;
  photos: string[]; // Base64 strings
  status: QuoteStatus;
  contractText?: string;
}

export enum AppView {
  EDITOR = 'EDITOR',
  PREVIEW = 'PREVIEW',
  DASHBOARD = 'DASHBOARD',
  CONTRACT = 'CONTRACT',
  SHARE = 'SHARE'
}
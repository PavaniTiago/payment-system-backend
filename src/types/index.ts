import { PaymentMethod, ChargeStatus } from '@prisma/client';

export interface CreateCustomerDTO {
  name: string;
  email: string;
  document: string;
  phone: string;
}

export interface CreateChargeDTO {
  customerId: string;
  amount: number;
  currency?: string;
  paymentMethod: PaymentMethod;
  paymentDetails: PixPaymentDetails | CreditCardPaymentDetails | BoletoPaymentDetails;
  idempotencyKey?: string;
}

export interface PixPaymentDetails {
  pixKey: string;
  expiresAt: Date;
}

export interface CreditCardPaymentDetails {
  cardNumber: string;
  cardHolder: string;
  expiryMonth: number;
  expiryYear: number;
  cvv: string;
  installments?: number;
}

export interface BoletoPaymentDetails {
  dueDate: Date;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
}

export { PaymentMethod, ChargeStatus };

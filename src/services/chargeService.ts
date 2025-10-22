import { ChargeRepository } from '../repositories/chargeRepository';
import { CustomerRepository } from '../repositories/customerRepository';
import {
  CreateChargeDTO,
  PaymentMethod,
  ChargeStatus,
  PixPaymentDetails,
  CreditCardPaymentDetails,
  BoletoPaymentDetails,
} from '../types';
import { Charge } from '@prisma/client';
import { ValidationError, NotFoundError, IdempotencyError } from '../utils/errors';
import {
  validateAmount,
  validateCreditCard,
  validateCVV,
  validateExpiryDate,
  generateBoletoNumber,
  generateBarCode,
  generatePixQRCode,
} from '../utils/validators';

export class ChargeService {
  private chargeRepository: ChargeRepository;
  private customerRepository: CustomerRepository;

  constructor() {
    this.chargeRepository = new ChargeRepository();
    this.customerRepository = new CustomerRepository();
  }

  async createCharge(data: CreateChargeDTO): Promise<Charge> {
    if (!validateAmount(data.amount)) {
      throw new ValidationError('Invalid amount. Must be a positive number');
    }

    const customer = await this.customerRepository.findById(data.customerId);
    if (!customer) {
      throw new NotFoundError('Customer');
    }

    if (data.idempotencyKey) {
      const existingCharge = await this.chargeRepository.findByIdempotencyKey(data.idempotencyKey);
      if (existingCharge) {
        return existingCharge;
      }
    }

    let paymentData: any;

    switch (data.paymentMethod) {
      case PaymentMethod.PIX:
        paymentData = await this.validateAndProcessPix(data.paymentDetails as PixPaymentDetails, data.amount);
        break;
      case PaymentMethod.CREDIT_CARD:
        paymentData = await this.validateAndProcessCreditCard(data.paymentDetails as CreditCardPaymentDetails);
        break;
      case PaymentMethod.BOLETO:
        paymentData = await this.validateAndProcessBoleto(data.paymentDetails as BoletoPaymentDetails, data.amount);
        break;
      default:
        throw new ValidationError('Invalid payment method');
    }

    return this.chargeRepository.create(data, paymentData);
  }

  private async validateAndProcessPix(
    details: PixPaymentDetails,
    amount: number
  ): Promise<any> {
    if (!details.pixKey || details.pixKey.trim().length === 0) {
      throw new ValidationError('PIX key is required');
    }

    const expiresAt = new Date(details.expiresAt);
    if (isNaN(expiresAt.getTime()) || expiresAt <= new Date()) {
      throw new ValidationError('Invalid expiration date. Must be a future date');
    }

    const qrCode = generatePixQRCode(details.pixKey, amount);

    return {
      pixKey: details.pixKey,
      qrCode,
      expiresAt,
    };
  }

  private async validateAndProcessCreditCard(
    details: CreditCardPaymentDetails
  ): Promise<any> {
    if (!validateCreditCard(details.cardNumber)) {
      throw new ValidationError('Invalid credit card number');
    }

    if (!details.cardHolder || details.cardHolder.trim().length < 3) {
      throw new ValidationError('Card holder name must be at least 3 characters');
    }

    if (!validateExpiryDate(details.expiryMonth, details.expiryYear)) {
      throw new ValidationError('Invalid or expired card');
    }

    if (!validateCVV(details.cvv)) {
      throw new ValidationError('Invalid CVV. Must be 3 or 4 digits');
    }

    const installments = details.installments || 1;
    if (installments < 1 || installments > 12) {
      throw new ValidationError('Installments must be between 1 and 12');
    }

    return {
      cardNumber: details.cardNumber.slice(-4),
      cardHolder: details.cardHolder,
      expiryMonth: details.expiryMonth,
      expiryYear: details.expiryYear,
      cvv: details.cvv,
      installments,
    };
  }

  private async validateAndProcessBoleto(
    details: BoletoPaymentDetails,
    amount: number
  ): Promise<any> {
    const dueDate = new Date(details.dueDate);
    if (isNaN(dueDate.getTime()) || dueDate <= new Date()) {
      throw new ValidationError('Invalid due date. Must be a future date');
    }

    const boletoNumber = generateBoletoNumber();
    const barCode = generateBarCode(boletoNumber, amount, dueDate);

    return {
      boletoNumber,
      barCode,
      dueDate,
    };
  }

  async getChargeById(id: string): Promise<Charge> {
    const charge = await this.chargeRepository.findById(id);
    if (!charge) {
      throw new NotFoundError('Charge');
    }
    return charge;
  }

  async getChargesByCustomerId(customerId: string): Promise<Charge[]> {
    const customer = await this.customerRepository.findById(customerId);
    if (!customer) {
      throw new NotFoundError('Customer');
    }
    return this.chargeRepository.findByCustomerId(customerId);
  }

  async getAllCharges(): Promise<Charge[]> {
    return this.chargeRepository.findAll();
  }

  async updateChargeStatus(id: string, status: ChargeStatus): Promise<Charge> {
    const charge = await this.chargeRepository.findById(id);
    if (!charge) {
      throw new NotFoundError('Charge');
    }

    const validTransitions: Record<ChargeStatus, ChargeStatus[]> = {
      PENDING: [ChargeStatus.PAID, ChargeStatus.FAILED, ChargeStatus.EXPIRED, ChargeStatus.CANCELLED],
      PAID: [],
      FAILED: [ChargeStatus.PENDING],
      EXPIRED: [],
      CANCELLED: [],
    };

    if (!validTransitions[charge.status].includes(status)) {
      throw new ValidationError(`Cannot transition from ${charge.status} to ${status}`);
    }

    return this.chargeRepository.updateStatus(id, status);
  }
}

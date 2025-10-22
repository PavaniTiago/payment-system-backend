import prisma from '../config/database';
import { Charge, PaymentMethod, ChargeStatus } from '@prisma/client';
import {
  CreateChargeDTO,
  PixPaymentDetails,
  CreditCardPaymentDetails,
  BoletoPaymentDetails,
} from '../types';

export class ChargeRepository {
  async create(
    data: CreateChargeDTO,
    paymentData: any
  ): Promise<Charge> {
    const { customerId, amount, currency, paymentMethod, idempotencyKey } = data;

    return prisma.charge.create({
      data: {
        customerId,
        amount,
        currency: currency || 'BRL',
        paymentMethod,
        idempotencyKey,
        ...(paymentMethod === 'PIX' && {
          pixPayment: {
            create: paymentData,
          },
        }),
        ...(paymentMethod === 'CREDIT_CARD' && {
          creditCardPayment: {
            create: paymentData,
          },
        }),
        ...(paymentMethod === 'BOLETO' && {
          boletoPayment: {
            create: paymentData,
          },
        }),
      },
      include: {
        pixPayment: true,
        creditCardPayment: true,
        boletoPayment: true,
        customer: true,
      },
    });
  }

  async findById(id: string): Promise<Charge | null> {
    return prisma.charge.findUnique({
      where: { id },
      include: {
        pixPayment: true,
        creditCardPayment: true,
        boletoPayment: true,
        customer: true,
      },
    });
  }

  async findByIdempotencyKey(idempotencyKey: string): Promise<Charge | null> {
    return prisma.charge.findUnique({
      where: { idempotencyKey },
      include: {
        pixPayment: true,
        creditCardPayment: true,
        boletoPayment: true,
        customer: true,
      },
    });
  }

  async findByCustomerId(customerId: string): Promise<Charge[]> {
    return prisma.charge.findMany({
      where: { customerId },
      include: {
        pixPayment: true,
        creditCardPayment: true,
        boletoPayment: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findAll(): Promise<Charge[]> {
    return prisma.charge.findMany({
      include: {
        pixPayment: true,
        creditCardPayment: true,
        boletoPayment: true,
        customer: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(id: string, status: ChargeStatus): Promise<Charge> {
    return prisma.charge.update({
      where: { id },
      data: { status },
      include: {
        pixPayment: true,
        creditCardPayment: true,
        boletoPayment: true,
        customer: true,
      },
    });
  }
}

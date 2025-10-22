import prisma from '../config/database';
import { Customer } from '@prisma/client';
import { CreateCustomerDTO } from '../types';

export class CustomerRepository {
  async create(data: CreateCustomerDTO): Promise<Customer> {
    return prisma.customer.create({
      data,
    });
  }

  async findById(id: string): Promise<Customer | null> {
    return prisma.customer.findUnique({
      where: { id },
    });
  }

  async findByEmail(email: string): Promise<Customer | null> {
    return prisma.customer.findUnique({
      where: { email },
    });
  }

  async findByDocument(document: string): Promise<Customer | null> {
    return prisma.customer.findUnique({
      where: { document },
    });
  }

  async findAll(): Promise<Customer[]> {
    return prisma.customer.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async update(id: string, data: Partial<CreateCustomerDTO>): Promise<Customer> {
    return prisma.customer.update({
      where: { id },
      data,
    });
  }

  async delete(id: string): Promise<Customer> {
    return prisma.customer.delete({
      where: { id },
    });
  }
}

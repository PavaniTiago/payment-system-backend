import { CustomerRepository } from '../repositories/customerRepository';
import { CreateCustomerDTO } from '../types';
import { Customer } from '@prisma/client';
import { ValidationError, NotFoundError, ConflictError } from '../utils/errors';
import { validateEmail, validateDocument, validatePhone } from '../utils/validators';

export class CustomerService {
  private customerRepository: CustomerRepository;

  constructor() {
    this.customerRepository = new CustomerRepository();
  }

  async createCustomer(data: CreateCustomerDTO): Promise<Customer> {
    if (!data.name || data.name.trim().length < 3) {
      throw new ValidationError('Name must be at least 3 characters long');
    }

    if (!validateEmail(data.email)) {
      throw new ValidationError('Invalid email format');
    }

    if (!validateDocument(data.document)) {
      throw new ValidationError('Invalid document format. Must be CPF (11 digits) or CNPJ (14 digits)');
    }

    if (!validatePhone(data.phone)) {
      throw new ValidationError('Invalid phone format. Must have 10 or 11 digits');
    }

    const existingEmail = await this.customerRepository.findByEmail(data.email);
    if (existingEmail) {
      throw new ConflictError('Email already registered');
    }

    const existingDocument = await this.customerRepository.findByDocument(data.document);
    if (existingDocument) {
      throw new ConflictError('Document already registered');
    }

    return this.customerRepository.create(data);
  }

  async getCustomerById(id: string): Promise<Customer> {
    const customer = await this.customerRepository.findById(id);
    if (!customer) {
      throw new NotFoundError('Customer');
    }
    return customer;
  }

  async getAllCustomers(): Promise<Customer[]> {
    return this.customerRepository.findAll();
  }

  async updateCustomer(id: string, data: Partial<CreateCustomerDTO>): Promise<Customer> {
    const customer = await this.customerRepository.findById(id);
    if (!customer) {
      throw new NotFoundError('Customer');
    }

    if (data.email && data.email !== customer.email) {
      if (!validateEmail(data.email)) {
        throw new ValidationError('Invalid email format');
      }
      const existingEmail = await this.customerRepository.findByEmail(data.email);
      if (existingEmail) {
        throw new ConflictError('Email already registered');
      }
    }

    if (data.document && data.document !== customer.document) {
      if (!validateDocument(data.document)) {
        throw new ValidationError('Invalid document format');
      }
      const existingDocument = await this.customerRepository.findByDocument(data.document);
      if (existingDocument) {
        throw new ConflictError('Document already registered');
      }
    }

    if (data.phone && !validatePhone(data.phone)) {
      throw new ValidationError('Invalid phone format');
    }

    if (data.name && data.name.trim().length < 3) {
      throw new ValidationError('Name must be at least 3 characters long');
    }

    return this.customerRepository.update(id, data);
  }

  async deleteCustomer(id: string): Promise<void> {
    const customer = await this.customerRepository.findById(id);
    if (!customer) {
      throw new NotFoundError('Customer');
    }
    await this.customerRepository.delete(id);
  }
}

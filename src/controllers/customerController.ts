import { Request, Response } from 'express';
import { CustomerService } from '../services/customerService';
import { ApiResponse, CreateCustomerDTO } from '../types';

export class CustomerController {
  private customerService: CustomerService;

  constructor() {
    this.customerService = new CustomerService();
  }

  createCustomer = async (req: Request, res: Response): Promise<void> => {
    const data: CreateCustomerDTO = req.body;
    const customer = await this.customerService.createCustomer(data);

    const response: ApiResponse = {
      success: true,
      data: customer,
    };

    res.status(201).json(response);
  };

  getCustomer = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const customer = await this.customerService.getCustomerById(id);

    const response: ApiResponse = {
      success: true,
      data: customer,
    };

    res.status(200).json(response);
  };

  getAllCustomers = async (req: Request, res: Response): Promise<void> => {
    const customers = await this.customerService.getAllCustomers();

    const response: ApiResponse = {
      success: true,
      data: customers,
    };

    res.status(200).json(response);
  };

  updateCustomer = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const data: Partial<CreateCustomerDTO> = req.body;
    const customer = await this.customerService.updateCustomer(id, data);

    const response: ApiResponse = {
      success: true,
      data: customer,
    };

    res.status(200).json(response);
  };

  deleteCustomer = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    await this.customerService.deleteCustomer(id);

    const response: ApiResponse = {
      success: true,
      data: { message: 'Customer deleted successfully' },
    };

    res.status(200).json(response);
  };
}

import { Request, Response } from 'express';
import { ChargeService } from '../services/chargeService';
import { ApiResponse, CreateChargeDTO, ChargeStatus } from '../types';

export class ChargeController {
  private chargeService: ChargeService;

  constructor() {
    this.chargeService = new ChargeService();
  }

  createCharge = async (req: Request, res: Response): Promise<void> => {
    const data: CreateChargeDTO = req.body;
    const idempotencyKey = req.headers['idempotency-key'] as string;

    if (idempotencyKey) {
      data.idempotencyKey = idempotencyKey;
    }

    const charge = await this.chargeService.createCharge(data);

    const response: ApiResponse = {
      success: true,
      data: charge,
    };

    res.status(201).json(response);
  };

  getCharge = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const charge = await this.chargeService.getChargeById(id);

    const response: ApiResponse = {
      success: true,
      data: charge,
    };

    res.status(200).json(response);
  };

  getChargesByCustomer = async (req: Request, res: Response): Promise<void> => {
    const { customerId } = req.params;
    const charges = await this.chargeService.getChargesByCustomerId(customerId);

    const response: ApiResponse = {
      success: true,
      data: charges,
    };

    res.status(200).json(response);
  };

  getAllCharges = async (req: Request, res: Response): Promise<void> => {
    const charges = await this.chargeService.getAllCharges();

    const response: ApiResponse = {
      success: true,
      data: charges,
    };

    res.status(200).json(response);
  };

  updateChargeStatus = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const { status } = req.body;

    if (!Object.values(ChargeStatus).includes(status)) {
      const response: ApiResponse = {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid status value',
        },
      };
      res.status(400).json(response);
      return;
    }

    const charge = await this.chargeService.updateChargeStatus(id, status);

    const response: ApiResponse = {
      success: true,
      data: charge,
    };

    res.status(200).json(response);
  };
}

import { Router } from 'express';
import { ChargeController } from '../controllers/chargeController';
import { asyncHandler } from '../middlewares/asyncHandler';

const router = Router();
const chargeController = new ChargeController();

router.post('/', asyncHandler(chargeController.createCharge));
router.get('/', asyncHandler(chargeController.getAllCharges));
router.get('/:id', asyncHandler(chargeController.getCharge));
router.get('/customer/:customerId', asyncHandler(chargeController.getChargesByCustomer));
router.patch('/:id/status', asyncHandler(chargeController.updateChargeStatus));

export default router;

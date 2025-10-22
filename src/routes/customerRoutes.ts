import { Router } from 'express';
import { CustomerController } from '../controllers/customerController';
import { asyncHandler } from '../middlewares/asyncHandler';

const router = Router();
const customerController = new CustomerController();

router.post('/', asyncHandler(customerController.createCustomer));
router.get('/', asyncHandler(customerController.getAllCustomers));
router.get('/:id', asyncHandler(customerController.getCustomer));
router.put('/:id', asyncHandler(customerController.updateCustomer));
router.delete('/:id', asyncHandler(customerController.deleteCustomer));

export default router;

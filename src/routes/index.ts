import { Router } from 'express';
import customerRoutes from './customerRoutes';
import chargeRoutes from './chargeRoutes';

const router = Router();

router.use('/customers', customerRoutes);
router.use('/charges', chargeRoutes);

export default router;

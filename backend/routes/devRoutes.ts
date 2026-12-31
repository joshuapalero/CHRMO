
import { Router } from 'express';
import { devLogin } from '../controllers/devController.js';

const router: Router = Router();

// Auth Bypass
router.post('/login', devLogin);

export default router;

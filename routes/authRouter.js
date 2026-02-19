import express from 'express';

import validateBody from '../helpers/validateBody.js';
import authenticate from '../middlewares/authenticate.js';
import {
  registerSchema,
  loginSchema,
  subscriptionSchema,
} from '../schemas/authSchemas.js';
import {
  register,
  login,
  logout,
  current,
  updateSubscription,
} from '../controllers/authControllers.js';

const authRouter = express.Router();

authRouter.post('/register', validateBody(registerSchema), register);
authRouter.post('/login', validateBody(loginSchema), login);
authRouter.post('/logout', authenticate, logout);
authRouter.get('/current', authenticate, current);

// optional task
authRouter.patch(
  '/subscription',
  authenticate,
  validateBody(subscriptionSchema),
  updateSubscription
);

export default authRouter;

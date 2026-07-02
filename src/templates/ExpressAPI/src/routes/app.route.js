import express from 'express';
import { appController } from '../controllers/app.controller.js';
import { appMiddleware } from "../middlewares/app.middleware.js";
const router = express.Router();

router.get('/',appMiddleware, appController);

export default router;
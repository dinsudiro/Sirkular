import { Router, type IRouter } from "express";
import healthRouter from "./health";
import sessionRouter from "./session";
import chatRouter from "./chat";
import paymentRouter from "./payment";
import documentsRouter from "./documents";

const router: IRouter = Router();

router.use(healthRouter);
router.use(sessionRouter);
router.use(chatRouter);
router.use(paymentRouter);
router.use(documentsRouter);

export default router;

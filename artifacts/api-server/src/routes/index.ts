import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import schoolsRouter from "./schools";
import reviewsRouter from "./reviews";
import reportsRouter from "./reports";
import summaryRouter from "./summary";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/schools", schoolsRouter);
router.use("/reviews", reviewsRouter);
router.use("/reports", reportsRouter);
router.use("/summary", summaryRouter);

export default router;

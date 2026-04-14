import { Router, type IRouter } from "express";
import healthRouter from "./health";
import catsRouter from "./cats";
import tilesRouter from "./tiles";
import sessionsRouter from "./sessions";

const router: IRouter = Router();

router.use(healthRouter);
router.use(catsRouter);
router.use(tilesRouter);
router.use(sessionsRouter);

export default router;

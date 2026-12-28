import { Router } from "express";
import { authenticate } from "@/middleware/authenticate.middleware";
import { authorize } from "@/middleware/authorize.middleware";
import {
    getSettingsController,
    saveSettingsController,
    saveBatchController,
    listChecklistController,
    getChecklistReportController,
    createChecklistController,
    updateChecklistController,
    deleteChecklistController,
} from "./daily-checklist.controller";

const router = Router();

router.use(authenticate, authorize({ roles: ["ADMIN", "USER"] }));
router.use((_req, res, next) => {
    res.setHeader("Cache-Control", "private, no-store");
    next();
});
router.get("/", listChecklistController);
router.get("/settings", getSettingsController);
router.put("/settings", saveSettingsController);
router.get("/:id/report", getChecklistReportController);
router.post("/batch", saveBatchController);
router.post("/", createChecklistController);
router.put("/:id", updateChecklistController);
router.delete("/:id", deleteChecklistController);

export default router;

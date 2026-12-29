import { Router } from "express";
import { authenticate } from "@/middleware/authenticate.middleware";
import { authorize } from "@/middleware/authorize.middleware";
import {
    getSettingsController,
    saveSettingsController,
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
router.use("/settings", authorize({ roles: ["ADMIN"] }));
router.get("/settings", getSettingsController);
router.put("/settings", saveSettingsController);
router.get("/:id/report", getChecklistReportController);
router.post("/", createChecklistController);
router.put("/:id", updateChecklistController);
router.delete("/:id", deleteChecklistController);

export default router;

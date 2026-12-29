import { Router } from "express";
import { authenticate } from "../../middleware/authenticate.middleware";
import { me, logout, loginController, getRoleController, getPermissionController, getUsersController, updateRolePermissionsController } from "./auth.controller";
import { authorize } from "@/middleware/authorize.middleware";
import { createUserController as adminCreateUser, updateUserController as adminUpdateUser } from "@/modules/admin/access-control/access-control.controller";
import { validate } from "@/middleware/validate.middleware";
import { createUserRequestSchema, updateUserRequestSchema } from "@/modules/admin/access-control/access-control.schema";

const router = Router();

// router.post("/login", authRateLimiter, loginController); //enable when production
router.post("/login", loginController);
const adminOnly = authorize({ roles: ["ADMIN"], permissions: ["ADMIN_MANAGE"] });
router.post("/signup", authenticate, adminOnly, validate(createUserRequestSchema), adminCreateUser);
router.get("/roles", authenticate, adminOnly, getRoleController);
router.get("/permissions", authenticate, adminOnly, getPermissionController);
router.get("/users", authenticate, adminOnly, getUsersController);
router.put("/roles/:id/permissions", authenticate, adminOnly, updateRolePermissionsController);
router.put("/users/:userId", authenticate, adminOnly, validate(updateUserRequestSchema), adminUpdateUser);
router.get("/me", authenticate, me);
router.post("/logout", authenticate, logout);

export default router;

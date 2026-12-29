import type { Department } from "../../schemas/daily-checklist/daily-checklist.schema";
import { Permission, Role } from "../admin/access-control.types";

export interface User {
    id: number;
    name: string;
    email: string | null;
    username: string;
    department: Department | null;
    isActive: boolean;
    roles: Role[];
    permissions: Permission[];
}

export interface LoginResponse {
    success: boolean;
    message: string;
    user: User;
}

export type AuthenticatedUser = {
    id: number;
    name: string;
    username: string;
    department: Department | null;
    roles: string[];
    permissions: string[];
};

export type RoleName = Role["name"];
export type PermissionName = Permission["name"];
import type { DailyChecklistInput, Department } from "../../schemas/daily-checklist/daily-checklist.schema";

export type DailyChecklist = DailyChecklistInput & {
    id: number;
    userId: number;
    ownerName: string;
    department: Department;
    createdAt: string;
    updatedAt: string;
};

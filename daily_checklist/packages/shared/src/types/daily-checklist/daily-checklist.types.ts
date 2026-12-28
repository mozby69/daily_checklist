import type { ChecklistSettings, ChecklistBatch, Department } from "../../schemas/daily-checklist/daily-checklist.schema";

export type DailyChecklist = ChecklistBatch & {
    id: number;
    version: number;
    userId: number;
    ownerName: string;
    department: Department;
    createdAt: string;
    updatedAt: string;
};

export type DailyChecklistReport = DailyChecklist & {
    settings: ChecklistSettings;
};

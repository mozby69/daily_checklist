import type { ChecklistSettings, DailyChecklistInput, Department } from "../../schemas/daily-checklist/daily-checklist.schema";

export type DailyChecklist = DailyChecklistInput & {
    id: number;
    userId: number;
    ownerName: string;
    department: Department;
    createdAt: string;
    updatedAt: string;
};

// A complete, unpaginated printable report for one employee, date and department.
export type DailyChecklistReport = Pick<DailyChecklist, "employeeName" | "userId" | "ownerName" | "department" | "date"> & {
    settings: ChecklistSettings;
    entries: DailyChecklist[];
};

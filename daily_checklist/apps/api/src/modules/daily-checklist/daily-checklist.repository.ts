import { prisma } from "@/lib/database/prisma";
import { Prisma } from "../../../generated/prisma/client";
import type { ChecklistSettings, DailyChecklist, DailyChecklistInput, DailyChecklistQuery, DailyChecklistReport, Department } from "@repo/shared";

const settingsSelect = {
    checkedBy: true,
    checkedByPosition: true,
    approvedBy: true,
    approvedByPosition: true,
} as const satisfies Prisma.UserSelect;

export function getSettings(id: number) {
    return prisma.user.findUniqueOrThrow({ where: { id }, select: settingsSelect });
}

export function saveSettings(id: number, settings: ChecklistSettings) {
    return prisma.user.update({ where: { id }, data: settings, select: settingsSelect });
}

const includeOwner = {
    user: { select: { name: true } },
} as const satisfies Prisma.DailyChecklistInclude;

type ChecklistRow = Prisma.DailyChecklistGetPayload<{ include: typeof includeOwner }>;

const mapChecklist = (row: ChecklistRow): DailyChecklist => ({
    id: row.id,
    userId: row.userId,
    ownerName: row.user.name,
    employeeName: row.employeeName,
    department: row.department,
    date: row.date.toISOString().slice(0, 10),
    taskName: row.taskName,
    answer: row.answer,
    remarks: row.remarks,
    status: row.status,
    notes: row.notes,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
});

const toDate = (date: string) => new Date(`${date}T00:00:00.000Z`);
const toData = (input: DailyChecklistInput) => ({
    ...input,
    date: toDate(input.date),
});

export async function findChecklists(query: DailyChecklistQuery, ownerId?: number) {
    const { page = 1, limit = 25, date, department, sort = "date_desc" } = query;

    const where: Prisma.DailyChecklistWhereInput = {
        ...(ownerId !== undefined && { userId: ownerId }),
        ...(date && { date: toDate(date) }),
        ...(department && { department }),
    };

    const orderBy: Prisma.DailyChecklistOrderByWithRelationInput[] =
        sort === "department_asc" || sort === "department_desc"
            ? [{ department: sort === "department_asc" ? "asc" : "desc" }, { date: "desc" }]
            : [{ date: sort === "date_asc" ? "asc" : "desc" }, { department: "asc" }];

    // Keep repeated tasks together, with a stable final sort for pagination.
    orderBy.push({ userId: "asc" }, { employeeName: "asc" }, { taskName: "asc" }, { id: "asc" });

    const [rows, total] = await prisma.$transaction([
        prisma.dailyChecklist.findMany({
            where,
            include: includeOwner,
            orderBy,
            skip: (page - 1) * limit,
            take: limit,
        }),
        prisma.dailyChecklist.count({ where }),
    ]);

    return {
        data: rows.map(mapChecklist),
        pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
}

// Scope the anchor by authenticated ownership before using its date/department.
export async function findChecklistReport(id: number, ownerId?: number): Promise<DailyChecklistReport | null> {
    return prisma.$transaction(async (tx) => {
        const anchor = await tx.dailyChecklist.findFirst({
            where: { id, ...(ownerId !== undefined && { userId: ownerId }) },
            select: {
                userId: true, employeeName: true, department: true, date: true,
                user: { select: { name: true, ...settingsSelect } },
            },
        });
        if (!anchor) return null;

        const rows = await tx.dailyChecklist.findMany({
            where: {
                userId: anchor.userId, department: anchor.department,
                date: anchor.date, employeeName: anchor.employeeName,
            },
            include: includeOwner,
            orderBy: [{ taskName: "asc" }, { id: "asc" }],
        });

        const { name, ...settings } = anchor.user;
        return {
            userId: anchor.userId,
            ownerName: name,
            employeeName: anchor.employeeName,
            settings,
            department: anchor.department,
            date: anchor.date.toISOString().slice(0, 10),
            entries: rows.map(mapChecklist),
        };
    }, { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead });
}

export async function createChecklist(userId: number, department: Department, input: DailyChecklistInput) {
    // Owner and department come from the authenticated account, never the request body.
    return mapChecklist(await prisma.dailyChecklist.create({
        data: { ...toData(input), userId, department },
        include: includeOwner,
    }));
}

export async function updateOwnedChecklist(id: number, userId: number, input: DailyChecklistInput) {
    try {
        return mapChecklist(await prisma.dailyChecklist.update({
            where: { id, userId },
            data: toData(input),
            include: includeOwner,
        }));
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
            return null;
        }
        throw error;
    }
}

export async function deleteOwnedChecklist(id: number, userId: number) {
    const result = await prisma.dailyChecklist.deleteMany({ where: { id, userId } });
    return result.count === 1;
}

"use client";

import { Eye, Pencil, Trash2 } from "lucide-react";
import { CHECKLIST_STATUSES, CHECKLIST_STATUS_LABELS, DEPARTMENT_LABELS, type ChecklistStatus, type DailyChecklist } from "@repo/shared";
import { Button } from "@/components/ui/button";

const statusStyles: Record<ChecklistStatus, string> = {
    PENDING: "bg-orange-100 text-orange-900",
    IN_DEVELOPMENT: "bg-[#E7E9E4] text-[#3F5047]",
    COMPLETED: "bg-emerald-100 text-emerald-800",
    FOR_REVIEW: "bg-amber-100 text-amber-900",
};

const headers = ["Employee", "Date", "Tasks", "Status", "Actions"];
const cellClass = "border-b border-[#E2E7E4] px-4 py-4 align-middle text-sm";

function PermitStatus({ permit }: { permit: DailyChecklist }) {
    const remarks = permit.tasks.flatMap(task => task.rows);
    return (
        <div className="flex flex-wrap gap-1.5">
            {CHECKLIST_STATUSES.map(status => {
                const count = remarks.filter(row => row.status === status).length;
                return count > 0 && (
                    <span key={status} className={`whitespace-nowrap rounded-md px-2 py-1 text-xs font-semibold ${statusStyles[status]}`}>
                        {count} {CHECKLIST_STATUS_LABELS[status]}
                    </span>
                );
            })}
        </div>
    );
}

type Props = {
    rows: DailyChecklist[];
    userId: number;
    isAdmin: boolean;
    isBusy: boolean;
    onView: (id: number) => void;
    onEdit: (entry: DailyChecklist) => void;
    onDelete: (entry: DailyChecklist) => void;
};

export default function ChecklistTable({ rows, userId, isAdmin, isBusy, onView, onEdit, onDelete }: Props) {
    const columns = isAdmin ? ["Department", ...headers] : headers;

    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left">
                <thead>
                    <tr className="bg-[#EAF1EC] text-[#183D32] border-b border-[#E2E7E4]">
                        {columns.map((header) => (
                            <th key={header} scope="col" className="whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wide">{header}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.length === 0 ? (
                        <tr><td colSpan={columns.length} className="px-4 py-16 text-center text-sm text-[#56675F]">No checklist entries match the selected filters.</td></tr>
                    ) : rows.map((row, i) => (
                        <tr key={row.id} className={i % 2 === 0 ? "bg-white hover:bg-[#F1F6F2]" : "bg-[#FAFBFA] hover:bg-[#F1F6F2]"}>
                            {isAdmin && <td className={`${cellClass} min-w-36 text-xs font-medium text-[#35473E]`}>{DEPARTMENT_LABELS[row.department]}</td>}
                            <td className={`${cellClass} min-w-32 font-medium break-words text-[#202B26]`}>
                                {row.employeeName}
                                {isAdmin && row.ownerName !== row.employeeName && <div className="mt-1 text-xs font-normal text-[#56675F]">Account: {row.ownerName}</div>}
                            </td>
                            <td className={`${cellClass} whitespace-nowrap text-[#56675F]`}>{row.date}</td>
                            <td className={`${cellClass} min-w-48 max-w-sm font-semibold text-[#183D32]`}>
                                <ul className="space-y-2">
                                    {row.tasks.map(task => <li key={task.taskName} className="whitespace-pre-wrap break-words">{task.taskName}</li>)}
                                </ul>
                            </td>
                            <td className={`${cellClass} max-w-64`}><PermitStatus permit={row} /></td>
                            <td className="border-b border-[#E2E7E4] px-3 py-2 align-middle">
                                <div className="flex items-center gap-1">
                                    <Button type="button" variant="outline" size="sm" className="h-8 gap-1.5 text-[#183D32]" onClick={() => onView(row.id)} aria-haspopup="dialog">
                                        <Eye className="size-4" /> View
                                    </Button>
                                    {row.userId === userId && <>
                                        <Button variant="ghost" size="icon" aria-label={`Edit permit ${row.id}`} title="Edit permit" disabled={isBusy} onClick={() => onEdit(row)}><Pencil className="size-4 text-[#183D32]" /></Button>
                                        <Button variant="ghost" size="icon" aria-label={`Delete permit ${row.id}`} title="Delete entire permit" disabled={isBusy} onClick={() => onDelete(row)}><Trash2 className="size-4 text-red-600" /></Button>
                                    </>}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

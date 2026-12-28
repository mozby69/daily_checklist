"use client";

import { useState } from "react";
import { CalendarDays, ClipboardCheck, Plus, RefreshCw, ChevronLeft, ChevronRight } from "lucide-react";
import { DEPARTMENTS, DEPARTMENT_LABELS, departmentSchema, dailyChecklistQuerySchema, type DailyChecklist, type DailyChecklistInput, type DailyChecklistQuery, type Department } from "@repo/shared";
import { useAuth } from "@/modules/authentication/hooks/useAuth";
import { Button } from "@/components/ui/button";
import Modal from "@/components/common/ModalHeader";
import SweetAlert from "@/lib/alerts/alert";
import { getApiErrorMessage } from "@/lib/api/get-api-error-message";
import ChecklistForm from "../components/ChecklistForm";
import ChecklistTable from "../components/ChecklistTable";
import { useCreateChecklist, useDailyChecklists, useDeleteChecklist, useUpdateChecklist } from "../hooks/useDailyChecklist";

function todayInManila(): string {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Manila", year: "numeric", month: "2-digit", day: "2-digit",
    }).formatToParts(new Date());
    const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((value) => value.type === type)?.value;
    return `${part("year")}-${part("month")}-${part("day")}`;
}

const filterClass = "h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100";

function getInitialValues(entry: DailyChecklist | null, date: string): DailyChecklistInput {
    return entry ? {
        date: entry.date, taskName: entry.taskName, answer: entry.answer,
        remarks: entry.remarks, status: entry.status, notes: entry.notes,
    } : {
        date: date || todayInManila(), taskName: "", answer: null,
        remarks: "", status: "IN_DEVELOPMENT", notes: "",
    };
}

export default function DailyChecklistView() {
    const { user, refreshUser } = useAuth();
    const isAdmin = user?.roles.includes("ADMIN") ?? false;
    const [date, setDate] = useState(todayInManila);
    const [department, setDepartment] = useState<Department | undefined>();
    const [sort, setSort] = useState<NonNullable<DailyChecklistQuery["sort"]>>(isAdmin ? "department_asc" : "date_desc");
    const [page, setPage] = useState(1);
    const [editor, setEditor] = useState<{ entry: DailyChecklist | null } | null>(null);
    const [formError, setFormError] = useState<string | null>(null);
    const [notice, setNotice] = useState("");

    const filters: DailyChecklistQuery = { date: date || undefined, department: isAdmin ? department : undefined, sort, page, limit: 25 };
    const list = useDailyChecklists(user?.id ?? 0, isAdmin, filters);
    const create = useCreateChecklist();
    const update = useUpdateChecklist();
    const remove = useDeleteChecklist();
    const saving = create.isPending || update.isPending;
    const rows = list.data?.data ?? [];
    const pagination = list.data?.pagination;

    function openEditor(entry: DailyChecklist | null) {
        setFormError(null);
        setNotice("");
        setEditor({ entry });
    }

    async function saveEntry(data: DailyChecklistInput) {
        setFormError(null);
        try {
            if (editor?.entry) {
                await update.mutateAsync({ id: editor.entry.id, data });
            } else {
                await create.mutateAsync(data);
            }
            setEditor(null);
            setNotice(editor?.entry ? "Checklist entry updated." : "Checklist entry added.");
            // Make the saved date visible even if the form date was changed.
            setDate(data.date);
            setPage(1);
            if (!editor?.entry && isAdmin) setDepartment(undefined);
        } catch (error) {
            setFormError(getApiErrorMessage(error, "Unable to save the checklist entry."));
        }
    }

    async function deleteEntry(entry: DailyChecklist) {
        if (!(await SweetAlert.confirmationAlert2("Delete this entry?", entry.taskName))) return;
        try {
            await remove.mutateAsync(entry.id);
            setNotice("Checklist entry deleted.");
            if (rows.length === 1 && page > 1) setPage(page - 1);
        } catch (error) {
            await SweetAlert.errorAlert("Failed", getApiErrorMessage(error, "Unable to delete the checklist entry."));
        }
    }

    if (!user) return null;

    return (
        <section className="space-y-6 text-slate-900">
            <header className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="flex size-12 items-center justify-center rounded-xl bg-[#DDF2FF] text-sky-700"><ClipboardCheck className="size-6" /></div>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-[#14243B]">Daily Maintenance Checklist</h1>
                        <p className="mt-1 text-sm text-slate-500">{isAdmin ? "All departments" : user.department ? DEPARTMENT_LABELS[user.department] : "Department not assigned"}</p>
                    </div>
                </div>
                <Button size="lg" type="button" disabled={!user.department} onClick={() => openEditor(null)} className="bg-sky-700 text-white hover:bg-sky-800">
                    <Plus className="size-4" /> Add entry
                </Button>
            </header>

            {!user.department && <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">Your account needs an assigned department before you can add entries. Contact an administrator or use Access Control if you are an admin.</p>}
            {notice && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 p-5">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Name</span>
                            <p className="text-sm font-semibold text-[#14243B]">{user.name}</p>
                        </div>
                        <span className="text-sm text-slate-500">{pagination?.total ?? 0} entries</span>
                    </div>
                    <div className="flex flex-wrap items-end gap-3">
                        <label className="grid gap-1 text-xs font-semibold text-slate-600">
                            Date
                            <input aria-label="Filter by date" type="date" value={date} onChange={(event) => { setDate(event.target.value); setPage(1); }} className={filterClass} />
                        </label>
                        <Button variant="outline" type="button" onClick={() => { setDate(todayInManila()); setPage(1); }} className="h-10">
                            <CalendarDays className="size-4" /> Today
                        </Button>
                        <Button variant="outline" type="button" onClick={() => { setDate(""); setPage(1); }} className="h-10">All dates</Button>
                        {isAdmin && (
                            <label className="grid gap-1 text-xs font-semibold text-slate-600">
                                Department
                                <select className={filterClass} value={department ?? ""} onChange={(event) => { const parsed = departmentSchema.safeParse(event.target.value); setDepartment(parsed.success ? parsed.data : undefined); setPage(1); }}>
                                    <option value="">All departments</option>
                                    {DEPARTMENTS.map((item) => <option key={item} value={item}>{DEPARTMENT_LABELS[item]}</option>)}
                                </select>
                            </label>
                        )}
                        <label className="grid gap-1 text-xs font-semibold text-slate-600">
                            Sort
                            <select className={filterClass} value={sort} onChange={(event) => {
                                const parsed = dailyChecklistQuerySchema.safeParse({ sort: event.target.value });
                                if (parsed.success && parsed.data.sort) { setSort(parsed.data.sort); setPage(1); }
                            }}>
                                <option value="date_desc">Date: newest first</option>
                                <option value="date_asc">Date: oldest first</option>
                                {isAdmin && <><option value="department_asc">Department A–Z</option><option value="department_desc">Department Z–A</option></>}
                            </select>
                        </label>
                        <Button variant="outline" type="button" className="ml-auto h-10" disabled={list.isFetching} onClick={() => { void refreshUser(); void list.refetch(); }}>
                            <RefreshCw className={`size-4 ${list.isFetching ? "animate-spin" : ""}`} /> Refresh
                        </Button>
                    </div>
                </div>

                {list.isPending ? <p role="status" className="p-16 text-center text-sm text-slate-500">Loading entries…</p> : list.isError ? (
                    <div role="alert" className="space-y-3 p-10 text-center">
                        <p className="text-sm text-red-700">{getApiErrorMessage(list.error, "Unable to load the checklist.")}</p>
                        <Button variant="outline" onClick={() => void list.refetch()}>Retry</Button>
                    </div>
                ) : (
                    <ChecklistTable rows={rows} userId={user.id} isAdmin={isAdmin} isBusy={saving || remove.isPending} onEdit={openEditor} onDelete={(entry) => void deleteEntry(entry)} />
                )}
                {pagination && (
                    <div className="flex items-center justify-between gap-3 px-5 py-4 text-sm text-slate-500">
                        <span>Page {pagination.page} of {Math.max(1, pagination.totalPages)}</span>
                        <div className="flex gap-2">
                            <Button variant="outline" aria-label="Previous page" disabled={page <= 1 || list.isFetching} onClick={() => setPage((current) => current - 1)}><ChevronLeft className="size-4" /> Previous</Button>
                            <Button variant="outline" aria-label="Next page" disabled={page >= pagination.totalPages || list.isFetching} onClick={() => setPage((current) => current + 1)}>Next <ChevronRight className="size-4" /></Button>
                        </div>
                    </div>
                )}
            </div>

            {editor && <Modal isOpen onClose={() => { if (!saving) setEditor(null); }} title={editor.entry ? "Edit checklist entry" : "Add checklist entry"} size="lg">
                <ChecklistForm key={editor.entry?.id ?? "new"} initialValues={getInitialValues(editor.entry, date)} onSubmit={saveEntry} onCancel={() => setEditor(null)} isSubmitting={saving} error={formError} isEditing={Boolean(editor.entry)} />
            </Modal>}
        </section>
    );
}

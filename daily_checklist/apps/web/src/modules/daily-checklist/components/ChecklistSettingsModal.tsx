"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { checklistSettingsSchema, type ChecklistSettings } from "@repo/shared";
import Modal from "@/components/common/ModalHeader";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/FieldError";
import { getApiErrorMessage } from "@/lib/api/get-api-error-message";
import { useChecklistSettings, useSaveChecklistSettings } from "../hooks/useDailyChecklist";

const signatories = [
    { title: "Checked by", name: "checkedBy", position: "checkedByPosition" },
    { title: "Approved by", name: "approvedBy", position: "approvedByPosition" },
] as const;

type Props = { userId: number; onClose: () => void; onSaved: () => void };

export default function ChecklistSettingsModal({ userId, onClose, onSaved }: Props) {
    const query = useChecklistSettings(userId);
    const save = useSaveChecklistSettings(userId);

    return (
        <Modal isOpen title="Signatory settings" size="lg" onClose={() => { if (!save.isPending) onClose(); }}>
            {query.isError ? (
                <div role="alert">
                    <p>{getApiErrorMessage(query.error, "Unable to load settings.")}</p>
                    <Button variant="outline" onClick={() => void query.refetch()}>Retry</Button>
                </div>
            ) : !query.data || query.isFetching ? <p role="status">Loading settings…</p> : (
                <SettingsForm initial={query.data} busy={save.isPending} onClose={onClose}
                    error={save.isError ? getApiErrorMessage(save.error, "Unable to save settings.") : null}
                    onSave={(values) => save.mutate(values, { onSuccess: onSaved })} />
            )}
        </Modal>
    );
}

function SettingsForm({ initial, busy, error, onClose, onSave }: {
    initial: ChecklistSettings; busy: boolean; error: string | null;
    onClose: () => void; onSave: (values: ChecklistSettings) => void;
}) {
    const { register, handleSubmit, formState: { errors } } = useForm<ChecklistSettings>({
        resolver: zodResolver(checklistSettingsSchema), defaultValues: initial,
    });
    return (
        <form onSubmit={handleSubmit(onSave)} className="space-y-5 [font-family:Arial,Helvetica,sans-serif]">
            <p className="text-sm text-slate-600">Changes apply to every employee in all departments, including reprints of past checklists.</p>
            <div className="grid gap-5 sm:grid-cols-2">
                {signatories.map(({ title, name, position }) => (
                    <fieldset key={name} disabled={busy} className="min-w-0 space-y-4 rounded-xl border border-[#C8B48A] bg-[#F5F0E6] p-4">
                        <legend className="rounded-md bg-[#1E3B2F] px-3 py-1 text-sm font-semibold text-white">{title}</legend>
                        {([name, position] as const).map((key) => (
                            <label key={key} className="block text-sm font-medium text-slate-700">
                                {key === name ? "Name" : "Position"}
                                <input {...register(key)} maxLength={150} autoComplete="off"
                                    className="mt-1.5 w-full rounded-lg border border-[#7F8C6A] bg-white px-3 py-2.5 font-normal outline-none focus:border-sky-600 focus:ring-2 focus:ring-[#F5F0E6]" />
                                <FieldError message={errors[key]?.message} />
                            </label>
                        ))}
                    </fieldset>
                ))}
            </div>
            {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
            <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
                <Button type="button" variant="outline" disabled={busy} onClick={onClose}>Cancel</Button>
                <Button type="submit" disabled={busy} className="bg-[#1E3B2F] text-white hover:bg-[#2F5744]">{busy ? "Saving…" : "Save settings"}</Button>
            </div>
        </form>
    );
}

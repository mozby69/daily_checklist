"use client";

import { Printer } from "lucide-react";
import Modal from "@/components/common/ModalHeader";
import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/lib/api/get-api-error-message";
import { useChecklistReport } from "../hooks/useDailyChecklist";
import ChecklistReportSheet from "./ChecklistReportSheet";

type Props = { id: number; userId: number; isAdmin: boolean; onClose: () => void };

export default function ChecklistPreviewModal({ id, userId, isAdmin, onClose }: Props) {
    const query = useChecklistReport(userId, isAdmin, id);
    const report = query.data?.data;
    return (
        <Modal isOpen size="xl" title="Checklist preview" onClose={onClose} footer={<>
            <Button variant="outline" onClick={onClose}>Close</Button>
            <Button disabled={!report || query.isError || query.isFetching}
                className="bg-[#28745C] text-white hover:bg-[#205E4B]"
                onClick={() => window.open(`/checklist-report/${id}?print=1`, "_blank", "noopener,noreferrer")}>
                <Printer className="size-4" /> Print
            </Button>
        </>}>
            {query.isPending ? <p role="status">Loading checklist…</p> : query.isError || !report ? (
                <div role="alert">
                    <p>{getApiErrorMessage(query.error, "Unable to load this checklist.")}</p>
                    <Button variant="outline" onClick={() => void query.refetch()}>Retry</Button>
                </div>
            ) : <div className="overflow-x-auto"><ChecklistReportSheet report={report} /></div>}
        </Modal>
    );
}

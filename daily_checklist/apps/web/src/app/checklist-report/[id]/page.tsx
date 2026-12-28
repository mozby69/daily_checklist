import type { Metadata } from "next";
import RoleGuard from "@/components/guards/RoleGuard";
import ChecklistReportView from "@/modules/daily-checklist/views/ChecklistReportView";

export const metadata: Metadata = { title: "Daily Maintenance Checklist — Print preview" };

export default async function ChecklistReportPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const reportId = /^\d+$/.test(id) ? Number(id) : 0;

    return (
        <RoleGuard roles={["USER", "ADMIN"]}>
            <ChecklistReportView id={reportId} />
        </RoleGuard>
    );
}

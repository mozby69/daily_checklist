"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/route.constants";
import { getApiErrorMessage } from "@/lib/api/get-api-error-message";
import { useAuth } from "@/modules/authentication/hooks/useAuth";
import ChecklistReportSheet from "../components/ChecklistReportSheet";
import { useChecklistReport } from "../hooks/useDailyChecklist";
import styles from "./ChecklistReportView.module.css";

export default function ChecklistReportView({ id, autoPrint }: { id: number; autoPrint: boolean }) {
    const { user } = useAuth();
    const isAdmin = user?.roles.includes("ADMIN") ?? false;
    const validId = Number.isInteger(id) && id > 0 && id <= 2147483647;
    const query = useChecklistReport(user?.id ?? 0, isAdmin, id);
    const report = query.data?.data;
    const printed = useRef(false);

    useEffect(() => {
        if (!autoPrint || !report || query.isError || query.isFetching || printed.current) return;
        let cancelled = false;
        void document.fonts.ready.then(() => {
            if (cancelled || printed.current) return;
            printed.current = true;
            window.print();
        });
        return () => { cancelled = true; };
    }, [autoPrint, report, query.isError, query.isFetching]);

    return (
        <main className={styles.page}>
            <div className={styles.toolbar}>
                <Button asChild variant="outline" className="h-10 gap-2 bg-white text-[#202B26]">
                    <Link href={ROUTES.DAILY_CHECKLIST}><ArrowLeft className="size-4" /> Back to checklist</Link>
                </Button>
                <h2 className="text-sm font-semibold text-[#56675F]">Print preview</h2>
                <Button type="button" disabled={!validId || !report || query.isError || query.isFetching} onClick={() => window.print()} className="h-10 gap-2 bg-[#28745C] px-5 text-white hover:bg-[#205E4B]">
                    <Printer className="size-4" /> Print
                </Button>
            </div>
            {!validId ? (
                <p className={styles.message} role="alert">Invalid checklist entry.</p>
            ) : query.isPending ? (
                <p className={styles.message} role="status">Loading printable checklist…</p>
            ) : query.isError || !report ? (
                <div className={styles.message} role="alert">
                    <p>{getApiErrorMessage(query.error, "Unable to load this checklist.")}</p>
                    <Button type="button" variant="outline" onClick={() => void query.refetch()}>Retry</Button>
                </div>
            ) : (
                <div className={styles.preview}>
                    <ChecklistReportSheet report={report} />
                </div>
            )}
        </main>
    );
}

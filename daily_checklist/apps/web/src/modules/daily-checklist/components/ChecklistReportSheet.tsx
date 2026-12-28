import { CHECKLIST_STATUS_LABELS, DEPARTMENT_LABELS, type DailyChecklist, type DailyChecklistReport, type ChecklistStatus } from "@repo/shared";
import styles from "./ChecklistReportSheet.module.css";

const statusClasses: Record<ChecklistStatus, string> = {
    PENDING: styles.pending,
    IN_DEVELOPMENT: styles.inDevelopment,
    COMPLETED: styles.completed,
    FOR_REVIEW: styles.forReview,
};

function formatReportDate(date: string) {
    const [year, month, day] = date.split("-");
    return `${month}/${day}/${year}`;
}

// The API sorts by task name and ID, so each task is a contiguous section.
function groupTasks(entries: DailyChecklist[]) {
    const groups: { name: string; entries: DailyChecklist[] }[] = [];
    for (const entry of entries) {
        const last = groups[groups.length - 1];
        if (last && last.name === entry.taskName) last.entries.push(entry);
        else groups.push({ name: entry.taskName, entries: [entry] });
    }
    return groups;
}

export default function ChecklistReportSheet({ report }: { report: DailyChecklistReport }) {
    const departmentName = report.department === "MIS" ? "M.I.S." : DEPARTMENT_LABELS[report.department];
    const taskGroups = groupTasks(report.entries);

    return (
        <article className={styles.sheet} aria-label="Printable daily maintenance checklist">
            <h1 className={styles.title}>{departmentName} DAILY MAINTENANCE CHECKLIST</h1>
            <div className={styles.nameLine}>
                <span>Name:</span>
                <strong>{report.employeeName}</strong>
            </div>
            <table className={styles.table}>
                <colgroup>
                    <col className={styles.dateCol} />
                    <col className={styles.taskCol} />
                    <col className={styles.answerCol} />
                    <col className={styles.answerCol} />
                    <col className={styles.remarksCol} />
                    <col className={styles.statusCol} />
                    <col className={styles.notesCol} />
                </colgroup>
                <thead>
                    <tr>
                        <th scope="col">DATE</th>
                        <th scope="col">TASK NAME / DESCRIPTION</th>
                        <th scope="col">YES</th>
                        <th scope="col">NO</th>
                        <th scope="col">REMARKS / CONCERNS</th>
                        <th scope="col">STATUS</th>
                        <th scope="col">NOTES</th>
                    </tr>
                </thead>
                <tbody>
                    {taskGroups.length === 0 && (
                        <tr><td colSpan={7} className={styles.empty}>No entries for this checklist.</td></tr>
                    )}
                    {taskGroups.map((group, groupIndex) => group.entries.map((entry, rowIndex) => (
                        <tr key={entry.id}>
                            {groupIndex === 0 && rowIndex === 0 && (
                                <td rowSpan={report.entries.length} className={styles.dateCell}>{formatReportDate(report.date)}</td>
                            )}
                            {rowIndex === 0 && (
                                <td rowSpan={group.entries.length} className={styles.taskCell}>{group.name}</td>
                            )}
                            <td className={styles.answerCell}>{entry.answer === true && <span aria-label="Yes">✓</span>}</td>
                            <td className={styles.answerCell}>{entry.answer === false && <span aria-label="No">✓</span>}</td>
                            <td className={styles.textCell}>{entry.remarks}</td>
                            <td className={`${styles.statusCell} ${statusClasses[entry.status]}`}>{CHECKLIST_STATUS_LABELS[entry.status]}</td>
                            <td className={styles.textCell}>{entry.notes}</td>
                        </tr>
                    )))}
                </tbody>
            </table>
            <footer className={styles.signatories}>
                <div>
                    <span>Checked By:</span>
                    <div><strong>{report.settings.checkedBy}</strong><span>{report.settings.checkedByPosition}</span></div>
                </div>
                <div>
                    <span>Approved By:</span>
                    <div><strong>{report.settings.approvedBy}</strong><span>{report.settings.approvedByPosition}</span></div>
                </div>
            </footer>
        </article>
    );
}

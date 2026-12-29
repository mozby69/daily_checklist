import { CHECKLIST_STATUS_LABELS, DEPARTMENT_LABELS, type DailyChecklistReport, type ChecklistStatus } from "@repo/shared";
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

export default function ChecklistReportSheet({ report }: { report: DailyChecklistReport }) {
    const departmentName = report.department === "MIS" ? "M.I.S." : DEPARTMENT_LABELS[report.department];
    const taskGroups = report.tasks;
    const totalRows = taskGroups.reduce((count, task) => count + task.rows.length, 0);

    return (
        <article className={styles.sheet} aria-label="Printable daily maintenance checklist">

            <style>
    {`
        .${styles.sheet} {
            background: #FFFFFF;
            color: #243447;
            font-family: "Segoe UI", Arial, sans-serif;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
        }

        .${styles.sheet} .${styles.title} {
            background: #1F364E;
            color: #FFFFFF;
            padding: 12px 14px;
            font-size: 19px;
            font-weight: 700;
            letter-spacing: 0.3px;
        }

        .${styles.sheet} .${styles.nameLine} {
            display: grid;
            grid-template-columns: 8.5% 1fr;
            align-items: center;
            gap: 0;
            padding: 12px 3px;
            background: #FFFFFF;
            color: #243447;
            font-size: 12px;
        }

        .${styles.nameLine} strong {
            font-size: 13px;
            font-weight: 700;
        }

        .${styles.sheet} .${styles.table} {
            width: 100%;
            border-collapse: collapse;
            table-layout: fixed;
            font-size: 12px;
            color: #263547;
        }

        .${styles.sheet} .${styles.table} th {
            background: #53677B;
            color: #FFFFFF;
            border: 1px solid #53677B;
            padding: 10px 5px;
            text-align: center;
            font-size: 11px;
            font-weight: 600;
            text-transform: uppercase;
        }

        .${styles.sheet} .${styles.table} td {
            border: 1px solid #D5DCE3;
            padding: 14px 10px;
            height: 52px;
            vertical-align: middle;
            line-height: 1.5;
        }

        .${styles.sheet} .${styles.table} tbody tr:nth-child(odd) {
            background: #FFFFFF;
        }

        .${styles.sheet} .${styles.table} tbody tr:nth-child(even) {
            background: #F2F7FA;
        }

        .${styles.sheet} .${styles.table} .${styles.dateCell},
        .${styles.sheet} .${styles.table} .${styles.taskCell} {
            background: #E8EDF4;
            color: #20354A;
            text-align: center;
            font-weight: 700;
            font-size: 12px;
        }

        .${styles.sheet} .${styles.table} .${styles.dateCell} {
            padding: 10px 3px;
            white-space: nowrap;
        }

        .${styles.sheet} .${styles.table} .${styles.answerCell} {
            color: #176B50;
            font-size: 17px;
            font-weight: 700;
            text-align: center;
            padding: 5px;
        }

        .${styles.sheet} .${styles.table} .${styles.statusCell} {
            text-align: center;
            font-size: 11px;
            font-weight: 700;
            color: #243447;
        }

        .${styles.table} .${styles.pending} {
            background: #FFE5CC;
        }

        .${styles.table} .${styles.inDevelopment} {
            background: #DAE7FA;
        }

        .${styles.table} .${styles.completed} {
            background: #DAEED5;
        }

        .${styles.table} .${styles.forReview} {
            background: #FFF2B6;
        }

        .${styles.sheet} .${styles.signatories} {
            margin-top: 45px;
            color: #243447;
            font-size: 13px;
            break-inside: avoid;
        }

        .${styles.signatories} strong {
            font-weight: 600;
            border-bottom: 1px solid #53677B;
        }

        @media print {
            .${styles.sheet} {
                width: 100%;
                min-width: 0;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
            }

            .${styles.sheet} .${styles.title} {
                font-size: 14pt;
                padding: 10px 12px;
            }

            .${styles.sheet} .${styles.table} th {
                font-size: 8pt;
                padding: 8px 4px;
            }

            .${styles.sheet} .${styles.table} td {
                font-size: 9pt;
                padding: 10px 7px;
                height: 42px;
            }

            .${styles.sheet} .${styles.table} thead {
                display: table-header-group;
            }

            .${styles.sheet} .${styles.table} tr {
                break-inside: avoid;
                page-break-inside: avoid;
            }
        }
    `}
</style>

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
                    {taskGroups.map((group, groupIndex) => group.rows.map((entry, rowIndex) => (
                        <tr key={`${groupIndex}-${rowIndex}`}>
                            {groupIndex === 0 && rowIndex === 0 && (
                                <td rowSpan={totalRows} className={styles.dateCell}>{formatReportDate(report.date)}</td>
                            )}
                            {rowIndex === 0 && (
                                <td rowSpan={group.rows.length} className={styles.taskCell}>{group.taskName}</td>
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

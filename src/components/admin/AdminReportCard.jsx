import Button from "../common/Button";
import Can from "../common/Can";
import Select from "../common/Select";

const REPORT_STATUSES = ["pending", "reviewed", "resolved", "dismissed"];

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString();
}

export default function AdminReportCard({
  report,
  busy,
  onStatusChange,
  onDelete,
}) {
  return (
    <article className="p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-soft">
            {report.reported_user?.username || "Reported content"}
          </p>
          <h3 className="mt-1 font-semibold">
            {report.podclub?.name || "Platform report"}
          </h3>
          <p className="mt-1 text-xs text-ink-soft">
            Reported by {report.reporter?.username || "a member"} · {formatDate(report.created_at)}
          </p>
        </div>
        <span className="rounded-full bg-[#f7e5d8] px-3 py-1 text-xs font-bold capitalize text-tangerine">
          {report.status}
        </span>
      </div>
      <p className="mt-4 rounded-xl bg-paper p-4 text-sm leading-6 text-ink-soft">
        {report.reason}
      </p>
      {report.message_id && (
        <p className="mt-3 text-sm text-ink-soft">
          Message: {report.message_snippet || "Message content is unavailable."}
        </p>
      )}
      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <Can perm="report.update">
          <Select
            id={`report-status-${report.uid}`}
            label="Update status"
            value={report.status}
            onChange={(event) => onStatusChange(report, event.target.value)}
            disabled={busy}
          >
            {REPORT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </option>
            ))}
          </Select>
        </Can>
        <Can perm="report.delete">
          <Button
            variant="danger"
            className="min-h-9 px-3 py-2 text-xs"
            onClick={() => onDelete(report)}
            disabled={busy}
          >
            Delete report
          </Button>
        </Can>
      </div>
    </article>
  );
}

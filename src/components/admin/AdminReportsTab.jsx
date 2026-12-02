import { useEffect, useState } from "react";
import { deleteReport, listReports, updateReport } from "../../api/reports";
import ConfirmDialog from "../common/ConfirmDialog";
import EmptyState from "../common/EmptyState";
import Pagination from "../common/Pagination";
import Select from "../common/Select";
import { useToast } from "../../hooks/useToast";
import AdminReportCard from "./AdminReportCard";

const PAGE_SIZE = 10;

export default function AdminReportsTab({ onChange }) {
  const { toast } = useToast();
  const [listState, setListState] = useState({
    reports: [],
    total: 0,
    page: 1,
    loading: true,
    error: "",
    busyUid: null,
  });
  const [statusFilter, setStatusFilter] = useState("pending");
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    let active = true;
    setListState((current) => ({ ...current, loading: true, error: "" }));
    const query = { page: listState.page, limit: PAGE_SIZE };
    if (statusFilter !== "all") query.status = statusFilter;
    listReports(query)
      .then((response) => {
        if (response?.success === false) {
          throw new Error(response.message || "Could not load reports.");
        }
        if (!Array.isArray(response?.data)) {
          throw new Error("The API returned an invalid report list.");
        }
        if (active) {
          setListState((current) => ({
            ...current,
            reports: response.data,
            total: Number(response.total ?? response.data.length),
            loading: false,
            error: "",
          }));
        }
      })
      .catch((requestError) => {
        if (active) {
          setListState((current) => ({
            ...current,
            loading: false,
            error: requestError.message || "Could not load reports.",
          }));
        }
      });
    return () => {
      active = false;
    };
  }, [listState.page, statusFilter]);

  const updateStatus = async (report, nextStatus) => {
    if (nextStatus === report.status) return;
    setListState((current) => ({ ...current, busyUid: report.uid }));
    try {
      const response = await updateReport(report.uid, { status: nextStatus });
      if (response?.success === false || !response?.data?.uid) {
        throw new Error(response?.message || "The API did not return the updated report.");
      }
      const staysInFilter = statusFilter === "all" || response.data.status === statusFilter;
      setListState((current) => ({
        ...current,
        reports: staysInFilter
          ? current.reports.map((item) => item.uid === report.uid ? response.data : item)
          : current.reports.filter((item) => item.uid !== report.uid),
        total: staysInFilter ? current.total : Math.max(0, current.total - 1),
        page: !staysInFilter && current.reports.length === 1 && current.page > 1
          ? current.page - 1
          : current.page,
      }));
      onChange?.();
      toast("Report status updated.");
    } catch (requestError) {
      toast(requestError.message || "Could not update this report.", { tone: "error" });
    } finally {
      setListState((current) => ({ ...current, busyUid: null }));
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setListState((current) => ({ ...current, busyUid: deleteTarget.uid }));
    try {
      const response = await deleteReport(deleteTarget.uid);
      if (response?.success === false) {
        throw new Error(response.message || "Could not delete this report.");
      }
      setListState((current) => ({
        ...current,
        reports: current.reports.filter((item) => item.uid !== deleteTarget.uid),
        total: Math.max(0, current.total - 1),
        page: current.reports.length === 1 && current.page > 1
          ? current.page - 1
          : current.page,
      }));
      setDeleteTarget(null);
      onChange?.();
      toast("Report deleted.");
    } catch (requestError) {
      toast(requestError.message || "Could not delete this report.", { tone: "error" });
    } finally {
      setListState((current) => ({ ...current, busyUid: null }));
    }
  };

  return (
    <section className="surface-card overflow-hidden">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line px-5 py-5 sm:px-7">
        <div>
          <p className="eyebrow">Community care</p>
          <h2 className="mt-1 font-display text-2xl font-bold">Reports</h2>
        </div>
        <span className="rounded-full bg-paper px-3 py-1 text-xs font-semibold text-ink-soft">
          {listState.total} {statusFilter === "all" ? "total" : statusFilter}
        </span>
      </header>

      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line bg-cream/70 p-5 sm:px-7">
        <p className="max-w-2xl text-sm leading-6 text-ink-soft">
          Review reports and update their status. Deleting a report removes its record.
        </p>
        <Select
          id="admin-report-filter"
          label="Show reports"
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(event.target.value);
            setListState((current) => ({ ...current, page: 1 }));
          }}
        >
          <option value="pending">Pending</option>
          <option value="reviewed">Reviewed</option>
          <option value="resolved">Resolved</option>
          <option value="dismissed">Dismissed</option>
          <option value="all">All statuses</option>
        </Select>
      </div>

      {listState.error && (
        <p className="m-5 rounded-xl bg-[#fbe9e3] p-3 text-sm text-[#8d351f]" role="alert">
          {listState.error}
        </p>
      )}
      {listState.loading ? (
        <p className="px-5 py-10 text-center text-sm text-ink-soft" role="status">
          Loading reports...
        </p>
      ) : listState.reports.length ? (
        <div className="divide-y divide-line">
          {listState.reports.map((report) => (
            <AdminReportCard
              key={report.uid}
              report={report}
              busy={listState.busyUid === report.uid}
              onStatusChange={updateStatus}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          className="m-5"
          title="No reports in this view"
          description="Choose another status filter or check back later."
        />
      )}
      <div className="border-t border-line px-5 py-4 sm:px-7">
        <Pagination
          page={listState.page}
          total={listState.total}
          limit={PAGE_SIZE}
          onPageChange={(page) => setListState((current) => ({ ...current, page }))}
          disabled={listState.loading}
        />
      </div>

      {deleteTarget && (
        <ConfirmDialog
          open
          title="Delete report?"
          confirmLabel="Delete report"
          busy={listState.busyUid === deleteTarget.uid}
          onClose={() => {
            if (listState.busyUid !== deleteTarget.uid) setDeleteTarget(null);
          }}
          onConfirm={confirmDelete}
        >
          This permanently removes the report record. It does not delete the reported message or PodClub.
        </ConfirmDialog>
      )}
    </section>
  );
}

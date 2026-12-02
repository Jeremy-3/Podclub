import { useEffect, useState } from "react";
import {
  FaBroadcastTower,
  FaFlag,
  FaShieldAlt,
  FaUsers,
} from "react-icons/fa";
import { getCurrentUser } from "../api/auth";
import { getAdminStats } from "../api/admin";
import { listPodClubs } from "../api/podclubs";
import { listReports, updateReport } from "../api/reports";
import { banUser, listUsers, unbanUser } from "../api/users";

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [reports, setReports] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingUid, setUpdatingUid] = useState(null);

  useEffect(() => {
    if (!localStorage.getItem("access_token")) {
      setError("Sign in with an administrator account to open the control booth.");
      setLoading(false);
      return;
    }

    let active = true;
    const loadDashboard = async () => {
      setLoading(true);
      const results = await Promise.allSettled([
        getCurrentUser(),
        getAdminStats(),
        listUsers({ page: 1, limit: 100 }),
        listReports({ page: 1, limit: 100, status: "pending" }),
        listPodClubs({ page: 1, limit: 100 }),
      ]);
      if (!active) return;

      const failures = [];
      const [
        currentUserResult,
        statsResult,
        usersResult,
        reportsResult,
        clubsResult,
      ] = results;
      if (currentUserResult.status === "fulfilled") {
        setCurrentUser(currentUserResult.value.data?.user || null);
      } else {
        failures.push(`Current user: ${currentUserResult.reason.message}`);
      }
      if (statsResult.status === "fulfilled") {
        setStats(statsResult.value.data);
      } else {
        failures.push(`Statistics: ${statsResult.reason.message}`);
      }
      if (usersResult.status === "fulfilled") {
        setUsers(usersResult.value.data || []);
      } else {
        failures.push(`Users: ${usersResult.reason.message}`);
      }
      if (reportsResult.status === "fulfilled") {
        setReports(reportsResult.value.data || []);
      } else {
        failures.push(`Reports: ${reportsResult.reason.message}`);
      }
      if (clubsResult.status === "fulfilled") {
        setClubs(clubsResult.value.data || []);
      } else {
        failures.push(`PodClubs: ${clubsResult.reason.message}`);
      }
      setError(failures.join(" "));
      setLoading(false);
    };

    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const setBanStatus = async (user) => {
    setError("");
    setUpdatingUid(user.uid);
    try {
      const response = user.banned_at
        ? await unbanUser(user.uid)
        : await banUser(user.uid);
      setUsers((current) =>
        current.map((item) => (item.uid === user.uid ? response.data : item))
      );
    } catch (requestError) {
      setError(requestError.message || "Could not update this account.");
    } finally {
      setUpdatingUid(null);
    }
  };

  const markReportReviewed = async (report) => {
    setError("");
    setUpdatingUid(report.uid);
    try {
      const response = await updateReport(report.uid, { status: "reviewed" });
      setReports((current) =>
        current.map((item) => (item.uid === report.uid ? response.data : item))
      );
    } catch (requestError) {
      setError(requestError.message || "Could not update this report.");
    } finally {
      setUpdatingUid(null);
    }
  };

  const canManageUser = (user) =>
    user.id !== currentUser?.id &&
    user.role?.name !== "super_admin" &&
    (user.role?.name !== "admin" || currentUser?.role === "super_admin");

  const summaryCards = [
    {
      icon: FaUsers,
      label: "Community members",
      value: stats?.users_total ?? 0,
      tone: "bg-[#f7e5d8] text-tangerine",
    },
    {
      icon: FaFlag,
      label: "Reports to review",
      value: stats?.reports_pending ?? 0,
      tone: "bg-[#eee5ed] text-plum",
    },
    {
      icon: FaBroadcastTower,
      label: "PodClubs",
      value: stats?.podclubs_total ?? 0,
      tone: "bg-[#e9ebdf] text-olive",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
      <header className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">The control booth</p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Community overview
          </h1>
          <p className="mt-3 max-w-2xl text-ink-soft">
            A quick look at the people, conversations, and reports across PodClub.
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-line bg-cream px-4 py-2 text-sm font-semibold text-plum">
          <FaShieldAlt aria-hidden="true" /> Admin view
        </span>
      </header>

      {error && (
        <div
          role="alert"
          className="mb-6 rounded-2xl border border-[#e8b3a5] bg-[#fbe9e3] px-5 py-4 text-sm text-[#8d351f]"
        >
          {error}
        </div>
      )}

      <section aria-label="Community counts" className="grid gap-4 sm:grid-cols-3">
        {summaryCards.map(({ icon: Icon, label, value, tone }) => (
          <article key={label} className="surface-card flex items-center gap-4 p-5">
            <span className={`grid h-12 w-12 place-items-center rounded-2xl text-lg ${tone}`}>
              <Icon aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-medium text-ink-soft">{label}</p>
              <p className="mt-1 font-display text-3xl font-bold">{value}</p>
            </div>
          </article>
        ))}
      </section>

      {loading ? (
        <p role="status" className="py-12 text-center text-ink-soft">
          Loading the community overview...
        </p>
      ) : (
        <div className="mt-8 grid gap-6">
          <section className="surface-card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-5 sm:px-7">
              <div>
                <p className="eyebrow">People</p>
                <h2 className="mt-1 font-display text-2xl font-bold">Members</h2>
              </div>
              <span className="rounded-full bg-paper px-3 py-1 text-xs font-semibold text-ink-soft">
                {stats?.users_total ?? users.length} total
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="bg-paper text-xs uppercase tracking-wider text-ink-soft">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-semibold sm:px-7">Member</th>
                    <th scope="col" className="px-5 py-3 font-semibold">Email</th>
                    <th scope="col" className="px-5 py-3 font-semibold">Status</th>
                    <th scope="col" className="px-5 py-3 font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {users.length ? (
                    users.map((user) => (
                      <tr key={user.uid} className="transition hover:bg-paper/70">
                        <td className="px-5 py-4 font-semibold sm:px-7">{user.username}</td>
                        <td className="px-5 py-4 text-ink-soft">{user.email}</td>
                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              user.banned_at
                                ? "bg-[#fbe9e3] text-[#8d351f]"
                                : "bg-[#edf0e7] text-[#465437]"
                            }`}
                          >
                            {user.banned_at ? "Banned" : "Active"}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          {canManageUser(user) ? (
                            <button
                              type="button"
                              onClick={() => setBanStatus(user)}
                              disabled={updatingUid === user.uid}
                              className={`rounded-full px-4 py-2 text-xs font-bold transition disabled:opacity-50 ${
                                user.banned_at
                                  ? "border border-line bg-cream text-olive hover:bg-[#edf0e7]"
                                  : "border border-[#e8b3a5] bg-[#fbe9e3] text-[#8d351f] hover:bg-[#f5ddd4]"
                              }`}
                            >
                              {updatingUid === user.uid
                                ? "Saving..."
                                : user.banned_at
                                  ? "Restore access"
                                  : "Suspend"}
                            </button>
                          ) : (
                            <span className="text-xs text-ink-soft">
                              {user.id === currentUser?.id ? "You" : "Protected"}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="px-5 py-10 text-center text-sm text-ink-soft">
                        No members to show.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <div className="grid items-start gap-6 lg:grid-cols-2">
            <section className="surface-card overflow-hidden">
              <div className="border-b border-line px-5 py-5 sm:px-6">
                <p className="eyebrow">Community care</p>
                <h2 className="mt-1 font-display text-2xl font-bold">Reports</h2>
              </div>
              <div className="divide-y divide-line">
                {reports.length ? (
                  reports.map((report) => (
                    <article key={report.uid} className="p-5 sm:p-6">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-ink-soft">
                            {report.reported_user?.username || "Reported content"}
                          </p>
                          <p className="mt-1 font-semibold">
                            {report.podclub?.name || "Platform report"}
                          </p>
                        </div>
                        <span className="rounded-full bg-[#f7e5d8] px-3 py-1 text-xs font-bold capitalize text-tangerine">
                          {report.status}
                        </span>
                      </div>
                      <p className="mt-4 rounded-xl bg-paper p-4 text-sm leading-6 text-ink-soft">
                        {report.reason}
                      </p>
                      <div className="mt-4 flex items-center justify-between gap-3">
                        <p className="text-xs text-ink-soft">
                          Reported by {report.reporter?.username || "a member"}
                        </p>
                        {report.status === "pending" && (
                          <button
                            type="button"
                            onClick={() => markReportReviewed(report)}
                            disabled={updatingUid === report.uid}
                            className="inline-flex items-center gap-2 rounded-full border border-line bg-cream px-4 py-2 text-xs font-bold text-plum transition hover:border-plum disabled:opacity-50"
                          >
                            {updatingUid === report.uid ? "Saving..." : "Mark reviewed"}
                          </button>
                        )}
                      </div>
                    </article>
                  ))
                ) : (
                  <p className="px-5 py-10 text-center text-sm text-ink-soft">
                    No pending reports.
                  </p>
                )}
              </div>
            </section>

            <section className="surface-card overflow-hidden">
              <div className="border-b border-line px-5 py-5 sm:px-6">
                <p className="eyebrow">Where people gather</p>
                <h2 className="mt-1 font-display text-2xl font-bold">PodClubs</h2>
              </div>
              <div className="divide-y divide-line">
                {clubs.length ? (
                  clubs.map((club) => (
                    <article key={club.uid} className="p-5 transition hover:bg-paper/60 sm:p-6">
                      <div className="flex items-start gap-3">
                        <span className="mt-1 grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#eee5ed] text-plum">
                          <FaBroadcastTower aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <h3 className="truncate font-semibold">{club.name}</h3>
                          <p className="mt-1 text-xs text-ink-soft">
                            Hosted by {club.owner?.username || "Unknown"} · {club.member_count} members
                          </p>
                          <p className="mt-3 text-sm leading-6 text-ink-soft">
                            {club.description || "No description yet."}
                          </p>
                        </div>
                      </div>
                    </article>
                  ))
                ) : (
                  <p className="px-5 py-10 text-center text-sm text-ink-soft">
                    No PodClubs to show.
                  </p>
                )}
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;

import { useEffect, useState } from "react";
import {
  FaBroadcastTower,
  FaCheck,
  FaFlag,
  FaShieldAlt,
  FaUsers,
} from "react-icons/fa";

async function requestJson(url, options = {}) {
  const response = await fetch(url, options);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || data.msg || "The request could not be completed.");
  }
  return data;
}

function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [reports, setReports] = useState([]);
  const [channels, setChannels] = useState([]);
  const [error, setError] = useState("");
  const token = localStorage.getItem("access_token");

  useEffect(() => {
    if (!token) {
      setError("Sign in with an administrator account to open the control booth.");
      return;
    }

    const headers = {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };

    const loadSection = (url, update, section) =>
      requestJson(url, { headers })
        .then(update)
        .catch((requestError) => {
          setError((current) =>
            current
              ? `${current} ${section}: ${requestError.message}`
              : `${section}: ${requestError.message}`
          );
        });

    setError("");
    loadSection("/api/admin/users", (data) => setUsers(data.users || []), "Users");
    loadSection(
      "/api/admin/reports",
      (data) => setReports(data.reports || []),
      "Reports"
    );
    loadSection(
      "/api/admin/channels",
      (data) => setChannels(data.channels || []),
      "Channels"
    );
  }, [token]);

  const setBanStatus = async (userId, isBanned) => {
    const action = isBanned ? "unban" : "ban";
    try {
      await requestJson(`/api/admin/${action}/${userId}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      setUsers((current) =>
        current.map((user) =>
          user.id === userId ? { ...user, is_banned: !isBanned } : user
        )
      );
      setReports((current) =>
        current.map((report) =>
          report.reported_user_id === userId
            ? { ...report, user_banned: !isBanned }
            : report
        )
      );
      setError("");
    } catch (requestError) {
      setError(requestError.message || `Could not ${action} this user.`);
    }
  };

  const summaryCards = [
    {
      icon: FaUsers,
      label: "Community members",
      value: users.length,
      tone: "bg-[#f7e5d8] text-tangerine",
    },
    {
      icon: FaFlag,
      label: "Reports to review",
      value: reports.length,
      tone: "bg-[#eee5ed] text-plum",
    },
    {
      icon: FaBroadcastTower,
      label: "Channels",
      value: channels.length,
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

      <div className="mt-8 grid gap-6">
        <section className="surface-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-5 sm:px-7">
            <div>
              <p className="eyebrow">People</p>
              <h2 className="mt-1 font-display text-2xl font-bold">Members</h2>
            </div>
            <span className="rounded-full bg-paper px-3 py-1 text-xs font-semibold text-ink-soft">
              {users.length} total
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
                    <tr key={user.id} className="transition hover:bg-paper/70">
                      <td className="px-5 py-4 font-semibold sm:px-7">{user.name}</td>
                      <td className="px-5 py-4 text-ink-soft">{user.email}</td>
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            user.is_banned
                              ? "bg-[#fbe9e3] text-[#8d351f]"
                              : "bg-[#edf0e7] text-[#465437]"
                          }`}
                        >
                          {user.is_banned ? "Banned" : "Active"}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => setBanStatus(user.id, user.is_banned)}
                          className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                            user.is_banned
                              ? "border border-line bg-cream text-olive hover:bg-[#edf0e7]"
                              : "border border-[#e8b3a5] bg-[#fbe9e3] text-[#8d351f] hover:bg-[#f5ddd4]"
                          }`}
                        >
                          {user.is_banned ? "Restore access" : "Suspend"}
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="px-5 py-10 text-center text-sm text-ink-soft">
                      No members to show yet.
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
                  <article key={report.id} className="p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-ink-soft">
                          Reported member
                        </p>
                        <p className="mt-1 font-semibold">
                          {report.reported_user_id}
                        </p>
                      </div>
                      <span className="rounded-full bg-[#f7e5d8] px-3 py-1 text-xs font-bold text-tangerine">
                        Needs review
                      </span>
                    </div>
                    <p className="mt-4 rounded-xl bg-paper p-4 text-sm leading-6 text-ink-soft">
                      {report.reason}
                    </p>
                    <div className="mt-4 flex items-center justify-between gap-3">
                      <p className="text-xs text-ink-soft">
                        Reported by {report.reporter_id}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setBanStatus(
                            report.reported_user_id,
                            Boolean(report.user_banned)
                          )
                        }
                        className="inline-flex items-center gap-2 rounded-full border border-line bg-cream px-4 py-2 text-xs font-bold text-plum transition hover:border-plum"
                      >
                        <FaCheck aria-hidden="true" />
                        {report.user_banned ? "Restore access" : "Take action"}
                      </button>
                    </div>
                  </article>
                ))
              ) : (
                <p className="px-5 py-10 text-center text-sm text-ink-soft">
                  No reports to review.
                </p>
              )}
            </div>
          </section>

          <section className="surface-card overflow-hidden">
            <div className="border-b border-line px-5 py-5 sm:px-6">
              <p className="eyebrow">Where people gather</p>
              <h2 className="mt-1 font-display text-2xl font-bold">Channels</h2>
            </div>
            <div className="divide-y divide-line">
              {channels.length ? (
                channels.map((channel) => (
                  <article key={channel.id} className="p-5 transition hover:bg-paper/60 sm:p-6">
                    <div className="flex items-start gap-3">
                      <span className="mt-1 grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#eee5ed] text-plum">
                        <FaBroadcastTower aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="truncate font-semibold">{channel.name}</h3>
                        <p className="mt-1 text-xs text-ink-soft">
                          Hosted by {channel.owner_id}
                        </p>
                        <p className="mt-3 text-sm leading-6 text-ink-soft">
                          {channel.description || "No description yet."}
                        </p>
                      </div>
                    </div>
                  </article>
                ))
              ) : (
                <p className="px-5 py-10 text-center text-sm text-ink-soft">
                  No channels to show yet.
                </p>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;

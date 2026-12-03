import { useEffect, useMemo, useState } from "react";
import {
  FaBroadcastTower,
  FaFlag,
  FaShieldAlt,
  FaUsers,
} from "react-icons/fa";
import { getAdminStats } from "../api/admin";
import Can from "../components/common/Can";
import Tabs from "../components/common/Tabs";
import AdminPodClubsTab from "../components/admin/AdminPodClubsTab";
import AdminReportsTab from "../components/admin/AdminReportsTab";
import AdminUsersTab from "../components/admin/AdminUsersTab";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";

const STAT_CARDS = [
  {
    key: "users_total",
    icon: FaUsers,
    label: "Community members",
    tone: "bg-[#f7e5d8] text-tangerine",
  },
  {
    key: "reports_pending",
    icon: FaFlag,
    label: "Reports to review",
    tone: "bg-[#eee5ed] text-plum",
  },
  {
    key: "podclubs_total",
    icon: FaBroadcastTower,
    label: "PodClubs",
    tone: "bg-[#e9ebdf] text-olive",
  },
];

export default function AdminDashboard() {
  const { permissions } = useAuth();
  const { toast } = useToast();
  const [statsState, setStatsState] = useState({ stats: null, loading: true });
  const [activeTab, setActiveTab] = useState("users");
  const [statsReloadKey, setStatsReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    getAdminStats()
      .then((response) => {
        if (response?.success === false) {
          throw new Error(response.message || "Could not load admin statistics.");
        }
        if (!response?.data) {
          throw new Error("The API returned invalid admin statistics.");
        }
        if (active) {
          setStatsState({ stats: response.data, loading: false });
        }
      })
      .catch((requestError) => {
        if (!active) return;
        setStatsState({ stats: null, loading: false });
        toast(requestError.message || "Could not load admin statistics.", { tone: "error" });
      });
    return () => {
      active = false;
    };
  }, [statsReloadKey, toast]);

  const tabs = useMemo(() => {
    const items = [];
    if (permissions.includes("users.view_all")) {
      items.push({ value: "users", label: "Users" });
    }
    if (permissions.includes("reports.view_all")) {
      items.push({ value: "reports", label: "Reports" });
    }
    if (
      permissions.includes("club.read_private")
      || permissions.includes("club.create")
      || permissions.includes("club.update")
      || permissions.includes("club.delete")
    ) {
      items.push({ value: "podclubs", label: "PodClubs" });
    }
    return items;
  }, [permissions]);

  useEffect(() => {
    if (!tabs.some((tab) => tab.value === activeTab) && tabs.length) {
      setActiveTab(tabs[0].value);
    }
  }, [activeTab, tabs]);

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
      <header className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">The control booth</p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Community overview
          </h1>
          <p className="mt-3 max-w-2xl text-ink-soft">
            Manage member accounts, reports, and PodClubs across the community.
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-line bg-cream px-4 py-2 text-sm font-semibold text-plum">
          <FaShieldAlt aria-hidden="true" /> Admin view
        </span>
      </header>

      <section aria-label="Community counts" className="mb-8 grid gap-4 sm:grid-cols-3">
        {STAT_CARDS.map(({ key, icon: Icon, label, tone }) => (
          <article key={key} className="surface-card flex items-center gap-4 p-5">
            <span className={`grid h-12 w-12 place-items-center rounded-2xl text-lg ${tone}`}>
              <Icon aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-medium text-ink-soft">{label}</p>
              <p className="mt-1 font-display text-3xl font-bold" aria-live="polite">
                {statsState.loading ? "…" : statsState.stats?.[key] ?? "Unavailable"}
              </p>
            </div>
          </article>
        ))}
      </section>

      <Can perm="users.view_all">
        <>
          <Tabs
            items={tabs}
            value={activeTab}
            onChange={setActiveTab}
            label="Admin resources"
          />
          <section
            id={`panel-${activeTab}`}
            role="tabpanel"
            aria-labelledby={`tab-${activeTab}`}
            tabIndex={0}
            className="mt-5"
          >
            {activeTab === "users" && (
              <AdminUsersTab onChange={() => setStatsReloadKey((key) => key + 1)} />
            )}
            {activeTab === "reports" && (
              <AdminReportsTab onChange={() => setStatsReloadKey((key) => key + 1)} />
            )}
            {activeTab === "podclubs" && (
              <AdminPodClubsTab onChange={() => setStatsReloadKey((key) => key + 1)} />
            )}
          </section>
        </>
      </Can>
    </div>
  );
}

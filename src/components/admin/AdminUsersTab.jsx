import { useEffect, useState } from "react";
import { createUser, listUsers, updateUser, banUser, unbanUser } from "../../api/users";
import { listRoles } from "../../api/roles";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../hooks/useToast";
import AdminUserFormModal from "./AdminUserFormModal";
import AdminUserToolbar from "./AdminUserToolbar";
import AdminUsersList from "./AdminUsersList";

const PAGE_SIZE = 10;

export default function AdminUsersTab({ onChange }) {
  const { user: currentUser, role: currentRole, permissions } = useAuth();
  const { toast } = useToast();
  const canListRoles = permissions.includes("roles.view_all");
  const [listState, setListState] = useState({
    users: [],
    total: 0,
    page: 1,
    loading: true,
    error: "",
    busyUid: null,
    reloadKey: 0,
  });
  const [filters, setFilters] = useState({ search: "", status: "all" });
  const [appliedFilters, setAppliedFilters] = useState({ search: "", status: "all" });
  const [roleState, setRoleState] = useState({
    roles: [],
    loading: canListRoles,
    error: "",
  });
  const [dialog, setDialog] = useState(null);

  useEffect(() => {
    let active = true;
    setListState((current) => ({ ...current, loading: true, error: "" }));
    const query = { page: listState.page, limit: PAGE_SIZE };
    if (appliedFilters.search) query.search = appliedFilters.search;
    if (appliedFilters.status !== "all") {
      query.banned = appliedFilters.status === "banned";
    }

    listUsers(query)
      .then((response) => {
        if (response?.success === false) {
          throw new Error(response.message || "Could not load member accounts.");
        }
        if (!Array.isArray(response?.data)) {
          throw new Error("The API returned an invalid user list.");
        }
        if (!active) return;
        setListState((current) => ({
          ...current,
          users: response.data,
          total: Number(response.total ?? response.data.length),
          loading: false,
          error: "",
        }));
      })
      .catch((requestError) => {
        if (!active) return;
        const message = requestError.message || "Could not load member accounts.";
        setListState((current) => ({
          ...current,
          loading: false,
          error: message,
        }));
      });

    return () => {
      active = false;
    };
  }, [appliedFilters, listState.page, listState.reloadKey]);

  useEffect(() => {
    if (!canListRoles) return undefined;
    let active = true;
    setRoleState((current) => ({ ...current, loading: true }));
    listRoles({ page: 1, limit: 100 })
      .then((response) => {
        if (response?.success === false) {
          throw new Error(response.message || "Could not load platform roles.");
        }
        if (!Array.isArray(response?.data)) {
          throw new Error("The API returned an invalid role list.");
        }
        if (active) {
          setRoleState({
            roles: response.data.filter((role) =>
              role.scope === "platform" && (currentRole === "super_admin" || role.name !== "super_admin")
            ),
            loading: false,
            error: "",
          });
        }
      })
      .catch((requestError) => {
        if (active) {
          setRoleState({
            roles: [],
            loading: false,
            error: requestError.message || "Could not load platform roles.",
          });
          toast(requestError.message || "Could not load platform roles.", { tone: "error" });
        }
      });
    return () => {
      active = false;
    };
  }, [canListRoles, currentRole, toast]);

  const applyFilters = (event) => {
    event.preventDefault();
    setAppliedFilters({
      search: filters.search.trim(),
      status: filters.status,
    });
    setListState((current) => ({ ...current, page: 1 }));
  };

  const saveUser = async (user, payload) => {
    setListState((current) => ({ ...current, busyUid: user?.uid || "new" }));
    try {
      const response = user
        ? await updateUser(user.uid, payload)
        : await createUser(payload);
      if (response?.success === false || !response?.data?.uid) {
        throw new Error(response?.message || "The API did not return the saved account.");
      }

      if (user) {
        setListState((current) => ({
          ...current,
          users: current.users.map((item) =>
            item.uid === user.uid ? response.data : item
          ),
        }));
      } else {
        setFilters({ search: "", status: "all" });
        setAppliedFilters({ search: "", status: "all" });
        setListState((current) => ({
          ...current,
          page: 1,
          reloadKey: current.reloadKey + 1,
        }));
        onChange?.();
      }
      setDialog(null);
      toast(user ? "Member account updated." : "Member account created.");
    } finally {
      setListState((current) => ({ ...current, busyUid: null }));
    }
  };

  const toggleBan = async (target) => {
    setListState((current) => ({ ...current, busyUid: target.uid }));
    try {
      const response = target.banned_at
        ? await unbanUser(target.uid)
        : await banUser(target.uid);
      if (response?.success === false || !response?.data?.uid) {
        throw new Error(response?.message || "The API did not return the updated account.");
      }
      const staysInFilter = appliedFilters.status === "all"
        || Boolean(response.data.banned_at) === (appliedFilters.status === "banned");
      setListState((current) => ({
        ...current,
        users: staysInFilter
          ? current.users.map((item) => item.uid === target.uid ? response.data : item)
          : current.users.filter((item) => item.uid !== target.uid),
        total: staysInFilter ? current.total : Math.max(0, current.total - 1),
        page: !staysInFilter && current.users.length === 1 && current.page > 1
          ? current.page - 1
          : current.page,
      }));
      toast(target.banned_at ? "Account access restored." : "Account suspended.");
    } catch (requestError) {
      toast(requestError.message || "Could not update this account.", { tone: "error" });
    } finally {
      setListState((current) => ({ ...current, busyUid: null }));
    }
  };

  const roles = roleState.roles.filter((role) =>
    role.active || role.id === dialog?.user?.role_id
  );
  return (
    <section className="surface-card overflow-hidden">
      <AdminUserToolbar
        total={listState.total}
        filters={filters}
        onFiltersChange={setFilters}
        onFiltersSubmit={applyFilters}
        canAssignRole={canListRoles}
        rolesLoading={roleState.loading}
        rolesError={roleState.error}
        hasAssignableRoles={roles.length > 0}
        onCreate={() => setDialog({ user: null })}
      />

      <AdminUsersList
        users={listState.users}
        currentUser={currentUser}
        currentRole={currentRole}
        busyUid={listState.busyUid}
        loading={listState.loading}
        error={listState.error}
        page={listState.page}
        total={listState.total}
        limit={PAGE_SIZE}
        onPageChange={(page) => setListState((current) => ({ ...current, page }))}
        onEdit={(user) => setDialog({ user })}
        onToggleBan={toggleBan}
      />

      {dialog && (
        <AdminUserFormModal
          key={dialog.user?.uid || "create-user"}
          user={dialog.user}
          roles={roles}
          canAssignRole={canListRoles}
          onClose={() => setDialog(null)}
          onSave={saveUser}
        />
      )}
    </section>
  );
}

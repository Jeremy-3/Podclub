import EmptyState from "../common/EmptyState";
import Pagination from "../common/Pagination";
import AdminUserRow from "./AdminUserRow";

export default function AdminUsersList({
  users,
  currentUser,
  currentRole,
  busyUid,
  loading,
  error,
  page,
  total,
  limit,
  onPageChange,
  onEdit,
  onToggleBan,
}) {
  if (loading) {
    return (
      <p className="px-5 py-10 text-center text-sm text-ink-soft" role="status">
        Loading member accounts...
      </p>
    );
  }

  return (
    <>
      {error && (
        <p className="mx-5 mb-4 rounded-xl bg-[#fbe9e3] p-3 text-sm text-[#8d351f]" role="alert">
          {error}
        </p>
      )}
      {users.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="bg-paper text-xs uppercase tracking-wider text-ink-soft">
              <tr>
                <th scope="col" className="px-5 py-3 font-semibold sm:px-7">Member</th>
                <th scope="col" className="px-5 py-3 font-semibold">Email</th>
                <th scope="col" className="px-5 py-3 font-semibold">Role</th>
                <th scope="col" className="px-5 py-3 font-semibold">Status</th>
                <th scope="col" className="px-5 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {users.map((user) => {
                const targetRole = user.role?.name;
                const manageable = user.id !== currentUser?.id
                  && targetRole !== "super_admin"
                  && (targetRole !== "admin" || currentRole === "super_admin");
                return (
                  <AdminUserRow
                    key={user.uid}
                    user={user}
                    manageable={manageable}
                    isSelf={user.id === currentUser?.id}
                    busy={busyUid === user.uid}
                    onEdit={() => onEdit(user)}
                    onToggleBan={() => onToggleBan(user)}
                  />
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          className="m-5"
          title="No accounts found"
          description="Try a different search or status filter."
        />
      )}
      <div className="border-t border-line px-5 py-4 sm:px-7">
        <Pagination
          page={page}
          total={total}
          limit={limit}
          onPageChange={onPageChange}
          disabled={loading}
        />
      </div>
    </>
  );
}

import Button from "../common/Button";
import Can from "../common/Can";
import Input from "../common/Input";
import Select from "../common/Select";

export default function AdminUserToolbar({
  total,
  filters,
  onFiltersChange,
  onFiltersSubmit,
  canAssignRole,
  rolesLoading,
  rolesError,
  hasAssignableRoles,
  onCreate,
}) {
  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line px-5 py-5 sm:px-7">
        <div>
          <p className="eyebrow">People</p>
          <h2 className="mt-1 font-display text-2xl font-bold">Member accounts</h2>
        </div>
        <span className="rounded-full bg-paper px-3 py-1 text-xs font-semibold text-ink-soft">
          {total} total
        </span>
      </header>

      <form
        onSubmit={onFiltersSubmit}
        className="grid gap-3 border-b border-line bg-cream/70 p-5 sm:grid-cols-[minmax(12rem,1fr)_12rem_auto] sm:items-end"
      >
        <Input
          id="admin-user-search"
          label="Search username or email"
          value={filters.search}
          onChange={(event) => onFiltersChange({ ...filters, search: event.target.value })}
        />
        <Select
          id="admin-user-status"
          label="Account status"
          value={filters.status}
          onChange={(event) => onFiltersChange({ ...filters, status: event.target.value })}
        >
          <option value="all">All accounts</option>
          <option value="active">Not suspended</option>
          <option value="banned">Suspended</option>
        </Select>
        <Button type="submit">Apply filters</Button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-7">
        <p className="text-sm text-ink-soft">
          Account deletion is not available in the backend.
        </p>
        <Can perm="user.create">
          {canAssignRole && !rolesLoading && hasAssignableRoles ? (
            <Button onClick={onCreate}>Create account</Button>
          ) : (
            <p className="max-w-md text-xs text-ink-soft">
              {rolesError
                ? `Role lookup failed: ${rolesError}`
                : !canAssignRole
                  ? "Account creation requires role lookup, which this account cannot access."
                  : rolesLoading
                    ? "Loading assignable roles..."
                    : "No active platform roles are available to assign."}
            </p>
          )}
        </Can>
      </div>
    </>
  );
}

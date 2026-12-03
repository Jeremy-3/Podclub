import { useState } from "react";
import { searchUsers } from "../../api/usersSearch";
import { addPodClubMember } from "../../api/podclubMembers";
import Button from "../common/Button";
import Input from "../common/Input";

export default function AddMemberPanel({ club, existingIds, onAdded }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async (event) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    setSelected(null);
    try {
      const response = await searchUsers(query.trim());
      const users = Array.isArray(response.data) ? response.data : [];
      setResults(users.filter((user) => !existingIds.has(user.id)));
    } catch (requestError) {
      setError(requestError.message || "Could not search for users.");
      setResults([]);
    } finally {
      setBusy(false);
    }
  };

  const handleAdd = async () => {
    if (!selected) return;
    setBusy(true);
    setError("");
    try {
      await addPodClubMember({ podclub_id: club.id, user_id: selected.id });
      setQuery("");
      setResults([]);
      setSelected(null);
      await onAdded();
    } catch (requestError) {
      setError(requestError.message || "Could not add this member.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="rounded-2xl border border-line p-4">
      <h3 className="font-semibold">Add a member by username</h3>
      <form className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end" onSubmit={handleSearch}>
        <Input
          id="member-search"
          label="Username"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          minLength={3}
          maxLength={100}
          autoComplete="off"
          required
        />
        <Button type="submit" variant="secondary" disabled={busy || query.trim().length < 3}>
          {busy ? "Searching..." : "Search"}
        </Button>
      </form>
      {error && <p className="mt-3 text-sm text-[#9b3828]" role="alert">{error}</p>}
      {results.length > 0 && (
        <ul className="mt-3 space-y-2">
          {results.map((user) => (
            <li key={user.id}>
              <button
                type="button"
                aria-pressed={selected?.id === user.id}
                onClick={() => setSelected(user)}
                className={`w-full rounded-xl border p-3 text-left transition ${
                  selected?.id === user.id
                    ? "border-tangerine bg-tangerine/10"
                    : "border-line hover:bg-paper"
                }`}
              >
                <span className="block font-semibold">{user.username}</span>
                {user.email && <span className="mt-1 block text-xs text-ink-soft">{user.email}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
      {results.length === 0 && query.trim().length >= 3 && !busy && !error && (
        <p className="mt-3 text-sm text-ink-soft">No new members found.</p>
      )}
      {selected && (
        <Button className="mt-4" disabled={busy} onClick={handleAdd}>
          {busy ? "Adding..." : `Add ${selected.username}`}
        </Button>
      )}
    </section>
  );
}

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Clock,
  KeyRound,
  RefreshCcw,
  Trash2,
} from "lucide-react";
import { getRecycleBin, restoreCredential, permanentlyDeleteCredential } from "../api/vaultApi";
import Loading from "../components/common/Loading";
import EmptyState from "../components/common/EmptyState";

export default function RecycleBin() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadRecycleBin = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getRecycleBin();

      const payload = response.data?.data ?? response.data;

      if (Array.isArray(payload)) {
        setItems(payload);
      } else if (Array.isArray(payload?.content)) {
        setItems(payload.content);
      } else if (Array.isArray(payload?.items)) {
        setItems(payload.items);
      } else {
        setItems([]);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load recycle bin."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecycleBin();
  }, []);

  const handleRestore = async (credential) => {
    const confirmed = window.confirm(
      `Restore "${credential.title || "this credential"}"?`
    );

    if (!confirmed) return;

    try {
      await restoreCredential(credential.id);
      await loadRecycleBin();
    } catch (err) {
      window.alert(
        err.response?.data?.message ||
          "Unable to restore credential."
      );
    }
  };

  const handlePermanentDelete = async (credential) => {
    const confirmed = window.confirm(
      `Permanently delete "${
        credential.title || "this credential"
      }"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      await permanentlyDeleteCredential(credential.id);
      await loadRecycleBin();
    } catch (err) {
      window.alert(
        err.response?.data?.message ||
          "Unable to permanently delete credential."
      );
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-cyan-400">
            Deleted credentials
          </p>

          <h1 className="mt-1 text-3xl font-bold text-white">
            Recycle Bin
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Restore deleted credentials or permanently remove them.
          </p>
        </div>

        <button
          className="secondary-btn"
          onClick={loadRecycleBin}
          disabled={loading}
        >
          <RefreshCcw size={17} />
          Refresh
        </button>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/10 p-4">
        <AlertTriangle
          size={20}
          className="mt-0.5 shrink-0 text-amber-400"
        />

        <div>
          <p className="font-medium text-amber-300">
            Recycle Bin
          </p>

          <p className="mt-1 text-sm text-amber-200/70">
            Deleted credentials are kept here until you restore
            them or permanently delete them.
          </p>
        </div>
      </div>

      {loading && <Loading label="Loading recycle bin..." />}

      {!loading && error && (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-300">
          {error}
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <EmptyState
          title="Recycle Bin is empty"
          description="Deleted credentials will appear here."
        />
      )}

      {!loading && !error && items.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((credential) => (
            <article
              key={credential.id}
              className="surface p-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-red-500/10 text-red-400">
                    <KeyRound size={20} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate font-semibold text-slate-100">
                      {credential.title || "Untitled Credential"}
                    </h3>

                    <p className="truncate text-sm text-slate-500">
                      {credential.username || "No username"}
                    </p>
                  </div>
                </div>

                <span className="rounded-full bg-slate-800 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-slate-400">
                  {credential.category || "OTHER"}
                </span>
              </div>

              <div className="mt-5 flex items-center gap-2 text-sm text-slate-500">
                <Clock size={15} />

                <span>
                  Deleted{" "}
                  {credential.deletedAt
                    ? new Date(
                        credential.deletedAt
                      ).toLocaleString()
                    : "recently"}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  className="secondary-btn py-2.5"
                  onClick={() => handleRestore(credential)}
                >
                  <RefreshCcw size={16} />
                  Restore
                </button>

                <button
                  className="rounded-xl border border-red-500/30 px-3 py-2.5 text-sm font-medium text-red-400 transition hover:bg-red-500/10 hover:text-red-300"
                  onClick={() =>
                    handlePermanentDelete(credential)
                  }
                >
                  <Trash2 size={16} />
                  Delete Permanently
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
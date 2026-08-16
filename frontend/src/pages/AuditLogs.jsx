import { useEffect, useState } from "react";
import {
  Activity,
  Clock3,
  RefreshCw,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";

import { getAuditLogs } from "../api/auditApi";
import Loading from "../components/common/Loading";

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAuditLogs = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAuditLogs();

      setLogs(response.data?.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load audit logs."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAuditLogs();
  }, []);

  if (loading) {
    return <Loading />;
  }

  if (error) {
    return (
      <div className="mx-auto max-w-6xl">
        <div className="surface p-8">
          <div className="flex items-center gap-3 text-red-400">
            <AlertTriangle size={22} />

            <h2 className="text-lg font-semibold">
              Unable to load audit logs
            </h2>
          </div>

          <p className="mt-3 text-sm text-slate-400">
            {error}
          </p>

          <button
            type="button"
            onClick={loadAuditLogs}
            className="primary-btn mt-5"
          >
            <RefreshCw size={16} />
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">

          <div className="grid h-11 w-11 place-items-center rounded-xl bg-cyan-500/10 text-cyan-400">
            <ShieldCheck size={22} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-white">
              Audit Logs
            </h1>

            <p className="mt-1 text-sm text-slate-400">
              Track security and account activity performed in SecureVault.
            </p>
          </div>

        </div>

        <button
          type="button"
          onClick={loadAuditLogs}
          className="secondary-btn"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="surface p-5">
        <div className="flex items-center gap-3">

          <div className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-500/10 text-cyan-400">
            <Activity size={19} />
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Total Audit Events
            </p>

            <p className="text-2xl font-bold text-white">
              {logs.length}
            </p>
          </div>

        </div>
      </div>

      {/* Logs */}
      <section className="surface p-6">

        <div className="mb-5">
          <h2 className="text-lg font-semibold text-white">
            Activity History
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Recent actions recorded by the SecureVault backend.
          </p>
        </div>

        {logs.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="overflow-x-auto">

            <table className="w-full min-w-[800px]">

              <thead>
                <tr className="border-b border-slate-800 text-left">
                  <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider text-slate-500">
                    Action
                  </th>

                  <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider text-slate-500">
                    Entity
                  </th>

                  <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider text-slate-500">
                    Entity ID
                  </th>

                  <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider text-slate-500">
                    Performed By
                  </th>

                  <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider text-slate-500">
                    Timestamp
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-800">

                {logs.map((log) => (
                  <AuditRow
                    key={log.id}
                    log={log}
                  />
                ))}

              </tbody>

            </table>

          </div>
        )}

      </section>

    </div>
  );
}


/* -------------------------------------------------------------------------- */
/* Audit Row                                                                  */
/* -------------------------------------------------------------------------- */

function AuditRow({ log }) {
  return (
    <tr className="transition hover:bg-slate-900/60">

      <td className="px-4 py-4">
        <ActionBadge action={log.action} />
      </td>

      <td className="px-4 py-4">
        <span className="text-sm text-slate-300">
          {log.entityType || "-"}
        </span>
      </td>

      <td className="px-4 py-4">
        <span className="text-sm text-slate-400">
          #{log.entityId ?? "-"}
        </span>
      </td>

      <td className="px-4 py-4">
        <span className="text-sm text-slate-300">
          {log.performedBy || "-"}
        </span>
      </td>

      <td className="px-4 py-4">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Clock3 size={14} />
          {formatDate(log.timestamp)}
        </div>
      </td>

    </tr>
  );
}


/* -------------------------------------------------------------------------- */
/* Action Badge                                                               */
/* -------------------------------------------------------------------------- */

function ActionBadge({ action }) {
  const normalized = action || "UNKNOWN";

  const classes = {
    LOGIN: "bg-cyan-500/10 text-cyan-400",
    LOGOUT: "bg-slate-500/10 text-slate-400",
    CREATE: "bg-emerald-500/10 text-emerald-400",
    UPDATE: "bg-amber-500/10 text-amber-400",
    DELETE: "bg-red-500/10 text-red-400",
    SHARE: "bg-purple-500/10 text-purple-400",
    REVOKE_SHARE: "bg-red-500/10 text-red-400",
  };

  return (
    <span
      className={`inline-flex rounded-lg px-2.5 py-1 text-xs font-medium ${
        classes[normalized] || "bg-slate-500/10 text-slate-400"
      }`}
    >
      {normalized}
    </span>
  );
}


/* -------------------------------------------------------------------------- */
/* Empty State                                                                */
/* -------------------------------------------------------------------------- */

function EmptyState() {
  return (
    <div className="rounded-xl border border-dashed border-slate-800 p-10 text-center">

      <div className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-slate-800 text-slate-500">
        <Activity size={19} />
      </div>

      <p className="mt-3 text-sm text-slate-500">
        No audit activity found.
      </p>

    </div>
  );
}


/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

function formatDate(value) {
  if (!value) {
    return "-";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString();
}
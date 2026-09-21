import React, { useEffect, useState } from "react";
import {
  Activity,
  Clock3,
  RefreshCw,
  Plus,
  Pencil,
  Trash2,
  Share2,
  ShieldCheck,
} from "lucide-react";

import AppLayout from "../components/AppLayout";
import LoadingSpinner from "../components/LoadingSpinner";
import EmptyState from "../components/EmptyState";

import api from "../services/api";

function getActionIcon(action) {
  switch (String(action || "").toUpperCase()) {
    case "CREATE":
      return Plus;

    case "UPDATE":
      return Pencil;

    case "DELETE":
      return Trash2;

    case "SHARE":
      return Share2;

    default:
      return Activity;
  }
}

function formatAction(action) {
  if (!action) return "Activity";

  return String(action)
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDate(timestamp) {
  if (!timestamp) return "Unknown time";

  const date = new Date(timestamp);

  if (Number.isNaN(date.getTime())) {
    return timestamp;
  }

  return date.toLocaleString();
}

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadAuditLogs() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/audit-logs");

      const data = response.data?.data ?? response.data;

      setLogs(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load audit logs:", err);

      setLogs([]);

      setError(
        err.response?.data?.message ||
          "Unable to load audit logs."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAuditLogs();
  }, []);

  return (
    <AppLayout>
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <ShieldCheck className="h-5 w-5" />
            </div>

            <h1 className="text-2xl font-semibold text-ink-950">
              Audit Logs
            </h1>

            <p className="mt-1 text-sm text-ink-500">
              View your recent SecureVault activity.
            </p>
          </div>

          <button
            type="button"
            onClick={loadAuditLogs}
            disabled={loading}
            className="btn-secondary self-start sm:self-auto"
          >
            <RefreshCw
              className={`h-4 w-4 ${
                loading ? "animate-spin" : ""
              }`}
            />

            Refresh
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-5 rounded-lg border border-danger-200 bg-danger-50 px-4 py-3 text-sm text-danger-600">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <LoadingSpinner
            fullPage
            label="Loading audit logs…"
          />
        ) : logs.length === 0 ? (
          <EmptyState
            icon={ShieldCheck}
            title="No audit activity"
            description="Your SecureVault activity will appear here."
          />
        ) : (
          <div className="space-y-3">

            {logs.map((log) => {
              const ActionIcon = getActionIcon(log.action);

              return (
                <div
                  key={log.id}
                  className="panel p-5 transition-shadow hover:shadow-popover"
                >
                  <div className="flex items-start gap-4">

                    {/* Action icon */}
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                      <ActionIcon className="h-5 w-5" />
                    </div>

                    {/* Log information */}
                    <div className="min-w-0 flex-1">

                      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">

                        <div>
                          <h2 className="font-display text-sm font-semibold text-ink-900">
                            {formatAction(log.action)}
                          </h2>

                          <p className="mt-1 text-sm text-ink-500">
                            {log.entityType || "Resource"}

                            {log.entityId && (
                              <span className="ml-1 text-ink-400">
                                #{log.entityId}
                              </span>
                            )}
                          </p>
                        </div>

                        {/* Timestamp */}
                        <div className="flex shrink-0 items-center gap-1.5 text-xs text-ink-400">
                          <Clock3 className="h-3.5 w-3.5" />
                          {formatDate(log.timestamp)}
                        </div>

                      </div>

                    </div>
                  </div>
                </div>
              );
            })}

          </div>
        )}
      </div>
    </AppLayout>
  );
}
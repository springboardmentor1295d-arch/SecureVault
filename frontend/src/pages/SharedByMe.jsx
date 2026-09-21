import React, { useEffect, useState } from "react";
import {
  RefreshCw,
  Users,
  ShieldCheck,
  Pencil,
  Trash2,
  Clock,
  X,
} from "lucide-react";

import AppLayout from "../components/AppLayout";
import LoadingSpinner from "../components/LoadingSpinner";
import EmptyState from "../components/EmptyState";

import {
  getSentShares,
  updateSharePermission,
  revokeShare,
} from "../services/sharedService";

function formatPermission(permission) {
  return permission === "EDIT" ? "Can edit" : "Read only";
}

function formatDate(date) {
  if (!date) return "No expiration";

  return new Date(date).toLocaleString();
}

export default function SharedByMe() {
  const [shares, setShares] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingShare, setEditingShare] = useState(null);
const [selectedPermission, setSelectedPermission] = useState("READ");
const [savingPermission, setSavingPermission] = useState(false);

  async function loadShares() {
    try {
      setLoading(true);
      setError("");

      const data = await getSentShares();

      setShares(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load sent shares:", err);

      setShares([]);

      setError(
        err.response?.data?.message ||
          "Unable to load shared credentials."
      );
    } finally {
      setLoading(false);
    }
  }
  async function handlePermissionSave() {
  if (!editingShare) return;

  try {
    setSavingPermission(true);
    setError("");

    await updateSharePermission(
      editingShare.shareId,
      selectedPermission
    );

    setEditingShare(null);

    await loadShares();
  } catch (err) {
    console.error("Failed to update permission:", err);

    setError(
      err.response?.data?.message ||
        "Unable to update sharing permission."
    );
  } finally {
    setSavingPermission(false);
  }
}

async function handleRevoke(shareId) {
  const confirmed = window.confirm(
    "Are you sure you want to revoke access to this credential?"
  );

  if (!confirmed) return;

  try {
    setError("");

    await revokeShare(shareId);

    await loadShares();
  } catch (err) {
    console.error("Failed to revoke share:", err);

    setError(
      err.response?.data?.message ||
        "Unable to revoke sharing."
    );
  }
}

  useEffect(() => {
    loadShares();
  }, []);

  return (
    <AppLayout>
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <Users className="h-5 w-5" />
            </div>

            <h1 className="text-2xl font-semibold text-ink-950">
              Shared by Me
            </h1>

            <p className="mt-1 text-sm text-ink-500">
              Credentials you have shared with other SecureVault users.
            </p>
          </div>

          <button
            type="button"
            onClick={loadShares}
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
            label="Loading shared credentials…"
          />
        ) : shares.length === 0 ? (
          <EmptyState
            icon={Users}
            title="Nothing shared yet"
            description="Credentials you share with other users will appear here."
          />
        ) : (
          <div className="space-y-4">

            {shares.map((share) => (
              <div
                key={share.shareId}
                className="panel p-5 transition-shadow hover:shadow-popover"
              >
                <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

                  {/* Credential */}
                  <div className="min-w-0">
                    <h2 className="truncate font-display text-sm font-semibold text-ink-900">
                      {share.credentialTitle || "Untitled Credential"}
                    </h2>

                    <p className="mt-1 text-sm text-ink-500">
                      Shared with{" "}
                      <span className="font-medium text-ink-700">
                        {share.sharedWithName}
                      </span>
                    </p>

                    <p className="mt-0.5 text-xs text-ink-400">
                      {share.sharedWithEmail}
                    </p>
                  </div>

                  {/* Permission */}
                  <div className="flex items-center gap-2 rounded-lg bg-brand-50 px-3 py-2 text-xs font-medium text-brand-700">
                    {share.permission === "EDIT" ? (
                      <Pencil className="h-3.5 w-3.5" />
                    ) : (
                      <ShieldCheck className="h-3.5 w-3.5" />
                    )}

                    {formatPermission(share.permission)}
                  </div>

                  {/* Expiration */}
                  <div className="flex items-center gap-2 text-xs text-ink-500">
                    <Clock className="h-3.5 w-3.5" />

                    {share.expiresAt
                      ? `Expires: ${formatDate(share.expiresAt)}`
                      : "No expiration"}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">

                    <button
  type="button"
  className="btn-secondary"
  onClick={() => {
    setEditingShare(share);
    setSelectedPermission(share.permission);
  }}
>
  Edit Permission
</button>

                    <button
  type="button"
  onClick={() => handleRevoke(share.shareId)}
  className="rounded-lg p-2 text-danger-500 hover:bg-danger-50"
  aria-label="Revoke sharing"
>
  <Trash2 className="h-4 w-4" />
</button>

                  </div>

                </div>
              </div>
            ))}

          </div>
        )}
      </div>

      {editingShare && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/50 p-4">
    <div className="w-full max-w-md rounded-2xl bg-surface p-6 shadow-popover">

      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-ink-950">
            Edit Permission
          </h2>

          <p className="mt-1 text-sm text-ink-500">
            Change access for{" "}
            <span className="font-medium text-ink-700">
              {editingShare.sharedWithName}
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => setEditingShare(null)}
          className="rounded-md p-1.5 text-ink-500 hover:bg-ink-50 hover:text-ink-900"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="space-y-3">

        {/* Read only */}
        <label
          className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${
            selectedPermission === "READ"
              ? "border-brand-500 bg-brand-50"
              : "border-ink-100"
          }`}
        >
          <input
            type="radio"
            name="permission"
            value="READ"
            checked={selectedPermission === "READ"}
            onChange={() => setSelectedPermission("READ")}
            className="mt-1"
          />

          <div>
            <p className="text-sm font-medium text-ink-900">
              Read only
            </p>

            <p className="mt-1 text-xs text-ink-500">
              Can view the shared credential.
            </p>
          </div>
        </label>

        {/* Can edit */}
        <label
          className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${
            selectedPermission === "EDIT"
              ? "border-brand-500 bg-brand-50"
              : "border-ink-100"
          }`}
        >
          <input
            type="radio"
            name="permission"
            value="EDIT"
            checked={selectedPermission === "EDIT"}
            onChange={() => setSelectedPermission("EDIT")}
            className="mt-1"
          />

          <div>
            <p className="text-sm font-medium text-ink-900">
              Can edit
            </p>

            <p className="mt-1 text-xs text-ink-500">
              Can view and edit the credential.
            </p>
          </div>
        </label>

      </div>

      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={() => setEditingShare(null)}
          className="btn-secondary"
          disabled={savingPermission}
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={handlePermissionSave}
          disabled={savingPermission}
          className="btn-primary"
        >
          {savingPermission
            ? "Saving..."
            : "Save Permission"}
        </button>
      </div>

    </div>
  </div>
)}
    </AppLayout>
  );
}
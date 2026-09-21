import React, { useState } from "react";
import { X, Search, Share2, UserCheck } from "lucide-react";
import {
  searchUserByEmail,
  shareCredential,
} from "../services/sharedService";

export default function ShareCredentialModal({
  open,
  credential,
  onClose,
  onSuccess,
}) {
  const [email, setEmail] = useState("");
  const [recipient, setRecipient] = useState(null);
  const [permission, setPermission] = useState("READ");
  const [expiresAt, setExpiresAt] = useState("");

  const [searching, setSearching] = useState(false);
  const [sharing, setSharing] = useState(false);

  const [searchError, setSearchError] = useState("");
  const [shareError, setShareError] = useState("");
  const [success, setSuccess] = useState("");

  if (!open) return null;

  async function handleSearchUser() {
    if (!email.trim()) {
      setSearchError("Please enter an email address.");
      return;
    }

    try {
      setSearching(true);
      setSearchError("");
      setRecipient(null);
      setSuccess("");

      const user = await searchUserByEmail(email.trim());

      setRecipient(user);
    } catch (err) {
      console.error("User search error:", err);

      setSearchError(
        err.response?.data?.message ||
          err.message ||
          "User not found."
      );
    } finally {
      setSearching(false);
    }
  }

  async function handleShare() {
    if (!recipient) {
      setShareError("Please find a recipient first.");
      return;
    }

    if (!credential?.credentialId && !credential?.id) {
      setShareError("Credential ID is missing.");
      return;
    }

    try {
      setSharing(true);
      setShareError("");
      setSuccess("");

      const credentialId =
        credential.credentialId || credential.id;

      const payload = {
        credentialId,
        sharedWithUserId: recipient.userId,
        permission,
        expiresAt: expiresAt
          ? new Date(expiresAt).toISOString()
          : null,
      };

      await shareCredential(payload);

      setSuccess("Credential shared successfully.");

      setTimeout(() => {
        onSuccess?.();
        handleClose();
      }, 800);
    } catch (err) {
      console.error("Share credential error:", err);

      setShareError(
        err.response?.data?.message ||
          err.message ||
          "Failed to share credential."
      );
    } finally {
      setSharing(false);
    }
  }

  function handleClose() {
    setEmail("");
    setRecipient(null);
    setPermission("READ");
    setExpiresAt("");
    setSearchError("");
    setShareError("");
    setSuccess("");
    onClose?.();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/50 px-4">
      <div className="w-full max-w-lg rounded-2xl bg-surface p-6 shadow-popover">
        
        {/* Header */}
        <div className="mb-6 flex items-start justify-between">
          <div>
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <Share2 className="h-5 w-5" />
            </div>

            <h2 className="text-xl font-semibold text-ink-950">
              Share Credential
            </h2>

            <p className="mt-1 text-sm text-ink-500">
              Share{" "}
              <span className="font-medium text-ink-700">
                "{credential?.title || "Credential"}"
              </span>{" "}
              with another SecureVault user.
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="rounded-md p-1.5 text-ink-400 hover:bg-ink-50 hover:text-ink-900"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Recipient Email */}
        <div className="mb-5">
          <label className="field-label">
            Recipient Email
          </label>

          <div className="flex gap-2">
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setRecipient(null);
                setSearchError("");
              }}
              placeholder="Enter registered user's email"
              className="field-input flex-1"
            />

            <button
              type="button"
              onClick={handleSearchUser}
              disabled={searching}
              className="btn-secondary shrink-0"
            >
              <Search className="h-4 w-4" />
              {searching ? "Searching…" : "Find"}
            </button>
          </div>

          {searchError && (
            <p className="mt-2 text-sm text-danger-600">
              {searchError}
            </p>
          )}

          {/* Found user */}
          {recipient && (
            <div className="mt-3 flex items-center gap-3 rounded-lg border border-success-200 bg-success-50 px-4 py-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-success-100 text-sm font-semibold text-success-700">
                {recipient.name?.charAt(0)?.toUpperCase() || "U"}
              </div>

              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink-900">
                  {recipient.name}
                </p>

                <p className="truncate text-xs text-ink-500">
                  {recipient.email}
                </p>
              </div>

              <UserCheck className="ml-auto h-5 w-5 shrink-0 text-success-600" />
            </div>
          )}
        </div>

        {/* Permission */}
        <div className="mb-5">
          <label className="field-label">
            Permission
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label
              className={`cursor-pointer rounded-lg border p-4 ${
                permission === "READ"
                  ? "border-brand-500 bg-brand-50"
                  : "border-ink-100 hover:bg-ink-50"
              }`}
            >
              <input
                type="radio"
                name="permission"
                value="READ"
                checked={permission === "READ"}
                onChange={(e) =>
                  setPermission(e.target.value)
                }
                className="mr-2"
              />

              <span className="text-sm font-medium text-ink-900">
                Read only
              </span>

              <p className="mt-1 text-xs text-ink-500">
                Can view the shared credential.
              </p>
            </label>

            <label
              className={`cursor-pointer rounded-lg border p-4 ${
                permission === "EDIT"
                  ? "border-brand-500 bg-brand-50"
                  : "border-ink-100 hover:bg-ink-50"
              }`}
            >
              <input
                type="radio"
                name="permission"
                value="EDIT"
                checked={permission === "EDIT"}
                onChange={(e) =>
                  setPermission(e.target.value)
                }
                className="mr-2"
              />

              <span className="text-sm font-medium text-ink-900">
                Can edit
              </span>

              <p className="mt-1 text-xs text-ink-500">
                Can view and edit the credential.
              </p>
            </label>
          </div>
        </div>

        {/* Expiration */}
        <div className="mb-5">
          <label
            className="field-label"
            htmlFor="share-expiry"
          >
            Expiration
          </label>

          <input
            id="share-expiry"
            type="datetime-local"
            value={expiresAt}
            onChange={(e) => setExpiresAt(e.target.value)}
            className="field-input"
          />

          <p className="mt-1 text-xs text-ink-400">
            Leave empty for no expiration.
          </p>
        </div>

        {/* Errors / Success */}
        {shareError && (
          <div className="mb-4 rounded-lg border border-danger-200 bg-danger-50 px-4 py-3 text-sm text-danger-600">
            {shareError}
          </div>
        )}

        {success && (
          <div className="mb-4 rounded-lg border border-success-200 bg-success-50 px-4 py-3 text-sm text-success-600">
            {success}
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={handleClose}
            disabled={sharing}
            className="btn-secondary"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleShare}
            disabled={!recipient || sharing}
            className="btn-primary"
          >
            <Share2 className="h-4 w-4" />
            {sharing ? "Sharing…" : "Share Credential"}
          </button>
        </div>
      </div>
    </div>
  );
}
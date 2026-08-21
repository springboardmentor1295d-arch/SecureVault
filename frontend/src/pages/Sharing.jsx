import { useEffect, useState } from "react";
import {
  Share2,
  Send,
  Inbox,
  Shield,
  Clock,
  Trash2,
  Pencil,
  RefreshCw,
  Eye,
  UserPlus
} from "lucide-react";

import {
  getSentShares,
  shareCredential,
  getReceivedShares,
  updateShare,
  revokeShare
} from "../api/shareApi";

import { getVault, updateCredential } from "../api/vaultApi";

export default function Sharing() {
  const [credentials, setCredentials] = useState([]);
  const [sentShares, setSentShares] = useState([]);
  const [receivedShares, setReceivedShares] = useState([]);

  const [form, setForm] = useState({
    credentialId: "",
    sharedWithUserId: "",
    permission: "READ",
    expiresAt: ""
  });

  const [loading, setLoading] = useState(true);
  const [sharing, setSharing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [vaultResponse, sentResponse, receivedResponse] =
        await Promise.all([
          getVault({ page: 0, size: 100 }),
          getSentShares(),
          getReceivedShares()
        ]);

      const vaultData = unwrap(vaultResponse);
      const sentData = unwrap(sentResponse);
      const receivedData = unwrap(receivedResponse);

      setCredentials(extractCredentials(vaultData));
      setSentShares(extractList(sentData));
      setReceivedShares(extractList(receivedData));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load sharing information."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleShare = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.credentialId) {
      setError("Please select a credential.");
      return;
    }

    if (!form.sharedWithUserId) {
      setError("Please enter the user ID.");
      return;
    }

    setSharing(true);

    try {
      const payload = {
        credentialId: Number(form.credentialId),
        sharedWithUserId: Number(form.sharedWithUserId),
        permission: form.permission,
        expiresAt: form.expiresAt
          ? new Date(form.expiresAt).toISOString()
          : null
      };

      await shareCredential(payload);

      setSuccess("Credential shared successfully.");

      setForm({
        credentialId: "",
        sharedWithUserId: "",
        permission: "READ",
        expiresAt: ""
      });

      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to share credential."
      );
    } finally {
      setSharing(false);
    }
  };

  const handlePermissionChange = async (shareId, permission) => {
    setError("");
    setSuccess("");

    try {
      await updateShare(shareId, { permission });

      setSuccess("Share permission updated successfully.");

      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update permission."
      );
    }
  };

  const handleRevoke = async (shareId) => {
    const confirmed = window.confirm(
      "Are you sure you want to revoke this sharing?"
    );

    if (!confirmed) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await revokeShare(shareId);

      setSuccess("Credential sharing revoked successfully.");

      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to revoke sharing."
      );
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-cyan-400">
            Credential security
          </p>

          <h1 className="mt-1 text-3xl font-bold text-white">
            Secure Sharing
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Share credentials securely with registered SecureVault users.
          </p>
        </div>

        <button
          onClick={loadData}
          className="secondary-btn"
          disabled={loading}
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Alerts */}
      {success && (
        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          {success}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* Share Form */}
      <section className="surface p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-cyan-500/10 text-cyan-400">
            <Share2 size={21} />
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white">
              Share a Credential
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Choose a credential and specify the registered user's ID.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleShare}
          className="mt-7 grid gap-5 md:grid-cols-2"
        >
          {/* Credential */}
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-300">
              Credential
            </span>

            <select
              className="input"
              name="credentialId"
              value={form.credentialId}
              onChange={handleChange}
              required
            >
              <option value="">
                Select credential
              </option>

              {credentials.map((credential) => (
                <option
                  key={credential.id}
                  value={credential.id}
                >
                  {credential.title || `Credential #${credential.id}`}
                </option>
              ))}
            </select>
          </label>

          {/* User ID */}
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-300">
              Shared With User ID
            </span>

            <div className="relative">
              <UserPlus
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                className="input pl-10"
                type="number"
                min="1"
                name="sharedWithUserId"
                value={form.sharedWithUserId}
                onChange={handleChange}
                placeholder="Example: 2"
                required
              />
            </div>

            <p className="mt-2 text-xs text-slate-600">
              Enter the ID of an existing registered user.
            </p>
          </label>

          {/* Permission */}
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-300">
              Permission
            </span>

            <select
              className="input"
              name="permission"
              value={form.permission}
              onChange={handleChange}
            >
              <option value="READ">
                READ — View credential
              </option>

              <option value="EDIT">
                EDIT — Modify credential
              </option>
            </select>
          </label>

          {/* Expiry */}
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-300">
              Expiration
            </span>

            <input
              className="input"
              type="datetime-local"
              name="expiresAt"
              value={form.expiresAt}
              onChange={handleChange}
              min={getMinimumDateTime()}
            />

            <p className="mt-2 text-xs text-slate-600">
              Leave empty for no expiration.
            </p>
          </label>

          <div className="md:col-span-2">
            <button
              type="submit"
              className="primary-btn"
              disabled={sharing}
            >
              <Send size={17} />

              {sharing
                ? "Sharing..."
                : "Share Credential"}
            </button>
          </div>
        </form>
      </section>

      {/* Sent Shares */}
      <section className="surface overflow-hidden">
        <div className="border-b border-slate-800 p-6">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-500/10 text-cyan-400">
              <Send size={19} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-white">
                Sent Shares
              </h2>

              <p className="text-sm text-slate-500">
                Credentials you have shared with other users.
              </p>
            </div>
          </div>
        </div>

        {loading ? (
          <LoadingBlock />
        ) : sentShares.length === 0 ? (
          <EmptyBlock
            icon={Send}
            title="No sent shares"
            text="You have not shared any credentials yet."
          />
        ) : (
          <div className="divide-y divide-slate-800">
            {sentShares.map((share) => (
              <SentShareCard
                key={getShareId(share)}
                share={share}
                onPermissionChange={handlePermissionChange}
                onRevoke={handleRevoke}
              />
            ))}
          </div>
        )}
      </section>

      {/* Received Shares */}
      <section className="surface overflow-hidden">
        <div className="border-b border-slate-800 p-6">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-500/10 text-emerald-400">
              <Inbox size={19} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-white">
                Received Shares
              </h2>

              <p className="text-sm text-slate-500">
                Credentials shared with your account.
              </p>
            </div>
          </div>
        </div>

        {loading ? (
          <LoadingBlock />
        ) : receivedShares.length === 0 ? (
          <EmptyBlock
            icon={Inbox}
            title="No received shares"
            text="No credentials have been shared with you."
          />
        ) : (
          <div className="grid gap-4 p-6 lg:grid-cols-2">
            {receivedShares.map((share, index) => (
              <ReceivedShareCard
                key={share.credentialId || index}
                share={share}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Sent Share Card                                                            */
/* -------------------------------------------------------------------------- */

function SentShareCard({
  share,
  onPermissionChange,
  onRevoke
}) {
  const shareId = getShareId(share);

  const credentialTitle =
    share.credentialTitle ||
    share.title ||
    share.credential?.title ||
    `Credential #${share.credentialId ?? "Unknown"}`;

  const sharedUser =
    share.sharedWithUserEmail ||
    share.sharedWithEmail ||
    share.sharedWithUser?.email ||
    share.sharedWithUserId ||
    "Unknown user";

  const permission =
    share.permission || "READ";

  return (
    <div className="p-6">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

        <div className="flex min-w-0 items-start gap-4">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-slate-900 text-cyan-400">
            <Shield size={19} />
          </div>

          <div className="min-w-0">
            <h3 className="truncate font-semibold text-white">
              {credentialTitle}
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Shared with:{" "}
              <span className="text-slate-300">
                {sharedUser}
              </span>
            </p>

            {share.expiresAt && (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
                <Clock size={13} />
                Expires: {formatDate(share.expiresAt)}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            className="input min-w-32"
            value={permission}
            onChange={(event) =>
              onPermissionChange(
                shareId,
                event.target.value
              )
            }
            disabled={!shareId}
          >
            <option value="READ">READ</option>
            <option value="EDIT">EDIT</option>
          </select>

          <button
            type="button"
            className="secondary-btn"
            onClick={() => onRevoke(shareId)}
            disabled={!shareId}
          >
            <Trash2 size={16} />
            Revoke
          </button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Received Share Card                                                        */
/* -------------------------------------------------------------------------- */

function ReceivedShareCard({ share }) {
  const canEdit = share.permission === "EDIT";

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    title: share.title || "",
    username: share.username || "",
    password: share.password || "",
    website: share.website || "",
    category: share.category || "",
    notes: share.notes || ""
  });

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSave = async () => {
    setError("");

    if (!form.title.trim()) {
      setError("Title is required.");
      return;
    }

    if (!form.username.trim()) {
      setError("Username is required.");
      return;
    }

    if (!form.password.trim()) {
      setError("Password is required.");
      return;
    }

    setSaving(true);

    try {
      await updateCredential(share.credentialId, {
        title: form.title,
        username: form.username,
        password: form.password,
        website: form.website,
        category: form.category || null,
        notes: form.notes || null
      });

      setEditing(false);
      alert("Credential updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update credential."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5">

      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-cyan-400">
            Shared Credential
          </p>

          {!editing ? (
            <h3 className="mt-1 text-lg font-semibold text-white">
              {form.title || "Untitled credential"}
            </h3>
          ) : (
            <input
              className="input mt-2"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Credential title"
            />
          )}
        </div>

        <PermissionBadge
          permission={share.permission}
        />
      </div>

      {editing ? (
        <div className="mt-5 space-y-4">

          <label className="block">
            <span className="mb-2 block text-sm text-slate-400">
              Username
            </span>

            <input
              className="input"
              name="username"
              value={form.username}
              onChange={handleChange}
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm text-slate-400">
              Password
            </span>

            <input
              className="input"
              type="text"
              name="password"
              value={form.password}
              onChange={handleChange}
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm text-slate-400">
              Website
            </span>

            <input
              className="input"
              name="website"
              value={form.website}
              onChange={handleChange}
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm text-slate-400">
              Category
            </span>

            <input
              className="input"
              name="category"
              value={form.category}
              onChange={handleChange}
              placeholder="PERSONAL / WORK / BANKING..."
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm text-slate-400">
              Notes
            </span>

            <textarea
              className="input min-h-24"
              name="notes"
              value={form.notes}
              onChange={handleChange}
            />
          </label>

          {error && (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              className="primary-btn"
              onClick={handleSave}
              disabled={saving}
            >
              <Pencil size={16} />
              {saving ? "Saving..." : "Save Changes"}
            </button>

            <button
              type="button"
              className="secondary-btn"
              onClick={() => setEditing(false)}
              disabled={saving}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-5 space-y-3">

            <InfoRow
              label="Username"
              value={form.username}
            />

            <InfoRow
              label="Password"
              value={form.password}
              mono
            />

            <InfoRow
              label="Website"
              value={form.website}
            />
          </div>

          {canEdit && (
            <button
              type="button"
              className="primary-btn mt-5"
              onClick={() => setEditing(true)}
            >
              <Pencil size={16} />
              Edit Credential
            </button>
          )}
        </>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Small Components                                                           */
/* -------------------------------------------------------------------------- */

function PermissionBadge({ permission }) {
  const isEdit = permission === "EDIT";

  return (
    <span
      className={[
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium",
        isEdit
          ? "bg-amber-500/10 text-amber-300"
          : "bg-cyan-500/10 text-cyan-300"
      ].join(" ")}
    >
      {isEdit ? (
        <Pencil size={12} />
      ) : (
        <Eye size={12} />
      )}

      {permission || "READ"}
    </span>
  );
}

function InfoRow({ label, value, mono = false }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3">
      <p className="text-xs text-slate-500">
        {label}
      </p>

      <p
        className={[
          "mt-1 break-all text-sm text-slate-200",
          mono ? "font-mono" : ""
        ].join(" ")}
      >
        {value || "—"}
      </p>
    </div>
  );
}

function LoadingBlock() {
  return (
    <div className="flex items-center justify-center gap-3 p-10 text-sm text-slate-500">
      <RefreshCw size={17} className="animate-spin" />
      Loading sharing information...
    </div>
  );
}

function EmptyBlock({ icon: Icon, title, text }) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center">
      <div className="grid h-12 w-12 place-items-center rounded-xl bg-slate-900 text-slate-500">
        <Icon size={20} />
      </div>

      <h3 className="mt-4 font-semibold text-white">
        {title}
      </h3>

      <p className="mt-1 max-w-sm text-sm text-slate-500">
        {text}
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Response Helpers                                                           */
/* -------------------------------------------------------------------------- */

function unwrap(response) {
  const body = response?.data ?? response;

  return body?.data ?? body;
}

function extractList(data) {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.content)) {
    return data.content;
  }

  if (Array.isArray(data?.items)) {
    return data.items;
  }

  if (Array.isArray(data?.shares)) {
    return data.shares;
  }

  return [];
}

function extractCredentials(data) {
  return extractList(data);
}

function getShareId(share) {
  return (
    share?.id ??
    share?.shareId ??
    share?.credentialShareId
  );
}

/* -------------------------------------------------------------------------- */
/* Formatting                                                                 */
/* -------------------------------------------------------------------------- */

function formatDate(value) {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString();
}

function getMinimumDateTime() {
  const now = new Date();

  const offset = now.getTimezoneOffset();

  const local = new Date(
    now.getTime() - offset * 60 * 1000
  );

  return local.toISOString().slice(0, 16);
}
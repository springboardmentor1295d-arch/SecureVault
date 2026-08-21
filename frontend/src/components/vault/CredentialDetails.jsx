import { useEffect, useState } from "react";
import { Eye, EyeOff, X, Copy, Check } from "lucide-react";
import { getCredential } from "../../api/vaultApi";

export default function CredentialDetails({
  credential,
  onClose
}) {
  const [details, setDetails] = useState(credential);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const loadCredential = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getCredential(credential.id);

        const body = response.data;
        const data = body?.data ?? body;

        setDetails(data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load credential details."
        );
      } finally {
        setLoading(false);
      }
    };

    loadCredential();
  }, [credential.id]);

  const copyPassword = async () => {
    if (!details?.password) return;

    try {
      await navigator.clipboard.writeText(details.password);

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 1500);
    } catch {
      setError("Unable to copy password.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/80 px-4 backdrop-blur-sm">
      <div className="surface max-h-[90vh] w-full max-w-lg overflow-y-auto p-6">
        {/* Header */}
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-cyan-400">
              Credential details
            </p>

            <h2 className="mt-1 text-2xl font-bold text-white">
              {details?.title || "Credential"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-700 p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Loading */}
        {loading && (
          <div className="py-10 text-center text-sm text-slate-500">
            Loading credential details...
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* Details */}
        {!loading && !error && details && (
          <div className="space-y-4">
            <DetailItem
              label="Title"
              value={details.title}
            />

            <DetailItem
              label="Username"
              value={details.username}
            />

            <DetailItem
              label="Website"
              value={details.website}
            />

            <DetailItem
              label="Category"
              value={details.category}
            />

            {/* Password */}
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">
                Password
              </p>

              <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                <span className="min-w-0 flex-1 break-all font-mono text-sm text-slate-300">
                  {showPassword
                    ? details.password || "Not available"
                    : "••••••••••••"}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword((previous) => !previous)
                  }
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-800 hover:text-white"
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={17} />
                  ) : (
                    <Eye size={17} />
                  )}
                </button>

                <button
                  type="button"
                  onClick={copyPassword}
                  disabled={!details.password}
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Copy password"
                >
                  {copied ? (
                    <Check size={17} />
                  ) : (
                    <Copy size={17} />
                  )}
                </button>
              </div>

              {copied && (
                <p className="mt-2 text-xs text-emerald-400">
                  Password copied.
                </p>
              )}
            </div>

            {/* Notes */}
            {details.notes && (
              <div>
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">
                  Notes
                </p>

                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-sm leading-6 text-slate-300">
                  {details.notes}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="mt-6 flex justify-end border-t border-slate-800 pt-5">
          <button
            type="button"
            className="secondary-btn"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function DetailItem({ label, value }) {
  return (
    <div>
      <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">
        {label}
      </p>

      <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-sm text-slate-300">
        {value || "Not available"}
      </div>
    </div>
  );
}
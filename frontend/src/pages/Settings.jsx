import { useEffect, useMemo, useState } from "react";
import {
  KeyRound,
  LogOut,
  Mail,
  RefreshCw,
  Settings as SettingsIcon,
  ShieldCheck,
  User
} from "lucide-react";

import {
  forgotPassword,
  getMfaStatus,
  enableMfa,
  disableMfa,
  getProfile
} from "../api/authApi";

export default function Settings() {
  const [profile, setProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [mfaEnabled, setMfaEnabled] = useState(false);
  const [mfaLoading, setMfaLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const storedUser = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("securevault_user") || "null");
    } catch {
      return null;
    }
  }, []);

  const loadProfile = async () => {
  setError("");
  setLoadingProfile(true);

  try {
    const response = await getProfile();
    const data = response?.data?.data ?? response?.data ?? null;

    if (!data) {
      throw new Error("Profile data was not returned.");
    }

    setProfile(data);

    // Keep local storage synchronized with the authenticated profile.
    localStorage.setItem("securevault_user", JSON.stringify(data));
  } catch (err) {
    setProfile(storedUser);

    setError(
      err?.response?.data?.message ||
        "Unable to load your profile. Please try again."
    );
  } finally {
    setLoadingProfile(false);
  }
};

  useEffect(() => {
    loadProfile();
    getMfaStatus()
      .then((response) => setMfaEnabled(Boolean(response.data?.data)))
      .catch(() => setMfaEnabled(false))
      .finally(() => setMfaLoading(false));
  }, []);

  const handleMfaToggle = async () => {
    setMfaLoading(true);
    setError("");
    try {
      if (mfaEnabled) {
        await disableMfa();
        setMfaEnabled(false);
        setMessage("MFA disabled.");
      } else {
        await enableMfa();
        setMfaEnabled(true);
        setMessage("MFA enabled. Future logins will require an email verification code.");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update MFA settings.");
    } finally {
      setMfaLoading(false);
    }
  };

  const user = profile || storedUser || {};
  const name = user.name || user.fullName || user.username || "User";
  const email = user.email || "";

  const handleForgotPassword = async () => {
    if (!email) {
      setError("No email address is available for this account.");
      return;
    }

    setResetting(true);
    setMessage("");
    setError("");

    try {
      const response = await forgotPassword({ email });
      setMessage(
        response?.data?.message ||
          "If the email is registered, a password reset link has been sent."
      );
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Unable to send the password reset link. Please try again."
      );
    } finally {
      setResetting(false);
    }
  };

  const handleLogout = () => {
    setLoggingOut(true);
    localStorage.removeItem("securevault_token");
    localStorage.removeItem("securevault_user");
    window.location.href = "/login";
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="surface p-8">
        <div className="grid h-12 w-12 place-items-center rounded-xl bg-cyan-500/10 text-cyan-400">
          <SettingsIcon size={22} />
        </div>

        <div className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <h1 className="text-3xl font-bold text-white">Settings</h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500">
              Manage your SecureVault account and password security.
            </p>
          </div>

          <button
            type="button"
            onClick={loadProfile}
            disabled={loadingProfile}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-cyan-500/50 hover:text-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw size={16} className={loadingProfile ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      {message && (
        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <section className="surface p-6">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-500/10 text-cyan-400">
            <User size={19} />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">Profile</h2>
            <p className="text-sm text-slate-500">
              Information from your authenticated SecureVault account.
            </p>
          </div>
        </div>

        {loadingProfile ? (
          <div className="mt-6 text-sm text-slate-500">Loading profile...</div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4">
              <div className="mb-2 flex items-center gap-2 text-xs text-slate-500">
                <User size={14} />
                Name
              </div>
              <p className="text-sm font-medium text-white">{name}</p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4">
              <div className="mb-2 flex items-center gap-2 text-xs text-slate-500">
                <Mail size={14} />
                Email
              </div>
              <p className="break-all text-sm font-medium text-white">
                {email || "Not available"}
              </p>
            </div>
          </div>
        )}
      </section>

      <section className="surface p-6">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-500/10 text-cyan-400">
            <ShieldCheck size={19} />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">Password & Security</h2>
            <p className="text-sm text-slate-500">
              Use the verified password reset flow to change your password securely.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-4 rounded-xl border border-slate-800 bg-slate-950/40 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-white">
              <KeyRound size={16} className="text-cyan-400" />
              Reset password
            </div>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              We will send a password reset link to your registered email address.
            </p>
          </div>

          <button
            type="button"
            onClick={handleForgotPassword}
            disabled={resetting || !email}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {resetting && <RefreshCw size={16} className="animate-spin" />}
            {resetting ? "Sending..." : "Send reset link"}
          </button>
        </div>
      </section>

      <section className="surface p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">Multi-factor authentication</h2>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              Add an email OTP step after your password. Codes expire after 5 minutes.
            </p>
          </div>
          <button
            type="button"
            onClick={handleMfaToggle}
            disabled={mfaLoading}
            className="rounded-xl border border-cyan-500/30 px-4 py-2.5 text-sm font-semibold text-cyan-300 hover:bg-cyan-500/10 disabled:opacity-50"
          >
            {mfaLoading ? "Updating..." : mfaEnabled ? "Disable MFA" : "Enable MFA"}
          </button>
        </div>
        <p className="mt-4 text-xs text-slate-500">Status: {mfaEnabled ? "Enabled" : "Disabled"}</p>
      </section>

      <section className="surface p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">Session</h2>
            <p className="text-sm text-slate-500">
              Sign out from this SecureVault session.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-500/30 px-4 py-2.5 text-sm font-semibold text-red-300 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <LogOut size={16} />
            {loggingOut ? "Signing out..." : "Logout"}
          </button>
        </div>
      </section>
    </div>
  );
}
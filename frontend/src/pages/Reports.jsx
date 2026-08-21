import { useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  KeyRound,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  XCircle,
} from "lucide-react";

import api from "../api/client";
import Loading from "../components/common/Loading";

export default function Reports() {
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadReports = async () => {
    try {
      setLoading(true);
      setError("");

      const [passwordHealth, securitySummary, loginActivity] =
        await Promise.all([
          api.get("/api/reports/password-health"),
          api.get("/api/reports/security-summary"),
          api.get("/api/reports/login-activity"),
        ]);

      setReports({
        passwordHealth: passwordHealth.data?.data || null,
        securitySummary: securitySummary.data?.data || null,
        loginActivity: loginActivity.data?.data || null,
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load reports."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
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
              Unable to load reports
            </h2>
          </div>

          <p className="mt-3 text-sm text-slate-400">
            {error}
          </p>

          <button
            type="button"
            onClick={loadReports}
            className="primary-btn mt-5"
          >
            <RefreshCw size={16} />
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!reports) {
    return (
      <div className="mx-auto max-w-6xl">
        <div className="surface p-8 text-center text-slate-400">
          No report data available.
        </div>
      </div>
    );
  }

  const passwordHealth = reports.passwordHealth || {};
  const securitySummary = reports.securitySummary || {};
  const loginActivity = reports.loginActivity || {};

  return (
    <div className="mx-auto max-w-6xl space-y-6">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div className="flex items-center gap-3">

          <div className="grid h-11 w-11 place-items-center rounded-xl bg-cyan-500/10 text-cyan-400">
            <TrendingUp size={22} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-white">
              Reports & Analytics
            </h1>

            <p className="mt-1 text-sm text-slate-400">
              Review password health, security summary and login activity.
            </p>
          </div>

        </div>

        <button
          type="button"
          onClick={loadReports}
          className="secondary-btn"
        >
          <RefreshCw size={16} />
          Refresh
        </button>

      </div>

      {/* Password Health */}
      <section className="surface p-6">

        <div className="flex items-center gap-3">

          <div className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-500/10 text-cyan-400">
            <KeyRound size={19} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white">
              Password Health
            </h2>

            <p className="text-sm text-slate-500">
              Password strength distribution across your credentials.
            </p>
          </div>

        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

          <StatCard
            label="Total Credentials"
            value={passwordHealth.totalCredentials}
            icon={KeyRound}
          />

          <StatCard
            label="Strong Passwords"
            value={passwordHealth.strongPasswordCount}
            icon={CheckCircle2}
            type="success"
          />

          <StatCard
            label="Medium Passwords"
            value={passwordHealth.mediumPasswordCount}
            icon={AlertTriangle}
            type="warning"
          />

          <StatCard
            label="Weak Passwords"
            value={passwordHealth.weakPasswordCount}
            icon={XCircle}
            type="danger"
          />

        </div>

      </section>

      {/* Security Summary */}
      <section className="surface p-6">

        <div className="flex items-center gap-3">

          <div className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-500/10 text-cyan-400">
            <ShieldCheck size={19} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white">
              Security Summary
            </h2>

            <p className="text-sm text-slate-500">
              Overview of login attempts and detected security risks.
            </p>
          </div>

        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

          <StatCard
            label="Total Login Attempts"
            value={securitySummary.totalLoginAttempts}
            icon={TrendingUp}
          />

          <StatCard
            label="Successful Logins"
            value={securitySummary.successfulLogins}
            icon={CheckCircle2}
            type="success"
          />

          <StatCard
            label="Failed Logins"
            value={securitySummary.failedLogins}
            icon={XCircle}
            type="danger"
          />

          <StatCard
            label="Recent Security Alerts"
            value={securitySummary.recentSecurityAlerts}
            icon={AlertTriangle}
            type="warning"
          />

        </div>

        {/* Risk Distribution */}
        <div className="mt-5">

          <h3 className="mb-3 text-sm font-medium text-slate-300">
            Risk Distribution
          </h3>

          <div className="grid gap-3 sm:grid-cols-3">

            <RiskCard
              label="High Risk"
              value={securitySummary.highRiskAttempts}
              type="high"
            />

            <RiskCard
              label="Medium Risk"
              value={securitySummary.mediumRiskAttempts}
              type="medium"
            />

            <RiskCard
              label="Low Risk"
              value={securitySummary.lowRiskAttempts}
              type="low"
            />

          </div>

        </div>

      </section>

      {/* Login Activity */}
      <section className="surface p-6">

        <div className="flex items-center gap-3">

          <div className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-500/10 text-cyan-400">
            <Clock3 size={19} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white">
              Login Activity
            </h2>

            <p className="text-sm text-slate-500">
              Summary of recent login activity.
            </p>
          </div>

        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

          <StatCard
            label="Total Attempts"
            value={loginActivity.totalLoginAttempts}
            icon={TrendingUp}
          />

          <StatCard
            label="Successful Logins"
            value={loginActivity.successfulLogins}
            icon={CheckCircle2}
            type="success"
          />

          <StatCard
            label="Failed Logins"
            value={loginActivity.failedLogins}
            icon={XCircle}
            type="danger"
          />

          <StatCard
            label="Failed Login Rate"
            value={`${Number(
              loginActivity.failedLoginRate || 0
            ).toFixed(1)}%`}
            icon={AlertTriangle}
            type="warning"
          />

        </div>

      </section>

    </div>
  );
}


/* -------------------------------------------------------------------------- */
/* Stat Card                                                                  */
/* -------------------------------------------------------------------------- */

function StatCard({
  label,
  value,
  icon: Icon,
  type = "default",
}) {
  const styles = {
    default: "bg-cyan-500/10 text-cyan-400",
    success: "bg-emerald-500/10 text-emerald-400",
    warning: "bg-amber-500/10 text-amber-400",
    danger: "bg-red-500/10 text-red-400",
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-4">

      <div className="flex items-start justify-between gap-3">

        <div>
          <p className="text-sm text-slate-500">
            {label}
          </p>

          <p className="mt-2 text-2xl font-bold text-white">
            {value ?? 0}
          </p>
        </div>

        <div
          className={`grid h-9 w-9 place-items-center rounded-lg ${styles[type]}`}
        >
          <Icon size={17} />
        </div>

      </div>

    </div>
  );
}


/* -------------------------------------------------------------------------- */
/* Risk Card                                                                  */
/* -------------------------------------------------------------------------- */

function RiskCard({ label, value, type }) {
  const styles = {
    high: "border-red-500/20 bg-red-500/5 text-red-400",
    medium: "border-amber-500/20 bg-amber-500/5 text-amber-400",
    low: "border-emerald-500/20 bg-emerald-500/5 text-emerald-400",
  };

  return (
    <div
      className={`rounded-xl border p-4 ${styles[type]}`}
    >
      <p className="text-sm opacity-80">
        {label}
      </p>

      <p className="mt-1 text-xl font-bold">
        {value ?? 0}
      </p>
    </div>
  );
}
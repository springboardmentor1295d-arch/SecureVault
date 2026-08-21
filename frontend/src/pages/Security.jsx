import { useEffect, useState } from "react";
import {
  ShieldCheck,
  AlertTriangle,
  Activity,
  KeyRound,
  Users,
  LockKeyhole,
  CheckCircle2,
  Clock3,
  RefreshCw,
} from "lucide-react";

import { getAnalyticsDashboard } from "../api/analyticsApi";
import Loading from "../components/common/Loading";

export default function Security() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadSecurityData = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAnalyticsDashboard();

      setDashboard(response.data?.data || null);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load security information."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSecurityData();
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
              Unable to load security data
            </h2>
          </div>

          <p className="mt-3 text-sm text-slate-400">
            {error}
          </p>

          <button
            type="button"
            onClick={loadSecurityData}
            className="primary-btn mt-5"
          >
            <RefreshCw size={16} />
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="mx-auto max-w-6xl">
        <div className="surface p-8 text-center text-slate-400">
          No security data available.
        </div>
      </div>
    );
  }

  const alerts = dashboard.recentSecurityAlerts || [];
  const activities = dashboard.recentUserActivity || dashboard.recentActivity || [];
  const loginActivity = dashboard.loginActivity || dashboard.recentLoginActivity || [];
  const suspiciousActivity = dashboard.suspiciousActivity || dashboard.suspiciousActivities || [];
  const healthScore = dashboard.passwordHealthScore ?? (dashboard.totalCredentials ? Math.max(0, Math.round(((dashboard.totalCredentials - dashboard.weakPasswordCount) / dashboard.totalCredentials) * 100)) : 0);

  return (
    <div className="mx-auto max-w-6xl space-y-6">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-cyan-500/10 text-cyan-400">
              <ShieldCheck size={22} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-white">
                Security Monitoring
              </h1>

              <p className="mt-1 text-sm text-slate-400">
                Monitor your account security, alerts and recent activity.
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={loadSecurityData}
          className="secondary-btn"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Security Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

        <MetricCard
          icon={KeyRound}
          label="Total Credentials"
          value={dashboard.totalCredentials}
        />

        <MetricCard
          icon={Users}
          label="Shared Credentials"
          value={dashboard.sharedCredentials}
        />

        <MetricCard
          icon={LockKeyhole}
          label="Weak Passwords"
          value={dashboard.weakPasswordCount}
        />

        <MetricCard
          icon={AlertTriangle}
          label="Failed Logins"
          value={dashboard.failedLoginCount}
        />

      </div>

      {/* Password Health */}
      <section className="surface p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">Password Health</h2>
            <p className="mt-1 text-sm text-slate-500">Overall health of credentials currently stored in the vault.</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-3xl font-bold text-white">{healthScore}%</p>
              <p className="text-xs text-slate-500">Health score</p>
            </div>
            <div className="h-2 w-40 overflow-hidden rounded-full bg-slate-800">
              <div className="h-full rounded-full bg-cyan-400" style={{ width: `${healthScore}%` }} />
            </div>
          </div>
        </div>
      </section>

      {/* Login Activity */}
      <section className="surface p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">Login Activity</h2>
            <p className="mt-1 text-sm text-slate-500">Recent authentication attempts reported by the security APIs.</p>
          </div>
          <Activity size={19} className="text-cyan-400" />
        </div>
        {loginActivity.length === 0 ? (
          <EmptySection icon={Activity} text="No login activity available." />
        ) : (
          <div className="mt-5 space-y-2">
            {loginActivity.slice(0, 10).map((item, index) => (
              <div key={item.id ?? index} className="flex flex-col gap-2 rounded-xl border border-slate-800 bg-slate-900/40 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-white">{item.action || item.eventType || item.type || 'Login attempt'}</p>
                  <p className="mt-1 text-xs text-slate-500">{item.ipAddress || item.device || item.message || 'Authentication event'}</p>
                </div>
                <p className="text-xs text-slate-500">{formatDate(item.timestamp || item.createdAt)}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Suspicious Activity */}
      <section className="surface p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">Suspicious Activity</h2>
            <p className="mt-1 text-sm text-slate-500">Potentially abnormal activity returned by security monitoring.</p>
          </div>
          <AlertTriangle size={19} className="text-amber-400" />
        </div>
        {suspiciousActivity.length === 0 ? (
          <EmptySection icon={CheckCircle2} text="No suspicious activity found." />
        ) : (
          <div className="mt-5 space-y-3">
            {suspiciousActivity.slice(0, 10).map((item, index) => (
              <div key={item.id ?? index} className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
                <p className="text-sm font-medium text-white">{item.message || item.alertType || item.eventType || 'Suspicious activity detected'}</p>
                <p className="mt-1 text-xs text-slate-500">{formatDate(item.timestamp || item.createdAt)}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Security Alerts */}
      <section className="surface p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Security Alerts
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Recent security events detected for your account.
            </p>
          </div>

          <div className="grid h-10 w-10 place-items-center rounded-xl bg-amber-500/10 text-amber-400">
            <AlertTriangle size={19} />
          </div>
        </div>

        {alerts.length === 0 ? (
          <EmptySection
            icon={CheckCircle2}
            text="No security alerts found."
          />
        ) : (
          <div className="mt-5 space-y-3">
            {alerts.map((alert) => (
              <SecurityAlert
                key={alert.id}
                alert={alert}
              />
            ))}
          </div>
        )}
      </section>

      {/* Recent Activity */}
      <section className="surface p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Recent Activity
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Recent actions performed on your SecureVault account.
            </p>
          </div>

          <div className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-500/10 text-cyan-400">
            <Activity size={19} />
          </div>
        </div>

        {activities.length === 0 ? (
          <EmptySection
            icon={Activity}
            text="No recent activity found."
          />
        ) : (
          <div className="mt-5 overflow-x-auto">
            <div className="min-w-[700px]">

              <div className="grid grid-cols-[1.1fr_1.1fr_1fr_1.4fr_1fr] gap-4 border-b border-slate-800 px-4 pb-3 text-xs font-medium uppercase tracking-wider text-slate-500">
                <span>Action</span>
                <span>Entity</span>
                <span>Entity ID</span>
                <span>Performed By</span>
                <span>Time</span>
              </div>

              <div className="divide-y divide-slate-800">
                {activities.map((activity) => (
                  <ActivityRow
                    key={activity.id}
                    activity={activity}
                  />
                ))}
              </div>

            </div>
          </div>
        )}
      </section>

    </div>
  );
}


/* -------------------------------------------------------------------------- */
/* Metric Card                                                                */
/* -------------------------------------------------------------------------- */

function MetricCard({ icon: Icon, label, value }) {
  return (
    <div className="surface p-5">
      <div className="flex items-start justify-between gap-3">

        <div>
          <p className="text-sm text-slate-500">
            {label}
          </p>

          <p className="mt-2 text-3xl font-bold text-white">
            {value ?? 0}
          </p>
        </div>

        <div className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-500/10 text-cyan-400">
          <Icon size={19} />
        </div>

      </div>
    </div>
  );
}


/* -------------------------------------------------------------------------- */
/* Security Alert                                                             */
/* -------------------------------------------------------------------------- */

function SecurityAlert({ alert }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">

        <div className="flex gap-3">

          <div className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-amber-500/10 text-amber-400">
            <AlertTriangle size={17} />
          </div>

          <div>
            <h3 className="font-medium text-white">
              {formatAlertType(alert.alertType)}
            </h3>

            <p className="mt-1 text-sm text-slate-400">
              {alert.message}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>
                {formatDate(alert.createdAt)}
              </span>

              <span>•</span>

              <span>
                User ID: {alert.userId}
              </span>
            </div>
          </div>

        </div>

        <div className="flex shrink-0 items-center gap-2">

          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${getRiskClass(
              alert.riskLevel
            )}`}
          >
            {alert.riskLevel || "UNKNOWN"}
          </span>

          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              alert.resolved
                ? "bg-emerald-500/10 text-emerald-400"
                : "bg-red-500/10 text-red-400"
            }`}
          >
            {alert.resolved ? "Resolved" : "Unresolved"}
          </span>

        </div>

      </div>

    </div>
  );
}


/* -------------------------------------------------------------------------- */
/* Activity Row                                                               */
/* -------------------------------------------------------------------------- */

function ActivityRow({ activity }) {
  return (
    <div className="grid grid-cols-[1.1fr_1.1fr_1fr_1.4fr_1fr] gap-4 px-4 py-4">

      <div>
        <span className="rounded-lg bg-cyan-500/10 px-2.5 py-1 text-xs font-medium text-cyan-400">
          {activity.action || "UNKNOWN"}
        </span>
      </div>

      <div className="text-sm text-slate-300">
        {activity.entityType || "-"}
      </div>

      <div className="text-sm text-slate-400">
        #{activity.entityId ?? "-"}
      </div>

      <div className="truncate text-sm text-slate-300">
        {activity.performedBy || "-"}
      </div>

      <div className="flex items-center gap-2 text-sm text-slate-500">
        <Clock3 size={14} />
        {formatDate(activity.timestamp)}
      </div>

    </div>
  );
}


/* -------------------------------------------------------------------------- */
/* Empty Section                                                              */
/* -------------------------------------------------------------------------- */

function EmptySection({ icon: Icon, text }) {
  return (
    <div className="mt-5 rounded-xl border border-dashed border-slate-800 p-8 text-center">

      <div className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-slate-800 text-slate-500">
        <Icon size={18} />
      </div>

      <p className="mt-3 text-sm text-slate-500">
        {text}
      </p>

    </div>
  );
}


/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

function formatAlertType(type) {
  if (!type) return "Security Alert";

  return type
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function formatDate(value) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString();
}

function getRiskClass(risk) {
  switch (risk) {
    case "HIGH":
      return "bg-red-500/10 text-red-400";

    case "MEDIUM":
      return "bg-amber-500/10 text-amber-400";

    case "LOW":
      return "bg-emerald-500/10 text-emerald-400";

    default:
      return "bg-slate-500/10 text-slate-400";
  }
}
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  KeyRound,
  ShieldAlert,
  Vault,
  Activity
} from "lucide-react";

import { getAnalyticsDashboard } from "../api/analyticsApi";

export default function Dashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getAnalyticsDashboard();

        const body = response.data;
        const data = body?.data ?? body;

        setAnalytics(data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load dashboard analytics."
        );
      } finally {
        setLoading(false);
      }
    };

    loadAnalytics();
  }, []);

  const cards = [
  {
    label: "Credentials",
    value: analytics?.totalCredentials ?? 0,
    icon: Vault,
    path: "/vault"
  },
  {
    label: "Password Health",
    value: analytics?.weakPasswordCount ?? 0,
    icon: KeyRound,
    path: "/security"
  },
  {
    label: "Security Alerts",
    value: analytics?.recentSecurityAlerts?.length ?? 0,
    icon: ShieldAlert,
    path: "/security"
  },
  {
    label: "Recent Activity",
    value: analytics?.recentUserActivity?.length ?? 0,
    icon: Activity,
    path: "/audit-logs"
  }
];

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div>
        <p className="text-sm font-medium text-cyan-400">
          Security dashboard
        </p>

        <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
          Overview
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          A central view for your vault, password health and security activity.
        </p>
      </div>

      {loading && (
        <div className="surface p-6 text-sm text-slate-400">
          Loading security analytics...
        </div>
      )}

      {!loading && error && (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-300">
          {error}
        </div>
      )}

      {!loading && !error && (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map(
              ({ label, value, icon: Icon, path }) => (
                <Link
                  key={label}
                  to={path}
                  className="surface p-5 transition hover:border-slate-700"
                >
                  <div className="flex items-center justify-between">
                    <div className="grid h-11 w-11 place-items-center rounded-xl bg-cyan-500/10 text-cyan-400">
                      <Icon size={20} />
                    </div>

                    <ArrowRight
                      size={17}
                      className="text-slate-600"
                    />
                  </div>

                  <p className="mt-5 text-sm text-slate-500">
                    {label}
                  </p>

                  <p className="mt-1 text-3xl font-bold text-white">
                    {value}
                  </p>
                </Link>
              )
            )}
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            <div className="surface p-6">
              <h2 className="text-lg font-semibold text-white">
                Security posture
              </h2>

              <div className="mt-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    Total credentials
                  </span>

                  <span className="font-semibold text-white">
                    {analytics.totalCredentials ?? 0}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    Weak passwords
                  </span>

                  <span className="font-semibold text-white">
                    {analytics.weakPasswordCount ?? 0}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    Failed logins
                  </span>

                  <span className="font-semibold text-white">
                    {analytics.failedLoginCount ?? 0}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    Shared credentials
                  </span>

                  <span className="font-semibold text-white">
                    {analytics.sharedCredentials ?? 0}
                  </span>
                </div>
              </div>

              <Link
                to="/vault"
                className="primary-btn mt-6"
              >
                Open vault
                <ArrowRight size={17} />
              </Link>
            </div>

            <div className="surface p-6">
              <h2 className="text-lg font-semibold text-white">
                Recent security alerts
              </h2>

              {analytics.recentSecurityAlerts?.length > 0 ? (
                <div className="mt-4 space-y-3">
                  {analytics.recentSecurityAlerts
                    .slice(0, 5)
                    .map((alert, index) => (
                      <div
                        key={alert.id ?? index}
                        className="rounded-xl border border-slate-800 bg-slate-950/40 p-4"
                      >
                        <p className="text-sm font-medium text-white">
                          {alert.message ||
                            alert.action ||
                            "Security activity"}
                        </p>

                        {alert.timestamp && (
                          <p className="mt-1 text-xs text-slate-500">
                            {new Date(
                              alert.timestamp
                            ).toLocaleString()}
                          </p>
                        )}
                      </div>
                    ))}
                </div>
              ) : (
                <p className="mt-4 text-sm text-slate-500">
                  No recent security alerts.
                </p>
              )}

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <Link
                  to="/generator"
                  className="secondary-btn"
                >
                  Generate password
                </Link>

                <Link
                  to="/security"
                  className="secondary-btn"
                >
                  Check security
                </Link>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
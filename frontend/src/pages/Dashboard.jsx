import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  KeyRound,
  ShieldCheck,
  ShieldAlert,
  Clock,
} from "lucide-react";

import AppLayout from "../components/AppLayout";
import LoadingSpinner from "../components/LoadingSpinner";
import { getDashboardData } from "../services/dashboardService";

function timeAgo(iso) {
  if (!iso) return "";

  const diffMs = Date.now() - new Date(iso).getTime();

  const hours = Math.floor(diffMs / 3_600_000);

  if (hours < 1) return "just now";

  if (hours < 24) {
    return `${hours}h ago`;
  }

  return `${Math.floor(hours / 24)}d ago`;
}

function SecurityGauge({ score }) {
  const radius = 54;

  const circumference =
    2 * Math.PI * radius;

  const offset =
    circumference * (1 - score / 100);

  const tone =
    score >= 75
      ? "#1B8A5A"
      : score >= 45
      ? "#B5740B"
      : "#C4321D";

  return (
    <div className="relative flex h-36 w-36 items-center justify-center">

      <svg
        viewBox="0 0 120 120"
        className="h-36 w-36 -rotate-90"
      >
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="#E2E7F0"
          strokeWidth="10"
        />

        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke={tone}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            transition:
              "stroke-dashoffset 0.6s ease",
          }}
        />
      </svg>

      <div className="absolute flex flex-col items-center">

        <span className="font-display text-3xl font-semibold text-ink-950">
          {score}
        </span>

        <span className="text-xs text-ink-500">
          out of 100
        </span>

      </div>
    </div>
  );
}

export default function Dashboard() {

  const [dashboard, setDashboard] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  useEffect(() => {

    async function loadDashboard() {

      try {

        setLoading(true);
        setError("");

        const data =
          await getDashboardData();

        setDashboard(data);

      } catch (err) {

        console.error(
          "Failed to load dashboard:",
          err
        );

        setError(
          err.response?.data?.message ||
          err.message ||
          "Failed to load dashboard."
        );

      } finally {

        setLoading(false);
      }
    }

    loadDashboard();

  }, []);

  if (loading) {

    return (
      <AppLayout>
        <LoadingSpinner
          fullPage
          label="Loading your dashboard…"
        />
      </AppLayout>
    );
  }

  if (error) {

    return (
      <AppLayout>

        <div className="mx-auto max-w-5xl">

          <h1 className="text-2xl font-semibold text-ink-950">
            Dashboard
          </h1>

          <div className="mt-6 rounded-lg border border-danger-200 bg-danger-50 px-4 py-3 text-sm text-danger-600">
            {error}
          </div>

        </div>

      </AppLayout>
    );
  }

  if (!dashboard) {
    return null;
  }

  const summaryCards = [

    {
      label: "Total Credentials",
      value: dashboard.totalCredentials,
      icon: KeyRound,
      tone: "text-brand-600 bg-brand-50",
    },

    {
      label: "Strong Passwords",
      value: dashboard.strongPasswords,
      icon: ShieldCheck,
      tone: "text-success-600 bg-success-100",
    },
    {
  label: "Medium Passwords",
  value: dashboard.mediumPasswords,
  icon: ShieldAlert,
  tone: "text-warning-600 bg-warning-100",
},

    {
      label: "Weak Passwords",
      value: dashboard.weakPasswords,
      icon: ShieldAlert,
      tone: "text-danger-600 bg-danger-100",
    },

    {
      label: "Recently Added",
      value: dashboard.recentlyAdded,
      icon: Clock,
      tone: "text-ink-700 bg-ink-100",
    },

  ];

  return (

    <AppLayout>

      <div className="mb-6">

        <h1 className="text-2xl font-semibold text-ink-950">
          Dashboard
        </h1>

        <p className="mt-1 text-sm text-ink-500">
          A snapshot of your vault's health and recent activity.
        </p>

      </div>

      <div className="space-y-6">

        {/* Summary Cards */}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

          {summaryCards.map(
            ({
              label,
              value,
              icon: Icon,
              tone,
            }) => (

              <div
                key={label}
                className="panel p-5"
              >

                <div
                  className={`mb-3 flex h-10 w-10 items-center justify-center rounded-lg ${tone}`}
                >

                  <Icon
                    className="h-5 w-5"
                    strokeWidth={1.9}
                  />

                </div>

                <p className="text-2xl font-semibold text-ink-950">
                  {value}
                </p>

                <p className="mt-0.5 text-sm text-ink-500">
                  {label}
                </p>

              </div>

            )
          )}

        </div>

        {/* Password Health + Recent Credentials */}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

          {/* Password Health */}

          <div className="panel flex flex-col items-center p-6 text-center">

            <h2 className="self-start text-base font-semibold text-ink-900">
              Password Health
            </h2>

            <div className="mt-4">

              <SecurityGauge
                score={dashboard.securityScore}
              />

            </div>

            <p className="mt-3 text-sm text-ink-500">

              {dashboard.weakPasswords} weak password
              {dashboard.weakPasswords === 1
                ? ""
                : "s"} could use an update.

            </p>

            <Link
              to="/vault"
              className="btn-secondary mt-4 w-full"
            >
              Review vault
            </Link>

          </div>

          {/* Recent Credentials */}

          <div className="panel p-6 lg:col-span-2">

            <div className="mb-4 flex items-center justify-between">

              <h2 className="text-base font-semibold text-ink-900">
                Recent Credentials
              </h2>

              <Link
                to="/vault"
                className="text-sm font-medium text-brand-600 hover:text-brand-700"
              >
                View all
              </Link>

            </div>

            {dashboard.recentCredentials?.length > 0 ? (

              <ul className="divide-y divide-ink-100">

                {dashboard.recentCredentials.map(
                  (credential) => (

                    <li
                      key={credential.credentialId}
                      className="flex items-center justify-between py-3"
                    >

                      <div className="flex items-center gap-3">

                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-xs font-semibold text-brand-600">

                          {credential.title
                            ?.slice(0, 2)
                            .toUpperCase()}

                        </div>

                        <div>

                          <Link
                            to={`/vault/${credential.credentialId}`}
                            className="text-sm font-medium text-ink-900 hover:text-brand-600"
                          >
                            {credential.title}
                          </Link>

                          <p className="text-xs text-ink-500">
                            {credential.username}
                          </p>

                        </div>

                      </div>

                      <span className="text-xs text-ink-300">
                        {timeAgo(
                          credential.createdAt
                        )}
                      </span>

                    </li>

                  )
                )}

              </ul>

            ) : (

              <div className="py-10 text-center text-sm text-ink-500">
                No credentials yet.
              </div>

            )}

          </div>

        </div>

      </div>

    </AppLayout>
  );
}
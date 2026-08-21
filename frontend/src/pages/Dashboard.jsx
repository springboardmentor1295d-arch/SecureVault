import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Vault,
  Star,
  Share2,
  Trash2,
  ShieldAlert,
  AlertTriangle,
  ShieldCheck,
} from "lucide-react";

import { getAnalyticsDashboard } from "../api/analyticsApi";
import { getVault, getRecycleBin } from "../api/vaultApi";
import { getProfile } from "../api/authApi";

const CATEGORY_ORDER = [
  "DEVELOPMENT",
  "WORK",
  "BANKING",
  "SOCIAL",
  "PERSONAL",
  "ENTERTAINMENT",
  "OTHER",
];

const STRENGTH_ORDER = [
  "VERY WEAK",
  "WEAK",
  "MEDIUM",
  "STRONG",
  "VERY STRONG",
];

export default function Dashboard() {
  const [analytics, setAnalytics] = useState(null);

  const [profile, setProfile] = useState(null);

  const [credentials, setCredentials] = useState([]);
  const [receivedShares, setReceivedShares] = useState([]);
  const [sentShares, setSentShares] = useState([]);
  const [deletedCredentials, setDeletedCredentials] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =========================================================
  // LOAD DASHBOARD
  // =========================================================

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      // =====================================================
      // PROFILE
      // =====================================================

      try {
        const profileResponse = await getProfile();

        const profileData =
          profileResponse?.data?.data ??
          profileResponse?.data ??
          null;

        if (profileData) {
          setProfile(profileData);

          localStorage.setItem(
            "securevault_user",
            JSON.stringify(profileData)
          );
        }
      } catch {
        try {
          const storedUser = JSON.parse(
            localStorage.getItem("securevault_user") || "null"
          );

          if (storedUser) {
            setProfile(storedUser);
          }
        } catch {
          // Ignore invalid local storage data
        }
      }

      // =====================================================
      // ANALYTICS
      // =====================================================

      const analyticsResponse =
        await getAnalyticsDashboard();

      const analyticsData =
        analyticsResponse?.data?.data ??
        analyticsResponse?.data ??
        {};

      setAnalytics(analyticsData);

      // =====================================================
      // ACTIVE CREDENTIALS
      // =====================================================

      try {
        const response = await getVault({
          page: 0,
          size: 1000,
          sortBy: "title",
          direction: "asc",
        });

        const data =
          response?.data?.data ??
          response?.data ??
          {};

        const items =
          Array.isArray(data)
            ? data
            : data?.content ??
              data?.items ??
              data?.data ??
              [];

        setCredentials(items);
      } catch {
        setCredentials([]);
      }

      // =====================================================
      // SHARED WITH ME
      // =====================================================

      try {
        const response =
          await fetchReceivedShares();

        setReceivedShares(response);
      } catch {
        setReceivedShares([]);
      }

      // =====================================================
      // SHARED BY ME
      // =====================================================

      try {
        const response =
          await fetchSentShares();

        setSentShares(response);
      } catch {
        setSentShares([]);
      }

      // =====================================================
      // RECYCLE BIN
      // =====================================================

      try {
        const response =
          await getRecycleBin();

        const data =
          response?.data?.data ??
          response?.data ??
          [];

        const items =
          Array.isArray(data)
            ? data
            : data?.content ??
              data?.items ??
              [];

        setDeletedCredentials(items);
      } catch {
        setDeletedCredentials([]);
      }
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Unable to load dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================================================
  // USER NAME
  // =========================================================

  const userName =
    profile?.name ||
    profile?.fullName ||
    profile?.username ||
    "User";

  // =========================================================
  // TOP COUNTS
  // =========================================================

  const totalCredentials =
    Number(
      analytics?.totalCredentials ??
        credentials.length ??
        0
    );

  const favoriteCount =
    Number(
      analytics?.favoriteCount ??
        credentials.filter(
          (credential) =>
            Boolean(credential?.favorite)
        ).length
    );

  const sharedWithMeCount =
    Number(
      analytics?.sharedWithMeCount ??
        receivedShares.length ??
        0
    );

  const sharedByMeCount =
    Number(
      analytics?.sharedByMeCount ??
        sentShares.length ??
        0
    );

  const trashCount =
    Number(
      analytics?.trashCount ??
        deletedCredentials.length ??
        0
    );

  // =========================================================
  // PASSWORD HEALTH
  // =========================================================

  const weakCount =
    Number(
      analytics?.weakPasswordCount ?? 0
    );

  const reusedCount =
    Number(
      analytics?.reusedPasswordCount ?? 0
    );

  const staleCount =
    Number(
      analytics?.stalePasswordCount ?? 0
    );

  const strongCount =
    Math.max(
      totalCredentials - weakCount,
      0
    );

  const healthScore =
    totalCredentials > 0
      ? Math.round(
          ((totalCredentials -
            weakCount) /
            totalCredentials) *
            100
        )
      : 100;

  // =========================================================
  // CATEGORY COUNTS
  // =========================================================

  const categoryCounts = useMemo(() => {
    const counts = {};

    CATEGORY_ORDER.forEach(
      (category) => {
        counts[category] = 0;
      }
    );

    credentials.forEach(
      (credential) => {
        const category =
          credential?.category ||
          "OTHER";

        if (
          counts[category] !== undefined
        ) {
          counts[category]++;
        } else {
          counts.OTHER++;
        }
      }
    );

    return counts;
  }, [credentials]);

  const maxCategoryCount =
    Math.max(
      ...Object.values(categoryCounts),
      1
    );

  // =========================================================
  // STRENGTH COUNTS
  // =========================================================

  const strengthCounts = useMemo(() => {
    const counts = {
      "VERY WEAK": 0,
      WEAK: 0,
      MEDIUM: 0,
      STRONG: 0,
      "VERY STRONG": 0,
    };

    credentials.forEach(
      (credential) => {
        const rawStrength =
          credential?.strength ||
          credential?.passwordStrength ||
          credential?.strengthLevel ||
          credential?.passwordStrengthLevel;

        if (!rawStrength) {
          return;
        }

        const strength =
          String(rawStrength)
            .trim()
            .toUpperCase()
            .replaceAll("_", " ");

        if (
          counts[strength] !== undefined
        ) {
          counts[strength]++;
        }
      }
    );

    const detected =
      Object.values(counts).reduce(
        (sum, value) =>
          sum + value,
        0
      );

    if (detected === 0) {
      counts.WEAK = weakCount;

      counts["VERY STRONG"] =
        Math.max(
          totalCredentials -
            weakCount,
          0
        );
    }

    return counts;
  }, [
    credentials,
    weakCount,
    totalCredentials,
  ]);

  const maxStrengthCount =
    Math.max(
      ...Object.values(strengthCounts),
      1
    );

  // =========================================================
  // SECURITY ALERTS
  // =========================================================

  const alerts =
    analytics?.recentSecurityAlerts ??
    [];

  // =========================================================
  // RENDER
  // =========================================================

  return (
    <div className="mx-auto max-w-7xl space-y-6">

      {/* =====================================================
          HEADER
      ====================================================== */}

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Welcome back, {userName}
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Here's what's happening in your vault.
        </p>
      </div>

      {/* =====================================================
          ERROR
      ====================================================== */}

      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* =====================================================
          TOP FIVE CARDS
      ====================================================== */}

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">

        <StatCard
          label="Credentials"
          value={
            loading
              ? "..."
              : totalCredentials
          }
          icon={Vault}
          path="/vault"
        />

        <StatCard
          label="Favorites"
          value={
            loading
              ? "..."
              : favoriteCount
          }
          icon={Star}
          path="/vault"
        />

        <StatCard
          label="Shared with me"
          value={
            loading
              ? "..."
              : sharedWithMeCount
          }
          icon={Share2}
          path="/sharing"
        />

        <StatCard
          label="Shared by me"
          value={
            loading
              ? "..."
              : sharedByMeCount
          }
          icon={Share2}
          path="/sharing"
        />

        <StatCard
          label="In trash"
          value={
            loading
              ? "..."
              : trashCount
          }
          icon={Trash2}
          path="/recycle-bin"
        />

      </section>

      {/* =====================================================
          PASSWORD HEALTH + SECURITY ALERTS
      ====================================================== */}

      <section className="grid gap-6 lg:grid-cols-2">

        {/* PASSWORD HEALTH */}

        <div className="surface p-6">

          <div className="flex items-center justify-between">

            <h2 className="text-lg font-semibold text-white">
              Password health
            </h2>

            <ShieldCheck
              size={19}
              className="text-cyan-400"
            />

          </div>

          <div className="mt-6 flex gap-7">

            {/* HEALTH CIRCLE */}

            <div
              className="grid h-28 w-28 shrink-0 place-items-center rounded-full"
              style={{
                background:
                  `conic-gradient(#22c55e ${healthScore}%, #334155 ${healthScore}% 100%)`,
              }}
            >

              <div className="grid h-20 w-20 place-items-center rounded-full bg-slate-900">

                <div className="text-center">

                  <p className="text-2xl font-bold text-white">
                    {loading
                      ? "..."
                      : healthScore}
                  </p>

                  <p className="text-[10px] text-slate-500">
                    HEALTH
                  </p>

                </div>

              </div>

            </div>

            {/* HEALTH DETAILS */}

            <div className="grid flex-1 grid-cols-2 gap-x-6 gap-y-5">

              <HealthValue
                label="Weak"
                value={weakCount}
                className="text-red-400"
              />

              <HealthValue
                label="Reused"
                value={reusedCount}
                className="text-orange-400"
              />

              <HealthValue
                label="Stale"
                value={staleCount}
                className="text-orange-400"
              />

              <HealthValue
                label="Strong"
                value={strongCount}
                className="text-emerald-400"
              />

            </div>

          </div>

          {/* FIX THESE FIRST */}

          <div className="mt-7 border-t border-slate-800 pt-5">

            <p className="text-[10px] font-semibold tracking-wide text-slate-500">
              FIX THESE FIRST
            </p>

            <div className="mt-3 space-y-2">

              {getWeakCredentials(
                credentials
              ).length > 0 ? (

                getWeakCredentials(
                  credentials
                )
                  .slice(0, 5)
                  .map(
                    (
                      credential,
                      index
                    ) => (

                      <div
                        key={
                          credential?.id ??
                          index
                        }
                        className="flex items-center justify-between gap-4"
                      >

                        <span className="truncate text-sm text-cyan-400">
                          {credential?.title ||
                            "Untitled credential"}
                        </span>

                        <span className="shrink-0 text-xs text-slate-500">
                          Strength score{" "}
                          {getStrengthScore(
                            credential
                          )}
                          /5
                        </span>

                      </div>

                    )
                  )

              ) : (

                <div className="flex items-center justify-between">

                  <span className="text-sm text-slate-500">
                    {weakCount > 0
                      ? `${weakCount} weak credential${
                          weakCount > 1
                            ? "s"
                            : ""
                        } need attention`
                      : "No weak credentials detected"}
                  </span>

                  {weakCount > 0 && (
                    <Link
                      to="/security"
                      className="text-xs text-cyan-400 hover:text-cyan-300"
                    >
                      Check
                    </Link>
                  )}

                </div>

              )}

            </div>

          </div>

        </div>

        {/* SECURITY ALERTS */}

        <div className="surface p-6">

          <div className="flex items-center justify-between">

            <h2 className="text-lg font-semibold text-white">
              Security alerts
            </h2>

            <ShieldAlert
              size={19}
              className="text-amber-400"
            />

          </div>

          {alerts.length > 0 ? (

            <div className="mt-5 space-y-3">

              {alerts
                .slice(0, 5)
                .map(
                  (
                    alert,
                    index
                  ) => (

                    <SecurityAlert
                      key={
                        alert?.id ??
                        index
                      }
                      alert={alert}
                    />

                  )
                )}

            </div>

          ) : (

            <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950/40 p-5">

              <div className="flex items-center gap-3">

                <ShieldCheck
                  size={18}
                  className="text-emerald-400"
                />

                <div>

                  <p className="text-sm font-medium text-white">
                    No recent security alerts
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Your account has no recent alerts.
                  </p>

                </div>

              </div>

            </div>

          )}

          <Link
            to="/security"
            className="secondary-btn mt-5"
          >
            View security
            <ArrowRight size={16} />
          </Link>

        </div>

      </section>

      {/* =====================================================
          BY CATEGORY + BY STRENGTH
      ====================================================== */}

      <section className="grid gap-6 lg:grid-cols-2">

        {/* BY CATEGORY */}

        <div className="surface p-6">

          <h2 className="text-lg font-semibold text-white">
            By category
          </h2>

          <div className="mt-6 space-y-4">

            {CATEGORY_ORDER.map(
              (category) => {

                const count =
                  categoryCounts[
                    category
                  ];

                const width =
                  (count /
                    maxCategoryCount) *
                  100;

                return (
                  <ProgressRow
                    key={category}
                    label={category}
                    value={count}
                    width={width}
                    color={getCategoryColor(
                      category
                    )}
                  />
                );
              }
            )}

          </div>

        </div>

        {/* BY STRENGTH */}

        <div className="surface p-6">

          <h2 className="text-lg font-semibold text-white">
            By strength
          </h2>

          <div className="mt-6 space-y-4">

            {STRENGTH_ORDER.map(
              (strength) => {

                const count =
                  strengthCounts[
                    strength
                  ];

                const width =
                  (count /
                    maxStrengthCount) *
                  100;

                return (
                  <ProgressRow
                    key={strength}
                    label={strength}
                    value={count}
                    width={width}
                    color={getStrengthColor(
                      strength
                    )}
                  />
                );
              }
            )}

          </div>

        </div>

      </section>

    </div>
  );
}

/* =========================================================
   STAT CARD
========================================================= */

function StatCard({
  label,
  value,
  icon: Icon,
  path,
}) {
  return (
    <Link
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
  );
}

/* =========================================================
   HEALTH VALUE
========================================================= */

function HealthValue({
  label,
  value,
  className,
}) {
  return (
    <div>

      <p className="text-sm text-slate-500">
        {label}
      </p>

      <p
        className={`mt-1 text-lg font-semibold ${className}`}
      >
        {value}
      </p>

    </div>
  );
}

/* =========================================================
   SECURITY ALERT
========================================================= */

function SecurityAlert({
  alert,
}) {
  const level =
    String(
      alert?.riskLevel ||
        alert?.risk ||
        alert?.severity ||
        "MEDIUM"
    ).toUpperCase();

  const message =
    alert?.message ||
    alert?.action ||
    "Security activity detected";

  const timestamp =
    alert?.timestamp ||
    alert?.createdAt;

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4">

      <div className="flex items-start gap-3">

        <div className="mt-0.5 text-amber-400">
          <AlertTriangle size={15} />
        </div>

        <div className="min-w-0 flex-1">

          <div className="flex items-center gap-2">

            <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-400">
              {level}
            </span>

            {timestamp && (
              <span className="text-[10px] text-slate-600">
                {formatRelativeTime(
                  timestamp
                )}
              </span>
            )}

          </div>

          <p className="mt-2 text-sm text-slate-300">
            {message}
          </p>

        </div>

      </div>

    </div>
  );
}

/* =========================================================
   PROGRESS ROW
========================================================= */

function ProgressRow({
  label,
  value,
  width,
  color,
}) {
  return (
    <div>

      <div className="mb-1.5 flex items-center justify-between">

        <span className="text-sm text-slate-500">
          {label}
        </span>

        <span className="text-xs text-slate-600">
          {value}
        </span>

      </div>

      <div className="h-2 overflow-hidden rounded-full bg-slate-800">

        <div
          className={`h-full rounded-full transition-all ${color}`}
          style={{
            width: `${width}%`,
          }}
        />

      </div>

    </div>
  );
}

/* =========================================================
   WEAK CREDENTIALS
========================================================= */

function getWeakCredentials(
  credentials
) {
  return credentials.filter(
    (credential) => {

      const raw =
        credential?.strength ||
        credential?.passwordStrength ||
        credential?.strengthLevel ||
        credential?.passwordStrengthLevel;

      if (!raw) {
        return false;
      }

      const value =
        String(raw)
          .trim()
          .toUpperCase()
          .replaceAll("_", " ");

      return (
        value === "WEAK" ||
        value === "VERY WEAK"
      );
    }
  );
}

/* =========================================================
   STRENGTH SCORE
========================================================= */

function getStrengthScore(
  credential
) {
  const score =
    credential?.strengthScore ??
    credential?.passwordStrengthScore;

  if (
    score !== undefined &&
    score !== null
  ) {
    return score;
  }

  const strength =
    String(
      credential?.strength ||
        credential?.passwordStrength ||
        credential?.strengthLevel ||
        credential?.passwordStrengthLevel ||
        ""
    )
      .trim()
      .toUpperCase()
      .replaceAll("_", " ");

  if (strength === "VERY WEAK") {
    return 1;
  }

  if (strength === "WEAK") {
    return 2;
  }

  if (strength === "MEDIUM") {
    return 3;
  }

  if (strength === "STRONG") {
    return 4;
  }

  if (strength === "VERY STRONG") {
    return 5;
  }

  return 2;
}

/* =========================================================
   CATEGORY COLORS
========================================================= */

function getCategoryColor(
  category
) {
  const colors = {
    DEVELOPMENT: "bg-emerald-500",
    WORK: "bg-slate-500",
    BANKING: "bg-red-500",
    SOCIAL: "bg-orange-400",
    PERSONAL: "bg-indigo-500",
    ENTERTAINMENT: "bg-purple-500",
    OTHER: "bg-slate-400",
  };

  return (
    colors[category] ||
    "bg-slate-400"
  );
}

/* =========================================================
   STRENGTH COLORS
========================================================= */

function getStrengthColor(
  strength
) {
  const colors = {
    "VERY WEAK": "bg-red-500",
    WEAK: "bg-orange-500",
    MEDIUM: "bg-yellow-400",
    STRONG: "bg-emerald-400",
    "VERY STRONG": "bg-emerald-500",
  };

  return (
    colors[strength] ||
    "bg-slate-400"
  );
}

/* =========================================================
   RECEIVED SHARES
========================================================= */

async function fetchReceivedShares() {
  const response = await fetch(
    "/api/share/received",
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem(
          "token"
        )}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error(
      "Unable to load received shares"
    );
  }

  const body =
    await response.json();

  const data =
    body?.data ??
    body ??
    [];

  return Array.isArray(data)
    ? data
    : data?.content ??
        data?.items ??
        [];
}

/* =========================================================
   SENT SHARES
========================================================= */

async function fetchSentShares() {
  const response = await fetch(
    "/api/share/sent",
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem(
          "token"
        )}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error(
      "Unable to load sent shares"
    );
  }

  const body =
    await response.json();

  const data =
    body?.data ??
    body ??
    [];

  return Array.isArray(data)
    ? data
    : data?.content ??
        data?.items ??
        [];
}

/* =========================================================
   RELATIVE TIME
========================================================= */

function formatRelativeTime(
  timestamp
) {
  if (!timestamp) {
    return "";
  }

  const date =
    new Date(timestamp);

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return "";
  }

  const diff =
    Date.now() -
    date.getTime();

  const minutes =
    Math.floor(
      diff / 60000
    );

  if (minutes < 1) {
    return "just now";
  }

  if (minutes < 60) {
    return `${minutes}m ago`;
  }

  const hours =
    Math.floor(
      minutes / 60
    );

  if (hours < 24) {
    return `${hours}h ago`;
  }

  const days =
    Math.floor(
      hours / 24
    );

  return `${days}d ago`;
}
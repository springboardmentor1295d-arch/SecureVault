import React, { useEffect, useState } from "react";
import {
  ShieldCheck,
  Activity,
  RefreshCw,
  AlertCircle,
  Clock,
  Laptop,
  CheckCircle2,
  Lock,
  Share2,
  Trash2,
  Key,
  LogIn
} from "lucide-react";
import { getMyAuditLogs } from "../services/auditService";

export default function Security() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadLogs = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getMyAuditLogs();
      setLogs(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Failed to load audit logs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const getActionBadge = (action) => {
    switch (action) {
      case "LOGIN":
      case "CREATE":
      case "RESTORE":
        return (
          <span
            style={{
              background: "rgba(16, 185, 129, 0.15)",
              color: "#34d399",
              border: "1px solid rgba(52, 211, 153, 0.3)",
              padding: "2px 8px",
              borderRadius: "6px",
              fontSize: "0.72rem",
              fontWeight: "700"
            }}
          >
            {action}
          </span>
        );
      case "SHARE":
      case "PERMISSION_CHANGE":
      case "UPDATE":
        return (
          <span
            style={{
              background: "rgba(59, 130, 246, 0.15)",
              color: "#60a5fa",
              border: "1px solid rgba(96, 165, 250, 0.3)",
              padding: "2px 8px",
              borderRadius: "6px",
              fontSize: "0.72rem",
              fontWeight: "700"
            }}
          >
            {action}
          </span>
        );
      case "DELETE":
      case "REVOKE_SHARE":
      case "SECURITY_ALERT":
      case "LOGIN_FAILED":
        return (
          <span
            style={{
              background: "rgba(239, 68, 68, 0.15)",
              color: "#f87171",
              border: "1px solid rgba(239, 68, 68, 0.3)",
              padding: "2px 8px",
              borderRadius: "6px",
              fontSize: "0.72rem",
              fontWeight: "700"
            }}
          >
            {action}
          </span>
        );
      default:
        return (
          <span
            style={{
              background: "rgba(148, 163, 184, 0.15)",
              color: "#94a3b8",
              border: "1px solid rgba(148, 163, 184, 0.3)",
              padding: "2px 8px",
              borderRadius: "6px",
              fontSize: "0.72rem",
              fontWeight: "700"
            }}
          >
            {action || "ACTIVITY"}
          </span>
        );
    }
  };

  const getRiskBadge = (risk) => {
    const r = (risk || "LOW").toUpperCase();
    if (r === "HIGH") {
      return (
        <span
          style={{
            color: "#ef4444",
            background: "rgba(239, 68, 68, 0.15)",
            border: "1px solid rgba(239, 68, 68, 0.3)",
            padding: "2px 8px",
            borderRadius: "6px",
            fontSize: "0.72rem",
            fontWeight: "700"
          }}
        >
          HIGH
        </span>
      );
    }
    if (r === "MEDIUM") {
      return (
        <span
          style={{
            color: "#f59e0b",
            background: "rgba(245, 158, 11, 0.15)",
            border: "1px solid rgba(245, 158, 11, 0.3)",
            padding: "2px 8px",
            borderRadius: "6px",
            fontSize: "0.72rem",
            fontWeight: "700"
          }}
        >
          MEDIUM
        </span>
      );
    }
    return (
      <span
        style={{
          color: "#10b981",
          background: "rgba(16, 185, 129, 0.15)",
          border: "1px solid rgba(16, 185, 129, 0.3)",
          padding: "2px 8px",
          borderRadius: "6px",
          fontSize: "0.72rem",
          fontWeight: "700"
        }}
      >
        LOW
      </span>
    );
  };

  const formatTime = (ts) => {
    if (!ts) return "Just now";
    const date = new Date(ts);
    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  return (
    <div
      style={{
        maxWidth: "1320px",
        margin: "0 auto",
        height: "calc(100vh - 100px)",
        display: "flex",
        flexDirection: "column",
        gap: "18px"
      }}
    >
      {/* Header (Fixed) */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexShrink: 0
        }}
      >
        <div>
          <span
            style={{
              color: "#64748b",
              fontSize: "0.75rem",
              fontWeight: "700",
              letterSpacing: "1px",
              textTransform: "uppercase"
            }}
          >
            SecureVault
          </span>
          <h2 style={{ fontSize: "1.7rem", fontWeight: "700", color: "#fff", margin: "2px 0 0 0" }}>
            Security & Audit Activity
          </h2>
        </div>
        <button
          type="button"
          onClick={loadLogs}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            background: "rgba(255, 255, 255, 0.06)",
            color: "#e2e8f0",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            borderRadius: "8px",
            padding: "8px 14px",
            fontSize: "0.85rem",
            fontWeight: "600",
            cursor: "pointer"
          }}
        >
          <RefreshCw size={15} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Top Stat Cards (Fixed, No overflow) */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: "16px",
          flexShrink: 0
        }}
      >
        <div
          style={{
            background: "rgba(15, 23, 42, 0.6)",
            border: "1px solid rgba(255, 255, 255, 0.08)",
            borderRadius: "12px",
            padding: "16px",
            display: "flex",
            alignItems: "center",
            gap: "14px"
          }}
        >
          <Activity size={28} color="#38bdf8" />
          <div>
            <div style={{ color: "#94a3b8", fontSize: "0.78rem" }}>Total Log Events</div>
            <div style={{ color: "#fff", fontSize: "1.3rem", fontWeight: "700" }}>
              {logs.length} Recorded
            </div>
          </div>
        </div>

        <div
          style={{
            background: "rgba(15, 23, 42, 0.6)",
            border: "1px solid rgba(255, 255, 255, 0.08)",
            borderRadius: "12px",
            padding: "16px",
            display: "flex",
            alignItems: "center",
            gap: "14px"
          }}
        >
          <ShieldCheck size={28} color="#34d399" />
          <div>
            <div style={{ color: "#94a3b8", fontSize: "0.78rem" }}>Vault Protection</div>
            <div style={{ color: "#34d399", fontSize: "1.3rem", fontWeight: "700" }}>
              Active (AES-256)
            </div>
          </div>
        </div>

        <div
          style={{
            background: "rgba(15, 23, 42, 0.6)",
            border: "1px solid rgba(255, 255, 255, 0.08)",
            borderRadius: "12px",
            padding: "16px",
            display: "flex",
            alignItems: "center",
            gap: "14px"
          }}
        >
          <CheckCircle2 size={28} color="#a855f7" />
          <div>
            <div style={{ color: "#94a3b8", fontSize: "0.78rem" }}>Security Posture</div>
            <div style={{ color: "#fff", fontSize: "1.3rem", fontWeight: "700" }}>
              Monitored & Healthy
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div
          style={{
            background: "rgba(239, 68, 68, 0.1)",
            border: "1px solid rgba(239, 68, 68, 0.3)",
            color: "#f87171",
            padding: "10px 14px",
            borderRadius: "8px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            flexShrink: 0
          }}
        >
          <AlertCircle size={16} />
          <span style={{ fontSize: "0.85rem" }}>{error}</span>
        </div>
      )}

      {/* Scrollable Table Card */}
      <div
        style={{
          background: "#0f172a",
          border: "1px solid rgba(255, 255, 255, 0.08)",
          borderRadius: "14px",
          display: "flex",
          flexDirection: "column",
          flex: 1,
          minHeight: 0, // Critical for inner scroll
          overflow: "hidden"
        }}
      >
        {/* Table Header / Title */}
        <div
          style={{
            padding: "14px 20px",
            borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexShrink: 0
          }}
        >
          <div>
            <h3 style={{ color: "#fff", fontSize: "1rem", margin: 0 }}>Detailed Audit Trail</h3>
            <p style={{ color: "#64748b", fontSize: "0.78rem", margin: "2px 0 0 0" }}>
            
            </p>
          </div>
          <span
            style={{
              background: "rgba(59, 130, 246, 0.15)",
              color: "#60a5fa",
              padding: "4px 10px",
              borderRadius: "6px",
              fontSize: "0.75rem",
              fontWeight: "700"
            }}
          >
            {logs.length} Entries
          </span>
        </div>

        {/* Scrollable Viewport */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            overflowX: "auto"
          }}
        >
          {loading ? (
            <p style={{ color: "#94a3b8", textAlign: "center", padding: "40px" }}>
              Loading audit logs...
            </p>
          ) : logs.length === 0 ? (
            <div style={{ textAlign: "center", padding: "50px 20px" }}>
              <Clock size={36} style={{ color: "#475569", marginBottom: "10px" }} />
              <h4 style={{ color: "#cbd5e1", margin: "0 0 4px 0" }}>No Activity Logs Found</h4>
              <p style={{ color: "#64748b", margin: 0, fontSize: "0.85rem" }}>
                Actions performed on your vault will automatically appear here.
              </p>
            </div>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
              <thead
                style={{
                  position: "sticky",
                  top: 0,
                  zIndex: 2,
                  background: "#0b1120"
                }}
              >
                <tr
                  style={{
                    borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
                    color: "#94a3b8",
                    fontSize: "0.8rem"
                  }}
                >
                  <th style={{ padding: "12px 18px" }}>Action</th>
                  <th style={{ padding: "12px 18px" }}>Target Entity</th>
                  <th style={{ padding: "12px 18px" }}>Status</th>
                  <th style={{ padding: "12px 18px" }}>Risk Level</th>
                  <th style={{ padding: "12px 18px" }}>Device / IP</th>
                  <th style={{ padding: "12px 18px" }}>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr
                    key={log.id}
                    style={{
                      borderBottom: "1px solid rgba(255, 255, 255, 0.04)",
                      color: "#f8fafc"
                    }}
                  >
                    <td style={{ padding: "12px 18px" }}>{getActionBadge(log.action)}</td>
                    <td style={{ padding: "12px 18px", fontSize: "0.85rem", color: "#e2e8f0" }}>
                      {log.entityType || "Item"}
                      {log.entityId ? (
                        <span style={{ color: "#64748b", fontSize: "0.8rem", marginLeft: "4px" }}>
                          #{log.entityId}
                        </span>
                      ) : null}
                    </td>
                    <td style={{ padding: "12px 18px", fontSize: "0.8rem" }}>
                      <span
                        style={{
                          color:
                            log.status === "SUCCESS" || !log.status ? "#34d399" : "#f87171",
                          fontWeight: "600"
                        }}
                      >
                        {log.status || "SUCCESS"}
                      </span>
                    </td>
                    <td style={{ padding: "12px 18px" }}>{getRiskBadge(log.riskLevel)}</td>
                    <td style={{ padding: "12px 18px", color: "#94a3b8", fontSize: "0.78rem" }}>
                      <div>{log.ipAddress || "127.0.0.1"}</div>
                      <div style={{ color: "#64748b", fontSize: "0.72rem" }}>
                        {log.deviceInfo || "Web App"}
                      </div>
                    </td>
                    <td
                      style={{
                        padding: "12px 18px",
                        color: "#64748b",
                        fontSize: "0.8rem",
                        whiteSpace: "nowrap"
                      }}
                    >
                      {formatTime(log.timestamp)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
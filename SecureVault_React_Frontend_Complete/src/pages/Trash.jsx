import React, { useEffect, useState } from "react";
import {
  Trash2,
  RotateCcw,
  Search,
  RefreshCw,
  Globe,
  User,
  AlertTriangle,
  ArchiveRestore,
  Inbox,
  AlertCircle,
  FileText,
  CheckSquare,
  Square
} from "lucide-react";
import {
  getTrash,
  restoreCredential,
  permanentDeleteCredential
} from "../services/credentialService";

export default function Trash() {
  const [trashItems, setTrashItems] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [actionLoading, setActionLoading] = useState(null);

  const loadTrash = async () => {
    try {
      setLoading(true);
      setError("");
      setSelectedIds([]);
      const data = await getTrash();
      setTrashItems(Array.isArray(data) ? data : data?.data || []);
    } catch (err) {
      setError(err.message || "Failed to load trash items");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTrash();
  }, []);

  // Single Item Actions
  const handleRestore = async (id) => {
    try {
      setActionLoading(`restore-${id}`);
      await restoreCredential(id);
      await loadTrash();
    } catch (err) {
      alert(err.message || "Could not restore item");
    } finally {
      setActionLoading(null);
    }
  };

  const handlePermanentDelete = async (id) => {
    if (!window.confirm("Are you sure? This will permanently delete the credential.")) {
      return;
    }
    try {
      setActionLoading(`delete-${id}`);
      await permanentDeleteCredential(id);
      await loadTrash();
    } catch (err) {
      alert(err.message || "Could not permanently delete item");
    } finally {
      setActionLoading(null);
    }
  };

  // Bulk Actions
  const handleRestoreAll = async () => {
    if (trashItems.length === 0) return;
    const targetItems = selectedIds.length > 0 ? selectedIds : trashItems.map((i) => i.id);
    const confirmMsg =
      selectedIds.length > 0
        ? `Restore ${selectedIds.length} selected items?`
        : "Restore ALL items from trash back to vault?";

    if (!window.confirm(confirmMsg)) return;

    try {
      setActionLoading("restore-all");
      for (const id of targetItems) {
        await restoreCredential(id);
      }
      await loadTrash();
    } catch (err) {
      alert("Error restoring some items: " + err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleEmptyTrash = async () => {
    if (trashItems.length === 0) return;
    const targetItems = selectedIds.length > 0 ? selectedIds : trashItems.map((i) => i.id);
    const confirmMsg =
      selectedIds.length > 0
        ? `Permanently delete ${selectedIds.length} selected items? This CANNOT be undone.`
        : "Permanently delete ALL items from trash? This CANNOT be undone.";

    if (!window.confirm(confirmMsg)) return;

    try {
      setActionLoading("delete-all");
      for (const id of targetItems) {
        await permanentDeleteCredential(id);
      }
      await loadTrash();
    } catch (err) {
      alert("Error deleting items: " + err.message);
    } finally {
      setActionLoading(null);
    }
  };

  // Selection handlers
  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredItems.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredItems.map((i) => i.id));
    }
  };

  const filteredItems = trashItems.filter((item) => {
    const term = searchTerm.toLowerCase();
    return (
      (item.title || "").toLowerCase().includes(term) ||
      (item.username || "").toLowerCase().includes(term) ||
      (item.websiteUrl || "").toLowerCase().includes(term) ||
      (item.notes || "").toLowerCase().includes(term)
    );
  });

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
      {/* Header */}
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
            Trash & Recovery
          </h2>
        </div>
        <button
          type="button"
          onClick={loadTrash}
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

      {/* Action Cards (Clickable Operations) */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: "16px",
          flexShrink: 0
        }}
      >
        {/* Card 1: Select All Toggle */}
        <div
          onClick={toggleSelectAll}
          style={{
            background: "rgba(15, 23, 42, 0.6)",
            border: selectedIds.length > 0 ? "1px solid #38bdf8" : "1px solid rgba(255, 255, 255, 0.08)",
            borderRadius: "12px",
            padding: "16px",
            display: "flex",
            alignItems: "center",
            gap: "14px",
            cursor: "pointer",
            transition: "all 0.2s ease"
          }}
        >
          <div
            style={{
              background: "rgba(56, 189, 248, 0.12)",
              width: "42px",
              height: "42px",
              borderRadius: "10px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            {selectedIds.length > 0 && selectedIds.length === filteredItems.length ? (
              <CheckSquare size={20} color="#38bdf8" />
            ) : (
              <Square size={20} color="#38bdf8" />
            )}
          </div>
          <div>
            <div style={{ color: "#94a3b8", fontSize: "0.78rem" }}>
              {selectedIds.length > 0 ? `${selectedIds.length} Selected` : "Total Deleted"}
            </div>
            <div style={{ color: "#fff", fontSize: "1.3rem", fontWeight: "700" }}>
              {trashItems.length} Items
            </div>
          </div>
        </div>

        {/* Card 2: Restore All / Selected */}
        <div
          onClick={handleRestoreAll}
          style={{
            background: "rgba(15, 23, 42, 0.6)",
            border: "1px solid rgba(52, 211, 153, 0.3)",
            borderRadius: "12px",
            padding: "16px",
            display: "flex",
            alignItems: "center",
            gap: "14px",
            cursor: trashItems.length > 0 ? "pointer" : "not-allowed",
            opacity: trashItems.length > 0 ? 1 : 0.6
          }}
        >
          <div
            style={{
              background: "rgba(52, 211, 153, 0.12)",
              width: "42px",
              height: "42px",
              borderRadius: "10px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            <ArchiveRestore size={20} color="#34d399" />
          </div>
          <div>
            <div style={{ color: "#94a3b8", fontSize: "0.78rem" }}>
              {selectedIds.length > 0 ? "Restore Selected" : "Click to Restore All"}
            </div>
            <div style={{ color: "#34d399", fontSize: "1.2rem", fontWeight: "700" }}>
              {actionLoading === "restore-all" ? "Restoring..." : "Instant Restore"}
            </div>
          </div>
        </div>

        {/* Card 3: Empty Trash / Delete Selected */}
        <div
          onClick={handleEmptyTrash}
          style={{
            background: "rgba(15, 23, 42, 0.6)",
            border: "1px solid rgba(239, 68, 68, 0.3)",
            borderRadius: "12px",
            padding: "16px",
            display: "flex",
            alignItems: "center",
            gap: "14px",
            cursor: trashItems.length > 0 ? "pointer" : "not-allowed",
            opacity: trashItems.length > 0 ? 1 : 0.6
          }}
        >
          <div
            style={{
              background: "rgba(239, 68, 68, 0.12)",
              width: "42px",
              height: "42px",
              borderRadius: "10px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            <Trash2 size={20} color="#f87171" />
          </div>
          <div>
            <div style={{ color: "#94a3b8", fontSize: "0.78rem" }}>
              {selectedIds.length > 0 ? "Purge Selected" : "Click to Purge All"}
            </div>
            <div style={{ color: "#f87171", fontSize: "1.2rem", fontWeight: "700" }}>
              {actionLoading === "delete-all" ? "Purging..." : "Empty Trash"}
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

      {/* Main Table Container */}
      <div
        style={{
          background: "#0f172a",
          border: "1px solid rgba(255, 255, 255, 0.08)",
          borderRadius: "14px",
          display: "flex",
          flexDirection: "column",
          flex: 1,
          minHeight: 0,
          overflow: "hidden"
        }}
      >
        {/* Search Toolbar */}
        <div
          style={{
            padding: "14px 20px",
            borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            flexShrink: 0
          }}
        >
          <div style={{ position: "relative", width: "320px" }}>
            <Search
              size={15}
              style={{
                position: "absolute",
                left: "12px",
                top: "50%",
                transform: "translateY(-50%)",
                color: "#64748b"
              }}
            />
            <input
              type="text"
              placeholder="Search in trash..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: "100%",
                background: "rgba(255, 255, 255, 0.04)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
                borderRadius: "8px",
                padding: "8px 12px 8px 36px",
                color: "#fff",
                fontSize: "0.85rem",
                outline: "none"
              }}
            />
          </div>
          <span style={{ color: "#64748b", fontSize: "0.8rem" }}>
            {filteredItems.length} of {trashItems.length} items
          </span>
        </div>

        {/* Scrollable Viewport */}
        <div style={{ flex: 1, overflowY: "auto" }}>
          {loading ? (
            <p style={{ color: "#94a3b8", textAlign: "center", padding: "40px" }}>
              Loading trash items...
            </p>
          ) : filteredItems.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 20px" }}>
              <Inbox size={42} style={{ color: "#475569", marginBottom: "12px" }} />
              <h4 style={{ color: "#cbd5e1", margin: "0 0 6px 0" }}>Trash is Empty</h4>
              <p style={{ color: "#64748b", margin: 0, fontSize: "0.85rem" }}>
                Deleted credentials and vault items will appear here for recovery.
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
                  <th style={{ padding: "12px 16px", width: "40px" }}>
                    <input
                      type="checkbox"
                      checked={selectedIds.length === filteredItems.length && filteredItems.length > 0}
                      onChange={toggleSelectAll}
                      style={{ cursor: "pointer" }}
                    />
                  </th>
                  <th style={{ padding: "12px 16px" }}>Credential Title</th>
                  <th style={{ padding: "12px 16px" }}>Account / Username</th>
                  <th style={{ padding: "12px 16px" }}>Associated Website</th>
                  <th style={{ padding: "12px 20px", textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item) => {
                  const isChecked = selectedIds.includes(item.id);
                  return (
                    <tr
                      key={item.id}
                      style={{
                        borderBottom: "1px solid rgba(255, 255, 255, 0.04)",
                        background: isChecked ? "rgba(56, 189, 248, 0.05)" : "transparent",
                        color: "#f8fafc"
                      }}
                    >
                      <td style={{ padding: "14px 16px" }}>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleSelect(item.id)}
                          style={{ cursor: "pointer" }}
                        />
                      </td>

                      <td style={{ padding: "14px 16px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <div
                            style={{
                              width: "34px",
                              height: "34px",
                              borderRadius: "8px",
                              background: "rgba(59, 130, 246, 0.12)",
                              border: "1px solid rgba(59, 130, 246, 0.25)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontWeight: "700",
                              color: "#60a5fa",
                              fontSize: "0.85rem"
                            }}
                          >
                            {(item.title || "V").charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div style={{ fontWeight: "600", color: "#f1f5f9" }}>{item.title}</div>
                            {item.notes && (
                              <div
                                style={{
                                  fontSize: "0.75rem",
                                  color: "#64748b",
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "4px",
                                  marginTop: "2px"
                                }}
                              >
                                <FileText size={11} />
                                <span>{item.notes}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      <td style={{ padding: "14px 16px", color: "#cbd5e1", fontSize: "0.85rem" }}>
                        <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                          <User size={14} color="#64748b" />
                          {item.username || "—"}
                        </span>
                      </td>

                      <td style={{ padding: "14px 16px", color: "#94a3b8", fontSize: "0.85rem" }}>
                        <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                          <Globe size={14} color="#64748b" />
                          {item.websiteUrl ? (
                            <span>{item.websiteUrl.replace(/^https?:\/\//, "")}</span>
                          ) : (
                            <span style={{ color: "#64748b" }}>—</span>
                          )}
                        </span>
                      </td>

                      <td style={{ padding: "14px 20px", textAlign: "right" }}>
                        <div
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "8px"
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => handleRestore(item.id)}
                            disabled={actionLoading === `restore-${item.id}`}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "5px",
                              background: "rgba(52, 211, 153, 0.12)",
                              color: "#34d399",
                              border: "1px solid rgba(52, 211, 153, 0.3)",
                              borderRadius: "6px",
                              padding: "6px 12px",
                              fontSize: "0.78rem",
                              fontWeight: "600",
                              cursor: "pointer"
                            }}
                          >
                            <RotateCcw size={13} />
                            <span>{actionLoading === `restore-${item.id}` ? "Restoring..." : "Restore"}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handlePermanentDelete(item.id)}
                            disabled={actionLoading === `delete-${item.id}`}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "5px",
                              background: "rgba(239, 68, 68, 0.12)",
                              color: "#f87171",
                              border: "1px solid rgba(239, 68, 68, 0.3)",
                              borderRadius: "6px",
                              padding: "6px 12px",
                              fontSize: "0.78rem",
                              fontWeight: "600",
                              cursor: "pointer"
                            }}
                          >
                            <Trash2 size={13} />
                            <span>{actionLoading === `delete-${item.id}` ? "Deleting..." : "Delete Forever"}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
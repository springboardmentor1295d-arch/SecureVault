import React, { useEffect, useState } from "react";
import {
  Share2,
  Users,
  Eye,
  EyeOff,
  Copy,
  Check,
  Plus,
  X,
  Edit2
} from "lucide-react";
import {
  getSharedWithMe,
  getSharedByMe,
  shareCredential,
  revokeShare,
  updateSharePermission
} from "../services/shareService";
import { listCredentials, updateCredential } from "../services/credentialService";

export default function Sharing() {
  const [activeTab, setActiveTab] = useState("withMe"); // "withMe" | "byMe"
  const [sharedWithMeList, setSharedWithMeList] = useState([]);
  const [sharedByMeList, setSharedByMeList] = useState([]);
  const [myCredentials, setMyCredentials] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  // Edit Modal States
  const [editingItem, setEditingItem] = useState(null);
  const [editFormData, setEditFormData] = useState({
    title: "",
    username: "",
    password: "",
    websiteUrl: "",
    notes: ""
  });
  const [isSubmittingEdit, setIsSubmittingEdit] = useState(false);

  const [revealedPasswords, setRevealedPasswords] = useState({});
  const [copiedId, setCopiedId] = useState(null);

  const [shareData, setShareData] = useState({
    credentialId: "",
    sharedWithEmail: "",
    permissionType: "READ"
  });

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");
      const [withMe, byMe, myVault] = await Promise.all([
        getSharedWithMe(),
        getSharedByMe(),
        listCredentials()
      ]);
      setSharedWithMeList(withMe || []);
      setSharedByMeList(byMe || []);
      setMyCredentials(myVault || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleShareSubmit = async (e) => {
    e.preventDefault();
    const credId = Number(shareData.credentialId);
    if (!credId || isNaN(credId)) {
      alert("Please select a valid credential");
      return;
    }

    try {
      await shareCredential({
        credentialId: credId,
        sharedWithEmail: shareData.sharedWithEmail.trim(),
        permissionType: shareData.permissionType
      });
      setIsShareModalOpen(false);
      setShareData({
        credentialId: "",
        sharedWithEmail: "",
        permissionType: "READ"
      });
      alert("Credential shared successfully!");
      await loadData();
    } catch (err) {
      alert(err.message || "Failed to share credential");
    }
  };

  // Open Edit Modal with prefilled values
  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setEditFormData({
      title: item.title || "",
      username: item.username || "",
      password: item.password || "",
      websiteUrl: item.websiteUrl || "",
      notes: item.notes || ""
    });
  };

  // Submit Edited Credential
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editingItem) return;

    try {
      setIsSubmittingEdit(true);
      const targetId = editingItem.credentialId || editingItem.id;
      await updateCredential(targetId, editFormData);
      alert("Shared credential updated successfully!");
      setEditingItem(null);
      await loadData();
    } catch (err) {
      alert(err.message || "Failed to update credential");
    } finally {
      setIsSubmittingEdit(false);
    }
  };

  // Change Share Permission (READ <-> EDIT) directly from table
  const handlePermissionChange = async (shareId, newPermission) => {
    try {
      await updateSharePermission(shareId, newPermission);
      setSharedByMeList((prev) =>
        prev.map((item) =>
          item.id === shareId
            ? { ...item, permissionType: newPermission, permission: newPermission }
            : item
        )
      );
    } catch (err) {
      alert(err.message || "Failed to change permission");
      await loadData();
    }
  };

  const handleRevoke = async (shareId) => {
    if (!window.confirm("Revoke sharing access for this user?")) return;
    try {
      await revokeShare(shareId);
      await loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const toggleReveal = (id) => {
    setRevealedPasswords((prev) => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div style={{ maxWidth: "1280px", margin: "0 auto", paddingBottom: "40px" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <div>
          <h2 style={{ fontSize: "1.75rem", fontWeight: "700", color: "#fff", margin: 0 }}>Secure Sharing Center</h2>
          <p style={{ color: "#94a3b8", fontSize: "0.9rem", margin: "4px 0 0 0" }}>
            Share credentials with teammates or view items shared with you.
          </p>
        </div>
        <button
          onClick={() => setIsShareModalOpen(true)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            background: "linear-gradient(135deg, #3b82f6, #2563eb)",
            color: "#fff",
            border: "none",
            borderRadius: "10px",
            padding: "10px 18px",
            fontWeight: "600",
            cursor: "pointer",
            boxShadow: "0 4px 14px rgba(37, 99, 235, 0.4)"
          }}
        >
          <Share2 size={18} />
          <span>Share Credential</span>
        </button>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
        <button
          onClick={() => setActiveTab("withMe")}
          style={{
            background: activeTab === "withMe" ? "#3b82f6" : "rgba(15, 23, 42, 0.8)",
            color: activeTab === "withMe" ? "#fff" : "#94a3b8",
            border: "1px solid rgba(255, 255, 255, 0.08)",
            borderRadius: "8px",
            padding: "8px 18px",
            fontWeight: "600",
            cursor: "pointer"
          }}
        >
          Shared With Me ({sharedWithMeList.length})
        </button>
        <button
          onClick={() => setActiveTab("byMe")}
          style={{
            background: activeTab === "byMe" ? "#3b82f6" : "rgba(15, 23, 42, 0.8)",
            color: activeTab === "byMe" ? "#fff" : "#94a3b8",
            border: "1px solid rgba(255, 255, 255, 0.08)",
            borderRadius: "8px",
            padding: "8px 18px",
            fontWeight: "600",
            cursor: "pointer"
          }}
        >
          Shared By Me ({sharedByMeList.length})
        </button>
      </div>

      {loading && <p style={{ color: "#94a3b8", textAlign: "center", padding: "40px" }}>Loading shared items...</p>}
      {error && <p style={{ color: "#f87171", marginBottom: "20px" }}>{error}</p>}

      {/* TAB 1: Shared With Me */}
      {!loading && activeTab === "withMe" && (
        <div>
          {sharedWithMeList.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 20px", background: "rgba(15, 23, 42, 0.5)", border: "1px dashed rgba(255, 255, 255, 0.1)", borderRadius: "16px" }}>
              <Users size={44} style={{ color: "#475569", marginBottom: "12px" }} />
              <h3 style={{ color: "#cbd5e1", margin: "0 0 6px 0" }}>No Items Shared With You</h3>
              <p style={{ color: "#64748b", margin: 0, fontSize: "0.9rem" }}>When someone shares a credential with your email, it will appear here.</p>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "20px" }}>
              {sharedWithMeList.map((item) => {
                const canEdit = item.permissionType === "EDIT" || item.permission === "EDIT";
                return (
                  <div
                    key={item.id}
                    style={{
                      background: "linear-gradient(180deg, rgba(22, 30, 49, 0.85) 0%, rgba(13, 20, 36, 0.95) 100%)",
                      border: "1px solid rgba(255, 255, 255, 0.08)",
                      borderRadius: "16px",
                      padding: "20px",
                      boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.3)"
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
                      <div>
                        <h3 style={{ margin: "0 0 4px 0", color: "#f8fafc", fontSize: "1.15rem" }}>{item.title}</h3>
                        <span
                          style={{
                            fontSize: "0.72rem",
                            color: canEdit ? "#34d399" : "#60a5fa",
                            background: canEdit ? "rgba(52, 211, 153, 0.15)" : "rgba(59, 130, 246, 0.15)",
                            padding: "2px 8px",
                            borderRadius: "6px",
                            fontWeight: "600"
                          }}
                        >
                          PERMISSION: {item.permissionType || item.permission || "READ"}
                        </span>
                      </div>

                      {/* EDIT BUTTON */}
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(item)}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "5px",
                            background: "rgba(59, 130, 246, 0.15)",
                            color: "#60a5fa",
                            border: "1px solid rgba(59, 130, 246, 0.3)",
                            padding: "5px 10px",
                            borderRadius: "6px",
                            fontSize: "0.75rem",
                            fontWeight: "600",
                            cursor: "pointer"
                          }}
                        >
                          <Edit2 size={13} />
                          <span>Edit</span>
                        </button>
                      )}
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "14px" }}>
                      <div style={{ background: "rgba(0, 0, 0, 0.25)", padding: "8px 12px", borderRadius: "8px" }}>
                        <span style={{ fontSize: "0.75rem", color: "#64748b", display: "block" }}>Username</span>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <span style={{ color: "#e2e8f0", fontSize: "0.9rem" }}>{item.username}</span>
                          <button
                            type="button"
                            onClick={() => handleCopy(item.username, `sw-u-${item.id}`)}
                            style={{ background: "none", border: "none", color: copiedId === `sw-u-${item.id}` ? "#34d399" : "#64748b", cursor: "pointer" }}
                          >
                            {copiedId === `sw-u-${item.id}` ? <Check size={14} /> : <Copy size={14} />}
                          </button>
                        </div>
                      </div>

                      <div style={{ background: "rgba(0, 0, 0, 0.25)", padding: "8px 12px", borderRadius: "8px" }}>
                        <span style={{ fontSize: "0.75rem", color: "#64748b", display: "block" }}>Password</span>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <span style={{ color: "#e2e8f0", fontFamily: "monospace" }}>
                            {revealedPasswords[item.id] ? item.password : "••••••••••••"}
                          </span>
                          <div style={{ display: "flex", gap: "6px" }}>
                            <button
                              type="button"
                              onClick={() => toggleReveal(item.id)}
                              style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer" }}
                            >
                              {revealedPasswords[item.id] ? <EyeOff size={14} /> : <Eye size={14} />}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCopy(item.password, `sw-p-${item.id}`)}
                              style={{ background: "none", border: "none", color: copiedId === `sw-p-${item.id}` ? "#34d399" : "#64748b", cursor: "pointer" }}
                            >
                              {copiedId === `sw-p-${item.id}` ? <Check size={14} /> : <Copy size={14} />}
                            </button>
                          </div>
                        </div>
                      </div>

                      {item.sharedByEmail && (
                        <span style={{ fontSize: "0.78rem", color: "#94a3b8", marginTop: "4px" }}>
                          Shared by: <b style={{ color: "#cbd5e1" }}>{item.sharedByEmail}</b>
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Shared By Me */}
      {!loading && activeTab === "byMe" && (
        <div>
          {sharedByMeList.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 20px", background: "rgba(15, 23, 42, 0.5)", border: "1px dashed rgba(255, 255, 255, 0.1)", borderRadius: "16px" }}>
              <Share2 size={44} style={{ color: "#475569", marginBottom: "12px" }} />
              <h3 style={{ color: "#cbd5e1", margin: "0 0 6px 0" }}>No Shared Credentials</h3>
              <p style={{ color: "#64748b", margin: 0, fontSize: "0.9rem" }}>You haven't shared any of your credentials yet.</p>
            </div>
          ) : (
            <div style={{ background: "#0f172a", border: "1px solid rgba(255, 255, 255, 0.08)", borderRadius: "14px", overflow: "hidden" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                <thead>
                  <tr style={{ background: "rgba(255, 255, 255, 0.03)", borderBottom: "1px solid rgba(255, 255, 255, 0.08)", color: "#94a3b8", fontSize: "0.85rem" }}>
                    <th style={{ padding: "14px 18px" }}>Credential Title</th>
                    <th style={{ padding: "14px 18px" }}>Shared With User</th>
                    <th style={{ padding: "14px 18px" }}>Permission</th>
                    <th style={{ padding: "14px 18px", textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sharedByMeList.map((item) => {
                    const isEdit = item.permissionType === "EDIT" || item.permission === "EDIT";
                    return (
                      <tr key={item.id} style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.04)", color: "#f8fafc" }}>
                        <td style={{ padding: "14px 18px", fontWeight: "600" }}>{item.title}</td>
                        <td style={{ padding: "14px 18px", color: "#94a3b8" }}>{item.sharedWithEmail}</td>
                        <td style={{ padding: "14px 18px" }}>
                          {/* Live Editable Dropdown for Permission */}
                          <select
                            value={item.permissionType || item.permission || "READ"}
                            onChange={(e) => handlePermissionChange(item.id, e.target.value)}
                            style={{
                              background: isEdit ? "rgba(52, 211, 153, 0.15)" : "rgba(59, 130, 246, 0.15)",
                              color: isEdit ? "#34d399" : "#60a5fa",
                              border: isEdit ? "1px solid rgba(52, 211, 153, 0.3)" : "1px solid rgba(59, 130, 246, 0.3)",
                              borderRadius: "6px",
                              padding: "4px 10px",
                              fontSize: "0.75rem",
                              fontWeight: "600",
                              cursor: "pointer",
                              outline: "none"
                            }}
                          >
                            <option value="READ" style={{ background: "#0f172a", color: "#fff" }}>READ</option>
                            <option value="EDIT" style={{ background: "#0f172a", color: "#fff" }}>EDIT</option>
                          </select>
                        </td>
                        <td style={{ padding: "14px 18px", textAlign: "right" }}>
                          <button
                            type="button"
                            onClick={() => handleRevoke(item.id)}
                            style={{ background: "rgba(239, 68, 68, 0.1)", border: "none", color: "#f87171", padding: "6px 12px", borderRadius: "6px", cursor: "pointer", fontSize: "0.8rem", fontWeight: "600" }}
                          >
                            Revoke Access
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Share Modal */}
      {isShareModalOpen && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "20px" }}>
          <div style={{ background: "#0f172a", border: "1px solid rgba(255,255,255,0.12)", borderRadius: "18px", width: "100%", maxWidth: "460px", padding: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" }}>
              <h3 style={{ margin: 0, color: "#fff", fontSize: "1.2rem" }}>Share a Credential</h3>
              <button onClick={() => setIsShareModalOpen(false)} style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer" }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleShareSubmit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div>
                <label style={{ display: "block", color: "#94a3b8", fontSize: "0.82rem", marginBottom: "6px" }}>Select Credential *</label>
                <select
                  required
                  value={shareData.credentialId}
                  onChange={(e) => setShareData({ ...shareData, credentialId: e.target.value })}
                  style={{ width: "100%", background: "#090d16", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", padding: "10px 12px", color: "#fff" }}
                >
                  <option value="">-- Choose Credential --</option>
                  {myCredentials.map((c) => {
                    const credId = c.credentialId ?? c.id;
                    return (
                      <option key={credId} value={credId}>
                        {c.title} ({c.username})
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label style={{ display: "block", color: "#94a3b8", fontSize: "0.82rem", marginBottom: "6px" }}>Recipient User Email *</label>
                <input
                  required
                  type="email"
                  placeholder="recipient@example.com"
                  value={shareData.sharedWithEmail}
                  onChange={(e) => setShareData({ ...shareData, sharedWithEmail: e.target.value })}
                  style={{ width: "100%", background: "#090d16", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", padding: "10px 12px", color: "#fff", boxSizing: "border-box" }}
                />
              </div>

              <div>
                <label style={{ display: "block", color: "#94a3b8", fontSize: "0.82rem", marginBottom: "6px" }}>Permission Level</label>
                <select
                  value={shareData.permissionType}
                  onChange={(e) => setShareData({ ...shareData, permissionType: e.target.value })}
                  style={{ width: "100%", background: "#090d16", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", padding: "10px 12px", color: "#fff" }}
                >
                  <option value="READ">READ (Read & Copy Password)</option>
                  <option value="EDIT">EDIT (Can Update Item)</option>
                </select>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "14px" }}>
                <button type="button" onClick={() => setIsShareModalOpen(false)} style={{ background: "rgba(255,255,255,0.08)", color: "#94a3b8", border: "none", borderRadius: "8px", padding: "10px 16px", cursor: "pointer" }}>
                  Cancel
                </button>
                <button type="submit" style={{ background: "#3b82f6", color: "#fff", border: "none", borderRadius: "8px", padding: "10px 18px", fontWeight: "600", cursor: "pointer" }}>
                  Grant Access
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {editingItem && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1100, padding: "20px" }}>
          <div style={{ background: "#0f172a", border: "1px solid rgba(255,255,255,0.12)", borderRadius: "18px", width: "100%", maxWidth: "480px", padding: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" }}>
              <div>
                <h3 style={{ margin: 0, color: "#fff", fontSize: "1.2rem" }}>Edit Shared Credential</h3>
                <span style={{ fontSize: "0.75rem", color: "#94a3b8" }}>{editingItem.title}</span>
              </div>
              <button onClick={() => setEditingItem(null)} style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer" }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div>
                <label style={{ display: "block", color: "#94a3b8", fontSize: "0.82rem", marginBottom: "6px" }}>Title *</label>
                <input
                  required
                  type="text"
                  value={editFormData.title}
                  onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                  style={{ width: "100%", background: "#090d16", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", padding: "10px 12px", color: "#fff", boxSizing: "border-box" }}
                />
              </div>

              <div>
                <label style={{ display: "block", color: "#94a3b8", fontSize: "0.82rem", marginBottom: "6px" }}>Username *</label>
                <input
                  required
                  type="text"
                  value={editFormData.username}
                  onChange={(e) => setEditFormData({ ...editFormData, username: e.target.value })}
                  style={{ width: "100%", background: "#090d16", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", padding: "10px 12px", color: "#fff", boxSizing: "border-box" }}
                />
              </div>

              <div>
                <label style={{ display: "block", color: "#94a3b8", fontSize: "0.82rem", marginBottom: "6px" }}>Password *</label>
                <input
                  required
                  type="text"
                  value={editFormData.password}
                  onChange={(e) => setEditFormData({ ...editFormData, password: e.target.value })}
                  style={{ width: "100%", background: "#090d16", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", padding: "10px 12px", color: "#fff", boxSizing: "border-box" }}
                />
              </div>

              <div>
                <label style={{ display: "block", color: "#94a3b8", fontSize: "0.82rem", marginBottom: "6px" }}>Website URL</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={editFormData.websiteUrl}
                  onChange={(e) => setEditFormData({ ...editFormData, websiteUrl: e.target.value })}
                  style={{ width: "100%", background: "#090d16", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", padding: "10px 12px", color: "#fff", boxSizing: "border-box" }}
                />
              </div>

              <div>
                <label style={{ display: "block", color: "#94a3b8", fontSize: "0.82rem", marginBottom: "6px" }}>Notes</label>
                <textarea
                  rows={3}
                  value={editFormData.notes}
                  onChange={(e) => setEditFormData({ ...editFormData, notes: e.target.value })}
                  style={{ width: "100%", background: "#090d16", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", padding: "10px 12px", color: "#fff", boxSizing: "border-box", resize: "vertical" }}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "14px" }}>
                <button type="button" onClick={() => setEditingItem(null)} style={{ background: "rgba(255,255,255,0.08)", color: "#94a3b8", border: "none", borderRadius: "8px", padding: "10px 16px", cursor: "pointer" }}>
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingEdit}
                  style={{
                    background: "#3b82f6",
                    color: "#fff",
                    border: "none",
                    borderRadius: "8px",
                    padding: "10px 18px",
                    fontWeight: "600",
                    cursor: isSubmittingEdit ? "not-allowed" : "pointer",
                    opacity: isSubmittingEdit ? 0.7 : 1
                  }}
                >
                  {isSubmittingEdit ? "Updating..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
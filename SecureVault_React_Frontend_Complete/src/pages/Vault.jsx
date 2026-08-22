import React, { useEffect, useState } from "react";
import { 
  Plus, 
  Search, 
  Eye, 
  EyeOff, 
  Copy, 
  Edit3, 
  Trash2, 
  ExternalLink, 
  ShieldAlert,
  KeyRound,
  X,
  Globe,
  User,
  Lock,
  Check,
  Star
} from "lucide-react";
import {
  listCredentials,
  createCredential,
  updateCredential,
  deleteCredential,
  toggleFavorite
} from "../services/credentialService";
import PasswordGenerator from "../components/PasswordGenerator";

const CATEGORIES = [
  "ALL",
  "FAVORITES",
  "PERSONAL",
  "WORK",
  "DEVELOPMENT",
  "SOCIAL",
  "BANKING",
  "ENTERTAINMENT",
  "OTHER"
];

export default function Vault() {
  const [credentials, setCredentials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showGen, setShowGen] = useState(false);
  const [revealedPasswords, setRevealedPasswords] = useState({});
  const [copiedId, setCopiedId] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    username: "",
    password: "",
    websiteUrl: "",
    notes: "",
    category: "PERSONAL"
  });

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await listCredentials();
      setCredentials(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenCreate = () => {
    setEditingId(null);
    setFormData({
      title: "",
      username: "",
      password: "",
      websiteUrl: "",
      notes: "",
      category: selectedCategory === "ALL" || selectedCategory === "FAVORITES" ? "PERSONAL" : selectedCategory
    });
    setShowGen(false);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    const id = item.credentialId || item.id;
    setEditingId(id);
    setFormData({
      title: item.title || "",
      username: item.username || "",
      password: item.password || "",
      websiteUrl: item.websiteUrl || "",
      notes: item.notes || "",
      category: (item.category || "PERSONAL").toUpperCase()
    });
    setShowGen(false);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateCredential(editingId, formData);
      } else {
        await createCredential(formData);
      }
      setIsModalOpen(false);
      await loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Move this credential to Trash?")) return;
    try {
      await deleteCredential(id);
      await loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleToggleFavorite = async (id) => {
    try {
      const updatedStatus = await toggleFavorite(id);
      setCredentials((prev) =>
        prev.map((item) => {
          const itemId = item.credentialId || item.id;
          if (itemId === id) {
            return { ...item, favorite: updatedStatus, isFavorite: updatedStatus };
          }
          return item;
        })
      );
    } catch (err) {
      alert("Failed to toggle favorite: " + err.message);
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

  const filteredCredentials = credentials.filter((c) => {
    const itemCat = (c.category || "OTHER").toString().toUpperCase();
    const isItemFav = Boolean(c.isFavorite || c.favorite);

    let matchesCategory = true;
    if (selectedCategory === "FAVORITES") {
      matchesCategory = isItemFav;
    } else if (selectedCategory !== "ALL") {
      matchesCategory = itemCat === selectedCategory;
    }

    const matchesSearch =
      (c.title || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.username || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.websiteUrl || "").toLowerCase().includes(searchTerm.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <div style={{ maxWidth: "1280px", margin: "0 auto", paddingBottom: "40px" }}>
      
      {/* Top Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <div>
          <h2 style={{ fontSize: "1.75rem", fontWeight: "700", color: "#fff", margin: 0 }}>Password Vault</h2>
          <p style={{ color: "#94a3b8", fontSize: "0.9rem", margin: "4px 0 0 0" }}>Store, manage and autofill your encrypted credentials.</p>
        </div>
        <button 
          onClick={handleOpenCreate}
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
            boxShadow: "0 4px 14px rgba(37, 99, 235, 0.4)",
            transition: "all 0.2s ease"
          }}
        >
          <Plus size={18} />
          <span>New Item</span>
        </button>
      </div>

      {/* Filter & Search Bar Container */}
      <div style={{
        background: "rgba(15, 23, 42, 0.75)",
        border: "1px solid rgba(255, 255, 255, 0.08)",
        borderRadius: "14px",
        padding: "16px",
        marginBottom: "28px",
        display: "flex",
        flexDirection: "column",
        gap: "14px"
      }}>
        {/* Search Bar */}
        <div style={{ position: "relative", width: "100%" }}>
          <Search size={18} style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "#64748b" }} />
          <input
            type="text"
            placeholder="Search title, username, website url..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: "100%",
              background: "#090d16",
              border: "1px solid rgba(255, 255, 255, 0.1)",
              borderRadius: "10px",
              padding: "12px 14px 12px 42px",
              color: "#f8fafc",
              fontSize: "0.95rem",
              outline: "none",
              boxSizing: "border-box"
            }}
          />
        </div>

        {/* Category Chips */}
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "5px",
                  background: isActive ? (cat === "FAVORITES" ? "#eab308" : "#3b82f6") : "rgba(30, 41, 59, 0.6)",
                  color: isActive ? (cat === "FAVORITES" ? "#000" : "#ffffff") : "#94a3b8",
                  border: isActive ? (cat === "FAVORITES" ? "1px solid #facc15" : "1px solid #60a5fa") : "1px solid rgba(255, 255, 255, 0.08)",
                  borderRadius: "8px",
                  padding: "6px 14px",
                  fontSize: "0.82rem",
                  fontWeight: isActive ? "700" : "500",
                  cursor: "pointer",
                  transition: "all 0.15s ease"
                }}
              >
                {cat === "FAVORITES" && <Star size={13} fill={isActive ? "#000" : "#94a3b8"} />}
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Loading & Error */}
      {loading && <p style={{ color: "#94a3b8", textAlign: "center", padding: "40px" }}>Loading credentials...</p>}
      {error && (
        <div style={{ background: "rgba(239, 68, 68, 0.15)", border: "1px solid rgba(239, 68, 68, 0.3)", padding: "12px 16px", borderRadius: "10px", color: "#f87171", marginBottom: "20px", display: "flex", alignItems: "center", gap: "10px" }}>
          <ShieldAlert size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredCredentials.length === 0 && (
        <div style={{
          textAlign: "center",
          padding: "60px 20px",
          background: "rgba(15, 23, 42, 0.5)",
          border: "1px dashed rgba(255, 255, 255, 0.1)",
          borderRadius: "16px"
        }}>
          <KeyRound size={44} style={{ color: "#475569", marginBottom: "12px" }} />
          <h3 style={{ color: "#cbd5e1", margin: "0 0 6px 0" }}>No Credentials Found</h3>
          <p style={{ color: "#64748b", margin: 0, fontSize: "0.9rem" }}>No items matching "{selectedCategory}".</p>
        </div>
      )}

      {/* Card Grid */}
      {!loading && filteredCredentials.length > 0 && (
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
          gap: "20px"
        }}>
          {filteredCredentials.map((item) => {
            const itemId = item.credentialId || item.id;
            const isFav = Boolean(item.isFavorite || item.favorite);

            return (
              <div
                key={itemId}
                style={{
                  background: "linear-gradient(180deg, rgba(22, 30, 49, 0.85) 0%, rgba(13, 20, 36, 0.95) 100%)",
                  border: isFav ? "1px solid rgba(234, 179, 8, 0.35)" : "1px solid rgba(255, 255, 255, 0.08)",
                  borderRadius: "16px",
                  padding: "20px",
                  boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.3)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  transition: "transform 0.2s ease, border-color 0.2s ease"
                }}
              >
                {/* Card Header */}
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "14px" }}>
                    <div>
                      <h3 style={{ margin: "0 0 4px 0", color: "#f8fafc", fontSize: "1.15rem", fontWeight: "700" }}>{item.title}</h3>
                      <span style={{
                        display: "inline-block",
                        background: "rgba(59, 130, 246, 0.15)",
                        color: "#60a5fa",
                        border: "1px solid rgba(59, 130, 246, 0.3)",
                        fontSize: "0.72rem",
                        fontWeight: "600",
                        padding: "2px 8px",
                        borderRadius: "6px",
                        textTransform: "uppercase",
                        letterSpacing: "0.5px"
                      }}>
                        {(item.category || "OTHER").toUpperCase()}
                      </span>
                    </div>

                    <div style={{ display: "flex", gap: "6px" }}>
                      {/* Favorite Star Button */}
                      <button
                        type="button"
                        onClick={() => handleToggleFavorite(itemId)}
                        style={{
                          background: isFav ? "rgba(234, 179, 8, 0.15)" : "rgba(255, 255, 255, 0.06)",
                          border: isFav ? "1px solid rgba(234, 179, 8, 0.4)" : "none",
                          color: isFav ? "#eab308" : "#94a3b8",
                          borderRadius: "8px",
                          padding: "7px",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center"
                        }}
                        title={isFav ? "Unstar" : "Star as Favorite"}
                      >
                        <Star size={15} fill={isFav ? "#eab308" : "none"} />
                      </button>

                      {/* Edit Button */}
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(item)}
                        style={{
                          background: "rgba(255, 255, 255, 0.06)",
                          border: "none",
                          color: "#94a3b8",
                          borderRadius: "8px",
                          padding: "7px",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center"
                        }}
                        title="Edit"
                      >
                        <Edit3 size={15} />
                      </button>

                      {/* Delete Button */}
                      <button
                        type="button"
                        onClick={() => handleDelete(itemId)}
                        style={{
                          background: "rgba(239, 68, 68, 0.1)",
                          border: "none",
                          color: "#f87171",
                          borderRadius: "8px",
                          padding: "7px",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center"
                        }}
                        title="Move to Trash"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  {/* Card Fields */}
                  <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "16px" }}>
                    
                    {/* Username Field */}
                    <div style={{ background: "rgba(0, 0, 0, 0.25)", padding: "8px 12px", borderRadius: "8px", border: "1px solid rgba(255, 255, 255, 0.04)" }}>
                      <span style={{ fontSize: "0.75rem", color: "#64748b", display: "block", marginBottom: "2px" }}>Username / Email</span>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ color: "#e2e8f0", fontSize: "0.9rem", fontWeight: "500" }}>{item.username}</span>
                        <button
                          type="button"
                          onClick={() => handleCopy(item.username, `u-${itemId}`)}
                          style={{ background: "none", border: "none", color: copiedId === `u-${itemId}` ? "#34d399" : "#64748b", cursor: "pointer", padding: "2px" }}
                          title="Copy Username"
                        >
                          {copiedId === `u-${itemId}` ? <Check size={14} /> : <Copy size={14} />}
                        </button>
                      </div>
                    </div>

                    {/* Password Field */}
                    <div style={{ background: "rgba(0, 0, 0, 0.25)", padding: "8px 12px", borderRadius: "8px", border: "1px solid rgba(255, 255, 255, 0.04)" }}>
                      <span style={{ fontSize: "0.75rem", color: "#64748b", display: "block", marginBottom: "2px" }}>Password</span>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ color: "#e2e8f0", fontSize: "0.9rem", fontFamily: "monospace", letterSpacing: revealedPasswords[itemId] ? "normal" : "2px" }}>
                          {revealedPasswords[itemId] ? item.password : "••••••••••••"}
                        </span>
                        <div style={{ display: "flex", gap: "6px" }}>
                          <button
                            type="button"
                            onClick={() => toggleReveal(itemId)}
                            style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", padding: "2px" }}
                            title={revealedPasswords[itemId] ? "Hide" : "Reveal"}
                          >
                            {revealedPasswords[itemId] ? <EyeOff size={14} /> : <Eye size={14} />}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopy(item.password, `p-${itemId}`)}
                            style={{ background: "none", border: "none", color: copiedId === `p-${itemId}` ? "#34d399" : "#64748b", cursor: "pointer", padding: "2px" }}
                            title="Copy Password"
                          >
                            {copiedId === `p-${itemId}` ? <Check size={14} /> : <Copy size={14} />}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Website Field */}
                    {item.websiteUrl && (
                      <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.82rem", marginTop: "4px" }}>
                        <Globe size={13} style={{ color: "#64748b" }} />
                        <a
                          href={item.websiteUrl.startsWith("http") ? item.websiteUrl : `https://${item.websiteUrl}`}
                          target="_blank"
                          rel="noreferrer"
                          style={{ color: "#60a5fa", textDecoration: "none", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                        >
                          {item.websiteUrl.replace(/^https?:\/\//, "")}
                        </a>
                      </div>
                    )}

                    {/* Notes Field */}
                    {item.notes && (
                      <div style={{ fontSize: "0.8rem", color: "#94a3b8", marginTop: "4px", background: "rgba(255, 255, 255, 0.02)", padding: "6px 10px", borderRadius: "6px" }}>
                        <span style={{ color: "#64748b", fontWeight: "500" }}>Note: </span>
                        {item.notes}
                      </div>
                    )}

                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Modal Backdrop */}
      {isModalOpen && (
        <div style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0, 0, 0, 0.75)",
          backdropFilter: "blur(6px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1000,
          padding: "20px"
        }}>
          <div style={{
            background: "#0f172a",
            border: "1px solid rgba(255, 255, 255, 0.12)",
            borderRadius: "18px",
            width: "100%",
            maxWidth: "480px",
            padding: "24px",
            boxShadow: "0 20px 40px rgba(0, 0, 0, 0.6)"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <h3 style={{ margin: 0, color: "#fff", fontSize: "1.25rem" }}>
                {editingId ? "Edit Credential" : "Create New Credential"}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer" }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              
              <div>
                <label style={{ display: "block", color: "#94a3b8", fontSize: "0.82rem", marginBottom: "6px" }}>Title *</label>
                <input
                  required
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. GitHub Account"
                  style={{
                    width: "100%",
                    background: "#090d16",
                    border: "1px solid rgba(255, 255, 255, 0.1)",
                    borderRadius: "8px",
                    padding: "10px 12px",
                    color: "#fff",
                    boxSizing: "border-box"
                  }}
                />
              </div>

              <div>
                <label style={{ display: "block", color: "#94a3b8", fontSize: "0.82rem", marginBottom: "6px" }}>Category *</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  style={{
                    width: "100%",
                    background: "#090d16",
                    border: "1px solid rgba(255, 255, 255, 0.1)",
                    borderRadius: "8px",
                    padding: "10px 12px",
                    color: "#fff",
                    boxSizing: "border-box"
                  }}
                >
                  <option value="PERSONAL">Personal</option>
                  <option value="WORK">Work</option>
                  <option value="DEVELOPMENT">Development</option>
                  <option value="SOCIAL">Social</option>
                  <option value="BANKING">Banking</option>
                  <option value="ENTERTAINMENT">Entertainment</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div>
                <label style={{ display: "block", color: "#94a3b8", fontSize: "0.82rem", marginBottom: "6px" }}>Username / Email *</label>
                <input
                  required
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  placeholder="e.g. user@gmail.com"
                  style={{
                    width: "100%",
                    background: "#090d16",
                    border: "1px solid rgba(255, 255, 255, 0.1)",
                    borderRadius: "8px",
                    padding: "10px 12px",
                    color: "#fff",
                    boxSizing: "border-box"
                  }}
                />
              </div>

              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                  <label style={{ color: "#94a3b8", fontSize: "0.82rem" }}>Password *</label>
                  <button
                    type="button"
                    onClick={() => setShowGen(!showGen)}
                    style={{ background: "none", border: "none", color: "#60a5fa", fontSize: "0.78rem", cursor: "pointer", fontWeight: "600" }}
                  >
                    {showGen ? "Close Generator" : "Generate Password"}
                  </button>
                </div>
                <input
                  required
                  type="text"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Enter or generate password"
                  style={{
                    width: "100%",
                    background: "#090d16",
                    border: "1px solid rgba(255, 255, 255, 0.1)",
                    borderRadius: "8px",
                    padding: "10px 12px",
                    color: "#fff",
                    boxSizing: "border-box"
                  }}
                />
              </div>

              {showGen && (
                <div style={{ background: "#060911", border: "1px solid rgba(255, 255, 255, 0.08)", padding: "12px", borderRadius: "10px" }}>
                  <PasswordGenerator
                    onUse={(generated) => {
                      setFormData({ ...formData, password: generated });
                      setShowGen(false);
                    }}
                  />
                </div>
              )}

              <div>
                <label style={{ display: "block", color: "#94a3b8", fontSize: "0.82rem", marginBottom: "6px" }}>Website URL</label>
                <input
                  type="text"
                  value={formData.websiteUrl}
                  onChange={(e) => setFormData({ ...formData, websiteUrl: e.target.value })}
                  placeholder="https://example.com"
                  style={{
                    width: "100%",
                    background: "#090d16",
                    border: "1px solid rgba(255, 255, 255, 0.1)",
                    borderRadius: "8px",
                    padding: "10px 12px",
                    color: "#fff",
                    boxSizing: "border-box"
                  }}
                />
              </div>

              <div>
                <label style={{ display: "block", color: "#94a3b8", fontSize: "0.82rem", marginBottom: "6px" }}>Notes</label>
                <textarea
                  rows="3"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Optional pin codes or recovery notes..."
                  style={{
                    width: "100%",
                    background: "#090d16",
                    border: "1px solid rgba(255, 255, 255, 0.1)",
                    borderRadius: "8px",
                    padding: "10px 12px",
                    color: "#fff",
                    boxSizing: "border-box"
                  }}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "16px" }}>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  style={{
                    background: "rgba(255, 255, 255, 0.08)",
                    color: "#94a3b8",
                    border: "none",
                    borderRadius: "8px",
                    padding: "10px 18px",
                    cursor: "pointer"
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    background: "#3b82f6",
                    color: "#fff",
                    border: "none",
                    borderRadius: "8px",
                    padding: "10px 20px",
                    fontWeight: "600",
                    cursor: "pointer"
                  }}
                >
                  {editingId ? "Save Changes" : "Create Item"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
}
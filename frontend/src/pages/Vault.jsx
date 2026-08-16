import { useEffect, useState } from "react";
import { Plus, Search, SlidersHorizontal } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { fetchVault } from "../store/slices/vaultSlice";
import { deleteCredential } from "../api/vaultApi";
import CredentialCard from "../components/vault/CredentialCard";
import CredentialForm from "../components/vault/CredentialForm";
import Loading from "../components/common/Loading";
import EmptyState from "../components/common/EmptyState";
import CredentialDetails from "../components/vault/CredentialDetails";

const categories = [
  "ALL",
  "PERSONAL",
  "WORK",
  "DEVELOPMENT",
  "SOCIAL",
  "BANKING",
  "ENTERTAINMENT",
  "OTHER",
];

export default function Vault() {
  const dispatch = useDispatch();

  const { items, loading, error, totalPages, page, pageSize } = useSelector(
    (state) => state.vault,
  );

  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("ALL");

  const [sortBy, setSortBy] = useState("title");
  const [direction, setDirection] = useState("asc");
  const [searchField, setSearchField] = useState("all");

  const [showForm, setShowForm] = useState(false);
  const [editingCredential, setEditingCredential] = useState(null);

  const [showDetails, setShowDetails] = useState(false);
  const [selectedCredential, setSelectedCredential] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(
        fetchVault({
          page: 0,
          size: pageSize,
          sortBy,
          direction,
          ...(category !== "ALL" ? { category } : {}),
          ...(keyword.trim()
          ? searchField === "all"
            ? { search: keyword.trim() }
            : { [searchField]: keyword.trim() }
          : {}),
        }),
      );
    }, 250);

    return () => clearTimeout(timer);
  }, [dispatch, keyword, searchField, category, pageSize, sortBy, direction]);

  const loadVault = () => {
    dispatch(
      fetchVault({
        page,
        size: pageSize,
        sortBy,
        direction,
        ...(category !== "ALL" ? { category } : {}),
        ...(keyword.trim()
          ? searchField === "all"
            ? { search: keyword.trim() }
            : { [searchField]: keyword.trim() }
          : {}),
      }),
    );
  };

  const handleAdd = () => {
    setEditingCredential(null);
    setShowForm(true);
  };

  const handleEdit = (credential) => {
    setEditingCredential(credential);
    setShowForm(true);
  };

  const handleDelete = async (credential) => {
    if (!window.confirm(`Delete "${credential.title || "this credential"}"?`)) {
      return;
    }

    try {
      await deleteCredential(credential.id);
      loadVault();
    } catch (err) {
      window.alert(
        err.response?.data?.message || "Unable to delete credential.",
      );
    }
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingCredential(null);
    loadVault();
  };

  const handleView = (credential) => {
    setSelectedCredential(credential);
    setShowDetails(true);
  };

  const handlePreviousPage = () => {
    if (page <= 0) return;

    dispatch(
      fetchVault({
        page: page - 1,
        size: pageSize,
        sortBy,
        direction,
        ...(category !== "ALL" ? { category } : {}),
        ...(keyword.trim()
          ? searchField === "all"
            ? { search: keyword.trim() }
            : { [searchField]: keyword.trim() }
          : {}),
      }),
    );
  };

  const handleNextPage = () => {
    if (page >= totalPages - 1) return;

    dispatch(
      fetchVault({
        page: page + 1,
        size: pageSize,
        sortBy,
        direction,
        ...(category !== "ALL" ? { category } : {}),
        ...(keyword.trim()
          ? searchField === "all"
            ? { search: keyword.trim() }
            : { [searchField]: keyword.trim() }
          : {}),
      }),
    );
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-cyan-400">Password vault</p>

          <h1 className="mt-1 text-3xl font-bold text-white">My Credentials</h1>

          <p className="mt-2 text-sm text-slate-500">
            Search, filter and manage your stored credentials.
          </p>
        </div>

        <button className="primary-btn" onClick={handleAdd}>
          <Plus size={18} />
          Add credential
        </button>
      </div>

      <div className="surface p-4">
        <div className="grid gap-3 lg:grid-cols-[1fr_170px_220px_200px_180px]">
          <label className="relative">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
              size={18}
            />

            <input
              className="input pl-11"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Search credentials..."
            />
          </label>

          <label className="relative">
            <select
              className="input appearance-none"
              value={searchField}
              onChange={(e) => setSearchField(e.target.value)}
            >
              <option value="all">Search all fields</option>
              <option value="title">Title</option>
              <option value="username">Username</option>
              <option value="website">Website</option>
            </select>
          </label>

          <label className="relative">
            <SlidersHorizontal
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
              size={17}
            />

            <select
              className="input appearance-none pl-11"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item === "ALL" ? "All categories" : item}
                </option>
              ))}
            </select>
          </label>

          <label className="relative">
            <select
              className="input appearance-none pr-10"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="title">Sort by Title</option>
              <option value="username">Sort by Username</option>
              <option value="website">Sort by Website</option>
              <option value="category">Sort by Category</option>
            </select>

            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500">
              ▼
            </span>
          </label>

          <label className="relative">
            <select
              className="input appearance-none pr-10"
              value={direction}
              onChange={(e) => setDirection(e.target.value)}
            >
              <option value="asc">Ascending ↑</option>
              <option value="desc">Descending ↓</option>
            </select>

            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500">
              ▼
            </span>
          </label>
        </div>
      </div>

      {loading && <Loading label="Loading credentials..." />}

      {!loading && error && (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-300">
          {error}
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <EmptyState
          title="No credentials found"
          description="Add your first credential to start using your secure vault."
        />
      )}

      {!loading && !error && items.length > 0 && (
        <>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {items.map((credential) => (
              <CredentialCard
                key={credential.id}
                credential={credential}
                onView={handleView}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-4">
              <button
                className="secondary-btn"
                onClick={handlePreviousPage}
                disabled={page === 0 || loading}
              >
                Previous
              </button>

              <span className="text-sm text-slate-500">
                Page {page + 1} of {totalPages}
              </span>

              <button
                className="secondary-btn"
                onClick={handleNextPage}
                disabled={page >= totalPages - 1 || loading}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {showForm && (
        <CredentialForm
          credential={editingCredential}
          onSuccess={handleFormSuccess}
          onClose={() => {
            setShowForm(false);
            setEditingCredential(null);
          }}
        />
      )}

      {showDetails && selectedCredential && (
        <CredentialDetails
          credential={selectedCredential}
          onClose={() => {
            setShowDetails(false);
            setSelectedCredential(null);
          }}
        />
      )}
    </div>
  );
}

import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  SlidersHorizontal,
  ArrowUpDown,
} from "lucide-react";

import { useDispatch, useSelector } from "react-redux";

import { fetchVault } from "../store/slices/vaultSlice";

import {
  deleteCredential,
  toggleFavorite,
} from "../api/vaultApi";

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

/*
 * Fields supported by the backend pagination /
 * sorting implementation.
 */
const sortOptions = [
  {
    value: "title",
    label: "Title",
  },
  {
    value: "username",
    label: "Username",
  },
  {
    value: "website",
    label: "Website",
  },
  {
    value: "category",
    label: "Category",
  },
  {
    value: "id",
    label: "Created / ID",
  },
];

export default function Vault() {
  const dispatch = useDispatch();

  const {
    items,
    loading,
    error,
    totalPages,
    page,
    pageSize,
  } = useSelector(
    (state) => state.vault
  );

  // =========================================================
  // FILTER STATE
  // =========================================================

  const [keyword, setKeyword] =
    useState("");

  const [category, setCategory] =
    useState("ALL");

  const [sortBy, setSortBy] =
    useState("title");

  const [direction, setDirection] =
    useState("asc");

  // =========================================================
  // UI STATE
  // =========================================================

  const [showForm, setShowForm] =
    useState(false);

  const [
    editingCredential,
    setEditingCredential,
  ] = useState(null);

  const [showDetails, setShowDetails] =
    useState(false);

  const [
    selectedCredential,
    setSelectedCredential,
  ] = useState(null);

  const [
    favoriteLoadingId,
    setFavoriteLoadingId,
  ] = useState(null);

  // =========================================================
  // LOAD VAULT
  // =========================================================

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(
        fetchVault({
          page: 0,
          size: pageSize,

          ...(category !== "ALL"
            ? { category }
            : {}),

          ...(keyword.trim()
            ? {
                title:
                  keyword.trim(),
              }
            : {}),

          sortBy,
          direction,
        })
      );
    }, 250);

    return () =>
      clearTimeout(timer);
  }, [
    dispatch,
    keyword,
    category,
    sortBy,
    direction,
    pageSize,
  ]);

  // =========================================================
  // RELOAD CURRENT PAGE
  // =========================================================

  const loadVault = () => {
    dispatch(
      fetchVault({
        page,
        size: pageSize,

        ...(category !== "ALL"
          ? { category }
          : {}),

        ...(keyword.trim()
          ? {
              title:
                keyword.trim(),
            }
          : {}),

        sortBy,
        direction,
      })
    );
  };

  // =========================================================
  // ADD
  // =========================================================

  const handleAdd = () => {
    setEditingCredential(null);
    setShowForm(true);
  };

  // =========================================================
  // EDIT
  // =========================================================

  const handleEdit = (
    credential
  ) => {
    setEditingCredential(
      credential
    );

    setShowForm(true);
  };

  // =========================================================
  // DELETE
  // =========================================================

  const handleDelete = async (
    credential
  ) => {
    if (
      !window.confirm(
        `Delete "${
          credential.title ||
          "this credential"
        }"?`
      )
    ) {
      return;
    }

    try {
      await deleteCredential(
        credential.id
      );

      loadVault();
    } catch (err) {
      window.alert(
        err.response?.data
          ?.message ||
          "Unable to delete credential."
      );
    }
  };

  // =========================================================
  // FAVORITE
  // =========================================================

  const handleFavorite = async (
    credential
  ) => {
    if (
      favoriteLoadingId ===
      credential.id
    ) {
      return;
    }

    setFavoriteLoadingId(
      credential.id
    );

    try {
      await toggleFavorite(
        credential.id
      );

      loadVault();
    } catch (err) {
      window.alert(
        err.response?.data
          ?.message ||
          "Unable to update favorite status."
      );
    } finally {
      setFavoriteLoadingId(
        null
      );
    }
  };

  // =========================================================
  // FORM SUCCESS
  // =========================================================

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingCredential(null);

    loadVault();
  };

  // =========================================================
  // VIEW
  // =========================================================

  const handleView = (
    credential
  ) => {
    setSelectedCredential(
      credential
    );

    setShowDetails(true);
  };

  // =========================================================
  // PREVIOUS PAGE
  // =========================================================

  const handlePreviousPage = () => {
    if (page <= 0) {
      return;
    }

    dispatch(
      fetchVault({
        page: page - 1,
        size: pageSize,

        ...(category !== "ALL"
          ? { category }
          : {}),

        ...(keyword.trim()
          ? {
              title:
                keyword.trim(),
            }
          : {}),

        sortBy,
        direction,
      })
    );
  };

  // =========================================================
  // NEXT PAGE
  // =========================================================

  const handleNextPage = () => {
    if (
      page >=
      totalPages - 1
    ) {
      return;
    }

    dispatch(
      fetchVault({
        page: page + 1,
        size: pageSize,

        ...(category !== "ALL"
          ? { category }
          : {}),

        ...(keyword.trim()
          ? {
              title:
                keyword.trim(),
            }
          : {}),

        sortBy,
        direction,
      })
    );
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">

      {/* =====================================================
          HEADER
      ====================================================== */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">

        <div>

          <p className="text-sm font-medium text-cyan-400">
            Password vault
          </p>

          <h1 className="mt-1 text-3xl font-bold text-white">
            My Credentials
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Search, filter and manage your stored credentials.
          </p>

        </div>

        <button
          className="primary-btn"
          onClick={handleAdd}
        >
          <Plus size={18} />
          Add credential
        </button>

      </div>

      {/* =====================================================
          SEARCH + CATEGORY + SORT
      ====================================================== */}

      <div className="surface p-4">

        <div className="grid gap-3 lg:grid-cols-[1fr_220px_190px_160px]">

          {/* SEARCH */}

          <label className="relative">

            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
              size={18}
            />

            <input
              className="input pl-11"
              value={keyword}
              onChange={(e) =>
                setKeyword(
                  e.target.value
                )
              }
              placeholder="Search credentials..."
            />

          </label>

          {/* CATEGORY */}

          <label className="relative">

            <SlidersHorizontal
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
              size={17}
            />

            <select
              className="input appearance-none pl-11"
              value={category}
              onChange={(e) =>
                setCategory(
                  e.target.value
                )
              }
            >

              {categories.map(
                (item) => (
                  <option
                    key={item}
                    value={item}
                  >
                    {item === "ALL"
                      ? "All categories"
                      : item}
                  </option>
                )
              )}

            </select>

          </label>

          {/* SORT BY */}

          <label className="relative">

            <ArrowUpDown
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
              size={17}
            />

            <select
              className="input appearance-none pl-11"
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value
                )
              }
            >

              {sortOptions.map(
                (option) => (
                  <option
                    key={
                      option.value
                    }
                    value={
                      option.value
                    }
                  >
                    Sort by{" "}
                    {option.label}
                  </option>
                )
              )}

            </select>

          </label>

          {/* SORT DIRECTION */}

          <select
            className="input"
            value={direction}
            onChange={(e) =>
              setDirection(
                e.target.value
              )
            }
          >

            <option value="asc">
              A → Z
            </option>

            <option value="desc">
              Z → A
            </option>

          </select>

        </div>

      </div>

      {/* =====================================================
          LOADING
      ====================================================== */}

      {loading && (
        <Loading
          label="Loading credentials..."
        />
      )}

      {/* =====================================================
          ERROR
      ====================================================== */}

      {!loading &&
        error && (

          <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-300">
            {error}
          </div>

        )}

      {/* =====================================================
          EMPTY
      ====================================================== */}

      {!loading &&
        !error &&
        items.length === 0 && (

          <EmptyState
            title="No credentials found"
            description="Add your first credential to start using your secure vault."
          />

        )}

      {/* =====================================================
          CREDENTIALS
      ====================================================== */}

      {!loading &&
        !error &&
        items.length > 0 && (

          <>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">

              {items.map(
                (credential) => (

                  <CredentialCard
                    key={
                      credential.id
                    }
                    credential={
                      credential
                    }
                    onView={
                      handleView
                    }
                    onEdit={
                      handleEdit
                    }
                    onDelete={
                      handleDelete
                    }
                    onFavorite={
                      handleFavorite
                    }
                    favoriteLoading={
                      favoriteLoadingId ===
                      credential.id
                    }
                  />

                )
              )}

            </div>

            {/* =================================================
                PAGINATION
            ================================================== */}

            {totalPages > 1 && (

              <div className="flex items-center justify-center gap-4">

                <button
                  className="secondary-btn"
                  onClick={
                    handlePreviousPage
                  }
                  disabled={
                    page === 0 ||
                    loading
                  }
                >
                  Previous
                </button>

                <span className="text-sm text-slate-500">
                  Page{" "}
                  {page + 1}{" "}
                  of{" "}
                  {totalPages}
                </span>

                <button
                  className="secondary-btn"
                  onClick={
                    handleNextPage
                  }
                  disabled={
                    page >=
                      totalPages - 1 ||
                    loading
                  }
                >
                  Next
                </button>

              </div>

            )}

          </>

        )}

      {/* =====================================================
          CREDENTIAL FORM
      ====================================================== */}

      {showForm && (

        <CredentialForm
          credential={
            editingCredential
          }
          onSuccess={
            handleFormSuccess
          }
          onClose={() => {
            setShowForm(false);
            setEditingCredential(
              null
            );
          }}
        />

      )}

      {/* =====================================================
          CREDENTIAL DETAILS
      ====================================================== */}

      {showDetails &&
        selectedCredential && (

          <CredentialDetails
            credential={
              selectedCredential
            }
            onClose={() => {
              setShowDetails(false);
              setSelectedCredential(
                null
              );
            }}
          />

        )}

    </div>
  );
}
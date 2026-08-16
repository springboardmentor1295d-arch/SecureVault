import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { getVault, searchCredentials } from "../../api/vaultApi";

function unwrap(response) {
  return response.data?.data ?? response.data;
}

function normalizeList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.content)) return payload.content;
  if (Array.isArray(payload?.items)) return payload.items;
  return [];
}

function sortItems(items, sortBy = "title", direction = "asc") {
  const multiplier = direction === "desc" ? -1 : 1;
  return [...items].sort((a, b) => {
    const av = String(a?.[sortBy] ?? "").toLowerCase();
    const bv = String(b?.[sortBy] ?? "").toLowerCase();
    return av.localeCompare(bv) * multiplier;
  });
}

export const fetchVault = createAsyncThunk(
  "vault/fetchVault",
  async (params = {}, { rejectWithValue }) => {
    try {
      const { search, page = 0, size = 10, category, sortBy, direction, ...filters } = params;

      // /api/vault/search performs the backend OR-search across the supported
      // credential fields. Field-specific searches use the paginated endpoint.
      if (search?.trim()) {
        const response = await searchCredentials(search.trim());
        let items = normalizeList(unwrap(response));

        if (category) {
          items = items.filter((item) => item?.category === category);
        }

        items = sortItems(items, sortBy, direction);

        const totalElements = items.length;
        const start = page * size;

        return {
          content: items.slice(start, start + size),
          currentPage: page,
          totalPages: Math.ceil(totalElements / size),
          totalElements,
          pageSize: size,
        };
      }

      const response = await getVault({
        page,
        size,
        sortBy,
        direction,
        ...(category ? { category } : {}),
        ...filters,
      });

      return unwrap(response);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to load vault credentials."
      );
    }
  }
);

const vaultSlice = createSlice({
  name: "vault",
  initialState: {
    items: [],
    page: 0,
    totalPages: 0,
    totalElements: 0,
    pageSize: 10,
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchVault.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchVault.fulfilled, (state, action) => {
        state.loading = false;
        const payload = action.payload || {};
        state.items = payload.content || payload.items || (Array.isArray(payload) ? payload : []);
        state.page = payload.currentPage ?? payload.number ?? 0;
        state.totalPages = payload.totalPages ?? 0;
        state.totalElements = payload.totalElements ?? state.items.length;
        state.pageSize = payload.pageSize ?? state.pageSize;
      })
      .addCase(fetchVault.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Unable to load vault.";
      });
  },
});

export default vaultSlice.reducer;

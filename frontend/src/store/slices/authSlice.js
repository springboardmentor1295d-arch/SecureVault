import { createSlice } from "@reduxjs/toolkit";

const storedUser = localStorage.getItem("securevault_user");

let parsedUser = null;
try {
  parsedUser = storedUser ? JSON.parse(storedUser) : null;
} catch {
  localStorage.removeItem("securevault_user");
}

const initialState = {
  token: localStorage.getItem("securevault_token"),
  user: parsedUser,
  isAuthenticated: Boolean(localStorage.getItem("securevault_token"))
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setAuth(state, action) {
      const { token, user = null } = action.payload;
      state.token = token;
      state.user = user;
      state.isAuthenticated = Boolean(token);

      if (token) localStorage.setItem("securevault_token", token);
      if (user) localStorage.setItem("securevault_user", JSON.stringify(user));
    },
    setUser(state, action) {
      state.user = action.payload;
      localStorage.setItem("securevault_user", JSON.stringify(action.payload));
    },
    logout(state) {
      state.token = null;
      state.user = null;
      state.isAuthenticated = false;
      localStorage.removeItem("securevault_token");
      localStorage.removeItem("securevault_user");
    }
  }
});

export const { setAuth, setUser, logout } = authSlice.actions;
export default authSlice.reducer;

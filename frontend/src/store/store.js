import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import vaultReducer from "./slices/vaultSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    vault: vaultReducer
  }
});

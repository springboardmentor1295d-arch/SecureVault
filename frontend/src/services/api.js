import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:8080/api",

  headers: {
    "Content-Type": "application/json",
  },
});

// Attach JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("securevault_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Centralized response handling
api.interceptors.response.use(
  (response) => response,

  (error) => {
    const status = error.response?.status;

    if (status === 401 || status === 403) {

      // Replace technical error with a user-friendly message
      error.message =
        "Your session has expired. Please log in again to continue.";

      // Also update the response message so pages that use
      // error.response.data.message show the same friendly message.
      if (error.response?.data) {
        error.response.data.message =
          "Your session has expired. Please log in again to continue.";
      } else if (error.response) {
        error.response.data = {
          message:
            "Your session has expired. Please log in again to continue.",
        };
      }

      // Tell the application to show the Session Expired modal
      window.dispatchEvent(
        new Event("securevault-session-expired")
      );
    }

    return Promise.reject(error);
  }
);

export default api;
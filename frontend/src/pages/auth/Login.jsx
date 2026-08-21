import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { useDispatch } from "react-redux";
import { loginUser, getProfile } from "../../api/authApi";
import { setAuth } from "../../store/slices/authSlice";

export default function Login() {
  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Login returns the JWT. Store it immediately so all protected
      // API requests can use the Authorization header.
      const response = await loginUser(form);

      const body = response.data;
      const data = body?.data ?? body;

      if (data?.mfaRequired && data?.challengeId) {
        navigate("/mfa", {
          replace: true,
          state: {
            challengeId: data.challengeId,
            email: form.email,
            from: location.state?.from
          }
        });
        return;
      }

      const token = data?.token || data?.jwt || data?.accessToken;

if (!token) {
  throw new Error("Login response did not contain a JWT token.");
}

// First store JWT so authenticated API requests can work.
dispatch(setAuth({ token, user: null }));

// Fetch authenticated user's profile from backend.
const profileResponse = await getProfile();
const profileUser = profileResponse.data?.data;

if (!profileUser) {
  throw new Error("Unable to fetch user profile.");
}

// Update Redux with actual logged-in user.
dispatch(setAuth({ token, user: profileUser }));

navigate(
  location.state?.from?.pathname || "/dashboard",
  { replace: true }
);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Login failed. Check your credentials and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to access your secure vault."
    >
      <form onSubmit={submit} className="space-y-5">
        <Field
          label="Email"
          type="email"
          value={form.email}
          onChange={(value) =>
            setForm({
              ...form,
              email: value
            })
          }
          placeholder="you@example.com"
          autoComplete="email"
        />

        <Field
          label="Password"
          type="password"
          value={form.password}
          onChange={(value) =>
            setForm({
              ...form,
              password: value
            })
          }
          placeholder="Enter your password"
          autoComplete="current-password"
        />

        <div className="text-right">
  <Link
    to="/forgot-password"
    className="text-sm font-semibold text-cyan-400 hover:text-cyan-300"
  >
    Forgot Password?
  </Link>
</div>

        {error && (
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        <button
          type="submit"
          className="primary-btn w-full"
          disabled={loading}
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>

        <p className="text-center text-sm text-slate-500">
          New to SecureVault?{" "}
          <Link
            to="/register"
            className="font-semibold text-cyan-400 hover:text-cyan-300"
          >
            Create an account
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}

function Field({
  label,
  type,
  value,
  onChange,
  placeholder,
  autoComplete
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-300">
        {label}
      </span>

      <input
        className="input"
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required
      />
    </label>
  );
}

function AuthShell({
  children,
  title,
  subtitle
}) {
  return (
    <div className="grid min-h-screen place-items-center bg-[radial-gradient(circle_at_top,_#0e7490_0,_#020617_38%)] px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20">
            <ShieldCheck size={28} />
          </div>

          <h1 className="mt-5 text-2xl font-bold tracking-tight text-white">
            SecureVault
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            {subtitle}
          </p>
        </div>

        <div className="surface p-6 sm:p-8">
          <h2 className="text-xl font-semibold text-white">
            {title}
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Your credentials stay behind authenticated access.
          </p>

          <div className="mt-6">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
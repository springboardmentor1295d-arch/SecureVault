import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { verifyMfa, getProfile } from "../../api/authApi";
import { setAuth } from "../../store/slices/authSlice";
import { useDispatch } from "react-redux";

export default function MfaVerify() {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const challengeId = location.state?.challengeId;
  const email = location.state?.email || "your registered email";
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!challengeId) {
    return (
      <AuthShell
        title="MFA verification"
        subtitle="Your verification session is missing."
      >
        <p className="text-sm text-slate-400">Please sign in again.</p>
        <Link to="/login" className="primary-btn mt-5 block w-full text-center">
          Back to login
        </Link>
      </AuthShell>
    );
  }

  const submit = async (event) => {
    event.preventDefault();
    if (!/^\d{6}$/.test(code)) {
      setError("Enter the 6-digit verification code sent to your email.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const response = await verifyMfa({ challengeId, code });
      const data = response.data?.data ?? response.data;

      if (!data?.token) {
        throw new Error("MFA verification did not return a JWT.");
      }

      dispatch(setAuth({ token: data.token }));

      const profileResponse = await getProfile();

      const user = profileResponse.data?.data;

      if (!user) {
        throw new Error("Unable to fetch user profile.");
      }

      dispatch(
        setAuth({
          token: data.token,
          user,
        }),
      );

      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "MFA verification failed.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Verify your sign-in"
      subtitle={`Enter the code sent to ${email}.`}
    >
      <form onSubmit={submit} className="space-y-5">
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-300">
            6-digit code
          </span>
          <input
            className="input text-center text-xl tracking-[0.45em]"
            inputMode="numeric"
            maxLength={6}
            value={code}
            onChange={(e) =>
              setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
            }
            placeholder="000000"
            autoComplete="one-time-code"
            required
          />
        </label>
        {error && (
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}
        <button className="primary-btn w-full" disabled={loading}>
          {loading ? "Verifying..." : "Verify MFA"}
        </button>
        <Link
          to="/login"
          className="block text-center text-sm text-cyan-400 hover:text-cyan-300"
        >
          Back to login
        </Link>
      </form>
    </AuthShell>
  );
}

function AuthShell({ children, title, subtitle }) {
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
          <p className="mt-2 text-sm text-slate-500">{subtitle}</p>
        </div>
        <div className="surface p-6 sm:p-8">
          <h2 className="text-xl font-semibold text-white">{title}</h2>
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  );
}

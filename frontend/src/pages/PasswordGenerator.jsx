import { useState } from "react";
import { Copy, RefreshCw, ShieldCheck } from "lucide-react";
import {
  generatePassword,
  analyzePassword
} from "../api/passwordApi";

export default function PasswordGenerator() {
  const [length, setLength] = useState(20);

  const [includeUppercase, setIncludeUppercase] = useState(true);
  const [includeLowercase, setIncludeLowercase] = useState(true);
  const [includeNumbers, setIncludeNumbers] = useState(true);
  const [includeSymbols, setIncludeSymbols] = useState(true);

  const [password, setPassword] = useState("");

  const [strength, setStrength] = useState(null);

  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);

  const [error, setError] = useState("");
  const [analysisError, setAnalysisError] = useState("");

  const generate = async () => {
    if (
      !includeUppercase &&
      !includeLowercase &&
      !includeNumbers &&
      !includeSymbols
    ) {
      setError("Select at least one character type.");
      return;
    }

    setLoading(true);
    setError("");
    setAnalysisError("");
    setStrength(null);

    try {
      const response = await generatePassword({
        length,
        includeUppercase,
        includeLowercase,
        includeNumbers,
        includeSymbols
      });

      const data = response.data?.data ?? response.data;

      const generatedPassword =
        data?.password ||
        data?.generatedPassword ||
        "";

      setPassword(generatedPassword);

      if (generatedPassword) {
        await checkStrength(generatedPassword);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to generate password."
      );
    } finally {
      setLoading(false);
    }
  };

  const checkStrength = async (value) => {
    setAnalyzing(true);
    setAnalysisError("");

    try {
      const response = await analyzePassword({
        password: value
      });

      const data = response.data?.data ?? response.data;

      setStrength(data);
    } catch (err) {
      setAnalysisError(
        err.response?.data?.message ||
          "Unable to analyze password strength."
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const copy = async () => {
    if (!password) return;

    try {
      await navigator.clipboard.writeText(password);
    } catch {
      setError("Unable to copy password.");
    }
  };

  const strengthLabel =
    strength?.strength ||
    strength?.label ||
    "Not analyzed";

  const strengthScore =
    strength?.score ?? null;

  const suggestions =
    Array.isArray(strength?.suggestions)
      ? strength.suggestions
      : [];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <p className="text-sm font-medium text-cyan-400">
          Password intelligence
        </p>

        <h1 className="mt-1 text-3xl font-bold text-white">
          Password Generator
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Generate strong passwords and analyze their security strength.
        </p>
      </div>

      <div className="surface p-6 sm:p-8">
        {/* Password Length */}
        <label className="block">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-300">
              Password length
            </span>

            <span className="font-semibold text-cyan-400">
              {length}
            </span>
          </div>

          <input
            className="mt-4 w-full accent-cyan-400"
            type="range"
            min="8"
            max="64"
            value={length}
            onChange={(e) => {
              setLength(Number(e.target.value));
              setStrength(null);
            }}
          />
        </label>

        {/* Character Options */}
        <div className="mt-7 grid gap-3 sm:grid-cols-2">
          <Toggle
            label="Uppercase letters"
            value={includeUppercase}
            setValue={setIncludeUppercase}
          />

          <Toggle
            label="Lowercase letters"
            value={includeLowercase}
            setValue={setIncludeLowercase}
          />

          <Toggle
            label="Numbers"
            value={includeNumbers}
            setValue={setIncludeNumbers}
          />

          <Toggle
  label="Special characters"
  value={includeSymbols}
  setValue={setIncludeSymbols}
/>
        </div>

        {/* Generated Password */}
        <div className="mt-7 rounded-2xl border border-slate-800 bg-slate-950 p-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              className="input font-mono tracking-wide"
              readOnly
              value={password}
              placeholder="Generated password will appear here"
            />

            <button
              className="secondary-btn"
              onClick={copy}
              disabled={!password}
            >
              <Copy size={17} />
              Copy
            </button>
          </div>
        </div>

        {/* Strength */}
        {password && (
          <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-950 p-5">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-500/10 text-cyan-400">
                <ShieldCheck size={20} />
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  Password strength
                </p>

                <p className="font-semibold text-white">
                  {analyzing
                    ? "Analyzing..."
                    : strengthLabel}
                </p>
              </div>
            </div>

            {strengthScore !== null && (
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">
                    Security score
                  </span>

                  <span className="font-semibold text-cyan-400">
                    {strengthScore}
                  </span>
                </div>

                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-cyan-400 transition-all"
                    style={{
                      width: `${Math.min(
                        Math.max(Number(strengthScore) * 10, 0),
                        100
                      )}%`
                    }}
                  />
                </div>
              </div>
            )}

            {suggestions.length > 0 && (
              <div className="mt-4">
                <p className="text-xs font-medium text-slate-500">
                  Suggestions
                </p>

                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-400">
                  {suggestions.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {strength?.feedback && (
              <div className="mt-4">
                <p className="text-xs font-medium text-slate-500">
                  Feedback
                </p>

                {Array.isArray(strength.feedback) ? (
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-400">
                    {strength.feedback.map(
                      (item, index) => (
                        <li key={index}>{item}</li>
                      )
                    )}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-slate-400">
                    {strength.feedback}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Errors */}
        {error && (
          <p className="mt-4 text-sm text-red-300">
            {error}
          </p>
        )}

        {analysisError && (
          <p className="mt-4 text-sm text-amber-300">
            {analysisError}
          </p>
        )}

        {/* Generate */}
        <button
          className="primary-btn mt-6 w-full"
          onClick={generate}
          disabled={loading || analyzing}
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />

          {loading
            ? "Generating..."
            : "Generate secure password"}
        </button>
      </div>
    </div>
  );
}

function Toggle({ label, value, setValue }) {
  return (
    <label className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-4">
      <span className="text-sm text-slate-300">
        {label}
      </span>

      <input
        type="checkbox"
        checked={value}
        onChange={(e) => setValue(e.target.checked)}
        className="h-4 w-4 accent-cyan-400"
      />
    </label>
  );
}
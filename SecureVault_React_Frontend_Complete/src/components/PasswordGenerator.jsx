import React, { useMemo, useState } from "react";

function generate(length, opts) {
  let chars = "";

  if (opts.upper) chars += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  if (opts.lower) chars += "abcdefghijklmnopqrstuvwxyz";
  if (opts.number) chars += "0123456789";
  if (opts.symbol) chars += "!@#$%^&*()-_=+[]{}";

  if (!chars) return "";

  const values = new Uint32Array(length);
  crypto.getRandomValues(values);

  return Array.from(values, (n) => chars[n % chars.length]).join("");
}

function score(password) {
  if (!password) {
    return {
      label: "No password",
      pct: 0,
    };
  }

  let s = 0;

  if (password.length >= 12) s++;
  if (password.length >= 16) s++;
  if (/[a-z]/.test(password)) s++;
  if (/[A-Z]/.test(password)) s++;
  if (/[0-9]/.test(password)) s++;
  if (/[^A-Za-z0-9]/.test(password)) s++;

  if (s >= 6) return { label: "Very Strong", pct: 100 };
  if (s >= 5) return { label: "Strong", pct: 82 };
  if (s >= 4) return { label: "Good", pct: 65 };
  if (s >= 2) return { label: "Weak", pct: 35 };

  return { label: "Very Weak", pct: 15 };
}

export default function PasswordGenerator({ onUse }) {
  const [length, setLength] = useState(16);

  const [opts, setOpts] = useState({
    upper: true,
    lower: true,
    number: true,
    symbol: true,
  });

  const [password, setPassword] = useState("");

  const strength = useMemo(() => score(password), [password]);

  const make = (e) => {
    e.preventDefault();
    setPassword(generate(length, opts));
  };

  const handleUse = (e) => {
    e.preventDefault();
    if (onUse) {
      onUse(password);
    }
  };

  return (
    <div className="generator-card">
      <div className="generator-preview">
        <span>{password || "Click Generate to create a secure password"}</span>

        {password && (
          <button
            type="button"
            className="ghost"
            onClick={(e) => {
              e.preventDefault();
              navigator.clipboard?.writeText(password);
            }}
          >
            Copy
          </button>
        )}
      </div>

      <div className="generator-grid">
        <label>
          Length <b>{length}</b>
          <input
            type="range"
            min="8"
            max="40"
            value={length}
            onChange={(e) => setLength(Number(e.target.value))}
          />
        </label>

        <div className="checks">
          {Object.entries({
            upper: "Uppercase",
            lower: "Lowercase",
            number: "Numbers",
            symbol: "Symbols",
          }).map(([key, value]) => (
            <label key={key}>
              <input
                type="checkbox"
                checked={opts[key]}
                onChange={(e) =>
                  setOpts({
                    ...opts,
                    [key]: e.target.checked,
                  })
                }
              />
              {value}
            </label>
          ))}
        </div>
      </div>

      <div className="strength">
        <div className="strength-head">
          <b>Password strength</b>
          <span>{strength.label}</span>
        </div>

        <div className="meter">
          <i
            style={{
              width: `${strength.pct}%`,
            }}
          />
        </div>
      </div>

      <div className="row gap">
        <button type="button" className="primary" onClick={make}>
          Generate Password
        </button>

        {password && onUse && (
          <button type="button" className="secondary" onClick={handleUse}>
            Use Password
          </button>
        )}
      </div>
    </div>
  );
}
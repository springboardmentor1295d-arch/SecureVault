import React from "react";
import { LogIn, ShieldAlert } from "lucide-react";

export default function SessionExpiredModal({ onLogin }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-ink-950/50 px-4">
      <div className="w-full max-w-md rounded-2xl bg-surface p-6 shadow-popover">

        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
          <ShieldAlert className="h-6 w-6" />
        </div>

        <h2 className="text-xl font-semibold text-ink-950">
          Session Expired
        </h2>

        <p className="mt-2 text-sm leading-6 text-ink-500">
          Your SecureVault session has expired for security.
          Please log in again to continue.
        </p>

        <button
          onClick={onLogin}
          className="btn-primary mt-6 flex w-full items-center justify-center gap-2"
        >
          <LogIn className="h-4 w-4" />
          Log in again
        </button>

      </div>
    </div>
  );
}
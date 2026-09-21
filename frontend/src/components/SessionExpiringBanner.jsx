import React, { useEffect, useState } from "react";
import { Clock3, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function SessionExpiringBanner() {
  const navigate = useNavigate();

  const [visible, setVisible] = useState(false);

  useEffect(() => {
    function handleExpiring() {
      setVisible(true);
    }

    function handleRestored() {
      setVisible(false);
    }

    window.addEventListener(
      "securevault-session-expiring",
      handleExpiring
    );

    window.addEventListener(
      "securevault-session-restored",
      handleRestored
    );

    return () => {
      window.removeEventListener(
        "securevault-session-expiring",
        handleExpiring
      );

      window.removeEventListener(
        "securevault-session-restored",
        handleRestored
      );
    };
  }, []);

  if (!visible) {
    return null;
  }

  function handleLoginAgain() {
    setVisible(false);
    navigate("/login");
  }

  return (
    <div className="fixed bottom-5 right-5 z-[90] w-[min(420px,calc(100vw-2rem))]">
      <div className="rounded-xl border border-amber-200 bg-white p-4 shadow-lg">
        <div className="flex items-start gap-3">

          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
            <Clock3 className="h-5 w-5" />
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-semibold text-ink-900">
              Session expiring soon
            </h3>

            <p className="mt-1 text-sm text-ink-500">
              Your session will expire soon.
              Please save your work and log in again
              to continue securely.
            </p>

            <div className="mt-3 flex gap-2">
              <button
                onClick={handleLoginAgain}
                className="btn-primary text-xs"
              >
                Log in again
              </button>

              <button
                onClick={() => setVisible(false)}
                className="btn-secondary text-xs"
              >
                Continue working
              </button>
            </div>
          </div>

          <button
            onClick={() => setVisible(false)}
            className="text-ink-400 hover:text-ink-700"
            aria-label="Dismiss warning"
          >
            <X className="h-4 w-4" />
          </button>

        </div>
      </div>
    </div>
  );
}
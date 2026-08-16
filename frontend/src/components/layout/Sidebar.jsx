import { ShieldCheck, X } from "lucide-react";
import { NavLink } from "react-router-dom";

export default function Sidebar({ items, open, collapsed, onClose }) {
  return (
    <>
      {open && (
        <button
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={[
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-800 bg-slate-950 transition-transform duration-200",
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
          collapsed ? "lg:w-20" : "lg:w-72"
        ].join(" ")}
      >
        <div className="flex h-20 items-center justify-between border-b border-slate-800 px-5">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cyan-500 text-slate-950">
              <ShieldCheck size={22} />
            </div>
            {!collapsed && (
              <div>
                <div className="font-bold tracking-tight text-white">SecureVault</div>
                <div className="text-xs text-slate-500">Credential Security</div>
              </div>
            )}
          </div>
          <button className="text-slate-400 lg:hidden" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          {items.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              onClick={onClose}
              className={({ isActive }) =>
                [
                  "flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition",
                  isActive
                    ? "bg-cyan-500/10 text-cyan-400"
                    : "text-slate-400 hover:bg-slate-900 hover:text-slate-100",
                  collapsed ? "lg:justify-center" : ""
                ].join(" ")
              }
              title={collapsed ? label : undefined}
            >
              <Icon size={19} className="shrink-0" />
              {!collapsed && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        {!collapsed && (
          <div className="border-t border-slate-800 p-4">
            <div className="rounded-xl bg-slate-900 p-4 text-xs text-slate-500">
              Your credentials are protected by the SecureVault backend.
            </div>
          </div>
        )}
      </aside>
    </>
  );
}

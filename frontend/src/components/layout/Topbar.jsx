import { Bell, LogOut, Menu, PanelLeftClose, PanelLeftOpen } from "lucide-react";

export default function Topbar({ user, onMenu, onToggleSidebar, onLogout, collapsed }) {
  const displayName = user?.name || user?.email || "User";

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/90 backdrop-blur">
      <div className="flex h-20 items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <button
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-900 hover:text-white lg:hidden"
            onClick={onMenu}
            aria-label="Open navigation"
          >
            <Menu size={21} />
          </button>
          <button
            className="hidden rounded-lg p-2 text-slate-400 hover:bg-slate-900 hover:text-white lg:block"
            onClick={onToggleSidebar}
            aria-label="Toggle sidebar"
          >
            {collapsed ? <PanelLeftOpen size={21} /> : <PanelLeftClose size={21} />}
          </button>
          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-white">Secure workspace</p>
            <p className="text-xs text-slate-500">Protect what matters</p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <button className="relative rounded-xl p-2.5 text-slate-400 hover:bg-slate-900 hover:text-white">
            <Bell size={19} />
            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-cyan-400" />
          </button>

          <div className="hidden h-8 w-px bg-slate-800 sm:block" />

          <div className="hidden text-right sm:block">
            <p className="text-sm font-medium text-slate-200">{displayName}</p>
            <p className="text-xs text-slate-500">{user?.email || "Authenticated user"}</p>
          </div>

          <button
            onClick={onLogout}
            className="rounded-xl p-2.5 text-slate-400 hover:bg-red-500/10 hover:text-red-400"
            title="Logout"
          >
            <LogOut size={19} />
          </button>
        </div>
      </div>
    </header>
  );
}

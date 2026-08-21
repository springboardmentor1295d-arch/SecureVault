import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Activity,
  BarChart3,
  ClipboardList,
  KeyRound,
  LayoutDashboard,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  ShieldCheck,
  Share2,
  Trash2,
  Vault,
  X
} from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";
import { logout as logoutAction } from "../store/slices/authSlice";

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);

  const handleLogout = () => {
    // JWT authentication is stateless. Clear the client session and
    // redirect to login; do not depend on an unverified logout endpoint.
    dispatch(logoutAction());
    navigate("/login", { replace: true });
  };

  const navItems = [
    { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { label: "Vault", path: "/vault", icon: Vault },
    { label: "Recycle Bin", path: "/recycle-bin", icon: Trash2 },
    { label: "Password Generator", path: "/generator", icon: KeyRound },
    { label: "Sharing", path: "/sharing", icon: Share2 },
    { label: "Security", path: "/security", icon: ShieldCheck },
    { label: "Audit Logs", path: "/audit-logs", icon: ClipboardList },
    { label: "Reports", path: "/reports", icon: BarChart3 },
    { label: "Settings", path: "/settings", icon: Settings }
  ];

  return (
    <div className="min-h-screen bg-slate-950">
      <Sidebar
        items={navItems}
        open={sidebarOpen}
        collapsed={collapsed}
        onClose={() => setSidebarOpen(false)}
      />

      <div className={`min-h-screen transition-all ${collapsed ? "lg:pl-20" : "lg:pl-72"}`}>
        <Topbar
          user={user}
          onMenu={() => setSidebarOpen(true)}
          onToggleSidebar={() => setCollapsed((value) => !value)}
          onLogout={handleLogout}
          collapsed={collapsed}
        />
        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutGrid,
  ReceiptText,
  Soup,
  Truck,
  UtensilsCrossed,
  BadgeCheck,
  Sparkles,
  Settings,
  LogOut,
  Utensils,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const menuSectionsByRole = {
  admin: [
    {
      title: "Overview",
      items: [
        { label: "Dashboard", path: "/admin/dashboard", icon: LayoutGrid },
      ],
    },
    {
      title: "Operations",
      items: [
        { label: "Orders", path: "/admin/orders", icon: ReceiptText },
        { label: "Kitchen Display", path: "/kitchen", icon: Soup },
        { label: "Deliveries", path: "/admin/deliveries", icon: Truck },
        {
          label: "Menu Management",
          path: "/admin/products",
          icon: UtensilsCrossed,
        },
      ],
    },
    {
      title: "Management",
      items: [
        {
          label: "Manual Payments",
          path: "/admin/payments/manual",
          icon: BadgeCheck,
        },
        {
          label: "AI Meal Suggester",
          path: "/admin/ai-suggester",
          icon: Sparkles,
        },
      ],
    },
  ],
  chef: [
    {
      title: "Kitchen Shift",
      items: [{ label: "Kitchen Display (KDS)", path: "/kitchen", icon: Soup }],
    },
  ],
  courier: [
    {
      title: "Field Delivery",
      items: [{ label: "Delivery Manifest", path: "/deliveries", icon: Truck }],
    },
  ],
};

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const sections = menuSectionsByRole[user?.role] || [];
  const todayLabel = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  const initials = (user?.name || "ST")
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-screen bg-background font-sans text-on-surface antialiased">
      {/* Fixed Left Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-[248px] bg-surface z-50 flex flex-col border-r border-border">
        {/* Brand Header */}
        <div className="h-[68px] px-4 flex items-center gap-2.5 border-b border-border">
          <div className="w-8 h-8 rounded-lg bg-primary-container text-secondary-fixed-dim flex items-center justify-center shrink-0">
            <Utensils className="w-4 h-4" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[15px] font-semibold text-on-surface truncate leading-tight">
              PrepMaster
            </span>
            <span className="text-[12px] font-medium text-muted-foreground truncate leading-tight">
              MealPrep Operations
            </span>
          </div>
        </div>

        {/* Navigation Sections */}
        <div className="flex-1 overflow-y-auto px-2.5 py-4 flex flex-col gap-5">
          {sections.map((section) => (
            <nav key={section.title} className="flex flex-col gap-1">
              <div className="px-2.5 py-1 text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                {section.title}
              </div>
              {section.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) =>
                      `relative flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] transition-colors ${
                        isActive
                          ? "bg-muted text-primary font-medium before:absolute before:left-0 before:top-1.5 before:bottom-1.5 before:w-1 before:bg-brand-gold before:rounded-r"
                          : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
                      }`
                    }
                  >
                    <Icon className="w-[17px] h-[17px] shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          ))}
        </div>

        {/* Bottom Settings (Admin) & Logout */}
        <div className="p-2.5 border-t border-border flex flex-col gap-1">
          {user?.role === "admin" && (
            <NavLink
              to="/admin/settings"
              className={({ isActive }) =>
                `relative flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] transition-colors ${
                  isActive
                    ? "bg-muted text-primary font-medium before:absolute before:left-0 before:top-1.5 before:bottom-1.5 before:w-1 before:bg-brand-gold before:rounded-r"
                    : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
                }`
              }
            >
              <Settings className="w-[17px] h-[17px] shrink-0" />
              <span>Settings</span>
            </NavLink>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] text-status-cancelled-fg hover:bg-status-cancelled-bg transition-colors w-full text-left"
          >
            <LogOut className="w-[17px] h-[17px] shrink-0" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="pl-[248px]">
        {/* Fixed Top Header Bar */}
        <header className="fixed top-0 left-[248px] right-0 h-[68px] bg-surface/95 backdrop-blur-md border-b border-border z-40 flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <div className="flex flex-col">
              <span className="text-[15px] font-semibold text-on-surface leading-tight">
                PrepMaster Operations
              </span>
              <span className="text-[12px] font-medium text-muted-foreground leading-tight">
                {todayLabel}
              </span>
            </div>
            <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-status-paid-bg text-status-paid-fg text-[12px] font-medium">
              <span className="w-2 h-2 rounded-full bg-success" />
              <span>Store operational</span>
            </div>
          </div>

          {/* Right User Profile */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary-container text-secondary-fixed-dim flex items-center justify-center text-[12px] font-semibold">
              {initials}
            </div>
            <div className="flex flex-col text-left">
              <span className="text-[13px] font-medium text-on-surface leading-tight">
                {user?.name}
              </span>
              <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide leading-tight">
                {user?.role}
              </span>
            </div>
          </div>
        </header>

        {/* Page Outlet */}
        <main className="w-full pt-[68px] min-h-screen bg-background">
          <div className="px-8 py-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

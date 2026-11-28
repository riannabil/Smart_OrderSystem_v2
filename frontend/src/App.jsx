import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import DashboardLayout from "@/layouts/DashboardLayout";
import LoginPage from "@/pages/LoginPage";
import AdminProductsPage from "@/pages/admin/AdminProductsPage";
import CatalogPage from "@/pages/public/CatalogPage";

function AdminDashboardPreview() {
  const { user } = useAuth();

  return (
    <div className="flex flex-col gap-6">
      {/* Greeting Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-secondary text-[12px] font-medium tracking-wider uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
            <span>Central Kitchen · Terminal 01</span>
          </div>
          <h1 className="text-[26px] font-semibold text-on-surface tracking-tight leading-tight">
            Selamat datang, {user?.name}
          </h1>
          <p className="text-[14px] text-muted-foreground">
            Kerangka dashboard siap. Metrik live akan terhubung pada Tahap 7
            (Kontrak 8.2).
          </p>
        </div>
      </section>

      {/* 4 KPI Stat Cards Row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {[
          {
            label: "Revenue today",
            value: "Rp 0",
            note: "Menunggu data Tahap 7",
          },
          { label: "Total orders", value: "0", note: "Regular & Subscription" },
          { label: "Active orders", value: "0", note: "Cooking & Preparing" },
          {
            label: "Pending manual pay",
            value: "0",
            note: "Butuh verifikasi admin",
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="bg-surface rounded-xl border border-border p-4 shadow-sm flex flex-col justify-between gap-3"
          >
            <span className="text-[12px] font-medium text-muted-foreground uppercase tracking-wider">
              {kpi.label}
            </span>
            <div className="flex flex-col gap-1">
              <span className="text-[28px] font-semibold text-on-surface tracking-tight font-`mo`no">
                {kpi.value}
              </span>
              <span className="text-[12px] text-muted-foreground">
                {kpi.note}
              </span>
            </div>
          </div>
        ))}
      </section>

      {/* Dark Operational Snapshot + Status Badge Reference */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-surface rounded-xl border border-border p-6 shadow-sm flex flex-col justify-between gap-4">
          <div>
            <h2 className="text-[18px] font-semibold text-on-surface">
              Standar Status Pill Tim (Design System v1.0)
            </h2>
            <p className="text-[13px] text-muted-foreground mt-0.5">
              Rujukan badge status untuk halaman Order (Silvi), KDS (Rian), dan
              Delivery (Silvi).
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 pt-2">
            <span className="px-2.5 py-0.5 rounded-full text-[12px] font-medium bg-status-pending-bg text-status-pending-fg">
              Pending
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[12px] font-medium bg-status-cooking-bg text-status-cooking-fg">
              Cooking
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[12px] font-medium bg-status-ready-bg text-status-ready-fg">
              Ready
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[12px] font-medium bg-status-delivering-bg text-status-delivering-fg">
              Delivering
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[12px] font-medium bg-status-paid-bg text-status-paid-fg">
              Paid / Delivered
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[12px] font-medium bg-status-cancelled-bg text-status-cancelled-fg">
              Cancelled
            </span>
          </div>
        </div>

        <div className="lg:col-span-5 bg-dark-panel text-on-primary rounded-xl p-6 shadow-md flex flex-col justify-between gap-4 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold text-secondary-fixed uppercase tracking-wider">
                Today at a glance
              </span>
              <h2 className="text-[18px] font-semibold text-white">
                Operational snapshot
              </h2>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-white/10 text-white text-[12px] font-medium flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-status-paid-fg" /> Ready
            </span>
          </div>
          <p className="text-[13px] text-white/70">
            Fondasi autentikasi, role access control, dan design system telah
            aktif. Silakan lanjutkan modul Tahap 2.
          </p>
        </div>
      </section>
    </div>
  );
}

function PlaceholderPage({ title, stage, contract }) {
  return (
    <div className="bg-surface border border-border rounded-xl p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[20px] font-semibold text-on-surface">{title}</h1>
          <p className="text-[13px] text-muted-foreground mt-1">
            Wadah halaman siap. Akan diisi pada <strong>{stage}</strong> (
            {contract}).
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-status-pending-bg text-status-pending-fg text-[12px] font-medium">
          Tahap 1 Shell
        </span>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/catalog" element={<CatalogPage />} />

          <Route
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            {/* Route Khusus Admin */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminDashboardPreview />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/products"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminProductsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/orders"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <PlaceholderPage
                    title="Daftar Order Backoffice"
                    stage="Tahap 3 — Silvi"
                    contract="Kontrak 4.5, 4.6"
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/payments/manual"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <PlaceholderPage
                    title="Verifikasi Pembayaran Manual"
                    stage="Tahap 4 — Silvi"
                    contract="Kontrak 5.3"
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/deliveries"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <PlaceholderPage
                    title="Penugasan Kurir"
                    stage="Tahap 6 — Rian"
                    contract="Kontrak 7.1, 7.3, 1.4"
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/ai-suggester"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <PlaceholderPage
                    title="AI Meal Suggester"
                    stage="Tahap 7 — Rian"
                    contract="Kontrak 8.1"
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/settings"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <PlaceholderPage
                    title="Pengaturan Harga Matang"
                    stage="Tahap 2 — Silvi"
                    contract="Kontrak 3.2, 3.3"
                  />
                </ProtectedRoute>
              }
            />

            {/* Route Khusus Chef */}
            <Route
              path="/kitchen"
              element={
                <ProtectedRoute allowedRoles={["chef", "admin"]}>
                  <PlaceholderPage
                    title="Kitchen Display System (KDS)"
                    stage="Tahap 6 — Rian"
                    contract="Kontrak 6.1, 6.2"
                  />
                </ProtectedRoute>
              }
            />

            {/* Route Khusus Courier */}
            <Route
              path="/deliveries"
              element={
                <ProtectedRoute allowedRoles={["courier", "admin"]}>
                  <PlaceholderPage
                    title="Manifest Pengiriman Kurir"
                    stage="Tahap 6 — Silvi"
                    contract="Kontrak 7.1, 7.2, 7.4"
                  />
                </ProtectedRoute>
              }
            />
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

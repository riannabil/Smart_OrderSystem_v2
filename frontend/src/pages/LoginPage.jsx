import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Utensils } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const defaultRouteByRole = {
  admin: "/admin/dashboard",
  chef: "/kitchen",
  courier: "/deliveries",
};

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);

    try {
      const loggedUser = await login(email, password);
      navigate(defaultRouteByRole[loggedUser.role] || "/admin/dashboard", {
        replace: true,
      });
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message ||
          "Gagal login. Periksa kembali email, password, atau koneksi server.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const quickFill = (staffEmail) => {
    setEmail(staffEmail);
    setPassword("password123");
    setErrorMsg("");
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-4 sm:p-6 bg-background font-sans text-on-surface">
      {/* Centered Login Card */}
      <div className="w-full max-w-[460px] bg-surface rounded-xl border border-border shadow-sm p-8 sm:p-10 flex flex-col">
        {/* Header & Branding */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-11 h-11 rounded-lg bg-primary-container text-white flex items-center justify-center mb-3 shadow-sm">
            <Utensils className="w-5 h-5 text-secondary-fixed-dim" />
          </div>
          <h1 className="text-[18px] font-semibold text-primary tracking-tight">
            PrepMaster V2
          </h1>
          <p className="text-[13px] text-muted-foreground mt-1">
            Portal Operasional Internal Staf
          </p>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="mb-5 px-3.5 py-2.5 rounded-lg bg-status-cancelled-bg border border-error/20 text-[13px] text-status-cancelled-fg font-medium">
            {errorMsg}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Email Input */}
          <div className="flex flex-col gap-1.5">
            <label
              className="text-[12px] font-medium text-on-surface"
              htmlFor="email"
            >
              Email Staf
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@prepmaster.com"
              className="w-full h-10 px-3.5 rounded-md bg-surface border border-border text-on-surface text-[13px] placeholder:text-muted-foreground/60 transition-colors focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          {/* Password Input */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label
                className="text-[12px] font-medium text-on-surface"
                htmlFor="password"
              >
                Password
              </label>
              <span className="text-[12px] font-medium text-secondary">
                Akses Internal
              </span>
            </div>
            <div className="relative flex items-center">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-10 pl-3.5 pr-10 rounded-md bg-surface border border-border text-on-surface text-[13px] placeholder:text-muted-foreground/60 transition-colors focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <button
                type="button"
                aria-label="Toggle password visibility"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-0 top-0 bottom-0 px-3 flex items-center text-muted-foreground hover:text-on-surface transition-colors"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Primary Action Button */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full h-10 mt-2 flex items-center justify-center gap-2 rounded-md bg-primary text-on-primary text-[13px] font-medium tracking-wide transition-all duration-200 hover:bg-primary-dark active:scale-[0.99] shadow-sm disabled:opacity-60"
          >
            <span>{submitting ? "Memverifikasi..." : "Masuk ke Sistem"}</span>
          </button>
        </form>

        {/* Quick Test / Demo Accounts Section */}
        <div className="mt-8 pt-6 border-t border-border flex flex-col items-center">
          <span className="text-[12px] font-medium text-muted-foreground mb-3 text-center">
            Akun Uji Cepat (Dev):
          </span>
          <div className="w-full grid grid-cols-2 gap-2 text-center">
            <button
              type="button"
              onClick={() => quickFill("admin@prepmaster.com")}
              className="h-9 px-3 rounded-md border border-border bg-surface hover:bg-surface-container-low text-[12px] font-medium text-on-surface transition-colors"
            >
              Admin
            </button>
            <button
              type="button"
              onClick={() => quickFill("chef@prepmaster.com")}
              className="h-9 px-3 rounded-md border border-border bg-surface hover:bg-surface-container-low text-[12px] font-medium text-on-surface transition-colors"
            >
              Chef Dapur
            </button>
            <button
              type="button"
              onClick={() => quickFill("courier@prepmaster.com")}
              className="h-9 px-3 rounded-md border border-border bg-surface hover:bg-surface-container-low text-[12px] font-medium text-on-surface transition-colors"
            >
              Kurir
            </button>
            <button
              type="button"
              onClick={() => quickFill("inactive@prepmaster.com")}
              className="h-9 px-3 rounded-md border border-error/30 bg-surface hover:bg-status-cancelled-bg text-[12px] font-medium text-status-cancelled-fg transition-colors"
            >
              Akun Nonaktif
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Copyright */}
      <p className="text-[12px] font-medium text-muted-foreground text-center mt-6">
        © 2026 PrepMaster V2. Internal Operations System.
      </p>
    </div>
  );
}

import { useEffect, useState } from "react";
import { Flame, Save, CheckCircle2, Clock } from "lucide-react";
import { settingService } from "@/services/settingService";

const formatRupiah = (amount) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

export default function AdminSettingsPage() {
  const [value, setValue] = useState("");
  const [meta, setMeta] = useState({ updated_by: null, updated_at: null });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const loadSettings = async () => {
    setLoading(true);
    try {
      const res = await settingService.getAdminSettings();
      setValue(String(res.data?.value ?? 0));
      setMeta({
        updated_by: res.data?.updated_by || null,
        updated_at: res.data?.updated_at || null,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.response?.data?.message || "Gagal memuat pengaturan.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: "", message: "" });

    const numericValue = Number(value);
    if (!Number.isInteger(numericValue) || numericValue < 0) {
      setFeedback({
        type: "error",
        message: "Nilai surcharge harus berupa angka bulat tidak negatif.",
      });
      return;
    }

    setSaving(true);
    try {
      const res = await settingService.updateCookingSurcharge(numericValue);
      setMeta({
        updated_by: res.data?.updated_by || null,
        updated_at: res.data?.updated_at || null,
      });
      setFeedback({
        type: "success",
        message: res.message || "Biaya masak berhasil disimpan.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.response?.data?.message || "Gagal menyimpan pengaturan.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      <section className="flex flex-col gap-1">
        <div className="flex items-center gap-1.5 text-secondary text-[12px] font-medium tracking-wider uppercase">
          <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
          <span>System Configuration · Kontrak 3.1–3.3</span>
        </div>
        <h1 className="text-[26px] font-semibold text-on-surface tracking-tight leading-tight">
          Pengaturan Harga Matang
        </h1>
        <p className="text-[14px] text-muted-foreground">
          Atur biaya tambahan per porsi apabila pelanggan memilih opsi dimasak
          (matang siap santap).
        </p>
      </section>

      <section className="bg-surface rounded-xl border border-border shadow-sm p-6 flex flex-col gap-5">
        {feedback.message && (
          <div
            className={`px-4 py-3 rounded-lg text-[13px] font-medium flex items-center gap-2 ${
              feedback.type === "success"
                ? "bg-status-paid-bg text-status-paid-fg"
                : "bg-status-cancelled-bg text-status-cancelled-fg"
            }`}
          >
            {feedback.type === "success" && (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        {loading ? (
          <div className="py-8 text-center text-[13px] text-muted-foreground">
            Memuat konfigurasi sistem...
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="p-4 rounded-lg bg-surface-container-low/70 border border-border flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-status-pending-bg text-status-pending-fg flex items-center justify-center">
                  <Flame className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[12px] text-muted-foreground block">
                    Tarif Cooking Surcharge Aktif
                  </span>
                  <span className="text-[18px] font-semibold font-mono text-on-surface">
                    {formatRupiah(Number(value))}{" "}
                    <span className="text-[12px] font-sans font-normal text-muted-foreground">
                      / porsi
                    </span>
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                className="text-[12px] font-medium text-on-surface"
                htmlFor="surcharge"
              >
                Nominal Cooking Surcharge Baru (Rp)
              </label>
              <input
                id="surcharge"
                type="number"
                min="0"
                step="500"
                required
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="h-10 px-3.5 rounded-md bg-surface border border-border text-[14px] font-mono text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <span className="text-[11px] text-muted-foreground">
                Perubahan hanya berlaku untuk order baru dan tidak mengubah
                harga order yang sudah masuk.
              </span>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-border">
              <div className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
                <Clock className="w-3.5 h-3.5" />
                <span>
                  Terakhir diubah oleh{" "}
                  <strong className="text-on-surface">
                    {meta.updated_by?.name || "System Seeder"}
                  </strong>
                  {meta.updated_at
                    ? ` pada ${new Date(meta.updated_at).toLocaleString("id-ID")}`
                    : ""}
                </span>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="h-9 px-4 rounded-lg bg-primary hover:bg-primary-dark text-on-primary text-[13px] font-medium flex items-center gap-1.5 self-start sm:self-auto disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? "Menyimpan..." : "Simpan Perubahan"}</span>
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}

import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Utensils,
  Search,
  CreditCard,
  CheckCircle2,
  Clock,
  XCircle,
  ArrowLeft,
  Building2,
} from "lucide-react";
import { paymentService } from "@/services/paymentService";

const formatRupiah = (amount) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

// Helper memuat script Midtrans Snap.js secara dinamis sesuai client_key dari backend
const loadMidtransSnapScript = (clientKey, isProduction) =>
  new Promise((resolve, reject) => {
    if (window.snap) {
      resolve(window.snap);
      return;
    }
    const script = document.createElement("script");
    script.src = isProduction
      ? "https://app.midtrans.com/snap/snap.js"
      : "https://app.sandbox.midtrans.com/snap/snap.js";
    script.setAttribute("data-client-key", clientKey);
    script.onload = () => resolve(window.snap);
    script.onerror = () => reject(new Error("Gagal memuat Midtrans Snap.js"));
    document.body.appendChild(script);
  });

export default function OrderStatusPage() {
  const [searchParams] = useSearchParams();
  const [orderIdentifier, setOrderIdentifier] = useState(
    searchParams.get("code") || "",
  );
  const [phoneNumber, setPhoneNumber] = useState(
    searchParams.get("phone") || "",
  );

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState("");

  const fetchOrderStatus = async (codeParam, phoneParam) => {
    const code = (codeParam ?? orderIdentifier).trim();
    const phone = (phoneParam ?? phoneNumber).trim();
    if (!code || !phone) return;

    setLoading(true);
    setError("");
    setInfoMessage("");
    try {
      const res = await paymentService.trackPublicOrder(code, phone);
      setOrder(res.data);
    } catch (err) {
      setOrder(null);
      setError(
        err.response?.data?.message ||
          "Pesanan tidak ditemukan. Pastikan Kode Order & Nomor WA sesuai.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (searchParams.get("code") && searchParams.get("phone")) {
      fetchOrderStatus(searchParams.get("code"), searchParams.get("phone"));
    }
  }, []);

  const handlePayWithMidtrans = async () => {
    if (!order) return;
    setPaying(true);
    setError("");
    setInfoMessage("");
    try {
      const res = await paymentService.createMidtransSnap(
        order.order_code,
        phoneNumber,
      );
      const { snap_token, client_key, is_production } = res.data;

      const snap = await loadMidtransSnapScript(client_key, is_production);
      snap.pay(snap_token, {
        onSuccess: () => {
          setInfoMessage(
            "Pembayaran berhasil diterima! Memperbarui status pesanan...",
          );
          fetchOrderStatus(order.order_code, phoneNumber);
        },
        onPending: () => {
          setInfoMessage(
            "Menunggu penyelesaian pembayaran Anda di kanal Midtrans.",
          );
          fetchOrderStatus(order.order_code, phoneNumber);
        },
        onError: () => {
          setError("Terjadi kendala saat memproses pembayaran Midtrans.");
        },
        onClose: () => {
          fetchOrderStatus(order.order_code, phoneNumber);
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Gagal membuka popup pembayaran Midtrans.",
      );
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="min-h-screen bg-background font-sans text-on-surface flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur-md border-b border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/catalog" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary-container text-secondary-fixed-dim flex items-center justify-center">
              <Utensils className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[16px] font-semibold text-on-surface block leading-tight">
                PrepMaster
              </span>
              <span className="text-[11px] text-muted-foreground block leading-tight">
                Lacak & Bayar Pesanan
              </span>
            </div>
          </Link>

          <Link
            to="/catalog"
            className="h-9 px-3 rounded-lg border border-border bg-surface hover:bg-surface-container-low text-[12px] font-medium text-on-surface-variant flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Katalog</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Form Pencarian Order */}
        <section className="bg-surface rounded-xl border border-border shadow-sm p-6 space-y-4">
          <div>
            <h1 className="text-[20px] font-semibold text-on-surface">
              Cek Status Pesanan & Pembayaran
            </h1>
            <p className="text-[13px] text-muted-foreground mt-0.5">
              Masukkan Kode Order (contoh:{" "}
              <code className="font-mono">PM-0001</code>) dan Nomor WhatsApp
              yang digunakan saat memesan.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchOrderStatus();
            }}
            className="grid grid-cols-1 sm:grid-cols-3 gap-3"
          >
            <input
              type="text"
              required
              value={orderIdentifier}
              onChange={(e) => setOrderIdentifier(e.target.value)}
              placeholder="Kode Order (PM-0001)"
              className="h-10 px-3 rounded-lg border border-border text-[13px] font-mono uppercase"
            />
            <input
              type="tel"
              required
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="No. WA (0812...)"
              className="h-10 px-3 rounded-lg border border-border text-[13px] font-mono"
            />
            <button
              type="submit"
              disabled={loading}
              className="h-10 px-4 rounded-lg bg-primary hover:bg-primary-dark text-on-primary text-[13px] font-medium flex items-center justify-center gap-1.5 disabled:opacity-60"
            >
              <Search className="w-4 h-4" />
              <span>{loading ? "Mencari..." : "Cek Status"}</span>
            </button>
          </form>

          {error && (
            <div className="p-3 rounded-lg bg-status-cancelled-bg text-status-cancelled-fg text-[12px] font-medium">
              {error}
            </div>
          )}

          {infoMessage && (
            <div className="p-3 rounded-lg bg-status-paid-bg text-status-paid-fg text-[12px] font-medium">
              {infoMessage}
            </div>
          )}
        </section>

        {/* Hasil Detail Pesanan & Pembayaran */}
        {order && (
          <section className="bg-surface rounded-xl border border-border shadow-sm p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border">
              <div>
                <span className="text-[11px] font-medium text-muted-foreground uppercase block">
                  Kode Pesanan
                </span>
                <span className="font-mono text-[20px] font-semibold text-primary">
                  {order.order_code}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {order.payment?.payment_status === "paid" ? (
                  <span className="px-3 py-1 rounded-full bg-status-paid-bg text-status-paid-fg text-[12px] font-semibold flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>LUNAS (PAID)</span>
                  </span>
                ) : order.payment?.payment_status === "failed" ||
                  order.payment?.payment_status === "expired" ? (
                  <span className="px-3 py-1 rounded-full bg-status-cancelled-bg text-status-cancelled-fg text-[12px] font-semibold flex items-center gap-1.5 uppercase">
                    <XCircle className="w-3.5 h-3.5" />
                    <span>{order.payment?.payment_status}</span>
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-full bg-status-pending-bg text-status-pending-fg text-[12px] font-semibold flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    <span>MENUNGGU PEMBAYARAN</span>
                  </span>
                )}
              </div>
            </div>

            {/* Info Penerima */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px]">
              <div className="p-3 rounded-lg bg-surface-container-low/60 border border-border">
                <span className="text-[11px] text-muted-foreground block">
                  Penerima & WhatsApp
                </span>
                <span className="font-medium text-on-surface block">
                  {order.customer_name_snapshot}
                </span>
                <span className="font-mono text-[12px] text-muted-foreground">
                  +{order.customer_phone_snapshot}
                </span>
              </div>
              <div className="p-3 rounded-lg bg-surface-container-low/60 border border-border">
                <span className="text-[11px] text-muted-foreground block">
                  Status Order Dapur
                </span>
                <span className="font-semibold text-on-surface uppercase block">
                  {order.order_status.replace("_", " ")}
                </span>
                <span className="text-[12px] text-muted-foreground">
                  Metode:{" "}
                  {order.payment?.payment_method === "midtrans"
                    ? "Midtrans Online"
                    : "Transfer Manual"}
                </span>
              </div>
            </div>

            {/* Rincian Item */}
            <div className="space-y-2">
              <span className="text-[12px] font-semibold text-on-surface block">
                Rincian Menu Dipesan
              </span>
              <div className="divide-y divide-border border border-border rounded-lg overflow-hidden text-[13px]">
                {order.items?.map((item) => {
                  const totalLine =
                    (item.unit_price_snapshot +
                      item.cooking_surcharge_per_unit_snapshot) *
                    item.quantity;
                  return (
                    <div
                      key={item.id}
                      className="p-3 flex items-center justify-between bg-surface"
                    >
                      <div>
                        <span className="font-medium block">
                          {item.quantity}x {item.product_name_snapshot}
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          Kirim: {item.scheduled_date} ·{" "}
                          {item.is_cooked ? "Matang" : "Mentah"}
                        </span>
                      </div>
                      <span className="font-mono font-medium">
                        {formatRupiah(totalLine)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-border">
              <span className="text-[14px] font-medium text-muted-foreground">
                Total Tagihan
              </span>
              <span className="text-[20px] font-semibold font-mono text-on-surface">
                {formatRupiah(order.total_amount)}
              </span>
            </div>

            {/* Aksi Pembayaran jika belum lunas */}
            {order.payment?.payment_status !== "paid" &&
              order.order_status !== "cancelled" && (
                <div className="pt-3 border-t border-border">
                  {order.payment?.payment_method === "midtrans" ? (
                    <button
                      type="button"
                      disabled={paying}
                      onClick={handlePayWithMidtrans}
                      className="w-full h-11 rounded-lg bg-primary hover:bg-primary-dark text-on-primary text-[14px] font-medium flex items-center justify-center gap-2 shadow-sm disabled:opacity-60"
                    >
                      <CreditCard className="w-4 h-4 text-secondary-fixed-dim" />
                      <span>
                        {paying
                          ? "Menyiapkan Midtrans..."
                          : "Bayar Sekarang via Midtrans"}
                      </span>
                    </button>
                  ) : (
                    <div className="p-4 rounded-xl bg-status-pending-bg/60 border border-status-pending-fg/20 space-y-2 text-[13px]">
                      <div className="flex items-center gap-2 font-semibold text-status-pending-fg">
                        <Building2 className="w-4 h-4" />
                        <span>Instruksi Transfer Manual</span>
                      </div>
                      <p className="text-on-surface">
                        Silakan transfer tepat sebesar{" "}
                        <strong className="font-mono">
                          {formatRupiah(order.total_amount)}
                        </strong>{" "}
                        ke rekening BCA{" "}
                        <strong>1234567890 a.n. PrepMaster Kitchen</strong>,
                        lalu kirim bukti transfer ke WhatsApp Admin dengan
                        menyertakan kode{" "}
                        <strong className="font-mono">
                          {order.order_code}
                        </strong>
                        .
                      </p>
                    </div>
                  )}
                </div>
              )}
          </section>
        )}
      </main>
    </div>
  );
}

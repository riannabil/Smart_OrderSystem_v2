import { useEffect, useState } from "react";
import { CheckCircle2, XCircle, Receipt, RefreshCw } from "lucide-react";
import { paymentService } from "@/services/paymentService";

const formatRupiah = (amount) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

export default function AdminManualPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [refNotes, setRefNotes] = useState({});
  const [processingId, setProcessingId] = useState(null);

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const res = await paymentService.getAdminManualPayments(statusFilter);
      setPayments(res.data || []);
    } catch (err) {
      console.error("Gagal memuat pembayaran manual:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [statusFilter]);

  const handleVerify = async (paymentId, action) => {
    const confirmMsg =
      action === "approve"
        ? "Setujui pembayaran manual ini? Status order akan otomatis berubah menjadi Confirmed."
        : "Tolak pembayaran manual ini?";
    if (!window.confirm(confirmMsg)) return;

    setProcessingId(paymentId);
    try {
      await paymentService.verifyManualPayment(
        paymentId,
        action,
        refNotes[paymentId] || "",
      );
      await fetchPayments();
    } catch (err) {
      alert(err.response?.data?.message || "Gagal memverifikasi pembayaran.");
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-secondary text-[12px] font-medium tracking-wider uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
            <span>Payment Verification · Manual Transfer</span>
          </div>
          <h1 className="text-[26px] font-semibold text-on-surface tracking-tight leading-tight">
            Verifikasi Pembayaran Manual
          </h1>
          <p className="text-[14px] text-muted-foreground">
            Validasi mutasi transfer bank / QRIS manual pelanggan agar pesanan
            masuk ke antrean produksi dapur.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchPayments}
          className="h-9 px-3.5 rounded-lg border border-border bg-surface hover:bg-surface-container-low text-[12px] font-medium flex items-center gap-1.5 self-start md:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Muat Ulang</span>
        </button>
      </section>

      {/* Filter & Table */}
      <section className="bg-surface rounded-xl border border-border shadow-sm p-6 flex flex-col gap-5">
        <div className="flex items-center gap-1.5 bg-surface-container-low p-1 rounded-lg self-start">
          {[
            { id: "all", label: "Semua" },
            { id: "pending", label: "Menunggu Verifikasi" },
            { id: "paid", label: "Sudah Lunas (Paid)" },
            { id: "failed", label: "Ditolak (Failed)" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1 rounded-md text-[12px] font-medium transition-colors ${
                statusFilter === tab.id
                  ? "bg-surface text-on-surface shadow-sm"
                  : "text-muted-foreground hover:text-on-surface"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto -mx-6 px-6">
          <table className="w-full text-left text-[13px] min-w-[820px]">
            <thead>
              <tr className="text-muted-foreground text-[12px] bg-surface-container-low/70">
                <th className="py-2.5 px-3.5 rounded-l-lg font-medium">
                  ORDER
                </th>
                <th className="py-2.5 px-3.5 font-medium">PELANGGAN</th>
                <th className="py-2.5 px-3.5 text-right font-medium">
                  NOMINAL
                </th>
                <th className="py-2.5 px-3.5 text-center font-medium">
                  STATUS
                </th>
                <th className="py-2.5 px-3.5 font-medium">
                  CATATAN / REFERENSI MUTASI
                </th>
                <th className="py-2.5 px-3.5 rounded-r-lg text-right font-medium">
                  AKSI
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-10 text-center text-muted-foreground"
                  >
                    Memuat data pembayaran manual...
                  </td>
                </tr>
              ) : payments.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-10 text-center text-muted-foreground"
                  >
                    Tidak ada transaksi pembayaran manual pada filter ini.
                  </td>
                </tr>
              ) : (
                payments.map((pay) => (
                  <tr
                    key={pay.id}
                    className="hover:bg-surface-container-low/50 transition-colors"
                  >
                    <td className="py-3.5 px-3.5 font-mono font-semibold text-primary">
                      {pay.order?.order_code || `PM-${pay.order_id}`}
                    </td>
                    <td className="py-3.5 px-3.5">
                      <span className="font-medium text-on-surface block">
                        {pay.order?.customer_name_snapshot}
                      </span>
                      <span className="text-[12px] font-mono text-muted-foreground">
                        +{pay.order?.customer_phone_snapshot}
                      </span>
                    </td>
                    <td className="py-3.5 px-3.5 text-right font-mono font-semibold text-on-surface">
                      {formatRupiah(pay.amount)}
                    </td>
                    <td className="py-3.5 px-3.5 text-center">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-medium uppercase ${
                          pay.payment_status === "paid"
                            ? "bg-status-paid-bg text-status-paid-fg"
                            : pay.payment_status === "failed"
                              ? "bg-status-cancelled-bg text-status-cancelled-fg"
                              : "bg-status-pending-bg text-status-pending-fg"
                        }`}
                      >
                        {pay.payment_status}
                      </span>
                    </td>
                    <td className="py-3.5 px-3.5">
                      {pay.payment_status === "pending" ? (
                        <input
                          type="text"
                          value={refNotes[pay.id] || ""}
                          onChange={(e) =>
                            setRefNotes({
                              ...refNotes,
                              [pay.id]: e.target.value,
                            })
                          }
                          placeholder="Contoh: BCA a.n. Budi 28/11"
                          className="w-full h-8 px-2.5 rounded border border-border text-[12px]"
                        />
                      ) : (
                        <span className="text-[12px] font-mono text-muted-foreground flex items-center gap-1">
                          <Receipt className="w-3.5 h-3.5" />
                          <span>{pay.payment_reference || "-"}</span>
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-3.5 text-right">
                      {pay.payment_status === "pending" ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={processingId === pay.id}
                            onClick={() => handleVerify(pay.id, "approve")}
                            className="h-8 px-3 rounded-md bg-primary hover:bg-primary-dark text-on-primary text-[12px] font-medium inline-flex items-center gap-1 disabled:opacity-50"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Approve</span>
                          </button>
                          <button
                            type="button"
                            disabled={processingId === pay.id}
                            onClick={() => handleVerify(pay.id, "reject")}
                            className="h-8 px-2.5 rounded-md bg-status-cancelled-bg text-status-cancelled-fg text-[12px] font-medium inline-flex items-center gap-1 disabled:opacity-50"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                        </div>
                      ) : (
                        <span className="text-[12px] text-muted-foreground italic">
                          Terverifikasi
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

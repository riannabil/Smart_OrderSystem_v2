import { useEffect, useState } from "react";
import {
  Search,
  MessageSquarePlus,
  Eye,
  X,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { orderService } from "@/services/orderService";
import { productService } from "@/services/productService";

const formatRupiah = (amount) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

const statusBadgeMap = {
  pending_payment: {
    label: "Pending Payment",
    cls: "bg-status-pending-bg text-status-pending-fg",
  },
  confirmed: {
    label: "Confirmed",
    cls: "bg-status-ready-bg text-status-ready-fg",
  },
  processing: {
    label: "Processing",
    cls: "bg-status-cooking-bg text-status-cooking-fg",
  },
  completed: {
    label: "Completed",
    cls: "bg-status-paid-bg text-status-paid-fg",
  },
  cancelled: {
    label: "Cancelled",
    cls: "bg-status-cancelled-bg text-status-cancelled-fg",
  },
};

const sampleWaTemplate = `Nama: Adi Wiguna
WA: 081234567890
Tanggal: ${new Date(Date.now() + 86400000).toISOString().split("T")[0]}
Alamat: Kost Sukabirus Blok C No. 12
Pesanan:
- 2x Chicken Breast (matang)
- 1x Chicken Katsu (mentah)
Catatan: Antar jam 11 siang`;

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Detail Modal State
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // WA Parser Modal State
  const [isParserOpen, setIsParserOpen] = useState(false);
  const [rawWaText, setRawWaText] = useState(sampleWaTemplate);
  const [parsedDraft, setParsedDraft] = useState(null);
  const [parsing, setParsing] = useState(false);
  const [creatingFromWa, setCreatingFromWa] = useState(false);
  const [waError, setWaError] = useState("");
  const [allProducts, setAllProducts] = useState([]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await orderService.getAdminOrders({
        status: statusFilter,
        search: searchQuery,
      });
      setOrders(res.data || []);
    } catch (err) {
      console.error("Gagal memuat daftar order:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  useEffect(() => {
    productService
      .getPublicProducts()
      .then((res) => setAllProducts(res.data || []));
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchOrders();
  };

  const handleStatusChange = async (orderId, nextStatus) => {
    setUpdatingStatus(true);
    try {
      const res = await orderService.updateOrderStatus(orderId, nextStatus);
      setSelectedOrder(res.data);
      await fetchOrders();
    } catch (err) {
      alert(err.response?.data?.message || "Gagal memperbarui status order.");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleParseWa = async () => {
    setWaError("");
    setParsing(true);
    try {
      const res = await orderService.parseWhatsappText(rawWaText);
      setParsedDraft(res.data);
    } catch (err) {
      setWaError(
        err.response?.data?.message || "Gagal memproses teks WhatsApp.",
      );
    } finally {
      setParsing(false);
    }
  };

  const handleCreateOrderFromDraft = async (e) => {
    e.preventDefault();
    if (!parsedDraft || parsedDraft.items.length === 0) {
      setWaError(
        "Minimal harus ada 1 item menu valid sebelum menyimpan order.",
      );
      return;
    }

    setCreatingFromWa(true);
    setWaError("");
    try {
      await orderService.createOrder({
        customer_name: parsedDraft.customer_name,
        phone_number: parsedDraft.phone_number,
        delivery_address: parsedDraft.delivery_address,
        scheduled_date: parsedDraft.scheduled_date,
        notes: parsedDraft.notes,
        payment_method: "manual",
        items: parsedDraft.items.map((it) => ({
          product_id: it.product_id,
          quantity: it.quantity,
          is_cooked: it.is_cooked,
        })),
      });
      setIsParserOpen(false);
      setParsedDraft(null);
      await fetchOrders();
    } catch (err) {
      setWaError(
        err.response?.data?.message || "Gagal menyimpan order dari draf WA.",
      );
    } finally {
      setCreatingFromWa(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-secondary text-[12px] font-medium tracking-wider uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
            <span>Order Operations · Kontrak 4.3–4.7</span>
          </div>
          <h1 className="text-[26px] font-semibold text-on-surface tracking-tight leading-tight">
            Daftar Order Backoffice
          </h1>
          <p className="text-[14px] text-muted-foreground">
            Pantau pesanan masuk, catat pesanan dari WhatsApp dengan parser
            otomatis, dan kelola status order.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setParsedDraft(null);
            setWaError("");
            setIsParserOpen(true);
          }}
          className="h-9 px-4 rounded-lg bg-primary hover:bg-primary-dark text-on-primary text-[13px] font-medium flex items-center gap-2 self-start md:self-auto shadow-sm"
        >
          <MessageSquarePlus className="w-4 h-4 text-secondary-fixed-dim" />
          <span>Input dari Chat WA</span>
        </button>
      </section>

      {/* Filters & Table */}
      <section className="bg-surface rounded-xl border border-border shadow-sm p-6 flex flex-col gap-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <form
            onSubmit={handleSearchSubmit}
            className="relative w-full lg:w-80"
          >
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kode PM-..., nama, atau no WA..."
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-surface border border-border text-[13px] focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </form>

          <div className="flex flex-wrap items-center gap-1.5 bg-surface-container-low p-1 rounded-lg">
            {[
              { id: "all", label: "Semua" },
              { id: "pending_payment", label: "Pending Pay" },
              { id: "confirmed", label: "Confirmed" },
              { id: "processing", label: "Processing" },
              { id: "completed", label: "Completed" },
              { id: "cancelled", label: "Cancelled" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-2.5 py-1 rounded-md text-[12px] font-medium transition-colors ${
                  statusFilter === tab.id
                    ? "bg-surface text-on-surface shadow-sm"
                    : "text-muted-foreground hover:text-on-surface"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto -mx-6 px-6">
          <table className="w-full text-left text-[13px] min-w-[780px]">
            <thead>
              <tr className="text-muted-foreground text-[12px] bg-surface-container-low/70">
                <th className="py-2.5 px-3.5 rounded-l-lg font-medium">
                  ORDER CODE
                </th>
                <th className="py-2.5 px-3.5 font-medium">CUSTOMER & WA</th>
                <th className="py-2.5 px-3.5 font-medium">JADWAL KIRIM</th>
                <th className="py-2.5 px-3.5 text-right font-medium">TOTAL</th>
                <th className="py-2.5 px-3.5 text-center font-medium">
                  PAYMENT
                </th>
                <th className="py-2.5 px-3.5 text-center font-medium">
                  ORDER STATUS
                </th>
                <th className="py-2.5 px-3.5 rounded-r-lg text-right font-medium">
                  DETAIL
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {loading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-10 text-center text-muted-foreground"
                  >
                    Memuat daftar pesanan...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-10 text-center text-muted-foreground"
                  >
                    Belum ada pesanan yang sesuai filter.
                  </td>
                </tr>
              ) : (
                orders.map((order) => {
                  const badge = statusBadgeMap[order.order_status] || {
                    label: order.order_status,
                    cls: "bg-muted text-on-surface",
                  };
                  const firstDate = order.items?.[0]?.scheduled_date || "-";

                  return (
                    <tr
                      key={order.id}
                      className="hover:bg-surface-container-low/50 transition-colors"
                    >
                      <td className="py-3.5 px-3.5 font-mono font-medium text-on-surface">
                        {order.order_code}
                      </td>
                      <td className="py-3.5 px-3.5">
                        <span className="font-medium text-on-surface block">
                          {order.customer_name_snapshot || order.customer?.name}
                        </span>
                        <span className="text-[12px] font-mono text-muted-foreground">
                          +
                          {order.customer_phone_snapshot ||
                            order.customer?.phone_number}
                        </span>
                      </td>
                      <td className="py-3.5 px-3.5 font-mono text-on-surface-variant">
                        {firstDate}
                      </td>
                      <td className="py-3.5 px-3.5 text-right font-mono font-medium text-on-surface">
                        {formatRupiah(order.total_amount)}
                      </td>
                      <td className="py-3.5 px-3.5 text-center">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-medium ${
                            order.payment?.payment_status === "paid"
                              ? "bg-status-paid-bg text-status-paid-fg"
                              : order.payment?.payment_status === "failed"
                                ? "bg-status-cancelled-bg text-status-cancelled-fg"
                                : "bg-status-pending-bg text-status-pending-fg"
                          }`}
                        >
                          {order.payment?.payment_status || "pending"}
                        </span>
                      </td>
                      <td className="py-3.5 px-3.5 text-center">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-[12px] font-medium ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(order)}
                          className="h-8 px-2.5 rounded-md border border-border bg-surface hover:bg-surface-container-low text-[12px] font-medium inline-flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Detail</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Modal Detail Order */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-surface rounded-xl border border-border shadow-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-border flex items-center justify-between">
              <div>
                <span className="font-mono text-[16px] font-semibold text-on-surface">
                  {selectedOrder.order_code}
                </span>
                <span className="text-[12px] text-muted-foreground block">
                  {selectedOrder.customer_name_snapshot} (+
                  {selectedOrder.customer_phone_snapshot})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="p-1 rounded-md text-muted-foreground hover:text-on-surface"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto text-[13px]">
              <div className="p-3.5 rounded-lg bg-surface-container-low/60 border border-border space-y-1">
                <span className="text-[11px] font-medium text-muted-foreground uppercase">
                  Alamat Pengiriman
                </span>
                <p className="text-on-surface">
                  {selectedOrder.delivery_address_snapshot}
                </p>
                {selectedOrder.customer_note && (
                  <p className="text-[12px] text-secondary pt-1">
                    Catatan: {selectedOrder.customer_note}
                  </p>
                )}
              </div>

              <div>
                <span className="text-[12px] font-semibold text-on-surface block mb-2">
                  Rincian Menu (Harga Terkunci)
                </span>
                <div className="divide-y divide-border border border-border rounded-lg overflow-hidden">
                  {selectedOrder.items?.map((item) => {
                    const lineTotal =
                      (item.unit_price_snapshot +
                        item.cooking_surcharge_per_unit_snapshot) *
                      item.quantity;
                    return (
                      <div
                        key={item.id}
                        className="p-3 flex items-center justify-between bg-surface"
                      >
                        <div>
                          <span className="font-medium text-on-surface block">
                            {item.quantity}x {item.product?.name}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            Jadwal: {item.scheduled_date} ·{" "}
                            {item.is_cooked
                              ? `Matang (+${formatRupiah(item.cooking_surcharge_per_unit_snapshot)})`
                              : "Mentah"}
                          </span>
                        </div>
                        <span className="font-mono font-medium">
                          {formatRupiah(lineTotal)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-border">
                <span className="font-medium text-muted-foreground">
                  Total Tagihan
                </span>
                <span className="text-[18px] font-semibold font-mono text-on-surface">
                  {formatRupiah(selectedOrder.total_amount)}
                </span>
              </div>

              {/* Status Transition Actions */}
              <div className="pt-3 border-t border-border flex flex-wrap items-center justify-between gap-2">
                <span className="text-[12px] text-muted-foreground">
                  Ubah Status Order:
                </span>
                <div className="flex flex-wrap gap-2">
                  {selectedOrder.order_status === "pending_payment" && (
                    <>
                      <button
                        type="button"
                        disabled={updatingStatus}
                        onClick={() =>
                          handleStatusChange(selectedOrder.id, "confirmed")
                        }
                        className="h-8 px-3 rounded-md bg-primary text-on-primary text-[12px] font-medium"
                      >
                        Confirm Order
                      </button>
                      <button
                        type="button"
                        disabled={updatingStatus}
                        onClick={() =>
                          handleStatusChange(selectedOrder.id, "cancelled")
                        }
                        className="h-8 px-3 rounded-md bg-status-cancelled-bg text-status-cancelled-fg text-[12px] font-medium"
                      >
                        Cancel Order
                      </button>
                    </>
                  )}
                  {selectedOrder.order_status === "confirmed" && (
                    <>
                      <button
                        type="button"
                        disabled={updatingStatus}
                        onClick={() =>
                          handleStatusChange(selectedOrder.id, "processing")
                        }
                        className="h-8 px-3 rounded-md bg-primary text-on-primary text-[12px] font-medium"
                      >
                        Mulai Processing
                      </button>
                      <button
                        type="button"
                        disabled={updatingStatus}
                        onClick={() =>
                          handleStatusChange(selectedOrder.id, "cancelled")
                        }
                        className="h-8 px-3 rounded-md bg-status-cancelled-bg text-status-cancelled-fg text-[12px] font-medium"
                      >
                        Cancel Order
                      </button>
                    </>
                  )}
                  {selectedOrder.order_status === "processing" && (
                    <button
                      type="button"
                      disabled={updatingStatus}
                      onClick={() =>
                        handleStatusChange(selectedOrder.id, "completed")
                      }
                      className="h-8 px-3 rounded-md bg-success text-white text-[12px] font-medium"
                    >
                      Tandai Completed
                    </button>
                  )}
                  {["completed", "cancelled"].includes(
                    selectedOrder.order_status,
                  ) && (
                    <span className="text-[12px] text-muted-foreground italic">
                      Status sudah final.
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal WhatsApp Paste Parser */}
      {isParserOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-surface rounded-xl border border-border shadow-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-secondary" />
                <h2 className="text-[16px] font-semibold text-on-surface">
                  WhatsApp Order Paste Parser
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsParserOpen(false)}
                className="p-1 rounded-md text-muted-foreground hover:text-on-surface"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              {waError && (
                <div className="p-3 rounded-lg bg-status-cancelled-bg text-status-cancelled-fg text-[12px] font-medium">
                  {waError}
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-[12px] font-medium text-on-surface">
                  Tempel Pesan Chat WhatsApp Pelanggan
                </label>
                <textarea
                  rows={6}
                  value={rawWaText}
                  onChange={(e) => setRawWaText(e.target.value)}
                  className="w-full p-3 rounded-lg border border-border font-mono text-[12px] bg-surface-container-low/40 focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={parsing}
                    onClick={handleParseWa}
                    className="h-8 px-3.5 rounded-md bg-dark-panel text-white text-[12px] font-medium hover:bg-primary"
                  >
                    {parsing ? "Menganalisis Teks..." : "Parse Teks WA"}
                  </button>
                </div>
              </div>

              {parsedDraft && (
                <form
                  onSubmit={handleCreateOrderFromDraft}
                  className="pt-4 border-t border-border space-y-3"
                >
                  <div className="flex items-center gap-1.5 text-status-paid-fg text-[12px] font-semibold">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      Hasil Ekstraksi Draf (Silakan Koreksi Jika Perlu)
                    </span>
                  </div>

                  {parsedDraft.unmatched_lines?.length > 0 && (
                    <div className="p-2.5 rounded-lg bg-status-pending-bg text-status-pending-fg text-[12px] flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-medium block">
                          Baris tidak dikenali:
                        </span>
                        <span className="font-mono">
                          {parsedDraft.unmatched_lines.join(", ")}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-medium block mb-1">
                        Nama *
                      </label>
                      <input
                        type="text"
                        required
                        value={parsedDraft.customer_name}
                        onChange={(e) =>
                          setParsedDraft({
                            ...parsedDraft,
                            customer_name: e.target.value,
                          })
                        }
                        className="w-full h-8 px-2.5 rounded border border-border text-[12px]"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-medium block mb-1">
                        No. WA *
                      </label>
                      <input
                        type="text"
                        required
                        value={parsedDraft.phone_number}
                        onChange={(e) =>
                          setParsedDraft({
                            ...parsedDraft,
                            phone_number: e.target.value,
                          })
                        }
                        className="w-full h-8 px-2.5 rounded border border-border text-[12px] font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-medium block mb-1">
                        Tanggal Kirim *
                      </label>
                      <input
                        type="date"
                        required
                        value={parsedDraft.scheduled_date}
                        onChange={(e) =>
                          setParsedDraft({
                            ...parsedDraft,
                            scheduled_date: e.target.value,
                          })
                        }
                        className="w-full h-8 px-2.5 rounded border border-border text-[12px] font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-medium block mb-1">
                        Catatan
                      </label>
                      <input
                        type="text"
                        value={parsedDraft.notes || ""}
                        onChange={(e) =>
                          setParsedDraft({
                            ...parsedDraft,
                            notes: e.target.value,
                          })
                        }
                        className="w-full h-8 px-2.5 rounded border border-border text-[12px]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-medium block mb-1">
                      Alamat *
                    </label>
                    <input
                      type="text"
                      required
                      value={parsedDraft.delivery_address}
                      onChange={(e) =>
                        setParsedDraft({
                          ...parsedDraft,
                          delivery_address: e.target.value,
                        })
                      }
                      className="w-full h-8 px-2.5 rounded border border-border text-[12px]"
                    />
                  </div>

                  {/* Parsed Items List */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase text-muted-foreground">
                        Item Terdeteksi ({parsedDraft.items.length})
                      </span>
                      {allProducts.length > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setParsedDraft({
                              ...parsedDraft,
                              items: [
                                ...parsedDraft.items,
                                {
                                  product_id: allProducts[0].id,
                                  product_name: allProducts[0].name,
                                  quantity: 1,
                                  is_cooked: false,
                                },
                              ],
                            })
                          }
                          className="text-[11px] font-medium text-secondary hover:underline"
                        >
                          + Tambah Baris Item
                        </button>
                      )}
                    </div>

                    {parsedDraft.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex flex-wrap sm:flex-nowrap items-center gap-2 p-2 rounded border border-border bg-surface-container-low/40"
                      >
                        <select
                          value={item.product_id}
                          onChange={(e) => {
                            const pid = Number(e.target.value);
                            const prod = allProducts.find((p) => p.id === pid);
                            const next = [...parsedDraft.items];
                            next[idx] = {
                              ...next[idx],
                              product_id: pid,
                              product_name: prod?.name || "",
                            };
                            setParsedDraft({ ...parsedDraft, items: next });
                          }}
                          className="flex-1 h-8 px-2 rounded border border-border bg-surface text-[12px]"
                        >
                          {allProducts.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name}
                            </option>
                          ))}
                        </select>

                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => {
                            const next = [...parsedDraft.items];
                            next[idx] = {
                              ...next[idx],
                              quantity: Math.max(1, Number(e.target.value)),
                            };
                            setParsedDraft({ ...parsedDraft, items: next });
                          }}
                          className="w-16 h-8 px-2 rounded border border-border text-[12px] font-mono text-center"
                        />

                        <select
                          value={item.is_cooked ? "1" : "0"}
                          onChange={(e) => {
                            const next = [...parsedDraft.items];
                            next[idx] = {
                              ...next[idx],
                              is_cooked: e.target.value === "1",
                            };
                            setParsedDraft({ ...parsedDraft, items: next });
                          }}
                          className="h-8 px-2 rounded border border-border bg-surface text-[12px]"
                        >
                          <option value="0">Mentah</option>
                          <option value="1">Matang</option>
                        </select>

                        <button
                          type="button"
                          onClick={() => {
                            const next = parsedDraft.items.filter(
                              (_, i) => i !== idx,
                            );
                            setParsedDraft({ ...parsedDraft, items: next });
                          }}
                          className="p-1 text-muted-foreground hover:text-error"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="pt-3 border-t border-border flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsParserOpen(false)}
                      className="h-9 px-4 rounded-lg border border-border text-[12px] font-medium"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={creatingFromWa}
                      className="h-9 px-4 rounded-lg bg-primary text-on-primary text-[12px] font-medium disabled:opacity-60"
                    >
                      {creatingFromWa ? "Menyimpan..." : "Simpan Jadi Order"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

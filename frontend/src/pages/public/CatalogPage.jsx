import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Utensils,
  Flame,
  ShoppingBag,
  Lock,
  Plus,
  Minus,
  Trash2,
  X,
  CheckCircle2,
  Calendar,
  MessageSquareText,
  Sparkles,
  AlertTriangle,
} from "lucide-react";
import { productService } from "@/services/productService";
import { settingService } from "@/services/settingService";
import { orderService } from "@/services/orderService";

const formatRupiah = (amount) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

const getTomorrowDate = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split("T")[0];
};

const waFormatTemplate = `Nama: 
WA: 08
Tanggal: ${getTomorrowDate()}
Alamat: 
Pesanan:
- 2x Chicken Breast (matang)
- 1x Chicken Katsu (mentah)
Catatan: `;

export default function CatalogPage() {
  const [products, setProducts] = useState([]);
  const [surchargeRate, setSurchargeRate] = useState(0);
  const [loading, setLoading] = useState(true);

  // Cart, Toast & Drawer State
  const [cart, setCart] = useState([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  // Public WhatsApp Parser Modal State
  const [isWaModalOpen, setIsWaModalOpen] = useState(false);
  const [rawWaText, setRawWaText] = useState(waFormatTemplate);
  const [parsedDraft, setParsedDraft] = useState(null);
  const [parsingWa, setParsingWa] = useState(false);
  const [waError, setWaError] = useState("");

  // Guest Checkout Form
  const [customerName, setCustomerName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [scheduledDate, setScheduledDate] = useState(getTomorrowDate());
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("manual");
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [createdOrder, setCreatedOrder] = useState(null);

  useEffect(() => {
    Promise.all([
      productService.getPublicProducts(),
      settingService.getPublicCookingSurcharge(),
    ])
      .then(([prodRes, setRes]) => {
        setProducts(prodRes.data || []);
        setSurchargeRate(Number(setRes.data?.value || 0));
      })
      .catch((err) => console.error("Gagal memuat katalog:", err))
      .finally(() => setLoading(false));
  }, []);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? "" : prev));
    }, 2600);
  };

  // Tambah ke keranjang TANPA langsung membuka popup drawer
  const addToCart = (product, isCooked = false) => {
    const key = `${product.id}-${isCooked ? "cooked" : "raw"}`;
    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [...prev, { key, product, quantity: 1, is_cooked: isCooked }];
    });
    setCreatedOrder(null);
    triggerToast(
      `${product.name} (${isCooked ? "Matang" : "Mentah"}) ditambahkan ke keranjang`,
    );
  };

  const updateQty = (key, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const toggleCooked = (key) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.key !== key) return item;
        const nextCooked = !item.is_cooked;
        return {
          ...item,
          is_cooked: nextCooked,
          key: `${item.product.id}-${nextCooked ? "cooked" : "raw"}`,
        };
      }),
    );
  };

  // Parse teks WA dari pelanggan lalu pindahkan ke keranjang & form checkout
  const handleParseCustomerWa = async () => {
    setWaError("");
    setParsingWa(true);
    try {
      const res = await orderService.parseWhatsappText(rawWaText);
      setParsedDraft(res.data);
    } catch (err) {
      setWaError(
        err.response?.data?.message || "Gagal membaca format teks WA.",
      );
    } finally {
      setParsingWa(false);
    }
  };

  const applyParsedDraftToCart = () => {
    if (!parsedDraft || parsedDraft.items.length === 0) {
      setWaError("Tidak ada menu valid yang terdeteksi dari teks Anda.");
      return;
    }

    const mappedCart = [];
    parsedDraft.items.forEach((parsedItem) => {
      const product = products.find((p) => p.id === parsedItem.product_id);
      if (!product) return;
      const key = `${product.id}-${parsedItem.is_cooked ? "cooked" : "raw"}`;
      const existing = mappedCart.find((c) => c.key === key);
      if (existing) {
        existing.quantity += parsedItem.quantity;
      } else {
        mappedCart.push({
          key,
          product,
          quantity: parsedItem.quantity,
          is_cooked: parsedItem.is_cooked,
        });
      }
    });

    setCart(mappedCart);
    if (parsedDraft.customer_name) setCustomerName(parsedDraft.customer_name);
    if (parsedDraft.phone_number) setPhoneNumber(parsedDraft.phone_number);
    if (parsedDraft.delivery_address)
      setDeliveryAddress(parsedDraft.delivery_address);
    if (parsedDraft.scheduled_date)
      setScheduledDate(parsedDraft.scheduled_date);
    if (parsedDraft.notes) setNotes(parsedDraft.notes);

    setIsWaModalOpen(false);
    setParsedDraft(null);
    setCreatedOrder(null);
    setIsDrawerOpen(true);
  };

  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
  const grandTotal = cart.reduce((acc, item) => {
    const unit = item.product.base_price + (item.is_cooked ? surchargeRate : 0);
    return acc + unit * item.quantity;
  }, 0);

  const handleCheckout = async (e) => {
    e.preventDefault();
    setCheckoutError("");

    if (cart.length === 0) {
      setCheckoutError("Keranjang masih kosong.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        customer_name: customerName.trim(),
        phone_number: phoneNumber.trim(),
        delivery_address: deliveryAddress.trim(),
        scheduled_date: scheduledDate,
        notes: notes.trim() || null,
        payment_method: paymentMethod,
        items: cart.map((item) => ({
          product_id: item.product.id,
          quantity: item.quantity,
          is_cooked: item.is_cooked,
        })),
      };

      const res = await orderService.createOrder(payload);
      setCreatedOrder(res.data);
      setCart([]);
    } catch (err) {
      setCheckoutError(
        err.response?.data?.message ||
          "Gagal membuat pesanan. Pastikan seluruh data sudah benar.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background font-sans text-on-surface flex flex-col">
      {/* Public Top Navbar */}
      <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary-container text-secondary-fixed-dim flex items-center justify-center">
              <Utensils className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[16px] font-semibold text-on-surface block leading-tight">
                PrepMaster
              </span>
              <span className="text-[11px] text-muted-foreground block leading-tight">
                Daily High-Protein Meal Prep
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsDrawerOpen(true)}
              className="h-9 px-3.5 rounded-lg bg-primary text-on-primary hover:bg-primary-dark text-[12px] font-medium flex items-center gap-2 transition-colors relative shadow-sm"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Keranjang</span>
              {totalItems > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-brand-gold text-primary font-mono text-[11px] font-semibold">
                  {totalItems}
                </span>
              )}
            </button>
            <Link
              to="/track"
              className="h-9 px-3 rounded-lg border border-border bg-surface hover:bg-surface-container-low text-[12px] font-medium text-on-surface flex items-center gap-1.5 transition-colors"
            >
              <span>Lacak Order</span>
            </Link>

            <Link
              to="/login"
              className="h-9 px-3 rounded-lg border border-border bg-surface hover:bg-surface-container-low text-[12px] font-medium text-on-surface-variant flex items-center gap-1.5 transition-colors"
            >
              <Lock className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Portal Staf</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-surface border-b border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl space-y-2.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-status-pending-bg text-status-pending-fg text-[12px] font-medium">
              <Flame className="w-3.5 h-3.5" />
              <span>
                Biaya Masak Matang: +{formatRupiah(surchargeRate)} / porsi
              </span>
            </div>
            <h1 className="text-[26px] sm:text-[32px] font-semibold text-on-surface tracking-tight leading-tight">
              Katalog Menu Meal Prep Harian
            </h1>
            <p className="text-[14px] text-muted-foreground leading-relaxed">
              Pilih beberapa menu sekaligus ke keranjang, atau tempel format
              chat WhatsApp langganan Anda untuk pengisian otomatis.
            </p>
          </div>

          {/* Card Pintasan Paste Format WA untuk Pelanggan */}
          <div className="bg-dark-panel text-white rounded-xl p-5 max-w-xs w-full shadow-sm flex flex-col justify-between gap-3">
            <div className="space-y-1">
              <span className="text-[11px] font-semibold text-secondary-fixed uppercase tracking-wider">
                Biasa Pesan via WhatsApp?
              </span>
              <p className="text-[12px] text-white/80 leading-relaxed">
                Tempel format chat pesanan Anda di sini—keranjang & alamat
                otomatis terisi.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setParsedDraft(null);
                setWaError("");
                setIsWaModalOpen(true);
              }}
              className="h-9 px-3.5 rounded-lg bg-brand-gold text-primary hover:opacity-95 text-[12px] font-semibold flex items-center justify-center gap-1.5 transition-opacity"
            >
              <MessageSquareText className="w-3.5 h-3.5" />
              <span>Paste Format Order WA</span>
            </button>
          </div>
        </div>
      </section>

      {/* Product Grid */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-80 rounded-xl bg-surface border border-border animate-pulse"
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="bg-surface rounded-xl border border-border p-12 text-center text-muted-foreground">
            Belum ada menu aktif yang tersedia saat ini.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => {
              const cookedPrice = product.base_price + surchargeRate;

              return (
                <article
                  key={product.id}
                  className="bg-surface rounded-xl border border-border shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow"
                >
                  <div>
                    {product.photo_url ? (
                      <img
                        src={product.photo_url}
                        alt={product.name}
                        className="w-full h-48 object-cover border-b border-border"
                      />
                    ) : (
                      <div className="w-full h-48 bg-surface-container-low border-b border-border flex items-center justify-center text-muted-foreground">
                        <Utensils className="w-8 h-8 opacity-40" />
                      </div>
                    )}

                    <div className="p-5 space-y-2">
                      <h2 className="text-[16px] font-semibold text-on-surface leading-snug">
                        {product.name}
                      </h2>
                      <p className="text-[13px] text-muted-foreground line-clamp-3 leading-relaxed">
                        {product.description}
                      </p>
                    </div>
                  </div>

                  {/* Rincian Harga Mentah vs Matang yang Jelas */}
                  <div className="px-5 pb-5 pt-3 border-t border-border/60 flex flex-col gap-3">
                    <div className="rounded-lg bg-surface-container-low/60 border border-border/80 p-2.5 space-y-1.5 text-[12px]">
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">
                          Mentah (Marinasi)
                        </span>
                        <span className="font-mono font-semibold text-on-surface">
                          {formatRupiah(product.base_price)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between pt-1 border-t border-border/60">
                        <span className="text-status-cooking-fg font-medium flex items-center gap-1">
                          <Flame className="w-3 h-3" />
                          <span>Matang (+{formatRupiah(surchargeRate)})</span>
                        </span>
                        <span className="font-mono font-semibold text-on-surface">
                          {formatRupiah(cookedPrice)}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => addToCart(product, false)}
                        className="h-9 px-3 rounded-lg border border-border bg-surface hover:bg-surface-container-low text-on-surface text-[12px] font-medium transition-colors"
                      >
                        + Mentah
                      </button>
                      <button
                        type="button"
                        onClick={() => addToCart(product, true)}
                        className="h-9 px-3 rounded-lg bg-primary hover:bg-primary-dark text-on-primary text-[12px] font-medium flex items-center justify-center gap-1 transition-colors"
                      >
                        <Flame className="w-3.5 h-3.5 text-secondary-fixed-dim" />
                        <span>+ Matang</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* Non-Blocking Toast Notification + Shortcut Buka Keranjang */}
      {toastMessage && !isDrawerOpen && (
        <div className="fixed bottom-5 right-5 z-40 max-w-sm bg-dark-panel text-white px-4 py-3 rounded-xl shadow-lg border border-white/10 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-3">
          <CheckCircle2 className="w-4 h-4 text-secondary-fixed shrink-0" />
          <span className="text-[12px] leading-snug flex-1">
            {toastMessage}
          </span>
          <button
            type="button"
            onClick={() => {
              setToastMessage("");
              setIsDrawerOpen(true);
            }}
            className="text-[12px] font-semibold text-secondary-fixed hover:underline shrink-0"
          >
            Checkout ({totalItems})
          </button>
        </div>
      )}

      {/* Modal Public WhatsApp Paste Parser */}
      {isWaModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-surface rounded-xl border border-border shadow-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-secondary" />
                <h2 className="text-[16px] font-semibold text-on-surface">
                  Isi Keranjang Otomatis dari Format WA
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsWaModalOpen(false)}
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
                  Tempel Teks Pesanan Anda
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
                    disabled={parsingWa}
                    onClick={handleParseCustomerWa}
                    className="h-8 px-3.5 rounded-md bg-dark-panel text-white text-[12px] font-medium hover:bg-primary"
                  >
                    {parsingWa ? "Membaca Format..." : "Cek Hasil Parse"}
                  </button>
                </div>
              </div>

              {parsedDraft && (
                <div className="pt-4 border-t border-border space-y-3">
                  <span className="text-[12px] font-semibold text-status-paid-fg block">
                    Menu & Data Terdeteksi:
                  </span>

                  {parsedDraft.unmatched_lines?.length > 0 && (
                    <div className="p-2.5 rounded-lg bg-status-pending-bg text-status-pending-fg text-[12px] flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-medium block">
                          Baris tidak cocok dengan katalog:
                        </span>
                        <span className="font-mono">
                          {parsedDraft.unmatched_lines.join(", ")}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="p-3 rounded-lg bg-surface-container-low/60 border border-border text-[12px] space-y-1">
                    <p>
                      <strong>Nama:</strong> {parsedDraft.customer_name || "-"}{" "}
                      · <strong>WA:</strong> {parsedDraft.phone_number || "-"}
                    </p>
                    <p>
                      <strong>Tanggal:</strong> {parsedDraft.scheduled_date} ·{" "}
                      <strong>Alamat:</strong>{" "}
                      {parsedDraft.delivery_address || "-"}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    {parsedDraft.items.map((it, idx) => (
                      <div
                        key={idx}
                        className="px-3 py-2 rounded border border-border flex items-center justify-between text-[12px]"
                      >
                        <span className="font-medium">
                          {it.quantity}x {it.product_name}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                            it.is_cooked
                              ? "bg-status-cooking-bg text-status-cooking-fg"
                              : "bg-muted text-on-surface-variant"
                          }`}
                        >
                          {it.is_cooked ? "Matang" : "Mentah"}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsWaModalOpen(false)}
                      className="h-9 px-4 rounded-lg border border-border text-[12px] font-medium"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={applyParsedDraftToCart}
                      className="h-9 px-4 rounded-lg bg-primary text-on-primary text-[12px] font-medium"
                    >
                      Masukkan ke Keranjang & Lanjut Checkout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Slide-Over Cart & Guest Checkout Drawer (Hanya terbuka saat user klik Keranjang) */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex justify-end">
          <div className="w-full max-w-md bg-surface h-full shadow-xl border-l border-border flex flex-col">
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-primary" />
                <h2 className="text-[16px] font-semibold text-on-surface">
                  Keranjang & Checkout
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                className="p-1.5 rounded-md text-muted-foreground hover:text-on-surface hover:bg-surface-container-low"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {createdOrder ? (
                <div className="p-5 rounded-xl bg-status-paid-bg/70 border border-success/30 space-y-3">
                  <div className="flex items-center gap-2 text-status-paid-fg font-semibold text-[15px]">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Pesanan Berhasil Dibuat!</span>
                  </div>
                  <p className="text-[13px] text-on-surface">
                    Pesanan Anda telah tercatat. Berikut ringkasan tagihan Anda:
                  </p>
                  <div className="p-3 rounded-lg bg-surface border border-border flex items-center justify-between">
                    <span className="font-mono font-semibold text-[14px] text-primary">
                      {createdOrder.order_code || `ORDER #${createdOrder.id}`}
                    </span>
                    <span className="font-mono font-semibold text-[14px] text-on-surface">
                      {formatRupiah(createdOrder.total_amount)}
                    </span>
                  </div>
                  <Link
                    to={`/track?code=${createdOrder.order_code}&phone=${createdOrder.customer_phone_snapshot}`}
                    className="w-full h-9 rounded-lg bg-brand-gold text-primary text-[13px] font-semibold flex items-center justify-center"
                  >
                    Lanjut ke Pembayaran & Status Order
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setCreatedOrder(null);
                      setIsDrawerOpen(false);
                    }}
                    className="w-full h-9 rounded-lg bg-primary text-on-primary text-[13px] font-medium"
                  >
                    Tutup & Kembali ke Katalog
                  </button>
                </div>
              ) : cart.length === 0 ? (
                <div className="py-12 text-center text-[13px] text-muted-foreground">
                  Keranjang Anda masih kosong. Pilih menu dari katalog terlebih
                  dahulu.
                </div>
              ) : (
                <>
                  {/* Cart Items */}
                  <div className="space-y-2.5">
                    {cart.map((item) => {
                      const unitPrice =
                        item.product.base_price +
                        (item.is_cooked ? surchargeRate : 0);
                      return (
                        <div
                          key={item.key}
                          className="p-3 rounded-lg border border-border bg-surface-container-low/40 flex flex-col gap-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="text-[13px] font-medium text-on-surface block">
                                {item.product.name}
                              </span>
                              <span className="text-[12px] font-mono text-muted-foreground">
                                {formatRupiah(unitPrice)} / porsi
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                updateQty(item.key, -item.quantity)
                              }
                              className="text-muted-foreground hover:text-error p-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="flex items-center justify-between pt-1">
                            <button
                              type="button"
                              onClick={() => toggleCooked(item.key)}
                              className={`px-2 py-0.5 rounded text-[11px] font-medium border ${
                                item.is_cooked
                                  ? "bg-status-cooking-bg text-status-cooking-fg border-status-cooking-fg/20"
                                  : "bg-surface text-on-surface-variant border-border"
                              }`}
                            >
                              {item.is_cooked
                                ? `Matang (+${formatRupiah(surchargeRate)})`
                                : "Mentah (Klik ubah)"}
                            </button>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => updateQty(item.key, -1)}
                                className="w-6 h-6 rounded border border-border bg-surface flex items-center justify-center"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="font-mono text-[13px] font-medium w-5 text-center">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQty(item.key, 1)}
                                className="w-6 h-6 rounded border border-border bg-surface flex items-center justify-center"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Guest Checkout Form */}
                  <form
                    id="guest-checkout-form"
                    onSubmit={handleCheckout}
                    className="space-y-3 pt-3 border-t border-border"
                  >
                    <h3 className="text-[13px] font-semibold text-on-surface">
                      Data Pengiriman (Guest Checkout)
                    </h3>

                    {checkoutError && (
                      <div className="p-3 rounded-lg bg-status-cancelled-bg text-status-cancelled-fg text-[12px] font-medium">
                        {checkoutError}
                      </div>
                    )}

                    <div className="flex flex-col gap-1">
                      <label className="text-[12px] font-medium">
                        Nama Penerima *
                      </label>
                      <input
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Nama lengkap Anda"
                        className="h-9 px-3 rounded-md border border-border text-[13px]"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[12px] font-medium">
                        Nomor WhatsApp Aktif *
                      </label>
                      <input
                        type="tel"
                        required
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="081234567890"
                        className="h-9 px-3 rounded-md border border-border text-[13px] font-mono"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[12px] font-medium flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                        <span>Tanggal Pengiriman *</span>
                      </label>
                      <input
                        type="date"
                        required
                        min={getTomorrowDate()}
                        value={scheduledDate}
                        onChange={(e) => setScheduledDate(e.target.value)}
                        className="h-9 px-3 rounded-md border border-border text-[13px] font-mono"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[12px] font-medium">
                        Alamat Lengkap / Kost / Asrama *
                      </label>
                      <textarea
                        rows={2}
                        required
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        placeholder="Contoh: Asrama Putra Gedung 4 Kamar 201, Sukapura"
                        className="p-2.5 rounded-md border border-border text-[13px]"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[12px] font-medium">
                        Metode Pembayaran
                      </label>
                      <select
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="h-9 px-3 rounded-md border border-border bg-surface text-[13px]"
                      >
                        <option value="manual">
                          Transfer Bank / QRIS Manual (Konfirmasi WA)
                        </option>
                        <option value="midtrans">
                          Midtrans Online Payment (VA / E-Wallet)
                        </option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[12px] font-medium">
                        Catatan Tambahan (Opsional)
                      </label>
                      <input
                        type="text"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Titip di satpam / tidak pedas"
                        className="h-9 px-3 rounded-md border border-border text-[13px]"
                      />
                    </div>
                  </form>
                </>
              )}
            </div>

            {cart.length > 0 && !createdOrder && (
              <div className="p-5 border-t border-border bg-surface-container-low/50 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] text-muted-foreground">
                    Total Estimasi
                  </span>
                  <span className="text-[18px] font-semibold font-mono text-on-surface">
                    {formatRupiah(grandTotal)}
                  </span>
                </div>
                <button
                  type="submit"
                  form="guest-checkout-form"
                  disabled={submitting}
                  className="w-full h-10 rounded-lg bg-primary hover:bg-primary-dark text-on-primary text-[13px] font-medium disabled:opacity-60"
                >
                  {submitting
                    ? "Memproses Pesanan..."
                    : "Buat Pesanan Sekarang"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

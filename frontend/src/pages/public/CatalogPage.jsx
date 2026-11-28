import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Utensils, Flame, ShoppingBag, Lock } from "lucide-react";
import { productService } from "@/services/productService";

const formatRupiah = (amount) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

export default function CatalogPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    productService
      .getPublicProducts()
      .then((res) => setProducts(res.data || []))
      .catch((err) => console.error("Gagal memuat katalog:", err))
      .finally(() => setLoading(false));
  }, []);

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

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="h-9 px-3 rounded-lg border border-border bg-surface hover:bg-surface-container-low text-[12px] font-medium text-on-surface-variant flex items-center gap-1.5 transition-colors"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Portal Staf</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-surface border-b border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl space-y-2.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-status-pending-bg text-status-pending-fg text-[12px] font-medium">
              <Flame className="w-3.5 h-3.5" />
              <span>Freshly Marinated · Raw or Cooked</span>
            </div>
            <h1 className="text-[28px] sm:text-[32px] font-semibold text-on-surface tracking-tight leading-tight">
              Katalog Menu Meal Prep Harian
            </h1>
            <p className="text-[14px] text-muted-foreground leading-relaxed">
              Pilih lauk berprotein tinggi untuk kebutuhan harian atau paket
              langganan 7–30 hari. Tersedia opsi mentah siap masak maupun matang
              siap santap.
            </p>
          </div>

          <div className="bg-dark-panel text-white rounded-xl p-5 max-w-xs w-full shadow-sm space-y-2">
            <span className="text-[11px] font-semibold text-secondary-fixed uppercase tracking-wider">
              Guest Checkout
            </span>
            <p className="text-[13px] text-white/80">
              Pesan tanpa perlu membuat akun—cukup masukkan nomor WhatsApp aktif
              Anda saat checkout.
            </p>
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
            {products.map((product) => (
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

                <div className="px-5 pb-5 pt-3 border-t border-border/60 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-muted-foreground block">
                      Mulai dari
                    </span>
                    <span className="text-[17px] font-semibold font-mono text-on-surface">
                      {formatRupiah(product.base_price)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      alert(
                        `Menu "${product.name}" siap dihubungkan ke Keranjang & Guest Checkout pada Tahap 3!`,
                      )
                    }
                    className="h-9 px-3.5 rounded-lg bg-primary hover:bg-primary-dark text-on-primary text-[12px] font-medium flex items-center gap-1.5 transition-colors"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Pilih Menu</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      <footer className="border-t border-border bg-surface py-5 text-center text-[12px] text-muted-foreground">
        © 2026 PrepMaster V2 · Daily Meal Prep & Catering
      </footer>
    </div>
  );
}

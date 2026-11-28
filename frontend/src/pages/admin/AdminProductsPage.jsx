import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Power,
  Image as ImageIcon,
  X,
  Upload,
  ExternalLink,
} from "lucide-react";
import { Link } from "react-router-dom";
import { productService } from "@/services/productService";

const formatRupiah = (amount) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // all | active | inactive

  // Modal Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [basePrice, setBasePrice] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await productService.getAdminProducts();
      setProducts(res.data || []);
    } catch (err) {
      console.error("Gagal memuat produk:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const openCreateModal = () => {
    setEditingProduct(null);
    setName("");
    setDescription("");
    setBasePrice("");
    setIsActive(true);
    setPhotoFile(null);
    setPhotoPreview(null);
    setFormError("");
    setIsModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setName(product.name);
    setDescription(product.description || "");
    setBasePrice(String(product.base_price));
    setIsActive(product.is_active);
    setPhotoFile(null);
    setPhotoPreview(product.photo_url || null);
    setFormError("");
    setIsModalOpen(true);
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      setFormError("Format foto harus JPG, PNG, atau WEBP.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setFormError("Ukuran foto maksimal 2 MB.");
      return;
    }

    setFormError("");
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!name.trim()) {
      setFormError("Nama produk wajib diisi.");
      return;
    }
    if (!basePrice || Number(basePrice) < 0) {
      setFormError("Harga dasar harus berupa angka positif.");
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("name", name.trim());
      formData.append("description", description.trim());
      formData.append("base_price", String(Math.round(Number(basePrice))));
      formData.append("is_active", isActive ? "1" : "0");
      if (photoFile) {
        formData.append("photo", photoFile);
      }

      if (editingProduct) {
        await productService.updateProduct(editingProduct.id, formData);
      } else {
        await productService.createProduct(formData);
      }

      setIsModalOpen(false);
      await fetchProducts();
    } catch (err) {
      setFormError(
        err.response?.data?.message || "Gagal menyimpan data produk.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (product) => {
    try {
      await productService.toggleProductStatus(product.id, !product.is_active);
      await fetchProducts();
    } catch (err) {
      alert(err.response?.data?.message || "Gagal mengubah status produk.");
    }
  };

  const filteredProducts = products.filter((item) => {
    const matchSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.description || "")
        .toLowerCase()
        .includes(searchQuery.toLowerCase());

    if (statusFilter === "active") return matchSearch && item.is_active;
    if (statusFilter === "inactive") return matchSearch && !item.is_active;
    return matchSearch;
  });

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-secondary text-[12px] font-medium tracking-wider uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
            <span>Master Data · Kontrak 2.2 & 2.3</span>
          </div>
          <h1 className="text-[26px] font-semibold text-on-surface tracking-tight leading-tight">
            Menu Management
          </h1>
          <p className="text-[14px] text-muted-foreground">
            Kelola daftar produk meal prep, foto menu, harga dasar, dan
            ketersediaan katalog.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start md:self-auto">
          <Link
            to="/catalog"
            target="_blank"
            className="h-9 px-3.5 rounded-lg bg-surface border border-border text-on-surface flex items-center gap-1.5 hover:bg-surface-container-low transition-colors text-[13px] font-medium"
          >
            <ExternalLink className="w-4 h-4 text-muted-foreground" />
            <span>Lihat Katalog Publik</span>
          </Link>

          <button
            type="button"
            onClick={openCreateModal}
            className="h-9 px-4 rounded-lg bg-primary text-on-primary flex items-center gap-1.5 hover:bg-primary-dark transition-colors shadow-sm text-[13px] font-medium"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Produk</span>
          </button>
        </div>
      </section>

      {/* Filter & Table Container */}
      <section className="bg-surface rounded-xl border border-border shadow-sm p-6 flex flex-col gap-5">
        {/* Search & Filter Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama atau deskripsi menu..."
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-surface border border-border text-[13px] text-on-surface placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="flex items-center gap-1.5 bg-surface-container-low p-1 rounded-lg self-start">
            {[
              { id: "all", label: `Semua (${products.length})` },
              {
                id: "active",
                label: `Aktif (${products.filter((p) => p.is_active).length})`,
              },
              {
                id: "inactive",
                label: `Nonaktif (${products.filter((p) => !p.is_active).length})`,
              },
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
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto -mx-6 px-6">
          <table className="w-full text-left text-[13px] min-w-[720px]">
            <thead>
              <tr className="text-muted-foreground text-[12px] bg-surface-container-low/70">
                <th className="py-2.5 px-3.5 rounded-l-lg font-medium">MENU</th>
                <th className="py-2.5 px-3.5 font-medium">DESKRIPSI</th>
                <th className="py-2.5 px-3.5 text-right font-medium">
                  HARGA DASAR
                </th>
                <th className="py-2.5 px-3.5 text-center font-medium">
                  STATUS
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
                    colSpan={5}
                    className="py-10 text-center text-muted-foreground"
                  >
                    Memuat daftar produk...
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-10 text-center text-muted-foreground"
                  >
                    Tidak ada produk yang cocok dengan pencarian Anda.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr
                    key={product.id}
                    className="hover:bg-surface-container-low/50 transition-colors"
                  >
                    <td className="py-3.5 px-3.5">
                      <div className="flex items-center gap-3">
                        {product.photo_url ? (
                          <img
                            src={product.photo_url}
                            alt={product.name}
                            className="w-11 h-11 rounded-lg object-cover border border-border shrink-0"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-lg bg-surface-container-low border border-border flex items-center justify-center text-muted-foreground shrink-0">
                            <ImageIcon className="w-4 h-4" />
                          </div>
                        )}
                        <span className="font-medium text-on-surface">
                          {product.name}
                        </span>
                      </div>
                    </td>

                    <td className="py-3.5 px-3.5 text-on-surface-variant max-w-[280px]">
                      <p className="line-clamp-2 text-[12px]">
                        {product.description || "-"}
                      </p>
                    </td>

                    <td className="py-3.5 px-3.5 text-right font-mono font-medium text-on-surface">
                      {formatRupiah(product.base_price)}
                    </td>

                    <td className="py-3.5 px-3.5 text-center">
                      {product.is_active ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[12px] font-medium bg-status-paid-bg text-status-paid-fg">
                          Aktif
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[12px] font-medium bg-status-cancelled-bg text-status-cancelled-fg">
                          Nonaktif
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(product)}
                          title="Ubah Produk"
                          className="h-8 px-2.5 rounded-md border border-border bg-surface hover:bg-surface-container-low text-on-surface flex items-center gap-1 text-[12px] font-medium transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleStatus(product)}
                          title={
                            product.is_active
                              ? "Nonaktifkan dari katalog"
                              : "Aktifkan kembali"
                          }
                          className={`h-8 px-2.5 rounded-md border text-[12px] font-medium flex items-center gap-1 transition-colors ${
                            product.is_active
                              ? "border-error/25 text-status-cancelled-fg hover:bg-status-cancelled-bg"
                              : "border-success/30 text-status-paid-fg hover:bg-status-paid-bg"
                          }`}
                        >
                          <Power className="w-3.5 h-3.5" />
                          <span>
                            {product.is_active ? "Nonaktifkan" : "Aktifkan"}
                          </span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Modal Tambah / Edit Produk */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-surface rounded-xl border border-border shadow-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-border flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-on-surface">
                {editingProduct ? "Ubah Data Produk" : "Tambah Produk Baru"}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-md text-muted-foreground hover:text-on-surface hover:bg-surface-container-low"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
              {formError && (
                <div className="px-3.5 py-2.5 rounded-lg bg-status-cancelled-bg text-status-cancelled-fg text-[12px] font-medium">
                  {formError}
                </div>
              )}

              {/* Upload Preview Foto */}
              <div className="flex items-center gap-4">
                {photoPreview ? (
                  <img
                    src={photoPreview}
                    alt="Preview"
                    className="w-20 h-20 rounded-xl object-cover border border-border shrink-0"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-xl bg-surface-container-low border border-dashed border-outline-variant flex flex-col items-center justify-center text-muted-foreground shrink-0">
                    <ImageIcon className="w-5 h-5 mb-1" />
                    <span className="text-[10px]">No Photo</span>
                  </div>
                )}

                <div className="flex flex-col gap-1.5">
                  <label className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md border border-border bg-surface hover:bg-surface-container-low text-[12px] font-medium text-on-surface cursor-pointer w-fit">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Pilih Foto Menu</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handlePhotoChange}
                      className="hidden"
                    />
                  </label>
                  <span className="text-[11px] text-muted-foreground">
                    JPG, PNG, atau WEBP. Maksimal 2 MB.
                  </span>
                </div>
              </div>

              {/* Nama Produk */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[12px] font-medium text-on-surface">
                  Nama Produk <span className="text-error">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Chicken Breast Herb & Garlic (200g)"
                  className="h-9 px-3 rounded-md bg-surface border border-border text-[13px] text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              {/* Harga Dasar */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[12px] font-medium text-on-surface">
                  Harga Dasar Mentah (Rp) <span className="text-error">*</span>
                </label>
                <input
                  type="number"
                  min="0"
                  step="500"
                  required
                  value={basePrice}
                  onChange={(e) => setBasePrice(e.target.value)}
                  placeholder="25000"
                  className="h-9 px-3 rounded-md bg-surface border border-border text-[13px] font-mono text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <span className="text-[11px] text-muted-foreground">
                  Biaya tambahan matang (cooking surcharge) diatur terpisah di
                  menu Settings.
                </span>
              </div>

              {/* Deskripsi */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[12px] font-medium text-on-surface">
                  Deskripsi & Takaran Porsi
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Jelaskan berat gramasi, bumbu marinasi, atau saran penyajian..."
                  className="p-3 rounded-md bg-surface border border-border text-[13px] text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              {/* Status Aktif */}
              <label className="flex items-center gap-2 cursor-pointer select-none pt-1">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 rounded accent-primary"
                />
                <span className="text-[13px] text-on-surface">
                  Tampilkan langsung di katalog publik
                </span>
              </label>

              {/* Footer Actions */}
              <div className="pt-3 border-t border-border flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="h-9 px-4 rounded-lg border border-border bg-surface hover:bg-surface-container-low text-[13px] font-medium text-on-surface"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-9 px-4 rounded-lg bg-primary hover:bg-primary-dark text-on-primary text-[13px] font-medium disabled:opacity-60"
                >
                  {submitting ? "Menyimpan..." : "Simpan Produk"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

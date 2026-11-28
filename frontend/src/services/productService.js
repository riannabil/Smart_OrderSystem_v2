import api from "@/lib/axios";
import { initialProductsMock } from "@/mocks/productsMock";

// Ubah menjadi false setelah PR API Produk Ahmad (Kontrak 2.1 - 2.3) di-merge ke main
const USE_MOCK = false;

let mockStore = [...initialProductsMock];

export const productService = {
  // Kontrak 2.1: Katalog Publik (hanya is_active = true)
  async getPublicProducts() {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 250));
      return {
        status: "success",
        data: mockStore.filter((item) => item.is_active),
      };
    }
    const response = await api.get("/products");
    return response.data;
  },

  // Kontrak 2.2: Daftar Produk Admin (termasuk nonaktif)
  async getAdminProducts() {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 250));
      return {
        status: "success",
        data: [...mockStore],
      };
    }
    const response = await api.get("/admin/products");
    return response.data;
  },

  // Kontrak 2.3: Tambah Produk Baru (multipart/form-data)
  async createProduct(formData) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 300));
      const photoFile = formData.get("photo");
      const newProduct = {
        id: Date.now(),
        name: formData.get("name"),
        description: formData.get("description") || "",
        base_price: Number(formData.get("base_price")),
        photo_url:
          photoFile instanceof File && photoFile.size > 0
            ? URL.createObjectURL(photoFile)
            : null,
        is_active:
          formData.get("is_active") === "1" ||
          formData.get("is_active") === "true",
        created_at: new Date().toISOString(),
      };
      mockStore = [newProduct, ...mockStore];
      return {
        status: "success",
        message: "Produk berhasil ditambahkan (Mock)",
        data: newProduct,
      };
    }

    const response = await api.post("/admin/products", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  // Kontrak 2.3: Ubah Produk (POST dengan _method=PUT untuk mendukung file upload)
  async updateProduct(id, formData) {
    formData.append("_method", "PUT");

    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 300));
      const photoFile = formData.get("photo");
      mockStore = mockStore.map((item) => {
        if (item.id !== id) return item;
        return {
          ...item,
          name: formData.get("name"),
          description: formData.get("description") || "",
          base_price: Number(formData.get("base_price")),
          photo_url:
            photoFile instanceof File && photoFile.size > 0
              ? URL.createObjectURL(photoFile)
              : item.photo_url,
          is_active:
            formData.get("is_active") === "1" ||
            formData.get("is_active") === "true",
        };
      });
      return {
        status: "success",
        message: "Produk berhasil diperbarui (Mock)",
        data: mockStore.find((item) => item.id === id),
      };
    }

    const response = await api.post(`/admin/products/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  // Kontrak 2.3: Toggle Aktif/Nonaktif Produk
  async toggleProductStatus(id, isActive) {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 200));
      mockStore = mockStore.map((item) =>
        item.id === id ? { ...item, is_active: isActive } : item,
      );
      return {
        status: "success",
        message: "Status produk diperbarui (Mock)",
        data: mockStore.find((item) => item.id === id),
      };
    }

    const response = await api.patch(`/admin/products/${id}/status`, {
      is_active: isActive,
    });
    return response.data;
  },
};

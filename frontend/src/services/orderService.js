import api from "@/lib/axios";

export const orderService = {
  async getQuote(items) {
    const response = await api.post("/orders/quote", { items });
    return response.data;
  },

  async createOrder(payload) {
    const response = await api.post("/orders", payload);
    return response.data;
  },

  async parseWhatsappText(rawText) {
    const response = await api.post("/orders/parse-whatsapp", {
      raw_text: rawText,
    });
    return response.data;
  },

  async getAdminOrders(params = {}) {
    const response = await api.get("/admin/orders", { params });
    return response.data;
  },

  async getAdminOrderDetail(id) {
    const response = await api.get(`/admin/orders/${id}`);
    return response.data;
  },

  async updateOrderStatus(id, orderStatus) {
    const response = await api.patch(`/admin/orders/${id}/status`, {
      order_status: orderStatus,
    });
    return response.data;
  },
};

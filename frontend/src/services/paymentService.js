import api from "@/lib/axios";

export const paymentService = {
  async createMidtransSnap(orderIdentifier, phoneNumber) {
    const response = await api.post("/payments/midtrans/snap", {
      order_identifier: orderIdentifier,
      phone_number: phoneNumber,
    });
    return response.data;
  },

  async trackPublicOrder(orderIdentifier, phoneNumber) {
    const response = await api.get("/orders/track", {
      params: {
        order_identifier: orderIdentifier,
        phone_number: phoneNumber,
      },
    });
    return response.data;
  },

  async getAdminManualPayments(status = "all") {
    const response = await api.get("/admin/payments/manual", {
      params: { status },
    });
    return response.data;
  },

  async verifyManualPayment(paymentId, action, paymentReference = "") {
    const response = await api.patch(`/admin/payments/${paymentId}/verify`, {
      action,
      payment_reference: paymentReference || null,
    });
    return response.data;
  },
};

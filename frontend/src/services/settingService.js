import api from "@/lib/axios";

export const settingService = {
  async getPublicCookingSurcharge() {
    const response = await api.get("/settings/cooking-surcharge");
    return response.data;
  },

  async getAdminSettings() {
    const response = await api.get("/admin/settings");
    return response.data;
  },

  async updateCookingSurcharge(value) {
    const response = await api.put("/admin/settings/cooking-surcharge", {
      value: Number(value),
    });
    return response.data;
  },
};

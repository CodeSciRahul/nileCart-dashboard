import { apiClient } from "../lib/api.js";

export const getAdminStats = () => apiClient.get("/admin/stats");

export const listSellers = (params) => apiClient.get("/admin/sellers", { params });

export const getSellerById = (id) => apiClient.get(`/admin/sellers/${id}`);

export const approveSeller = (id, payload) =>
  apiClient.patch(`/admin/sellers/${id}/approve`, payload);

export const rejectSeller = (id, payload) =>
  apiClient.patch(`/admin/sellers/${id}/reject`, payload);

export const deactivateSeller = (id) =>
  apiClient.patch(`/admin/sellers/${id}/deactivate`);

export const reactivateSeller = (id) =>
  apiClient.patch(`/admin/sellers/${id}/reactivate`);

export const listUsers = (params) => apiClient.get("/admin/users", { params });

export const updateUserStatus = (id, payload) =>
  apiClient.patch(`/admin/users/${id}/status`, payload);

export const getAdminOrders = (params) => apiClient.get("/admin/orders", { params });

export const getAdminOrder = (id) => apiClient.get(`/admin/orders/${id}`);

export const updateAdminOrderStatus = (id, payload) =>
  apiClient.patch(`/admin/orders/${id}/status`, payload);

export const listAdminShipments = (params) =>
  apiClient.get("/admin/shipments", { params });

export const retryShipmentDispatch = (shipmentId, payload = {}) =>
  apiClient.post(`/admin/shipments/${shipmentId}/retry-task`, payload);

export const assignShipmentAgent = (shipmentId, payload) =>
  apiClient.post(`/admin/shipments/${shipmentId}/assign`, payload);

export const reAutoAssignShipment = (shipmentId) =>
  apiClient.post(`/admin/shipments/${shipmentId}/re-autoassign`);

export const cancelShipmentTask = (shipmentId) =>
  apiClient.post(`/admin/shipments/${shipmentId}/cancel-task`);

export const approveReturnShipment = (shipmentId) =>
  apiClient.post(`/admin/shipments/${shipmentId}/approve-return`);

export const markShipmentCodSettled = (shipmentId, payload = {}) =>
  apiClient.patch(`/admin/shipments/${shipmentId}/cod-settle`, payload);

export const getAdminPayoutSummary = () => apiClient.get("/admin/payouts/summary");

export const getEligibleSellerPayouts = () =>
  apiClient.get("/admin/payouts/eligible");

export const listCodPendingShipments = () =>
  apiClient.get("/admin/payouts/cod-pending");

export const listAdminPayouts = (params) =>
  apiClient.get("/admin/payouts", { params });

export const previewSellerPayout = (sellerId) =>
  apiClient.get(`/admin/payouts/sellers/${sellerId}/preview`);

export const executeSellerPayout = (sellerId, payload = {}) =>
  apiClient.post(`/admin/payouts/sellers/${sellerId}/pay`, payload);

export const retryPayout = (payoutId) =>
  apiClient.post(`/admin/payouts/${payoutId}/retry`);

export const getTookanTeams = () => apiClient.get("/admin/tookan/teams");

export const getTookanAgents = (params) =>
  apiClient.get("/admin/tookan/agents", { params });

export const listCoupons = () => apiClient.get("/admin/coupons");

export const createCoupon = (payload) => apiClient.post("/admin/coupons", payload);

export const updateCoupon = (id, payload) => apiClient.put(`/admin/coupons/${id}`, payload);

export const toggleCouponStatus = (id, payload) =>
  apiClient.patch(`/admin/coupons/${id}/status`, payload);

export const searchProducts = (params) =>
  apiClient.get("/products/search", { params });

export const listBanners = () => apiClient.get("/admin/banners");

export const createBanner = (payload) => apiClient.post("/admin/banners", payload);

export const updateBanner = (id, payload) => apiClient.put(`/admin/banners/${id}`, payload);

export const toggleBannerStatus = (id, payload) =>
  apiClient.patch(`/admin/banners/${id}/status`, payload);

export const deleteBanner = (id) => apiClient.delete(`/admin/banners/${id}`);

export const reorderBanners = (payload) =>
  apiClient.put("/admin/banners/reorder", payload);

export const listAdminCategories = (params) =>
  apiClient.get("/admin/categories", { params });

export const createAdminCategory = (payload) =>
  apiClient.post("/admin/categories", payload);

export const updateAdminCategory = (id, payload) =>
  apiClient.put(`/admin/categories/${id}`, payload);

export const deleteAdminCategory = (id) =>
  apiClient.delete(`/admin/categories/${id}`);

export const listAnnouncements = () => apiClient.get("/admin/announcements");

export const createAnnouncement = (payload) =>
  apiClient.post("/admin/announcements", payload);

export const updateAnnouncement = (id, payload) =>
  apiClient.put(`/admin/announcements/${id}`, payload);

export const deleteAnnouncement = (id) =>
  apiClient.delete(`/admin/announcements/${id}`);

export const toggleAnnouncementStatus = (id, payload) =>
  apiClient.patch(`/admin/announcements/${id}/status`, payload);

export const listHomeSections = () => apiClient.get("/admin/home-sections");

export const createHomeSection = (payload) =>
  apiClient.post("/admin/home-sections", payload);

export const updateHomeSection = (id, payload) =>
  apiClient.put(`/admin/home-sections/${id}`, payload);

export const deleteHomeSection = (id) =>
  apiClient.delete(`/admin/home-sections/${id}`);

export const toggleHomeSectionStatus = (id, payload) =>
  apiClient.patch(`/admin/home-sections/${id}/status`, payload);

export const reorderHomeSections = (payload) =>
  apiClient.put("/admin/home-sections/reorder", payload);

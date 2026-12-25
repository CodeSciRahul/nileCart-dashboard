import { apiClient } from "../lib/api.js";

export const getSellerOrders = (params) => apiClient.get("/orders/seller", { params });

export const getSellerOrder = (id) => apiClient.get(`/orders/seller/${id}`);

export const updateSellerOrderStatus = (id, payload) =>
  apiClient.patch(`/orders/seller/${id}/status`, payload);

export const acceptSellerShipment = (orderId, shipmentId, payload = {}) =>
  apiClient.patch(`/orders/seller/${orderId}/shipments/${shipmentId}/accept`, payload);

export const rejectSellerShipment = (orderId, shipmentId, payload = {}) =>
  apiClient.patch(`/orders/seller/${orderId}/shipments/${shipmentId}/reject`, payload);

export const packSellerShipment = (orderId, shipmentId, payload = {}) =>
  apiClient.patch(`/orders/seller/${orderId}/shipments/${shipmentId}/pack`, payload);

export const rescheduleSellerShipment = (orderId, shipmentId, payload = {}) =>
  apiClient.patch(
    `/orders/seller/${orderId}/shipments/${shipmentId}/reschedule`,
    payload
  );

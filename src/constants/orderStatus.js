import { formatCurrency } from "@/lib/currency.js";

export const ALL_ORDER_STATUSES = [
  "placed",
  "confirmed",
  "packed",
  "partially_shipped",
  "shipped",
  "out_for_delivery",
  "partially_delivered",
  "delivered",
  "delivery_failed",
  "cancelled",
  "returned",
];

export const SELLER_ORDER_STATUSES = [
  "confirmed",
  "packed",
  "shipped",
  "out_for_delivery",
  "delivered",
];

export const ORDER_STATUS_LABELS = {
  placed: "Placed",
  confirmed: "Confirmed",
  packed: "Packed",
  partially_shipped: "Partially shipped",
  shipped: "Shipped",
  out_for_delivery: "Out for delivery",
  partially_delivered: "Partially delivered",
  delivered: "Delivered",
  delivery_failed: "Delivery failed",
  cancelled: "Cancelled",
  returned: "Returned",
};

export const SHIPMENT_STATUS_LABELS = {
  pending: "Awaiting confirmation",
  confirmed: "Confirmed",
  packed: "Packed",
  awaiting_assignment: "Awaiting rider",
  rider_assigned: "Rider assigned",
  rider_accepted: "Rider accepted",
  heading_to_pickup: "Heading to pickup",
  arrived_at_pickup: "Arrived at pickup",
  picked_up: "Picked up",
  out_for_delivery: "Out for delivery",
  arrived_at_customer: "Arrived at customer",
  delivered: "Delivered",
  pickup_failed: "Pickup failed",
  delivery_failed: "Delivery failed",
  rto_initiated: "RTO initiated",
  returned: "Returned",
  cancelled: "Cancelled",
};

export const PRE_PICKUP_SHIPMENT_STATUSES = new Set([
  "pending",
  "confirmed",
  "packed",
  "awaiting_assignment",
  "rider_assigned",
  "rider_accepted",
  "heading_to_pickup",
  "arrived_at_pickup",
  "pickup_failed",
]);

export const formatUGX = (amount) => formatCurrency(amount);

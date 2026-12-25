import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DashboardLayout } from "@/components/layout/DashboardLayout.jsx";
import { ProtectedRoute } from "@/components/ProtectedRoute.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Label } from "@/components/ui/label.jsx";
import { Select } from "@/components/ui/table.jsx";
import { Badge } from "@/components/ui/badge.jsx";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card.jsx";
import {
  getSellerOrder,
  updateSellerOrderStatus,
  acceptSellerShipment,
  rejectSellerShipment,
  packSellerShipment,
  rescheduleSellerShipment,
} from "@/services/orderService.js";
import { queryKeys } from "@/lib/queryKeys.js";
import { toast } from "sonner";
import {
  ExternalLink,
  MapPin,
  PackageCheck,
  ShieldCheck,
  Truck,
  XCircle,
} from "lucide-react";
import {
  ORDER_STATUS_LABELS,
  PRE_PICKUP_SHIPMENT_STATUSES,
  SELLER_ORDER_STATUSES,
  SHIPMENT_STATUS_LABELS,
  formatUGX,
} from "@/constants/orderStatus.js";

function OrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("");
  const [rejectReason, setRejectReason] = useState("");
  const [showRejectBox, setShowRejectBox] = useState(false);
  const [pickupSlot, setPickupSlot] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.seller.order(id),
    queryFn: () => getSellerOrder(id),
  });

  const order = data?.order;
  const shipment = order?.shipments?.find((s) => s.type !== "return") || order?.shipments?.[0];

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.seller.order(id) });
    queryClient.invalidateQueries({ queryKey: ["seller", "orders"] });
  };

  const legacyStatusMutation = useMutation({
    mutationFn: (payload) => updateSellerOrderStatus(id, payload),
    onSuccess: () => {
      toast.success("Order status updated");
      invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const acceptMutation = useMutation({
    mutationFn: () => acceptSellerShipment(id, shipment._id),
    onSuccess: () => {
      toast.success("Order accepted");
      invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const rejectMutation = useMutation({
    mutationFn: () =>
      rejectSellerShipment(id, shipment._id, {
        reason: rejectReason.trim() || "Rejected by seller",
      }),
    onSuccess: () => {
      toast.success("Shipment rejected and inventory restored");
      setShowRejectBox(false);
      setRejectReason("");
      invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const packMutation = useMutation({
    mutationFn: () =>
      packSellerShipment(id, shipment._id, {
        ...(pickupSlot ? { scheduledPickupAt: new Date(pickupSlot).toISOString() } : {}),
      }),
    onSuccess: (res) => {
      if (res?.dispatch?.created) {
        toast.success("Marked packed & Tookan courier pickup requested");
      } else if (res?.dispatch?.deferred) {
        toast.error(
          res.dispatch.error ||
            "Tookan dispatch failed — please review dispatch issue and retry."
        );
      } else {
        toast.success("Shipment marked packed");
      }
      invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const rescheduleMutation = useMutation({
    mutationFn: () =>
      rescheduleSellerShipment(id, shipment._id, {
        scheduledPickupAt: pickupSlot ? new Date(pickupSlot).toISOString() : undefined,
      }),
    onSuccess: () => {
      toast.success("Pickup/delivery rescheduled");
      invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  if (isLoading) {
    return (
      <DashboardLayout title="Order detail" variant="seller">
        <p className="text-muted-foreground text-sm">Loading...</p>
      </DashboardLayout>
    );
  }

  if (!order) {
    return (
      <DashboardLayout title="Order detail" variant="seller">
        <p className="text-muted-foreground text-sm">Order not found.</p>
      </DashboardLayout>
    );
  }

  const busy =
    acceptMutation.isPending ||
    rejectMutation.isPending ||
    packMutation.isPending ||
    rescheduleMutation.isPending ||
    legacyStatusMutation.isPending;

  const canAccept = shipment?.status === "pending";
  const canPack = ["pending", "confirmed"].includes(shipment?.status);
  const canRetryDispatch =
    shipment?.status === "packed" && !shipment?.tookan?.pickupJobId;
  const canReject =
    shipment &&
    shipment.status !== "cancelled" &&
    shipment.status !== "returned" &&
    PRE_PICKUP_SHIPMENT_STATUSES.has(shipment.status);
  const canReschedule = ["pickup_failed", "delivery_failed"].includes(shipment?.status);

  const displayItems = shipment?.items?.length ? shipment.items : order.items;
  const trackingLink =
    shipment?.tookan?.deliveryTrackingLink || shipment?.tookan?.pickupTrackingLink;

  return (
    <DashboardLayout title={`Order ${order.orderNumber}`} variant="seller">
      <div className="mb-4">
        <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
          Back
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex flex-wrap items-center gap-2">
              Order info
              <Badge variant="secondary">
                {ORDER_STATUS_LABELS[order.orderStatus] || order.orderStatus}
              </Badge>
              {shipment && (
                <Badge variant="outline">
                  {SHIPMENT_STATUS_LABELS[shipment.status] || shipment.status}
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>Customer: {order.user?.name || order.user?.email}</p>
            <p>
              Shipment Total:{" "}
              <strong>{formatUGX(shipment?.itemsSubtotal ?? order.total)}</strong>
            </p>
            <p>
              Payment: {order.paymentMethod?.toUpperCase()} ({order.paymentStatus})
            </p>
            <p>Placed: {new Date(order.createdAt).toLocaleString()}</p>
            {order.shippingAddress && (
              <div className="mt-2 rounded-md border border-border bg-muted/30 p-3 text-xs space-y-1">
                <p className="flex items-center gap-1 font-semibold">
                  <MapPin className="size-3.5" /> Delivery Destination
                </p>
                <p>
                  {order.shippingAddress.fullName} · {order.shippingAddress.mobileNumber}
                </p>
                <p>
                  {[
                    order.shippingAddress.addressLine,
                    order.shippingAddress.locality,
                    order.shippingAddress.city,
                    order.shippingAddress.state,
                    order.shippingAddress.country,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {shipment ? (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2">
                  <Truck className="size-4" /> Fulfillment & Tookan Dispatch
                </span>
                {shipment.tookan?.syncState && shipment.tookan.syncState !== "idle" && (
                  <Badge variant="outline">Sync: {shipment.tookan.syncState}</Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              {shipment.tookan?.pickupJobId && (
                <div className="rounded-md border border-border bg-muted/30 p-3 space-y-1 text-xs">
                  <p>
                    Tookan Pickup Job: <strong>#{shipment.tookan.pickupJobId}</strong> ·
                    Delivery Job: <strong>#{shipment.tookan.deliveryJobId || "—"}</strong>
                  </p>
                  {shipment.tookan.fleetName && (
                    <p>
                      Courier: <strong>{shipment.tookan.fleetName}</strong>
                      {shipment.tookan.fleetPhone ? ` (${shipment.tookan.fleetPhone})` : ""}
                    </p>
                  )}
                  {shipment.otp?.pickupOtp && (
                    <p className="flex items-center gap-1 text-amber-700 font-semibold">
                      <ShieldCheck className="size-3.5" /> Pickup Handoff OTP:{" "}
                      {shipment.otp.pickupOtp}
                    </p>
                  )}
                  {trackingLink && (
                    <a
                      href={trackingLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-primary hover:underline pt-1"
                    >
                      Open Live Tookan Map <ExternalLink className="size-3" />
                    </a>
                  )}
                </div>
              )}

              {shipment.tookan?.lastError && !shipment.tookan?.pickupJobId && (
                <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive space-y-2">
                  <p>
                    <strong>Tookan Sync Error:</strong> {shipment.tookan.lastError}
                  </p>
                  {/pickup/i.test(shipment.tookan.lastError) && (
                    <Link
                      to="/seller/profile"
                      className="inline-flex font-semibold underline underline-offset-2"
                    >
                      Update Store Pickup Address in Profile →
                    </Link>
                  )}
                </div>
              )}

              {shipment.failureReason && (
                <p className="rounded-md border border-destructive/30 bg-destructive/10 p-2 text-xs text-destructive">
                  Issue: {shipment.failureReason}
                </p>
              )}

              {(canPack || canRetryDispatch || canReschedule) && (
                <div className="space-y-1.5">
                  <Label className="text-xs">Optional Pickup Time</Label>
                  <Input
                    type="datetime-local"
                    value={pickupSlot}
                    onChange={(e) => setPickupSlot(e.target.value)}
                  />
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                {canAccept && (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busy}
                    onClick={() => acceptMutation.mutate()}
                  >
                    Accept Order
                  </Button>
                )}

                {canPack && (
                  <Button
                    size="sm"
                    disabled={busy}
                    onClick={() => packMutation.mutate()}
                  >
                    <PackageCheck className="mr-1.5 size-4" />
                    Mark Packed & Request Pickup
                  </Button>
                )}

                {canRetryDispatch && (
                  <Button
                    size="sm"
                    disabled={busy}
                    onClick={() => packMutation.mutate()}
                  >
                    <Truck className="mr-1.5 size-4" />
                    Retry Tookan Pickup Request
                  </Button>
                )}

                {canReschedule && (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busy}
                    onClick={() => rescheduleMutation.mutate()}
                  >
                    Reschedule Pickup
                  </Button>
                )}

                {canReject && !showRejectBox && (
                  <Button
                    size="sm"
                    variant="destructive"
                    disabled={busy}
                    onClick={() => setShowRejectBox(true)}
                  >
                    <XCircle className="mr-1.5 size-4" />
                    Reject Shipment
                  </Button>
                )}
              </div>

              {showRejectBox && (
                <div className="space-y-2 rounded-md border border-destructive/30 p-3">
                  <Label className="text-xs">Rejection reason</Label>
                  <Input
                    placeholder="e.g. Out of stock / damaged item"
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                  />
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="destructive"
                      disabled={busy}
                      onClick={() => rejectMutation.mutate()}
                    >
                      Confirm Rejection
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setShowRejectBox(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}

              {shipment.pod?.signatureUrl || shipment.pod?.imageUrls?.length > 0 ? (
                <div className="space-y-1 border-t border-border pt-2 text-xs">
                  <p className="font-semibold">Proof of Delivery</p>
                  <div className="flex flex-wrap gap-2">
                    {shipment.pod.signatureUrl && (
                      <a
                        href={shipment.pod.signatureUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-primary hover:underline"
                      >
                        Signature Image
                      </a>
                    )}
                    {shipment.pod.imageUrls?.map((url, idx) => (
                      <a
                        key={idx}
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-primary hover:underline"
                      >
                        Photo #{idx + 1}
                      </a>
                    ))}
                  </div>
                </div>
              ) : null}
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Update status</CardTitle>
            </CardHeader>
            <CardContent className="flex gap-2">
              <Select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="flex-1"
              >
                <option value="">Select status</option>
                {SELLER_ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {ORDER_STATUS_LABELS[s] || s}
                  </option>
                ))}
              </Select>
              <Button
                disabled={!status || legacyStatusMutation.isPending}
                onClick={() => legacyStatusMutation.mutate({ status })}
              >
                Update
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Items</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm">
            {displayItems.map((item, i) => (
              <li key={i} className="flex justify-between border-b border-border pb-2">
                <span>
                  {item.title} × {item.quantity}
                  {item.size ? ` (${item.size})` : ""}
                </span>
                <span>{formatUGX(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}

export default function OrderDetail() {
  return (
    <ProtectedRoute roles={["seller"]} requireApprovedSeller>
      <OrderDetailPage />
    </ProtectedRoute>
  );
}

import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DashboardLayout } from "@/components/layout/DashboardLayout.jsx";
import { ProtectedRoute } from "@/components/ProtectedRoute.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Select } from "@/components/ui/table.jsx";
import { Badge } from "@/components/ui/badge.jsx";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card.jsx";
import {
  getAdminOrder,
  updateAdminOrderStatus,
  retryShipmentDispatch,
  reAutoAssignShipment,
  cancelShipmentTask,
  approveReturnShipment,
} from "@/services/adminService.js";
import { queryKeys } from "@/lib/queryKeys.js";
import {
  ALL_ORDER_STATUSES,
  ORDER_STATUS_LABELS,
  SHIPMENT_STATUS_LABELS,
  formatUGX,
} from "@/constants/orderStatus.js";
import { toast } from "sonner";
import { ExternalLink } from "lucide-react";

function AdminOrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [newStatus, setNewStatus] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.admin.order(id),
    queryFn: () => getAdminOrder(id),
  });

  const order = data?.order;

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.admin.order(id) });
    queryClient.invalidateQueries({ queryKey: ["admin", "orders"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "shipments"] });
  };

  const statusMutation = useMutation({
    mutationFn: (status) => updateAdminOrderStatus(id, { status }),
    onSuccess: () => {
      toast.success("Order status updated");
      setNewStatus("");
      invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const retryMutation = useMutation({
    mutationFn: (shipmentId) => retryShipmentDispatch(shipmentId),
    onSuccess: () => {
      toast.success("Tookan dispatch executed");
      invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const reAutoMutation = useMutation({
    mutationFn: (shipmentId) => reAutoAssignShipment(shipmentId),
    onSuccess: () => {
      toast.success("Re-autoassign requested");
      invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const cancelTaskMutation = useMutation({
    mutationFn: (shipmentId) => cancelShipmentTask(shipmentId),
    onSuccess: () => {
      toast.success("Tookan task cancelled");
      invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const approveReturnMutation = useMutation({
    mutationFn: (shipmentId) => approveReturnShipment(shipmentId),
    onSuccess: () => {
      toast.success("Return pickup scheduled");
      invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  if (isLoading) {
    return (
      <DashboardLayout title="Order detail" variant="admin">
        <p className="text-muted-foreground text-sm">Loading...</p>
      </DashboardLayout>
    );
  }

  if (!order) {
    return (
      <DashboardLayout title="Order detail" variant="admin">
        <p className="text-muted-foreground text-sm">Order not found.</p>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title={`Order ${order.orderNumber}`} variant="admin">
      <div className="mb-4">
        <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
          Back
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Order Summary
              <Badge variant="secondary">
                {ORDER_STATUS_LABELS[order.orderStatus] || order.orderStatus}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>Customer: {order.user?.name || order.user?.email}</p>
            <p>Total: {formatUGX(order.total)}</p>
            <p>
              Payment: {order.paymentMethod?.toUpperCase()} ({order.paymentStatus})
              {order.refundedAmount > 0 ? ` · Refunded ${formatUGX(order.refundedAmount)}` : ""}
            </p>
            <p>Placed: {new Date(order.createdAt).toLocaleString()}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Admin Override</CardTitle>
          </CardHeader>
          <CardContent className="flex gap-2">
            <Select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              className="flex-1"
            >
              <option value="">Select order status</option>
              {ALL_ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {ORDER_STATUS_LABELS[s] || s}
                </option>
              ))}
            </Select>
            <Button
              disabled={!newStatus || statusMutation.isPending}
              onClick={() => statusMutation.mutate(newStatus)}
            >
              Apply
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Shipments ({order.shipments?.length || 0})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {!order.shipments?.length ? (
            <p className="text-sm text-muted-foreground">No shipment records for this order.</p>
          ) : (
            order.shipments.map((s) => {
              const trackUrl =
                s.tookan?.deliveryTrackingLink || s.tookan?.pickupTrackingLink;
              return (
                <div
                  key={s._id}
                  className="rounded-lg border border-border p-4 space-y-2 text-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <strong>{s.shipmentNumber}</strong>
                      <Badge variant="outline">{s.type}</Badge>
                      <Badge variant="secondary">
                        {SHIPMENT_STATUS_LABELS[s.status] || s.status}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        Seller: {s.seller?.storeName || "—"}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {trackUrl && (
                        <Button size="sm" variant="outline" asChild>
                          <a href={trackUrl} target="_blank" rel="noreferrer">
                            Live Map <ExternalLink className="ml-1 size-3" />
                          </a>
                        </Button>
                      )}
                      {s.type === "return" && s.status === "pending" && (
                        <Button
                          size="sm"
                          onClick={() => approveReturnMutation.mutate(s._id)}
                        >
                          Approve Return
                        </Button>
                      )}
                      {!s.tookan?.pickupJobId && s.status === "packed" && (
                        <Button size="sm" onClick={() => retryMutation.mutate(s._id)}>
                          Dispatch to Tookan
                        </Button>
                      )}
                      {s.tookan?.pickupJobId && (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => reAutoMutation.mutate(s._id)}
                          >
                            Re-AutoAssign
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => cancelTaskMutation.mutate(s._id)}
                          >
                            Cancel Tookan Task
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Pickup Job: #{s.tookan?.pickupJobId || "—"} · Delivery Job: #
                    {s.tookan?.deliveryJobId || "—"} · Courier:{" "}
                    {s.tookan?.fleetName || "Unassigned"} · Sync:{" "}
                    {s.tookan?.syncState || "idle"}
                  </div>
                  {s.tookan?.lastError && !s.tookan?.pickupJobId && (
                    <p className="text-xs text-destructive">
                      Tookan Error: {s.tookan.lastError}
                    </p>
                  )}
                  {s.failureReason && (
                    <p className="text-xs text-destructive">Failure: {s.failureReason}</p>
                  )}
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}

export default function AdminOrderDetail() {
  return (
    <ProtectedRoute roles={["admin"]}>
      <AdminOrderDetailPage />
    </ProtectedRoute>
  );
}

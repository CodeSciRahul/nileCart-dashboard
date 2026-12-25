import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout.jsx";
import { ProtectedRoute } from "@/components/ProtectedRoute.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Select } from "@/components/ui/table.jsx";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table.jsx";
import { Badge } from "@/components/ui/badge.jsx";
import { Pagination } from "@/components/ui/pagination.jsx";
import {
  listAdminShipments,
  retryShipmentDispatch,
  reAutoAssignShipment,
  assignShipmentAgent,
  cancelShipmentTask,
  approveReturnShipment,
} from "@/services/adminService.js";
import { queryKeys } from "@/lib/queryKeys.js";
import { SHIPMENT_STATUS_LABELS } from "@/constants/orderStatus.js";
import { toast } from "sonner";
import { ExternalLink, RefreshCw, Truck } from "lucide-react";

function AdminShipmentsPage() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("");
  const [syncState, setSyncState] = useState("");
  const [type, setType] = useState("");
  const [page, setPage] = useState(1);
  const [assigningId, setAssigningId] = useState(null);
  const [teamId, setTeamId] = useState("");
  const [fleetId, setFleetId] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.admin.shipments({ status, syncState, type, page }),
    queryFn: () =>
      listAdminShipments({
        page,
        limit: 15,
        ...(status ? { status } : {}),
        ...(syncState ? { syncState } : {}),
        ...(type ? { type } : {}),
      }),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["admin", "shipments"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "orders"] });
  };

  const retryMutation = useMutation({
    mutationFn: (id) => retryShipmentDispatch(id),
    onSuccess: () => {
      toast.success("Tookan dispatch executed");
      invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const reAutoMutation = useMutation({
    mutationFn: (id) => reAutoAssignShipment(id),
    onSuccess: () => {
      toast.success("Re-autoassign requested");
      invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const assignMutation = useMutation({
    mutationFn: ({ id, payload }) => assignShipmentAgent(id, payload),
    onSuccess: () => {
      toast.success("Agent assigned");
      setAssigningId(null);
      setTeamId("");
      setFleetId("");
      invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const cancelMutation = useMutation({
    mutationFn: (id) => cancelShipmentTask(id),
    onSuccess: () => {
      toast.success("Tookan task cancelled");
      invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const approveReturnMutation = useMutation({
    mutationFn: (id) => approveReturnShipment(id),
    onSuccess: () => {
      toast.success("Return approved and reverse pickup scheduled");
      invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const shipments = data?.shipments || [];
  const pagination = data?.pagination || { page: 1, pages: 1, total: 0 };

  return (
    <DashboardLayout title="Shipments & Dispatch" variant="admin">
      <div className="mb-4 flex flex-wrap gap-3">
        <Select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="w-52"
        >
          <option value="">All shipment statuses</option>
          {Object.entries(SHIPMENT_STATUS_LABELS).map(([k, label]) => (
            <option key={k} value={k}>
              {label}
            </option>
          ))}
        </Select>

        <Select
          value={syncState}
          onChange={(e) => {
            setSyncState(e.target.value);
            setPage(1);
          }}
          className="w-44"
        >
          <option value="">All sync states</option>
          <option value="idle">Idle</option>
          <option value="creating">Creating</option>
          <option value="synced">Synced</option>
          <option value="failed">Sync Failed</option>
        </Select>

        <Select
          value={type}
          onChange={(e) => {
            setType(e.target.value);
            setPage(1);
          }}
          className="w-36"
        >
          <option value="">All types</option>
          <option value="forward">Forward</option>
          <option value="return">Return</option>
        </Select>
      </div>

      {isLoading ? (
        <p className="text-muted-foreground text-sm">Loading shipments...</p>
      ) : shipments.length === 0 ? (
        <p className="text-muted-foreground text-sm">No shipments found.</p>
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Shipment</TableHead>
                <TableHead>Order</TableHead>
                <TableHead>Seller</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Tookan Jobs</TableHead>
                <TableHead>Courier</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {shipments.map((s) => {
                const trackUrl =
                  s.tookan?.deliveryTrackingLink || s.tookan?.pickupTrackingLink;
                return (
                  <TableRow key={s._id}>
                    <TableCell className="font-medium">
                      <div>{s.shipmentNumber}</div>
                      <Badge variant="outline" className="mt-1 text-[10px]">
                        {s.type}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {s.order ? (
                        <Link
                          to={`/admin/orders/${s.order._id}`}
                          className="text-primary hover:underline"
                        >
                          {s.order.orderNumber}
                        </Link>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell>{s.seller?.storeName || "—"}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        {SHIPMENT_STATUS_LABELS[s.status] || s.status}
                      </Badge>
                      {s.tookan?.syncState === "failed" && (
                        <p className="mt-1 text-[11px] text-destructive">
                          Sync failed: {s.tookan.lastError}
                        </p>
                      )}
                    </TableCell>
                    <TableCell className="text-xs">
                      {s.tookan?.pickupJobId ? (
                        <div>
                          <div>PU #{s.tookan.pickupJobId}</div>
                          <div>DL #{s.tookan.deliveryJobId || "—"}</div>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">Not dispatched</span>
                      )}
                    </TableCell>
                    <TableCell className="text-xs">
                      {s.tookan?.fleetName || "Unassigned"}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        {trackUrl && (
                          <Button size="sm" variant="outline" asChild>
                            <a href={trackUrl} target="_blank" rel="noreferrer">
                              <ExternalLink className="size-3.5" />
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
                          <Button
                            size="sm"
                            onClick={() => retryMutation.mutate(s._id)}
                          >
                            <RefreshCw className="mr-1 size-3" />
                            Dispatch
                          </Button>
                        )}
                        {s.tookan?.pickupJobId && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => reAutoMutation.mutate(s._id)}
                            >
                              Auto-assign
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setAssigningId(s._id);
                                setTeamId(s.tookan?.teamId ? String(s.tookan.teamId) : "");
                                setFleetId(s.tookan?.fleetId || "");
                              }}
                            >
                              <Truck className="mr-1 size-3" />
                              Assign
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => cancelMutation.mutate(s._id)}
                            >
                              Cancel Task
                            </Button>
                          </>
                        )}
                      </div>
                      {assigningId === s._id && (
                        <div className="mt-2 flex justify-end gap-1.5">
                          <Input
                            placeholder="Team ID"
                            value={teamId}
                            onChange={(e) => setTeamId(e.target.value)}
                            className="h-8 w-24 text-xs"
                          />
                          <Input
                            placeholder="Fleet ID"
                            value={fleetId}
                            onChange={(e) => setFleetId(e.target.value)}
                            className="h-8 w-24 text-xs"
                          />
                          <Button
                            size="sm"
                            onClick={() =>
                              assignMutation.mutate({
                                id: s._id,
                                payload: {
                                  ...(teamId ? { teamId: Number(teamId) } : {}),
                                  ...(fleetId ? { fleetId: Number(fleetId) } : {}),
                                },
                              })
                            }
                          >
                            Save
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setAssigningId(null)}
                          >
                            ×
                          </Button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>

          {pagination.pages > 1 && (
            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.pages}
              totalItems={pagination.total}
              onPageChange={setPage}
            />
          )}
        </>
      )}
    </DashboardLayout>
  );
}

export default function AdminShipments() {
  return (
    <ProtectedRoute roles={["admin"]}>
      <AdminShipmentsPage />
    </ProtectedRoute>
  );
}

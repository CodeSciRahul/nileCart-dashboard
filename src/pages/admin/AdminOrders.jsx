import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DashboardLayout } from "@/components/layout/DashboardLayout.jsx";
import { ProtectedRoute } from "@/components/ProtectedRoute.jsx";
import { Button } from "@/components/ui/button.jsx";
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
import { getAdminOrders, updateAdminOrderStatus } from "@/services/adminService.js";
import { queryKeys } from "@/lib/queryKeys.js";
import { toast } from "sonner";

import {
  ALL_ORDER_STATUSES,
  ORDER_STATUS_LABELS,
  formatUGX,
} from "@/constants/orderStatus.js";

function AdminOrdersPage() {
  const queryClient = useQueryClient();
  const [filterStatus, setFilterStatus] = useState("");
  const [page, setPage] = useState(1);
  const [updateId, setUpdateId] = useState(null);
  const [newStatus, setNewStatus] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.admin.orders({ status: filterStatus, page }),
    queryFn: () =>
      getAdminOrders({
        page,
        limit: 10,
        ...(filterStatus ? { status: filterStatus } : {}),
      }),
  });

  const mutation = useMutation({
    mutationFn: ({ id, status }) => updateAdminOrderStatus(id, { status }),
    onSuccess: () => {
      toast.success("Order updated");
      setUpdateId(null);
      setNewStatus("");
      queryClient.invalidateQueries({ queryKey: ["admin", "orders"] });
    },
  });

  const orders = data?.orders || [];
  const pagination = data?.pagination || { page: 1, pages: 1, total: orders.length };

  const handleStatusFilterChange = (status) => {
    setFilterStatus(status);
    setPage(1);
  };

  return (
    <DashboardLayout title="Orders" variant="admin">
      <div className="mb-4">
        <Select
          value={filterStatus}
          onChange={(e) => handleStatusFilterChange(e.target.value)}
          className="w-48"
        >
          <option value="">All statuses</option>
          {ALL_ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {ORDER_STATUS_LABELS[s] || s}
            </option>
          ))}
        </Select>
      </div>

      {isLoading ? (
        <p className="text-muted-foreground text-sm">Loading...</p>
      ) : (
        <>
          <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order #</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order) => (
              <TableRow key={order._id}>
                <TableCell className="font-medium">
                  <Link
                    to={`/admin/orders/${order._id}`}
                    className="text-primary hover:underline"
                  >
                    {order.orderNumber}
                  </Link>
                </TableCell>
                <TableCell>{order.user?.email || "—"}</TableCell>
                <TableCell>{formatUGX(order.total)}</TableCell>
                <TableCell>
                  <Badge variant="secondary">
                    {ORDER_STATUS_LABELS[order.orderStatus] || order.orderStatus}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  {updateId === order._id ? (
                    <div className="flex justify-end gap-2">
                      <Select
                        value={newStatus}
                        onChange={(e) => setNewStatus(e.target.value)}
                        className="w-40"
                      >
                        <option value="">Status</option>
                        {ALL_ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {ORDER_STATUS_LABELS[s] || s}
                          </option>
                        ))}
                      </Select>
                      <Button
                        size="sm"
                        disabled={!newStatus}
                        onClick={() => mutation.mutate({ id: order._id, status: newStatus })}
                      >
                        Save
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setUpdateId(null)}>
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <div className="flex justify-end gap-2">
                      <Button size="sm" variant="outline" asChild>
                        <Link to={`/admin/orders/${order._id}`}>Manage</Link>
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setUpdateId(order._id)}>
                        Update
                      </Button>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ))}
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

export default function AdminOrders() {
  return (
    <ProtectedRoute roles={["admin"]}>
      <AdminOrdersPage />
    </ProtectedRoute>
  );
}

import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { DashboardLayout } from "@/components/layout/DashboardLayout.jsx";
import { ProtectedRoute } from "@/components/ProtectedRoute.jsx";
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
import { getSellerOrders } from "@/services/orderService.js";
import { queryKeys } from "@/lib/queryKeys.js";
import {
  ALL_ORDER_STATUSES,
  ORDER_STATUS_LABELS,
  SHIPMENT_STATUS_LABELS,
  formatUGX,
} from "@/constants/orderStatus.js";
import { useState } from "react";

function OrdersPage() {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.seller.orders({ status, page }),
    queryFn: () => getSellerOrders({ page, limit: 10, ...(status ? { status } : {}) }),
  });

  const orders = data?.orders || [];
  const pagination = data?.pagination || { page: 1, pages: 1, total: orders.length };

  const handleStatusChange = (newStatus) => {
    setStatus(newStatus);
    setPage(1);
  };

  return (
    <DashboardLayout title="Orders" variant="seller">
      <div className="mb-4">
        <Select
          value={status}
          onChange={(e) => handleStatusChange(e.target.value)}
          className="w-52"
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
      ) : orders.length === 0 ? (
        <p className="text-muted-foreground text-sm">No orders found.</p>
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order #</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Order Status</TableHead>
                <TableHead>Delivery</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => {
                const shipment = order.shipments?.[0];
                return (
                  <TableRow key={order._id}>
                    <TableCell className="font-medium">{order.orderNumber}</TableCell>
                    <TableCell>{order.user?.name || order.user?.email || "—"}</TableCell>
                    <TableCell>{formatUGX(shipment?.itemsSubtotal ?? order.total)}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        {ORDER_STATUS_LABELS[order.orderStatus] || order.orderStatus}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {shipment ? (
                        <Badge variant="outline">
                          {SHIPMENT_STATUS_LABELS[shipment.status] || shipment.status}
                        </Badge>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell>{new Date(order.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell className="text-right">
                      <Link
                        to={`/seller/orders/${order._id}`}
                        className="text-primary text-sm font-medium hover:underline"
                      >
                        Manage
                      </Link>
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

export default function Orders() {
  return (
    <ProtectedRoute roles={["seller"]} requireApprovedSeller>
      <OrdersPage />
    </ProtectedRoute>
  );
}

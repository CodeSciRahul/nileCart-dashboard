import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DashboardLayout } from "@/components/layout/DashboardLayout.jsx";
import { ProtectedRoute } from "@/components/ProtectedRoute.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Badge } from "@/components/ui/badge.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Label } from "@/components/ui/label.jsx";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card.jsx";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Select,
} from "@/components/ui/table.jsx";
import { Pagination } from "@/components/ui/pagination.jsx";
import {
  getAdminPayoutSummary,
  getEligibleSellerPayouts,
  listCodPendingShipments,
  listAdminPayouts,
  previewSellerPayout,
  executeSellerPayout,
  retryPayout,
  markShipmentCodSettled,
} from "@/services/adminService.js";
import { queryKeys } from "@/lib/queryKeys.js";
import { formatCurrency } from "@/lib/currency.js";
import { toast } from "sonner";
import {
  Banknote,
  CheckCircle2,
  Clock,
  RefreshCw,
  Send,
  Wallet,
} from "lucide-react";

const PAYOUT_STATUS_VARIANTS = {
  paid: "success",
  processing: "secondary",
  pending: "outline",
  failed: "destructive",
  cancelled: "outline",
};

function formatDestination(dest = {}) {
  if (dest.method === "mobile_money") {
    return `${dest.network || "MoMo"} · ${dest.phoneNumber || "—"}`;
  }
  if (dest.method === "bank") {
    return `${dest.bankName || dest.bankCode || "Bank"} · ${dest.accountNumber || "—"}`;
  }
  if (dest.method === "manual") {
    return "Manual offline";
  }
  return "Not configured";
}

function AdminPayoutsPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState("eligible");
  const [historyStatus, setHistoryStatus] = useState("");
  const [historyPage, setHistoryPage] = useState(1);

  const [selectedSellerId, setSelectedSellerId] = useState(null);
  const [payMode, setPayMode] = useState("flutterwave");
  const [manualReference, setManualReference] = useState("");
  const [payNote, setPayNote] = useState("");

  const { data: summaryData, isLoading: summaryLoading } = useQuery({
    queryKey: queryKeys.admin.payoutSummary,
    queryFn: getAdminPayoutSummary,
  });

  const { data: eligibleData, isLoading: eligibleLoading } = useQuery({
    queryKey: queryKeys.admin.payoutEligible,
    queryFn: getEligibleSellerPayouts,
  });

  const { data: codData, isLoading: codLoading } = useQuery({
    queryKey: queryKeys.admin.payoutCodPending,
    queryFn: listCodPendingShipments,
    enabled: tab === "cod",
  });

  const { data: historyData, isLoading: historyLoading } = useQuery({
    queryKey: queryKeys.admin.payouts({ status: historyStatus, page: historyPage }),
    queryFn: () =>
      listAdminPayouts({
        ...(historyStatus ? { status: historyStatus } : {}),
        page: historyPage,
        limit: 15,
      }),
    enabled: tab === "history",
  });

  const { data: previewData, isLoading: previewLoading } = useQuery({
    queryKey: queryKeys.admin.payoutPreview(selectedSellerId),
    queryFn: () => previewSellerPayout(selectedSellerId),
    enabled: Boolean(selectedSellerId),
  });

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.admin.payoutSummary });
    queryClient.invalidateQueries({ queryKey: queryKeys.admin.payoutEligible });
    queryClient.invalidateQueries({ queryKey: queryKeys.admin.payoutCodPending });
    queryClient.invalidateQueries({ queryKey: ["admin", "payouts"] });
  };

  const payMutation = useMutation({
    mutationFn: () =>
      executeSellerPayout(selectedSellerId, {
        mode: payMode,
        manualReference: payMode === "manual" ? manualReference : undefined,
        note: payNote || undefined,
      }),
    onSuccess: (res) => {
      const status = res?.payout?.status;
      if (status === "paid") {
        toast.success(`Payout ${res.payout.payoutNumber} completed`);
      } else {
        toast.success(`Payout ${res?.payout?.payoutNumber || ""} initiated (${status})`);
      }
      setSelectedSellerId(null);
      setManualReference("");
      setPayNote("");
      invalidateAll();
    },
    onError: (err) => toast.error(err.message),
  });

  const retryMutation = useMutation({
    mutationFn: (id) => retryPayout(id),
    onSuccess: (res) => {
      toast.success(`Retry initiated (${res?.payout?.status || "processing"})`);
      invalidateAll();
    },
    onError: (err) => toast.error(err.message),
  });

  const codSettleMutation = useMutation({
    mutationFn: (shipmentId) =>
      markShipmentCodSettled(shipmentId, { note: "COD cash reconciled by admin" }),
    onSuccess: () => {
      toast.success("COD cash marked settled — seller balance updated");
      invalidateAll();
    },
    onError: (err) => toast.error(err.message),
  });

  const summary = summaryData?.summary;
  const ugxWallet = (summary?.walletBalances || []).find(
    (b) => String(b.currency).toUpperCase() === "UGX"
  );
  const eligibleSellers = eligibleData?.sellers || [];
  const codShipments = codData?.shipments || [];
  const payouts = historyData?.payouts || [];
  const pagination = historyData?.pagination || { page: 1, pages: 1, total: 0 };

  return (
    <DashboardLayout title="Payouts & Settlement" variant="admin">
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="pt-5">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Flutterwave UGX Balance</span>
                <Wallet className="size-4 text-brand-amber" />
              </div>
              <p className="mt-2 text-2xl font-black">
                {ugxWallet ? formatCurrency(ugxWallet.available_balance) : "—"}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {ugxWallet
                  ? `Ledger: ${formatCurrency(ugxWallet.ledger_balance)}`
                  : "Live wallet balance"}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-5">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Ready for Payout</span>
                <Send className="size-4 text-emerald-600" />
              </div>
              <p className="mt-2 text-2xl font-black">
                {summaryLoading ? "—" : formatCurrency(summary?.availablePayableAmount || 0)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Min threshold: {formatCurrency(summary?.minPayoutAmount ?? 10000)}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-5">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Return Hold / COD Pending</span>
                <Clock className="size-4 text-amber-600" />
              </div>
              <p className="mt-2 text-2xl font-black">
                {summaryLoading
                  ? "—"
                  : formatCurrency(
                      (summary?.pendingHoldAmount || 0) +
                        (summary?.codAwaitingRemittanceAmount || 0)
                    )}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {summary?.holdDays ?? 7}d return hold · {summary?.pendingCodShipments || 0} COD
                awaiting remittance
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-5">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Disbursed / Commission</span>
                <CheckCircle2 className="size-4 text-primary" />
              </div>
              <p className="mt-2 text-2xl font-black">
                {summaryLoading ? "—" : formatCurrency(summary?.paidOutAmount || 0)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Platform commission: {formatCurrency(summary?.totalCommissionEarned || 0)}
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
          <div className="flex flex-wrap gap-2">
            {[
              { id: "eligible", label: "Seller Balances" },
              {
                id: "cod",
                label: `COD Remittance (${summary?.pendingCodShipments || 0})`,
              },
              { id: "history", label: "Payout History" },
            ].map((t) => (
              <Button
                key={t.id}
                size="sm"
                variant={tab === t.id ? "default" : "outline"}
                onClick={() => setTab(t.id)}
              >
                {t.label}
              </Button>
            ))}
          </div>
          <Button size="sm" variant="outline" onClick={invalidateAll}>
            <RefreshCw className="mr-1.5 size-3.5" />
            Refresh
          </Button>
        </div>

        {selectedSellerId && (
          <Card className="border-brand-amber/40 bg-brand-cream/20">
            <CardHeader>
              <CardTitle className="flex items-center justify-between text-base">
                <span>
                  Initiate Seller Payout —{" "}
                  {previewData?.seller?.storeName || "Loading..."}
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setSelectedSellerId(null)}
                >
                  Cancel
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              {previewLoading ? (
                <p className="text-muted-foreground">Loading payout breakdown...</p>
              ) : previewData ? (
                <>
                  <div className="grid gap-3 rounded-lg border border-border bg-background p-4 sm:grid-cols-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Gross Sales</p>
                      <p className="font-semibold">
                        {formatCurrency(previewData.grossAmount)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Commission ({previewData.seller?.commissionRate || 0}%)
                      </p>
                      <p className="font-semibold">
                        -{formatCurrency(previewData.commissionAmount)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Transfer Fee ({previewData.feeBearer})
                      </p>
                      <p className="font-semibold">
                        {formatCurrency(previewData.transferFee)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Net Payout</p>
                      <p className="text-lg font-black text-emerald-700">
                        {formatCurrency(previewData.netAmount)}
                      </p>
                    </div>
                  </div>

                  <div className="text-xs text-muted-foreground">
                    Destination:{" "}
                    <strong className="text-foreground">
                      {formatDestination(previewData.destination)}
                    </strong>{" "}
                    ({previewData.destination?.accountHolderName || "—"}) ·{" "}
                    {previewData.entriesCount} settled shipment(s)
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      type="button"
                      variant={payMode === "flutterwave" ? "default" : "outline"}
                      onClick={() => setPayMode("flutterwave")}
                    >
                      Flutterwave Transfer (UGX)
                    </Button>
                    <Button
                      size="sm"
                      type="button"
                      variant={payMode === "manual" ? "default" : "outline"}
                      onClick={() => setPayMode("manual")}
                    >
                      Mark Manual Offline Paid
                    </Button>
                  </div>

                  {payMode === "manual" && (
                    <div className="max-w-md space-y-1.5">
                      <Label className="text-xs">Manual Settlement Reference *</Label>
                      <Input
                        value={manualReference}
                        onChange={(e) => setManualReference(e.target.value)}
                        placeholder="e.g. MoMo TXN ID or Bank Receipt #"
                      />
                    </div>
                  )}

                  <div className="max-w-md space-y-1.5">
                    <Label className="text-xs">Internal Note (optional)</Label>
                    <Input
                      value={payNote}
                      onChange={(e) => setPayNote(e.target.value)}
                      placeholder="Weekly settlement batch"
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button
                      disabled={
                        payMutation.isPending ||
                        (payMode === "flutterwave" && !previewData.destination?.valid) ||
                        (payMode === "manual" && !manualReference.trim())
                      }
                      onClick={() => payMutation.mutate()}
                    >
                      <Send className="mr-1.5 size-4" />
                      {payMutation.isPending
                        ? "Processing..."
                        : payMode === "flutterwave"
                          ? `Send ${formatCurrency(previewData.netAmount)} via Flutterwave`
                          : "Record Manual Settlement"}
                    </Button>
                  </div>
                </>
              ) : null}
            </CardContent>
          </Card>
        )}

        {tab === "eligible" && (
          <Card>
            <CardContent className="p-0">
              {eligibleLoading ? (
                <p className="p-6 text-sm text-muted-foreground">Loading seller balances...</p>
              ) : eligibleSellers.length === 0 ? (
                <p className="p-6 text-sm text-muted-foreground">
                  No seller earnings recorded yet. Earnings accrue automatically when
                  shipments are delivered.
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Seller</TableHead>
                      <TableHead>Payout Destination</TableHead>
                      <TableHead>In Hold / COD</TableHead>
                      <TableHead>Available Net</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {eligibleSellers.map((row) => (
                      <TableRow key={row.seller._id}>
                        <TableCell>
                          <p className="font-semibold">{row.seller.storeName}</p>
                          <p className="text-xs text-muted-foreground">
                            Commission: {row.seller.commissionRate ?? 0}%
                          </p>
                        </TableCell>
                        <TableCell className="text-xs">
                          <span
                            className={
                              row.destination?.valid
                                ? "text-foreground"
                                : "text-destructive font-medium"
                            }
                          >
                            {formatDestination(row.destination)}
                          </span>
                        </TableCell>
                        <TableCell className="text-xs">
                          <p>Hold: {formatCurrency(row.pendingHoldNet)}</p>
                          {row.codUnsettledNet > 0 && (
                            <p className="text-amber-700">
                              COD Pending: {formatCurrency(row.codUnsettledNet)}
                            </p>
                          )}
                        </TableCell>
                        <TableCell>
                          <p className="font-bold">
                            {formatCurrency(row.availableNet)}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {row.availableCount} shipment(s)
                          </p>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            disabled={row.availableNet <= 0}
                            onClick={() => setSelectedSellerId(row.seller._id)}
                          >
                            Review & Pay
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        )}

        {tab === "cod" && (
          <Card>
            <CardContent className="p-0">
              {codLoading ? (
                <p className="p-6 text-sm text-muted-foreground">
                  Loading COD shipments awaiting cash settlement...
                </p>
              ) : codShipments.length === 0 ? (
                <p className="p-6 text-sm text-muted-foreground">
                  All delivered COD shipments have been reconciled.
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Shipment / Order</TableHead>
                      <TableHead>Seller</TableHead>
                      <TableHead>COD Amount</TableHead>
                      <TableHead>Courier</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {codShipments.map((s) => (
                      <TableRow key={s._id}>
                        <TableCell>
                          <p className="font-semibold">{s.shipmentNumber}</p>
                          <p className="text-xs text-muted-foreground">
                            Order {s.order?.orderNumber}
                          </p>
                        </TableCell>
                        <TableCell>{s.seller?.storeName || "—"}</TableCell>
                        <TableCell className="font-bold">
                          {formatCurrency(s.codAmount)}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {s.tookan?.fleetName || "—"}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={codSettleMutation.isPending}
                            onClick={() => codSettleMutation.mutate(s._id)}
                          >
                            <Banknote className="mr-1.5 size-3.5" />
                            Mark COD Settled
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        )}

        {tab === "history" && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Select
                value={historyStatus}
                onChange={(e) => {
                  setHistoryStatus(e.target.value);
                  setHistoryPage(1);
                }}
                className="w-48"
              >
                <option value="">All statuses</option>
                <option value="processing">Processing</option>
                <option value="paid">Paid</option>
                <option value="failed">Failed</option>
              </Select>
            </div>

            <Card>
              <CardContent className="p-0">
                {historyLoading ? (
                  <p className="p-6 text-sm text-muted-foreground">Loading payout history...</p>
                ) : payouts.length === 0 ? (
                  <p className="p-6 text-sm text-muted-foreground">No payouts recorded yet.</p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Payout #</TableHead>
                        <TableHead>Seller</TableHead>
                        <TableHead>Destination</TableHead>
                        <TableHead>Net Amount</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {payouts.map((p) => (
                        <TableRow key={p._id}>
                          <TableCell>
                            <p className="font-mono text-xs font-semibold">
                              {p.payoutNumber}
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                              {p.flutterwave?.reference || p.manualReference || "—"}
                            </p>
                          </TableCell>
                          <TableCell>{p.seller?.storeName || "—"}</TableCell>
                          <TableCell className="text-xs">
                            {formatDestination(p.destination)}
                          </TableCell>
                          <TableCell className="font-bold">
                            {formatCurrency(p.netAmount)}
                          </TableCell>
                          <TableCell>
                            <Badge variant={PAYOUT_STATUS_VARIANTS[p.status] || "outline"}>
                              {p.status}
                            </Badge>
                            {p.failureReason && (
                              <p className="mt-1 text-[11px] text-destructive">
                                {p.failureReason}
                              </p>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            {p.status === "failed" && p.mode === "flutterwave" && (
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={retryMutation.isPending}
                                onClick={() => retryMutation.mutate(p._id)}
                              >
                                Retry
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>

            {pagination.pages > 1 && (
              <Pagination
                currentPage={pagination.page}
                totalPages={pagination.pages}
                totalItems={pagination.total}
                onPageChange={setHistoryPage}
              />
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default function Payouts() {
  return (
    <ProtectedRoute roles={["admin"]}>
      <AdminPayoutsPage />
    </ProtectedRoute>
  );
}

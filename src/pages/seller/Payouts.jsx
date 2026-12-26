import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { DashboardLayout } from "@/components/layout/DashboardLayout.jsx";
import { ProtectedRoute } from "@/components/ProtectedRoute.jsx";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card.jsx";
import { Badge } from "@/components/ui/badge.jsx";
import { Button } from "@/components/ui/button.jsx";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table.jsx";
import { getMySellerEarnings } from "@/services/sellerService.js";
import { queryKeys } from "@/lib/queryKeys.js";
import { formatCurrency } from "@/lib/currency.js";
import { CheckCircle2, Clock, Landmark, Wallet } from "lucide-react";

function SellerPayoutsPage() {
  const { data, isLoading } = useQuery({
    queryKey: queryKeys.seller.earnings,
    queryFn: getMySellerEarnings,
  });

  const earnings = data?.earnings;
  const ledgerEntries = data?.ledgerEntries || [];
  const payouts = data?.payouts || [];
  const dest = earnings?.destination;

  return (
    <DashboardLayout title="Earnings & Payouts" variant="seller">
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="pt-5">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Available for Payout</span>
                <Wallet className="size-4 text-emerald-600" />
              </div>
              <p className="mt-2 text-2xl font-black">
                {isLoading ? "—" : formatCurrency(earnings?.availableAmount || 0)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Min payout: {formatCurrency(earnings?.minPayoutAmount ?? 10000)}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-5">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>In Hold ({earnings?.holdDays ?? 7}d window)</span>
                <Clock className="size-4 text-amber-600" />
              </div>
              <p className="mt-2 text-2xl font-black">
                {isLoading
                  ? "—"
                  : formatCurrency(
                      (earnings?.pendingHoldAmount || 0) +
                        (earnings?.codAwaitingRemittanceAmount || 0)
                    )}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                COD pending remittance:{" "}
                {formatCurrency(earnings?.codAwaitingRemittanceAmount || 0)}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-5">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Total Paid Out</span>
                <CheckCircle2 className="size-4 text-primary" />
              </div>
              <p className="mt-2 text-2xl font-black">
                {isLoading ? "—" : formatCurrency(earnings?.paidAmount || 0)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Commission rate: {earnings?.commissionRate ?? 0}%
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-5">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Payout Account</span>
                <Landmark className="size-4 text-brand-amber" />
              </div>
              <p className="mt-2 text-sm font-semibold">
                {dest?.valid
                  ? dest.method === "mobile_money"
                    ? `${dest.network} · ${dest.phoneNumber}`
                    : `${dest.bankName || dest.bankCode} · ${dest.accountNumber}`
                  : "Not configured"}
              </p>
              <Link to="/seller/profile" className="mt-2 inline-block">
                <Button size="sm" variant="outline">
                  Update in Profile
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Shipment Earnings Ledger</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <p className="p-6 text-sm text-muted-foreground">Loading ledger...</p>
            ) : ledgerEntries.length === 0 ? (
              <p className="p-6 text-sm text-muted-foreground">
                Delivered shipment earnings will appear here automatically.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order / Shipment</TableHead>
                    <TableHead>Gross</TableHead>
                    <TableHead>Commission</TableHead>
                    <TableHead>Net</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ledgerEntries.map((entry) => (
                    <TableRow key={entry._id}>
                      <TableCell className="text-xs">
                        <p className="font-semibold">
                          {entry.order?.orderNumber || entry.note || "—"}
                        </p>
                        <p className="text-muted-foreground">
                          {entry.shipment?.shipmentNumber || entry.type}
                        </p>
                      </TableCell>
                      <TableCell>{formatCurrency(entry.grossAmount)}</TableCell>
                      <TableCell>
                        -{formatCurrency(entry.commissionAmount)} ({entry.commissionRate}%)
                      </TableCell>
                      <TableCell className="font-bold">
                        {formatCurrency(entry.netAmount)}
                      </TableCell>
                      <TableCell>
                        <Badge variant={entry.status === "paid" ? "success" : "secondary"}>
                          {entry.status === "pending_hold" && !entry.codSettled
                            ? "awaiting_cod_remittance"
                            : entry.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Payout Transfers</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {payouts.length === 0 ? (
              <p className="p-6 text-sm text-muted-foreground">No payouts received yet.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Payout #</TableHead>
                    <TableHead>Net Amount</TableHead>
                    <TableHead>Mode</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payouts.map((p) => (
                    <TableRow key={p._id}>
                      <TableCell className="font-mono text-xs">{p.payoutNumber}</TableCell>
                      <TableCell className="font-bold">
                        {formatCurrency(p.netAmount)}
                      </TableCell>
                      <TableCell className="text-xs capitalize">{p.mode}</TableCell>
                      <TableCell>
                        <Badge variant={p.status === "paid" ? "success" : "secondary"}>
                          {p.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {new Date(p.paidAt || p.createdAt).toLocaleDateString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

export default function SellerPayouts() {
  return (
    <ProtectedRoute roles={["seller"]} requireApprovedSeller>
      <SellerPayoutsPage />
    </ProtectedRoute>
  );
}

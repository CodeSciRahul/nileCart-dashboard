import { useQuery } from "@tanstack/react-query";
import { Smartphone, Building2 } from "lucide-react";
import { Input } from "@/components/ui/input.jsx";
import { Select } from "@/components/ui/table.jsx";
import { getUgandaBanks } from "@/services/sellerService.js";
import { queryKeys } from "@/lib/queryKeys.js";
import { cn } from "@/lib/utils";

/**
 * Shared Uganda UGX payout account fields (Mobile Money or Bank Transfer)
 * used by Seller Onboarding and Profile.
 */
export function PayoutProfileFields({ form, setForm, set }) {
  const method = form.payoutMethod || "mobile_money";

  const { data: banksData } = useQuery({
    queryKey: queryKeys.payments.ugandaBanks,
    queryFn: getUgandaBanks,
    enabled: method === "bank",
    staleTime: 30 * 60 * 1000,
  });

  const banks = banksData?.banks || [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[
          { value: "mobile_money", label: "Uganda Mobile Money", icon: Smartphone },
          { value: "bank", label: "Uganda Bank Account", icon: Building2 },
        ].map(({ value, label, icon: Icon }) => (
          <button
            key={value}
            type="button"
            onClick={() => setForm((f) => ({ ...f, payoutMethod: value }))}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition-all",
              method === value
                ? "border-brand-amber bg-brand-amber text-foreground shadow-sm"
                : "border-brand-amber/20 bg-brand-white text-muted-foreground hover:border-brand-amber/40"
            )}
          >
            <Icon className="size-4" />
            {label}
          </button>
        ))}
      </div>

      {method === "mobile_money" ? (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground">
              Mobile Money Network *
            </label>
            <Select
              value={form.payoutNetwork || "MTN"}
              onChange={(e) =>
                setForm((f) => ({ ...f, payoutNetwork: e.target.value }))
              }
            >
              <option value="MTN">MTN Mobile Money Uganda</option>
              <option value="AIRTEL">Airtel Money Uganda</option>
            </Select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground">
              Mobile Money Number *
            </label>
            <Input
              value={form.payoutPhone || ""}
              onChange={set("payoutPhone")}
              placeholder="256771234567 or 0771234567"
              required
            />
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <label className="text-xs font-medium text-foreground">
              Registered Recipient Name *
            </label>
            <Input
              value={form.accountHolderName || ""}
              onChange={set("accountHolderName")}
              placeholder="Name registered on Mobile Money wallet"
              required
            />
          </div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground">
              Account Holder Name *
            </label>
            <Input
              value={form.accountHolderName || ""}
              onChange={set("accountHolderName")}
              required
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground">
              Bank Account Number *
            </label>
            <Input
              value={form.accountNumber || ""}
              onChange={set("accountNumber")}
              required
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground">
              Uganda Bank *
            </label>
            {banks.length > 0 ? (
              <Select
                value={form.bankCode || ""}
                onChange={(e) => {
                  const selected = banks.find((b) => b.code === e.target.value);
                  setForm((f) => ({
                    ...f,
                    bankCode: e.target.value,
                    bankName: selected?.name || f.bankName,
                  }));
                }}
                required
              >
                <option value="">Select a Uganda bank</option>
                {banks.map((b) => (
                  <option key={b.id || b.code} value={b.code}>
                    {b.name} ({b.code})
                  </option>
                ))}
              </Select>
            ) : (
              <Input
                value={form.bankCode || ""}
                onChange={set("bankCode")}
                placeholder="Flutterwave bank code (e.g. STBLUGKA)"
                required
              />
            )}
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground">
              Branch Code (if applicable)
            </label>
            <Input
              value={form.branchCode || ""}
              onChange={set("branchCode")}
              placeholder="Optional branch / routing code"
            />
          </div>
        </div>
      )}
    </div>
  );
}

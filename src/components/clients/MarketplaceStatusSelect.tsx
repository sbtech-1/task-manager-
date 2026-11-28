import type { Marketplace, MarketplaceStatus } from "@/types";
import { marketplaceStatuses } from "@/lib/onboardingTemplates";
const colors: Record<MarketplaceStatus, string> = {
  "Not started": "bg-canvas text-muted",
  "Documents pending": "bg-soft text-sidebar",
  "Under review": "bg-sidebar/10 text-sidebar",
  Approved: "bg-success/10 text-success",
  Live: "bg-success text-paper",
};
export function MarketplaceStatusSelect({
  marketplace,
  status,
  onChange,
  disabled,
}: {
  marketplace: Marketplace;
  status: MarketplaceStatus;
  onChange: (value: MarketplaceStatus) => void;
  disabled: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className={"chip " + colors[status]}>{status}</span>
      <select
        aria-label={marketplace + " status"}
        value={status}
        disabled={disabled}
        onChange={(event) => {
          const value = marketplaceStatuses.find(
            (status) => status === event.target.value,
          );
          if (value) onChange(value);
        }}
      >
        {marketplaceStatuses.map((status) => (
          <option key={status}>{status}</option>
        ))}
      </select>
    </div>
  );
}

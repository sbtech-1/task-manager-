import type { Marketplace, MarketplaceStatus } from "@/types";
import { marketplaceStatuses } from "@/lib/onboardingTemplates";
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
    <select
      aria-label={marketplace + " status"}
      value={status}
      disabled={disabled}
      onChange={(event) => {
        const value = marketplaceStatuses.find(
          (item) => item === event.target.value,
        );
        if (value) onChange(value);
      }}
    >
      {marketplaceStatuses.map((value) => (
        <option key={value}>{value}</option>
      ))}
    </select>
  );
}

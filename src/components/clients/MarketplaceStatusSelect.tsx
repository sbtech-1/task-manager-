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
  const index = marketplaceStatuses.indexOf(status);
  return (
    <div className="mt-2 grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
      <ol
        aria-label={marketplace + " stages"}
        className="grid grid-cols-5 gap-2"
      >
        {marketplaceStatuses.map((stage, position) => (
          <li
            key={stage}
            aria-current={position === index ? "step" : undefined}
            className={
              "border-t-2 pt-1 text-xs leading-tight " +
              (position <= index
                ? "border-secondary text-ink"
                : "border-line text-muted")
            }
          >
            {stage}
          </li>
        ))}
      </ol>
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
    </div>
  );
}

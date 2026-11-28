import type { Marketplace } from "@/types";
export function MarketplaceChips({ items }: { items: Marketplace[] }) {
  return (
    <ul aria-label="Marketplaces" className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <li className="chip border border-line bg-paper" key={item}>
          {item}
        </li>
      ))}
    </ul>
  );
}

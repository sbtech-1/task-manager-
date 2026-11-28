"use client";
import type { Client } from "@/types";
import { api } from "@/lib/api";
import { useWorkspace } from "@/lib/workspace";
import {
  marketplaceHints,
  marketplaceStatus,
  targetMarketplaces,
} from "@/lib/onboardingTemplates";
import { EmptyState } from "@/components/common/EmptyState";
import { MarketplaceStatusSelect } from "./MarketplaceStatusSelect";
export function MarketplaceProgressGrid({ client }: { client: Client }) {
  const { user, run, pending } = useWorkspace();
  const targets = targetMarketplaces(client);
  return (
    <section className="dashboard-section">
      <h2>Marketplace progress</h2>
      {targets.length ? (
        <ul className="mt-2 divide-y divide-line">
          {targets.map((marketplace) => (
            <li
              key={marketplace}
              className="min-w-0 py-3"
            >
              <div>
                <p className="text-sm font-semibold">{marketplace}</p>
                <p className="mt-1 text-xs text-muted">
                  {marketplaceHints[marketplace]}
                </p>
              </div>
              <MarketplaceStatusSelect
                marketplace={marketplace}
                status={marketplaceStatus(client, marketplace)}
                disabled={pending}
                onChange={(status) =>
                  run(() =>
                    api.setMarketplaceStatus(
                      client.id,
                      marketplace,
                      status,
                      user.id,
                    ),
                  )
                }
              />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title="No target marketplaces" />
      )}
    </section>
  );
}

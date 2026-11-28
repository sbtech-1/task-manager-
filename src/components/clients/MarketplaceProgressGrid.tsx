"use client";
import { Globe2 } from "lucide-react";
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
    <section className="surface mb-5 p-5">
      <h2 className="flex items-center gap-2">
        <Globe2 size={21} className="text-muted" /> Marketplace progress
      </h2>
      {targets.length ? (
        <ul className="mt-2 divide-y divide-line">
          {targets.map((marketplace) => (
            <li
              key={marketplace}
              className="grid items-center gap-2 py-3 md:grid-cols-[minmax(0,1fr)_auto]"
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

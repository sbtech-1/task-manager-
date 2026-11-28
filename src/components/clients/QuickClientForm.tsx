"use client";
import { useState } from "react";
import { format } from "date-fns";
import { useWorkspace } from "@/lib/workspace";
import { api } from "@/lib/api";
import { marketplaces } from "@/lib/onboarding";
import type { Marketplace } from "@/types";
import { Button } from "@/components/ui/Button";
import { ChoiceChips } from "./ChoiceChips";
export function QuickClientForm({ onSaved }: { onSaved: () => void }) {
  const [name, setName] = useState("");
  const [manager, setManager] = useState("");
  const [markets, setMarkets] = useState<Marketplace[]>([]);
  const { data, user, run, pending, error } = useWorkspace();
  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (name.trim().length < 2 || !manager || !markets.length) return;
        run(
          () =>
            api.createClient(
              {
                name: name.trim(),
                accountManagerId: manager,
                marketplaces: markets,
                onboardingDate: format(new Date(), "yyyy-MM-dd"),
                bundle: null,
                reminder: null,
              },
              user.id,
            ),
          onSaved,
        );
      }}
    >
      <label>
        Client name
        <input
          required
          minLength={2}
          maxLength={120}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </label>
      <label>
        Account manager
        <select
          required
          value={manager}
          onChange={(event) => setManager(event.target.value)}
        >
          <option value="">Select an account manager</option>
          {data.users
            .filter((item) => item.status === "Active")
            .map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
        </select>
      </label>
      <ChoiceChips
        label="Target marketplaces"
        options={marketplaces}
        value={markets}
        onChange={setMarkets}
      />
      {error && (
        <p role="alert" className="text-sm text-overdue">
          {error}
        </p>
      )}
      <Button
        type="submit"
        className="primary justify-self-end"
        disabled={
          pending || name.trim().length < 2 || !manager || !markets.length
        }
      >
        Add client
      </Button>
    </form>
  );
}

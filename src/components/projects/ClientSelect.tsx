import type { Client } from "@/types";
export function ClientSelect({
  clients,
  value,
  onChange,
}: {
  clients: Client[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label>
      Client
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">All clients</option>
        {clients.map((client) => (
          <option key={client.id} value={client.id}>
            {client.name}
          </option>
        ))}
      </select>
    </label>
  );
}

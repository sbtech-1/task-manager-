"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { onboardingSavedEvent } from "./onboardingWindow";
import {
  QueryClient,
  QueryClientProvider,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { api, type Workspace } from "./api";
import type { Role, Task, User } from "@/types";
import { LoadingSkeleton } from "@/components/common/LoadingSkeleton";
import { demoIds, readDemoRole, saveDemoRole } from "./demoRole";
const key = ["workspace"];
const Context = createContext<{
  data: Workspace;
  user: User;
  role: Role;
  setRole: (value: Role) => void;
  run: (request: () => Promise<Workspace>, onSaved?: () => void) => void;
  pending: boolean;
  error: string;
} | null>(null);
export function useWorkspace() {
  const value = useContext(Context);
  if (!value) throw new Error("Workspace provider is missing.");
  return value;
}
export function ScopedTasks({
  filter,
  children,
}: {
  filter: (task: Task) => boolean;
  children: ReactNode;
}) {
  const workspace = useWorkspace();
  return (
    <Context.Provider
      value={{
        ...workspace,
        data: { ...workspace.data, tasks: workspace.data.tasks.filter(filter) },
      }}
    >
      {children}
    </Context.Provider>
  );
}
function WorkspaceQuery({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role>(readDemoRole);
  const query = useQuery({
    queryKey: key,
    queryFn: api.read,
    staleTime: Infinity,
  });
  const client = useQueryClient();
  useEffect(() => {
    const refresh = () => { void api.refreshFromSession().then(data => client.setQueryData(key, data)); };
    window.addEventListener(onboardingSavedEvent, refresh);
    return () => window.removeEventListener(onboardingSavedEvent, refresh);
  }, [client]);
  const mutation = useMutation({
    mutationFn: (request: () => Promise<Workspace>) => request(),
    onSuccess: (data) => client.setQueryData(key, data),
  });
  if (query.isPending) return <LoadingSkeleton />;
  if (query.isError)
    return (
      <div role="alert" className="p-6">
        Could not load the workspace.{" "}
        <button className="button" onClick={() => query.refetch()}>
          Retry
        </button>
      </div>
    );
  const user =
    query.data.users.find((user) => user.id === demoIds[role]) ??
    query.data.users[0];
  return (
    <Context.Provider
      value={{
        data: query.data,
        user,
        role,
        setRole: (value) => {
          saveDemoRole(value);
          setRole(value);
        },
        run: (request, onSaved) =>
          mutation.mutate(request, { onSuccess: onSaved }),
        pending: mutation.isPending,
        error: mutation.error?.message ?? "",
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [client] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={client}>
      <WorkspaceQuery>{children}</WorkspaceQuery>
    </QueryClientProvider>
  );
}

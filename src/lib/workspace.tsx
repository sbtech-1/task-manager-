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
import { serverAccessEnabled } from "./serverAccess";
import { api, type Workspace } from "./api";
import type { Role, Task, User } from "@/types";
import { LoadingSkeleton } from "@/components/common/LoadingSkeleton";
import { assignedRole, canAccessBilling, canViewWorkspaceReports, isBillingPermission, sessionEmployeeKey, type AccessRole, type Permission } from "./access";
import { onboardingOpener } from "./onboardingWindow";
import Link from "next/link";
const key = ["workspace"];
const workspaceRefreshInterval = 120_000;
const Context = createContext<{
  data: Workspace;
  user: User;
  role: Role;
  accessRole?: AccessRole;
  can: (permission: Permission) => boolean;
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
  const [employeeSession] = useState(() => {
    if (typeof window === "undefined") return null;
    return (onboardingOpener()?.sessionStorage ?? window.sessionStorage).getItem(sessionEmployeeKey);
  });
  const query = useQuery({
    queryKey: key,
    queryFn: api.read,
    staleTime: serverAccessEnabled ? 0 : Infinity,
    refetchInterval: query => serverAccessEnabled && query.state.data?.userId ? workspaceRefreshInterval : false,
    refetchIntervalInBackground: false,
  });
  const client = useQueryClient();
  useEffect(() => {
    const refresh = () => {
      if (serverAccessEnabled) {
        void client.invalidateQueries({ queryKey: key });
      } else {
        void api.refreshFromSession().then(data => client.setQueryData(key, data));
      }
    };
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
  const user = query.data.users.find(user => user.id === (serverAccessEnabled ? query.data.userId : employeeSession) && user.status === "Active" && !user.accountLocked);
  if (!user) return (
    <main className="grid min-h-dvh place-items-center p-6">
      <div className="surface space-y-4 p-8">
        <h1>Sign in to continue</h1>
        <Link className="button primary" href="/login">Employee sign in</Link>
      </div>
    </main>
  );
  const accessRole = assignedRole(user, query.data.accessRoles);
  const can = (permission: Permission) => {
    if (serverAccessEnabled && permission === "Reports:View") return canViewWorkspaceReports(accessRole);
    if (serverAccessEnabled && isBillingPermission(permission) && !canAccessBilling(accessRole?.id)) return false;
    return accessRole?.permissions.includes(permission) ?? false;
  };
  const fullWorkspace = accessRole?.id === "Admin";
  const tasks = fullWorkspace ? query.data.tasks : query.data.tasks.filter(task =>
    task.assigneeIds.includes(user.id) || task.sharedWith.includes(user.id) || task.creatorId === user.id,
  );
  const projects = fullWorkspace ? query.data.projects : query.data.projects.filter(project =>
    tasks.some(task => task.projectId === project.id),
  );
  const clients = fullWorkspace ? query.data.clients : query.data.clients.filter(client =>
    client.accountManagerId === user.id || projects.some(project => project.clientId === client.id) ||
    tasks.some(task => task.clientId === client.id || client.tasks.includes(task.id)),
  );
  return (
    <Context.Provider
      value={{
        data: { ...query.data, tasks, projects, clients },
        user,
        role: accessRole?.id === "Admin" ? "Admin" : accessRole?.id === "Manager" ? "Manager" : "User",
        accessRole,
        can,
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

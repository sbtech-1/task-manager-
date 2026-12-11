export type TaskReportRow = {
  id: string;
  name: string;
  total: number;
  todo: number;
  progress: number;
  review: number;
  complete: number;
  overdue: number;
};

export type WorkspaceReport = {
  leads: { status: string; count: number }[];
  totals: { clients: number; projects: number; tasks: number };
  tasks: TaskReportRow[];
  billing: {
    received: number;
    outstanding: number;
    overdue: number;
    payments: number;
    invoices: number;
  } | null;
};

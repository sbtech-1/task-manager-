export type Role = "Admin" | "Manager" | "User";
export type Department = "Sales" | "Service" | "Activation" | "Billing";
export type Status = "To Do" | "In Progress" | "Review" | "Complete";
export type Priority = "Low" | "Medium" | "High" | "Urgent";
export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  managerId?: string;
  firstName?: string;
  lastName?: string;
  designation?: string;
  reportingManager?: string;
  departments: Department[];
  status: "Active" | "Invited" | "Inactive";
  accountLocked?: boolean;
  employeeId?: string;
  accessRoleId?: string;
  mobile?: string;
  joiningDate?: string;
  lastActivity?: string;
  invitedBy?: string;
  invitedDate: string;
}
export type Marketplace =
  (typeof import("@/lib/onboarding").marketplaces)[number];
export type BundleService =
  (typeof import("@/lib/onboarding").bundleServices)[number];
export type ClientStatus =
  (typeof import("@/lib/onboarding").clientStatuses)[number];
export interface Client {
  salesLeadId?: string;
  billingHandoff?: string;
  documents?: import("@/lib/documentStatus").ClientDocuments;
  marketplaceStatuses?: Partial<Record<Marketplace, MarketplaceStatus>>;
  intake?: import("@/lib/clientIntake").ClientIntake;
  id: string;
  name: string;
  accountManagerId: string;
  marketplaces: Marketplace[];
  onboardingDate: string;
  reminder: {
    date: string;
    note: string;
    repeat: (typeof import("@/lib/onboarding").repeatOptions)[number];
  } | null;
  bundle: {
    services: BundleService[];
    startDate: string;
    validityMonths: 1 | 3 | 6 | 12;
    endDate: string;
  } | null;
  status: ClientStatus;
  tasks: string[];
  checklist?: string[];
  createdAt: string;
}
export type MarketplaceStatus =
  | "Not started"
  | "Documents pending"
  | "Under review"
  | "Approved"
  | "Live";
export type OnboardingOwnerRole =
  | "Account Manager"
  | "Listing team"
  | "Ads team";
export interface ClientActivity {
  id: string;
  clientId: string;
  actorId: string;
  at: string;
  kind:
    | "Client created"
    | "Client status changed"
    | "Marketplace status changed"
    | "Step completed"
    | "Step reopened"
    | "Task added"
    | "Reminder set"
    | "Note added"
    | "Document updated";
  detail: string;
}
export interface Project {
  id: string;
  name: string;
  clientId: string;
  department: Department;
  description: string;
}
export interface Comment {
  id: string;
  authorId: string;
  text: string;
  at: string;
  mentions: string[];
}
export interface Activity {
  id: string;
  taskId: string;
  authorId: string;
  description: string;
  at: string;
}
export interface Notification {
  id: string;
  userId: string;
  taskId: string;
  kind: "Assigned" | "Mentioned" | "Commented" | "Due soon" | "Overdue";
  at: string;
  read: boolean;
}
export interface Task {
  onboardingStep?: {
    marketplace: Marketplace;
    title: string;
    owner: OnboardingOwnerRole;
    order: number;
    dependsOn: string[];
  };
  id: string;
  clientId?: string;
  title: string;
  projectId: string;
  department: Department;
  creatorId: string;
  assigneeIds: string[];
  sharedWith: string[];
  start: string;
  due: string;
  status: Status;
  priority: Priority;
  progress: number;
  remaining: string;
  description: string;
  subtasks: { id: string; title: string; done: boolean }[];
  attachments: { name: string; url: string }[];
  driveLink: string;
  comments: Comment[];
}

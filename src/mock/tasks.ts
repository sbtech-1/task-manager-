import type { Task } from "@/types";
import { priorities, statuses } from "@/lib/constants";
import { relativeDate } from "@/lib/dates";
import { projects } from "./projects";
const titles = [
  [
    "Upload Amazon product listings",
    "Validate Flipkart category mapping",
    "Collect brand onboarding documents",
    "Review catalogue image compliance",
    "Add product variations to parent listings",
    "Confirm GST details for seller account",
    "Publish introductory storefront banner",
    "Check bulk upload processing report",
  ],
  [
    "Resolve listing suppression cases",
    "Review weekly inventory alerts",
    "Update shipping templates",
    "Reconcile stranded inventory",
    "Respond to marketplace support ticket",
    "Audit Buy Box eligibility",
    "Verify return reason codes",
    "Refresh helpdesk escalation tracker",
  ],
  [
    "Follow up with inbound seller leads",
    "Prepare brand onboarding proposal",
    "Schedule marketplace discovery calls",
    "Review seller pipeline with Rohan",
    "Draft service scope for Mosaic Retail",
    "Send revised commercial terms",
    "Validate prospect contact information",
  ],
  [
    "Check outstanding marketplace invoices",
    "Reconcile Amazon settlement statement",
    "Verify Flipkart commission deductions",
    "Prepare weekly payout summary",
    "Review GST invoice corrections",
    "Follow up on missing credit notes",
    "Close monthly billing checklist",
  ],
];
const team = [
  ["u4", "u2", "u8"],
  ["u5", "u2", "u8"],
  ["u6", "u3"],
  ["u7", "u3"],
];
export const tasks: Task[] = projects.flatMap((project, p) =>
  titles[p].map((title, i) => {
    const id = project.id + "-" + (i + 1);
    const status = statuses[(i + p) % statuses.length];
    const person = team[p][i % team[p].length];
    return {
      id,
      title,
      projectId: project.id,
      department: project.department,
      creatorId:
        p === 0 && i === 0 ? "u1" : i === 5 ? team[p][0] : p < 2 ? "u2" : "u3",
      assigneeIds:
        p === 0 && [0, 3].includes(i)
          ? [person, "u1"]
          : i % 4 === 0 && person !== team[p][1]
            ? [person, team[p][1]]
            : [person],
      sharedWith: i === 3 ? ["u4", "u5"] : [],
      start: relativeDate(i - 10, 9),
      due: relativeDate(i - 3),
      status,
      priority: priorities[(i + 2) % 4],
      progress:
        status === "Complete"
          ? 100
          : status === "Review"
            ? 80
            : status === "In Progress"
              ? 40
              : 0,
      remaining:
        status === "Complete"
          ? ""
          : "Confirm the final update with the account owner.",
      description: `${title} for this account. Record the result and flag any blockers to the project owner.`,
      subtasks:
        i % 3 === 0
          ? [
              {
                id: id + "-check",
                title: "Review account requirements",
                done: i % 2 === 0,
              },
              {
                id: id + "-confirm",
                title: "Confirm the final update",
                done: status === "Complete",
              },
            ]
          : [],
      attachments:
        p === 0 && i === 0
          ? [
              {
                name: "Catalogue review checklist",
                url: "/demo/catalogue-checklist.txt",
              },
            ]
          : [],
      driveLink: "",
      comments:
        i % 3 === 0
          ? [
              {
                id: id + "-comment",
                authorId: p < 2 ? "u2" : "u3",
                text: "Please flag any blockers before the account review.",
                at: relativeDate(-1, 11),
                mentions: [],
              },
            ]
          : [],
    };
  }),
);

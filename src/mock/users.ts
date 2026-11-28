import type { User } from "@/types";
import { departments } from "@/lib/constants";
import { relativeDate } from "@/lib/dates";
const team: Pick<User, "id" | "name" | "role" | "departments" | "managerId">[] =
  [
    { id: "u1", name: "Aarav Mehta", role: "Admin", departments },
    {
      id: "u2",
      name: "Ananya Rao",
      role: "Manager",
      departments: ["Activation", "Service"],
      managerId: "u1",
    },
    {
      id: "u3",
      name: "Rohan Shah",
      role: "Manager",
      departments: ["Sales", "Billing"],
      managerId: "u1",
    },
    {
      id: "u4",
      name: "Meera Joshi",
      role: "User",
      departments: ["Activation"],
      managerId: "u2",
    },
    {
      id: "u5",
      name: "Kabir Singh",
      role: "User",
      departments: ["Service"],
      managerId: "u2",
    },
    {
      id: "u6",
      name: "Isha Patel",
      role: "User",
      departments: ["Sales"],
      managerId: "u3",
    },
    {
      id: "u7",
      name: "Dev Sharma",
      role: "User",
      departments: ["Billing"],
      managerId: "u3",
    },
    {
      id: "u8",
      name: "Nisha Gupta",
      role: "User",
      departments: ["Activation", "Service"],
      managerId: "u2",
    },
  ];
export const users: User[] = team.map((user, index) => ({
  ...user,
  email: user.name.toLowerCase().replace(" ", ".") + "@sellersbuddy.com",
  status: index === 7 ? "Invited" : "Active",
  invitedBy: index ? "u1" : undefined,
  invitedDate: relativeDate(-35 + index),
  lastActivity:
    index === 7
      ? undefined
      : [0, 1, 3].includes(index)
        ? new Date(Date.now() - (index + 1) * 60_000).toISOString()
        : relativeDate(-Math.max(1, index), 10),
}));

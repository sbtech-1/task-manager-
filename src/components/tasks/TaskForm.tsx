"use client";
import { useId } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useWorkspace } from "@/lib/workspace";
import { priorities } from "@/lib/constants";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { AssigneePicker } from "./AssigneePicker";
const schema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, "Enter at least three characters.")
      .max(160),
    projectId: z.string().min(1, "Select a project."),
    assigneeIds: z.array(z.string()).min(1, "Select at least one assignee."),
    start: z
      .string()
      .refine(
        (value) => Number.isFinite(Date.parse(value)),
        "Enter a valid start date.",
      ),
    due: z
      .string()
      .refine(
        (value) => Number.isFinite(Date.parse(value)),
        "Enter a valid due date and time.",
      ),
    priority: z.enum(["Low", "Medium", "High", "Urgent"]),
    description: z.string().trim().max(4000),
    remaining: z.string().trim().max(1000),
  })
  .refine(
    (values) => Date.parse(values.due) >= Date.parse(values.start + "T00:00"),
    { path: ["due"], message: "Due date must be on or after the start date." },
  );
type Values = z.infer<typeof schema>;
function ErrorText({ message, id }: { message?: string; id?: string }) {
  return message ? (
    <span id={id} role="alert" className="text-xs text-overdue">
      {message}
    </span>
  ) : null;
}
export function TaskForm({
  projectId = "",
  clientId,
  onSaved,
  onCancel,
}: {
  projectId?: string;
  clientId?: string;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const { data, user, run, pending, error } = useWorkspace();
  const id = useId();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      projectId: clientId ?? projectId,
      start: "",
      due: "",
      priority: "Medium",
      description: "",
      remaining: "",
      assigneeIds: [],
    },
  });
  const submit = (values: Values) => {
    const project = data.projects.find((item) => item.id === values.projectId);
    if (!project && !clientId) return;
    run(
      () =>
        api.createTask({
          ...values,
          projectId: project?.id ?? "",
          clientId,
          department: project?.department ?? "Service",
          creatorId: user.id,
          sharedWith: [],
          start: new Date(values.start + "T00:00").toISOString(),
          due: new Date(values.due).toISOString(),
          status: "To Do",
          progress: 0,
          subtasks: [],
          attachments: [],
          driveLink: "",
          comments: [],
        }),
      onSaved,
    );
  };
  return (
    <form noValidate onSubmit={handleSubmit(submit)} className="grid gap-4">
      <div>
        <label>
          Task name
          <input
            {...register("title")}
            aria-invalid={!!errors.title}
            aria-describedby={errors.title ? id + "-title" : undefined}
          />
        </label>
        <ErrorText id={id + "-title"} message={errors.title?.message} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {clientId ? (
          <input type="hidden" {...register("projectId")} />
        ) : (
          <div>
            <label>
              Project
              <select
                {...register("projectId")}
                aria-invalid={!!errors.projectId}
                aria-describedby={
                  errors.projectId ? id + "-project" : undefined
                }
              >
                <option value="">Select project</option>
                {data.projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </label>
            <ErrorText
              id={id + "-project"}
              message={errors.projectId?.message}
            />
          </div>
        )}
        <label>
          Priority
          <select {...register("priority")}>
            {priorities.map((priority) => (
              <option key={priority}>{priority}</option>
            ))}
          </select>
        </label>
        <div>
          <label>
            Start date
            <input
              type="date"
              {...register("start")}
              aria-invalid={!!errors.start}
              aria-describedby={errors.start ? id + "-start" : undefined}
            />
          </label>
          <ErrorText id={id + "-start"} message={errors.start?.message} />
        </div>
        <div>
          <label>
            Due date and time
            <input
              type="datetime-local"
              {...register("due")}
              aria-invalid={!!errors.due}
              aria-describedby={errors.due ? id + "-due" : undefined}
            />
          </label>
          <ErrorText id={id + "-due"} message={errors.due?.message} />
        </div>
      </div>
      <Controller
        name="assigneeIds"
        control={control}
        render={({ field }) => (
          <AssigneePicker
            users={data.users.filter((item) => item.status === "Active")}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
      <ErrorText message={errors.assigneeIds?.message} />
      <label>
        Description
        <textarea rows={3} maxLength={4000} {...register("description")} />
      </label>
      <label>
        Remaining work
        <input maxLength={1000} {...register("remaining")} />
      </label>
      <ErrorText message={error} />
      <div className="flex justify-end gap-2">
        <Button onClick={onCancel}>Cancel</Button>
        <Button className="primary" type="submit" disabled={pending}>
          {pending ? "Creating…" : "Create task"}
        </Button>
      </div>
    </form>
  );
}

"use client";
import {
  DndContext,
  PointerSensor,
  pointerWithin,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { useId } from "react";
import type { Status, Task } from "@/types";
import { statuses } from "@/lib/constants";
import { api } from "@/lib/api";
import { statusPatch } from "@/lib/taskStatus";
import { useWorkspace } from "@/lib/workspace";
import { BoardColumn } from "./BoardColumn";
export function TaskBoard({
  tasks,
  onOpen,
}: {
  tasks: Task[];
  onOpen?: (id: string) => void;
}) {
  const { data, user, run } = useWorkspace();
  const contextId = useId();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );
  function move(id: string, status: Status) {
    const task = tasks.find((item) => item.id === id);
    if (task && task.status !== status)
      run(() =>
        api.updateTask(
          id,
          statusPatch(task, status),
          user.id,
          `Moved from ${task.status} to ${status}`,
        ),
      );
  }
  function drop({ active, over }: DragEndEvent) {
    const status = statuses.find((value) => value === over?.id);
    if (status) move(String(active.id), status);
  }
  return (
    <DndContext
      id={contextId}
      sensors={sensors}
      collisionDetection={pointerWithin}
      onDragEnd={drop}
    >
      <div
        className="overflow-auto pb-3"
        tabIndex={0}
        aria-label="Task board scroll area"
      >
        <div className="grid min-w-[980px] grid-cols-4 gap-3">
          {statuses.map((status) => (
            <BoardColumn
              key={status}
              status={status}
              tasks={tasks.filter((task) => task.status === status)}
              users={data.users}
              onMove={move}
              onOpen={onOpen}
            />
          ))}
        </div>
      </div>
    </DndContext>
  );
}

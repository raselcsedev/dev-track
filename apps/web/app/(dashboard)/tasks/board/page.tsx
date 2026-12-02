"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  DndContext,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import {
  getTaskBoard,
  updateTaskStatus,
  Task,
  TaskBoardResponse,
  TaskStatus,
} from "@/lib/api/tasks";

const columns: {
  status: TaskStatus;
  title: string;
  color: string;
}[] = [
  {
    status: "TODO",
    title: "To Do",
    color: "border-yellow-500",
  },
  {
    status: "IN_PROGRESS",
    title: "In Progress",
    color: "border-blue-500",
  },
  {
    status: "DONE",
    title: "Done",
    color: "border-green-500",
  },
];

function TaskCard({
  task,
  formatDueDate,
  updating,
  onStatusChange,
}: {
  task: Task;
  formatDueDate: (date: string | null) => string;
  updating: boolean;
  onStatusChange: (task: Task, status: TaskStatus) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: String(task.id),
      data: {
        task,
        status: task.status,
      },
      disabled: updating,
    });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <article
      ref={setNodeRef}
      style={style}
      className="rounded-lg border border-gray-700 bg-gray-950 p-4"
    >
      <div
        {...listeners}
        {...attributes}
        className="touch-none cursor-grab active:cursor-grabbing"
      >
        <h3 className="font-semibold text-white">{task.title}</h3>

        <p className="mt-2 text-sm leading-6 text-gray-400">
          {task.description || "No description provided"}
        </p>

        <p className="mt-3 text-xs text-gray-500">
          Due: {formatDueDate(task.dueDate)}
        </p>

        <p className="mt-3 text-xs text-gray-600">Task ID: {task.id}</p>
      </div>

      <div className="mt-4">
        <label
          htmlFor={`status-${task.id}`}
          className="mb-2 block text-xs font-medium text-gray-400"
        >
          Change status
        </label>

        <select
          id={`status-${task.id}`}
          value={task.status}
          disabled={updating}
          onChange={(event) =>
            onStatusChange(task, event.target.value as TaskStatus)
          }
          className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white outline-none focus:border-blue-500 disabled:opacity-50"
        >
          <option value="TODO">To Do</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="DONE">Done</option>
        </select>

        {updating && (
          <p className="mt-2 text-xs text-blue-400">Updating status...</p>
        )}
      </div>
    </article>
  );
}
function DroppableColumn({
  status,
  children,
}: {
  status: TaskStatus;
  children: React.ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: status,
    data: {
      status,
    },
  });

  return (
    <section
      ref={setNodeRef}
      className={`min-h-80 rounded-xl border border-gray-800 border-t-4 bg-gray-900 p-4 transition-colors ${
        isOver ? "bg-blue-950/40 ring-2 ring-blue-500" : ""
      }`}
    >
      {children}
    </section>
  );
}

export default function KanbanBoardPage() {
  const router = useRouter();
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
  );

  const [board, setBoard] = useState<TaskBoardResponse>({
    TODO: [],
    IN_PROGRESS: [],
    DONE: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingTaskId, setUpdatingTaskId] = useState<number | null>(null);

  const fetchBoard = useCallback(async () => {
    try {
      setError("");
      const response = await getTaskBoard();
      setBoard(response);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load Kanban board",
      );
      router.replace("/login");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchBoard();
  }, [fetchBoard]);

  async function handleStatusChange(task: Task, newStatus: TaskStatus) {
    if (task.status === newStatus) return;

    setUpdatingTaskId(task.id);
    setError("");

    try {
      await updateTaskStatus(task.id, newStatus);
      await fetchBoard();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update task status",
      );
    } finally {
      setUpdatingTaskId(null);
    }
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (!over) return;

    const task = active.data.current?.task as Task | undefined;
    const newStatus = over.data.current?.status as TaskStatus | undefined;

    if (!task || !newStatus || task.status === newStatus) return;

    await handleStatusChange(task, newStatus);
  }

  function formatDueDate(date: string | null) {
    if (!date) return "No due date";

    return new Date(date).toLocaleString();
  }

  const totalTasks =
    board.TODO.length + board.IN_PROGRESS.length + board.DONE.length;

  if (loading) {
    return (
      <div className="p-8 text-center text-gray-400">
        Loading Kanban board...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-950 p-4 text-white sm:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Kanban Board</h1>
            <p className="mt-2 text-gray-400">
              Manage your tasks and track their progress.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="rounded-lg bg-gray-800 px-4 py-2 text-sm text-gray-300">
              Total Tasks: {totalTasks}
            </span>

            <button
              type="button"
              onClick={() => router.push("/tasks")}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium hover:bg-blue-700"
            >
              Manage Tasks
            </button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-lg border border-red-800 bg-red-950/40 p-4 text-sm text-red-400"
          >
            {error}
            <button
              type="button"
              onClick={fetchBoard}
              className="ml-3 underline hover:text-red-300"
            >
              Retry
            </button>
          </div>
        )}

        <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {columns.map((column) => {
              const tasks = board[column.status];

              return (
                <DroppableColumn key={column.status} status={column.status}>
                  <div
                    className={`-mx-4 -mt-4 mb-5 rounded-t-xl border-t-4 ${column.color} px-4 pt-4`}
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-semibold">{column.title}</h2>

                      <span className="rounded-full bg-gray-800 px-3 py-1 text-sm text-gray-300">
                        {tasks.length}
                      </span>
                    </div>
                  </div>

                  {tasks.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-gray-700 p-6 text-center text-sm text-gray-500">
                      No tasks in this column.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {tasks.map((task) => (
                        <TaskCard
                          key={task.id}
                          task={task}
                          formatDueDate={formatDueDate}
                          updating={updatingTaskId === task.id}
                          onStatusChange={handleStatusChange}
                        />
                      ))}
                    </div>
                  )}
                </DroppableColumn>
              );
            })}
          </div>
        </DndContext>
      </div>
    </main>
  );
}

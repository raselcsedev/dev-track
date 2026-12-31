"use client";
import { Activity, getProjectActivities } from "@/lib/api/activities";
import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";

import { getTasks, updateTaskStatus, Task, TaskStatus } from "@/lib/api/tasks";

import {
  createMilestone,
  deleteMilestone,
  getMilestones,
  getProject,
  Milestone,
  MilestoneStatus,
  Project,
  updateMilestone,
} from "@/lib/api/projects";

interface ProjectDetailsClientProps {
  projectId: number;
}

interface MilestoneFormData {
  title: string;
  description: string;
  status: MilestoneStatus;
  dueDate: string;
}

const initialFormData: MilestoneFormData = {
  title: "",
  description: "",
  status: "PENDING",
  dueDate: "",
};

const milestoneStatusOptions: {
  value: MilestoneStatus;
  label: string;
}[] = [
  { value: "PENDING", label: "Pending" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "COMPLETED", label: "Completed" },
];

const taskStatusOptions: {
  value: TaskStatus;
  label: string;
}[] = [
  { value: "TODO", label: "To Do" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "DONE", label: "Done" },
];

function toLocalDate(date: string | null) {
  if (!date) return "";

  const parsed = new Date(date);

  return [
    parsed.getFullYear(),
    String(parsed.getMonth() + 1).padStart(2, "0"),
    String(parsed.getDate()).padStart(2, "0"),
  ].join("-");
}

function toISOString(date: string) {
  return date ? new Date(`${date}T00:00:00`).toISOString() : null;
}

function getStatusStyle(status: MilestoneStatus) {
  switch (status) {
    case "COMPLETED":
      return "bg-green-950 text-green-300";
    case "IN_PROGRESS":
      return "bg-blue-950 text-blue-300";
    default:
      return "bg-yellow-950 text-yellow-300";
  }
}

function getTaskStatusStyle(status: TaskStatus) {
  switch (status) {
    case "DONE":
      return "bg-green-950 text-green-300";
    case "IN_PROGRESS":
      return "bg-blue-950 text-blue-300";
    default:
      return "bg-yellow-950 text-yellow-300";
  }
}

export default function ProjectDetailsClient({
  projectId,
}: ProjectDetailsClientProps) {
  const [project, setProject] = useState<Project | null>(null);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loadingActivities, setLoadingActivities] = useState(false);

  const [formData, setFormData] = useState<MilestoneFormData>(initialFormData);

  const [loading, setLoading] = useState(true);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [editingMilestoneId, setEditingMilestoneId] = useState<number | null>(
    null,
  );

  const [deletingMilestoneId, setDeletingMilestoneId] = useState<number | null>(
    null,
  );

  const [updatingMilestoneId, setUpdatingMilestoneId] = useState<number | null>(
    null,
  );

  const [updatingTaskId, setUpdatingTaskId] = useState<number | null>(null);

  const [selectedMilestoneId, setSelectedMilestoneId] = useState("ALL");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Filter tasks by selected milestone
  const filteredTasks =
    selectedMilestoneId === "ALL"
      ? tasks
      : tasks.filter(
          (task) => task.milestoneId === Number(selectedMilestoneId),
        );

  // Calculate completed tasks
  const completedTaskCount = tasks.filter(
    (task) => task.status === "DONE",
  ).length;

  // Calculate task progress
  const taskProgress =
    tasks.length > 0
      ? Math.round((completedTaskCount / tasks.length) * 100)
      : 0;

  // Fetch project, milestones and tasks
  const fetchProjectData = useCallback(async () => {
    setLoadingTasks(true);

    try {
      setError("");

      setLoadingActivities(true);

      const [projectData, milestoneData, taskResponse, activityResponse] =
        await Promise.all([
          getProject(projectId),
          getMilestones(projectId),
          getTasks({ projectId, page: 1, limit: 100 }),
          getProjectActivities(projectId, { page: 1, limit: 10 }),
        ]);

      setProject(projectData);
      setMilestones(milestoneData);
      setTasks(taskResponse.data);
      setActivities(activityResponse.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load project");
    } finally {
      setLoading(false);
      setLoadingTasks(false);
      setLoadingActivities(false);
    }
  }, [projectId]);

  useEffect(() => {
    if (!Number.isInteger(projectId) || projectId <= 0) {
      setError("Invalid project ID");
      setLoading(false);
      return;
    }

    void fetchProjectData();
  }, [projectId, fetchProjectData]);

  function resetForm() {
    setFormData(initialFormData);
    setEditingMilestoneId(null);
  }

  // Edit milestone
  function handleEdit(milestone: Milestone) {
    setEditingMilestoneId(milestone.id);

    setFormData({
      title: milestone.title,
      description: milestone.description ?? "",
      status: milestone.status,
      dueDate: toLocalDate(milestone.dueDate),
    });

    setError("");
    setSuccess("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Create or update milestone
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const title = formData.title.trim();

    if (!title) {
      setError("Milestone title is required");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const payload = {
        title,
        description: formData.description.trim(),
        status: formData.status,
        dueDate: toISOString(formData.dueDate),
      };

      if (editingMilestoneId !== null) {
        await updateMilestone(projectId, editingMilestoneId, payload);
        setSuccess("Milestone updated successfully");
      } else {
        await createMilestone(projectId, {
          title: payload.title,
          description: payload.description,
          status: payload.status,
          ...(formData.dueDate
            ? { dueDate: toISOString(formData.dueDate)! }
            : {}),
        });

        setSuccess("Milestone created successfully");
      }

      resetForm();
      await fetchProjectData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  // Delete milestone
  async function handleDelete() {
    if (deletingMilestoneId === null) return;

    setDeleting(true);
    setError("");
    setSuccess("");

    try {
      await deleteMilestone(projectId, deletingMilestoneId);

      setDeletingMilestoneId(null);
      setSuccess("Milestone deleted successfully");

      if (editingMilestoneId === deletingMilestoneId) {
        resetForm();
      }

      await fetchProjectData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete milestone",
      );
    } finally {
      setDeleting(false);
    }
  }

  // Update milestone status
  async function handleStatusChange(
    milestone: Milestone,
    status: MilestoneStatus,
  ) {
    setUpdatingMilestoneId(milestone.id);
    setError("");
    setSuccess("");

    try {
      await updateMilestone(projectId, milestone.id, { status });

      setSuccess("Milestone status updated");
      await fetchProjectData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status");
    } finally {
      setUpdatingMilestoneId(null);
    }
  }

  // Update task status
  async function handleTaskStatusChange(task: Task, status: TaskStatus) {
    setUpdatingTaskId(task.id);
    setError("");
    setSuccess("");

    try {
      const updatedTask = await updateTaskStatus(task.id, status);

      setTasks((prevTasks) =>
        prevTasks.map((item) => (item.id === task.id ? updatedTask : item)),
      );

      setLoadingActivities(true);

      try {
        const activityResponse = await getProjectActivities(projectId, {
          page: 1,
          limit: 10,
        });

        setActivities(activityResponse.data);
        setSuccess("Task status updated successfully");
      } finally {
        setLoadingActivities(false);
      }

      setSuccess("Task status updated successfully");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update task status",
      );
    } finally {
      setUpdatingTaskId(null);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-10 text-center text-gray-400">
        Loading project...
      </div>
    );
  }

  if (!project) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-10">
        <p className="text-red-300">{error || "Project not found"}</p>

        {Number.isInteger(projectId) && projectId > 0 && (
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              void fetchProjectData();
            }}
            disabled={loading}
            className="mt-4 mr-3 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Retrying..." : "Try Again"}
          </button>
        )}

        <Link
          href="/projects"
          className="mt-4 inline-block text-blue-400 hover:text-blue-300"
        >
          Back to Projects
        </Link>
      </div>
    );
  }

  const completedCount = milestones.filter(
    (milestone) => milestone.status === "COMPLETED",
  ).length;

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <Link
        href="/projects"
        className="mb-6 inline-block text-sm text-blue-400 hover:text-blue-300"
      >
        ← Back to Projects
      </Link>

      {/* Project Overview */}
      <section className="mb-8 rounded-xl border border-gray-800 bg-gray-900 p-6">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="wrap-break-word text-3xl font-bold">
              {project.title}
            </h1>

            {project.description && (
              <p className="mt-3 whitespace-pre-wrap text-gray-400">
                {project.description}
              </p>
            )}
          </div>

          <span className="rounded-full bg-blue-950 px-3 py-1 text-xs text-blue-300">
            {project.status.replaceAll("_", " ")}
          </span>
        </div>

        <div className="mb-2 flex justify-between text-sm">
          <span className="text-gray-400">Project Progress</span>
          <span className="font-medium text-blue-400">{project.progress}%</span>
        </div>

        <div
          className="h-3 overflow-hidden rounded-full bg-gray-700"
          role="progressbar"
          aria-label="Project progress"
          aria-valuenow={project.progress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-blue-500 transition-all"
            style={{ width: `${project.progress}%` }}
          />
        </div>

        <div className="mt-4 flex flex-wrap gap-5 text-sm text-gray-400">
          <span>Start: {toLocalDate(project.startDate) || "Not set"}</span>
          <span>End: {toLocalDate(project.endDate) || "Not set"}</span>
        </div>
      </section>

      {/* Recent Activity Timeline */}
      <section className="mb-8 rounded-xl border border-gray-800 bg-gray-900 p-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-white">
              Recent Activity
            </h2>
            <p className="mt-1 text-sm text-gray-400">
              Latest updates from this project
            </p>
          </div>

          <span className="rounded-full bg-blue-950 px-3 py-1 text-xs text-blue-300">
            {activities.length} Activities
          </span>
        </div>

        {loadingActivities ? (
          <p className="py-6 text-center text-sm text-gray-400">
            Loading activities...
          </p>
        ) : activities.length === 0 ? (
          <p className="py-6 text-center text-sm text-gray-500">
            No activity recorded yet.
          </p>
        ) : (
          <div className="space-y-5">
            {activities.map((activity) => {
              const activityDetails: Record<
                Activity["action"],
                { icon: string; label: string }
              > = {
                PROJECT_CREATED: {
                  icon: "📁",
                  label: "Project Created",
                },
                TASK_CREATED: {
                  icon: "📝",
                  label: "Task Created",
                },
                TASK_UPDATED: {
                  icon: "✏️",
                  label: "Task Updated",
                },
                TASK_COMPLETED: {
                  icon: "✅",
                  label: "Task Completed",
                },
                TASK_STATUS_CHANGED: {
                  icon: "🔄",
                  label: "Task Status Changed",
                },
                MILESTONE_CREATED: {
                  icon: "🎯",
                  label: "Milestone Created",
                },
                MILESTONE_COMPLETED: {
                  icon: "🏁",
                  label: "Milestone Completed",
                },
              };

              const details = activityDetails[activity.action];

              return (
                <div key={activity.id} className="flex gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-800 text-lg">
                    {details.icon}
                  </div>

                  <div className="min-w-0 flex-1 border-b border-gray-800 pb-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-white">
                        {details.label}
                      </h3>

                      <time
                        dateTime={activity.createdAt}
                        className="text-xs text-gray-500"
                      >
                        {new Date(activity.createdAt).toLocaleString()}
                      </time>
                    </div>

                    <p className="mt-1 break-words text-sm text-gray-400">
                      {activity.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Error Message */}
      {error && (
        <div className="mb-5 rounded-lg border border-red-800 bg-red-950/40 p-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* Success Message */}
      {success && (
        <div className="mb-5 rounded-lg border border-green-800 bg-green-950/40 p-3 text-sm text-green-300">
          {success}
        </div>
      )}

      {/* Milestone Form */}
      <section className="mb-10 rounded-xl border border-gray-800 bg-gray-900 p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-semibold">
            {editingMilestoneId !== null
              ? "Edit Milestone"
              : "Create Milestone"}
          </h2>

          {editingMilestoneId !== null && (
            <button
              type="button"
              onClick={resetForm}
              className="text-sm text-gray-400 hover:text-white"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="mt-2 flex items-center justify-between">
            {!formData.title.trim() ? (
              <p className="text-xs text-gray-500">
                A milestone title is required.
              </p>
            ) : (
              <span />
            )}

            <p className="text-xs text-gray-500">{formData.title.length}/200</p>
          </div>

          <div>
            <label
              htmlFor="milestone-title"
              className="mb-2 block text-sm text-gray-300"
            >
              Milestone Title *
            </label>

            <input
              id="milestone-title"
              type="text"
              required
              maxLength={200}
              value={formData.title}
              onChange={(event) =>
                setFormData((prev) => ({
                  ...prev,
                  title: event.target.value,
                }))
              }
              placeholder="e.g. Complete authentication module"
              className="w-full rounded-lg border border-gray-700 bg-gray-950 px-4 py-3 text-white outline-none focus:border-blue-500"
            />
          </div>

          <p className="mt-2 text-right text-xs text-gray-500">
            {formData.description.length}/1000
          </p>

          <div>
            <label
              htmlFor="milestone-description"
              className="mb-2 block text-sm text-gray-300"
            >
              Description
            </label>

            <textarea
              id="milestone-description"
              rows={3}
              maxLength={1000}
              value={formData.description}
              onChange={(event) =>
                setFormData((prev) => ({
                  ...prev,
                  description: event.target.value,
                }))
              }
              placeholder="Describe this milestone..."
              className="w-full rounded-lg border border-gray-700 bg-gray-950 px-4 py-3 text-white outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="milestone-status"
                className="mb-2 block text-sm text-gray-300"
              >
                Status
              </label>

              <select
                id="milestone-status"
                value={formData.status}
                onChange={(event) =>
                  setFormData((prev) => ({
                    ...prev,
                    status: event.target.value as MilestoneStatus,
                  }))
                }
                className="w-full rounded-lg border border-gray-700 bg-gray-950 px-4 py-3 text-white outline-none focus:border-blue-500"
              >
                {milestoneStatusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="milestone-due-date"
                className="mb-2 block text-sm text-gray-300"
              >
                Due Date
              </label>

              <input
                id="milestone-due-date"
                type="date"
                value={formData.dueDate}
                onChange={(event) =>
                  setFormData((prev) => ({
                    ...prev,
                    dueDate: event.target.value,
                  }))
                }
                className="w-full rounded-lg border border-gray-700 bg-gray-950 px-4 py-3 text-white outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving
              ? "Saving..."
              : editingMilestoneId !== null
                ? "Update Milestone"
                : "Create Milestone"}
          </button>
        </form>
      </section>

      {/* Project Task Summary */}
      <section className="rounded-xl border border-gray-800 bg-gray-900 p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-white">Project Tasks</h2>

          <span className="text-sm text-gray-400">
            {completedTaskCount}/{tasks.length} completed
          </span>
        </div>

        <div
          className="mb-2 h-2 w-full overflow-hidden rounded-full bg-gray-700"
          role="progressbar"
          aria-label="Task completion progress"
          aria-valuenow={taskProgress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-green-500 transition-all"
            style={{ width: `${taskProgress}%` }}
          />
        </div>

        <p className="text-sm text-gray-400">{taskProgress}% task progress</p>
      </section>

      {/* Milestone Filter */}
      <div className="mt-6">
        <label
          htmlFor="milestone-filter"
          className="mb-2 block text-sm font-medium text-gray-300"
        >
          Filter Tasks by Milestone
        </label>

        <select
          id="milestone-filter"
          value={selectedMilestoneId}
          onChange={(event) => setSelectedMilestoneId(event.target.value)}
          className="w-full rounded-lg border border-gray-700 bg-gray-950 px-3 py-2 text-sm text-white outline-none focus:border-blue-500 sm:max-w-xs"
        >
          <option value="ALL">All Milestones</option>

          {milestones.map((milestone) => (
            <option key={milestone.id} value={String(milestone.id)}>
              {milestone.title}
            </option>
          ))}
        </select>
      </div>

      {/* Project Task List */}
      <div className="mt-6 space-y-4">
        {loadingTasks ? (
          <p className="text-sm text-gray-400">Loading tasks...</p>
        ) : filteredTasks.length === 0 ? (
          <div className="rounded-lg border border-dashed border-gray-700 p-8 text-center">
            <p className="text-gray-400">No tasks found for this milestone.</p>

            <Link
              href="/tasks"
              className="mt-2 inline-block text-sm font-medium text-blue-400 hover:underline"
            >
              Go to Tasks
            </Link>
          </div>
        ) : (
          filteredTasks.map((task) => {
            const milestone = milestones.find(
              (item) => item.id === task.milestoneId,
            );

            return (
              <article
                key={task.id}
                className="rounded-xl border border-gray-800 bg-gray-900 p-5"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <h3 className="wrap-break-word font-medium text-white">
                      {task.title}
                    </h3>

                    {task.description && (
                      <p className="mt-2 whitespace-pre-wrap text-sm text-gray-400">
                        {task.description}
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap gap-4 text-xs text-gray-500">
                      <span>
                        Milestone: {milestone?.title ?? "No milestone"}
                      </span>

                      {task.dueDate && (
                        <span>Due: {toLocalDate(task.dueDate)}</span>
                      )}
                    </div>
                  </div>

                  {/* Task Status */}
                  <div className="flex flex-col gap-2 sm:min-w-40">
                    {/* Task Priority */}
                    <span
                      className={`w-fit rounded-full px-3 py-1 text-xs font-medium ${
                        task.priority === "HIGH"
                          ? "bg-red-500/10 text-red-400"
                          : task.priority === "LOW"
                            ? "bg-gray-500/10 text-gray-400"
                            : "bg-blue-500/10 text-blue-400"
                      }`}
                    >
                      {task.priority} Priority
                    </span>
                    
                    <span
                      className={`w-fit rounded-full px-3 py-1 text-xs font-medium ${getTaskStatusStyle(task.status)}`}
                    >
                      {task.status.replaceAll("_", " ")}
                    </span>

                    <label
                      htmlFor={`task-status-${task.id}`}
                      className="text-xs text-gray-400"
                    >
                      Update Status
                    </label>

                    <select
                      id={`task-status-${task.id}`}
                      value={task.status}
                      onChange={(event) =>
                        void handleTaskStatusChange(
                          task,
                          event.target.value as TaskStatus,
                        )
                      }
                      disabled={updatingTaskId === task.id}
                      className="w-full rounded-lg border border-gray-700 bg-gray-950 px-3 py-2 text-sm text-white outline-none focus:border-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {taskStatusOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>

                    {updatingTaskId === task.id && (
                      <span className="text-xs text-blue-400">Updating...</span>
                    )}
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* Milestones Section */}
      <section className="mt-10">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">Milestones</h2>

          <span className="text-sm text-gray-400">
            {completedCount} / {milestones.length} completed
          </span>
        </div>

        {milestones.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-700 p-10 text-center">
            <p className="text-gray-400">No milestones yet.</p>

            <p className="mt-1 text-sm text-gray-500">
              Create your first milestone using the form above.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {milestones.map((milestone) => (
              <article
                key={milestone.id}
                className="rounded-xl border border-gray-800 bg-gray-900 p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <h3 className="wrap-break-word text-lg font-semibold">
                      {milestone.title}
                    </h3>

                    {milestone.description && (
                      <p className="mt-2 whitespace-pre-wrap text-sm text-gray-400">
                        {milestone.description}
                      </p>
                    )}

                    <p className="mt-3 text-xs text-gray-500">
                      Due: {toLocalDate(milestone.dueDate) || "Not set"}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs ${getStatusStyle(milestone.status)}`}
                  >
                    {milestone.status.replaceAll("_", " ")}
                  </span>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-gray-800 pt-4">
                  <label
                    htmlFor={`status-${milestone.id}`}
                    className="text-sm text-gray-400"
                  >
                    Status:
                  </label>

                  <select
                    id={`status-${milestone.id}`}
                    value={milestone.status}
                    onChange={(event) =>
                      void handleStatusChange(
                        milestone,
                        event.target.value as MilestoneStatus,
                      )
                    }
                    disabled={updatingMilestoneId === milestone.id}
                    className="rounded-lg border border-gray-700 bg-gray-950 px-3 py-2 text-sm text-white outline-none focus:border-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {milestoneStatusOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => handleEdit(milestone)}
                    className="rounded-lg bg-blue-600/20 px-4 py-2 text-sm text-blue-300 hover:bg-blue-600/30"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setDeletingMilestoneId(milestone.id);
                      setError("");
                    }}
                    className="rounded-lg bg-red-600/20 px-4 py-2 text-sm text-red-300 hover:bg-red-600/30"
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Delete Milestone Confirmation */}
      {deletingMilestoneId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-milestone-title"
            className="w-full max-w-md rounded-xl border border-gray-700 bg-gray-900 p-6"
          >
            <h2 id="delete-milestone-title" className="text-lg font-semibold">
              Delete Milestone?
            </h2>

            <p className="mt-2 text-sm text-gray-400">
              Are you sure you want to delete this milestone? Project progress
              will be recalculated.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeletingMilestoneId(null)}
                className="rounded-lg border border-gray-700 px-4 py-2 text-sm text-gray-300 hover:bg-gray-800 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-500 disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

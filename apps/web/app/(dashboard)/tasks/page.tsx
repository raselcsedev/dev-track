"use client";

import { useCallback, useEffect, useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  Task,
  CreateTaskPayload,
  GetTasksParams,
} from "@/lib/api/tasks";
import {
  getProjects,
  getMilestones,
  Project,
  Milestone,
} from "@/lib/api/projects";
import DateTimePicker from "@/components/ui/date-time-picker";
import { getTags, createTag, updateTag, deleteTag, Tag } from "@/lib/api/tags";
import TaskComments from "@/components/tasks/task-comments";
export default function TasksPage() {
  const router = useRouter();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);
  const [deletingTaskId, setDeletingTaskId] = useState<number | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalTasks, setTotalTasks] = useState(0);

  const [projects, setProjects] = useState<Project[]>([]);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [loadingMilestones, setLoadingMilestones] = useState(false);
  const [taskMilestoneMap, setTaskMilestoneMap] = useState<
    Record<number, string>
  >({});

  const [tags, setTags] = useState<Tag[]>([]);
  const [selectedTagFilter, setSelectedTagFilter] = useState("all");

  const [tagName, setTagName] = useState("");
  const [tagColor, setTagColor] = useState("#64748b");
  const [editingTagId, setEditingTagId] = useState<number | null>(null);
  const [savingTag, setSavingTag] = useState(false);

  const TASKS_PER_PAGE = 5;

  const [formData, setFormData] = useState<CreateTaskPayload>({
    title: "",
    description: "",
    dueDate: "",
    priority: "MEDIUM",
    projectId: null,
    milestoneId: null,
    tagIds: [],
  });

  const fetchTags = useCallback(async () => {
    try {
      const data = await getTags();
      setTags(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load tags");
    }
  }, []);

  const fetchTaskMilestones = useCallback(async (projectList: Project[]) => {
    try {
      const results = await Promise.all(
        projectList.map(async (project) => {
          const projectMilestones = await getMilestones(project.id);
          return projectMilestones;
        }),
      );

      const milestoneMap: Record<number, string> = {};

      results.flat().forEach((milestone) => {
        milestoneMap[milestone.id] = milestone.title;
      });

      setTaskMilestoneMap(milestoneMap);
    } catch (err) {
      console.error("Failed to load task milestones:", err);
    }
  }, []);

  const fetchProjects = useCallback(async () => {
    try {
      const data = await getProjects();
      setProjects(data);
      await fetchTaskMilestones(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load projects");
    }
  }, [fetchTaskMilestones]);

  const fetchMilestones = useCallback(async (projectId: number) => {
    setLoadingMilestones(true);
    setMilestones([]);

    try {
      const data = await getMilestones(projectId);
      setMilestones(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load milestones",
      );
    } finally {
      setLoadingMilestones(false);
    }
  }, []);

  function handleProjectChange(projectId: string) {
    const selectedProjectId = projectId ? Number(projectId) : null;

    setFormData((prev) => ({
      ...prev,
      projectId: selectedProjectId,
      milestoneId: null,
    }));

    setMilestones([]);
    setError("");

    if (selectedProjectId !== null) {
      void fetchMilestones(selectedProjectId);
    }
  }

  function handleMilestoneChange(milestoneId: string) {
    const selectedMilestoneId = milestoneId ? Number(milestoneId) : null;

    const selectedMilestone = milestones.find(
      (milestone) => milestone.id === selectedMilestoneId,
    );

    setFormData((prev) => ({
      ...prev,
      milestoneId: selectedMilestoneId,
      ...(selectedMilestone ? { projectId: selectedMilestone.projectId } : {}),
    }));
  }

  const fetchTasks = useCallback(async () => {
    try {
      const params: GetTasksParams = {
        page: currentPage,
        limit: TASKS_PER_PAGE,
      };

      if (selectedTagFilter !== "all") {
        params.tagId = Number(selectedTagFilter);
      }

      if (search.trim()) {
        params.search = search.trim();
      }

      if (statusFilter === "completed") {
        params.completed = true;
      } else if (statusFilter === "pending") {
        params.completed = false;
      }
      if (priorityFilter !== "all") {
        params.priority = priorityFilter as "LOW" | "MEDIUM" | "HIGH";
      }

      const response = await getTasks(params);

      setTasks(response.data);
      setTotalTasks(response.meta.total);
      setTotalPages(response.meta.totalPages);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load tasks");
      router.replace("/login");
    } finally {
      setLoading(false);
    }
  }, [
    router,
    currentPage,
    search,
    statusFilter,
    priorityFilter,
    selectedTagFilter,
  ]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  useEffect(() => {
    void fetchProjects();
  }, [fetchProjects]);

  useEffect(() => {
    void fetchTags();
  }, [fetchTags]);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function resetForm() {
    setEditingTaskId(null);
    setFormData({
      title: "",
      description: "",
      dueDate: "",
      priority: "MEDIUM",
      projectId: null,
      milestoneId: null,
      tagIds: [],
    });
    setMilestones([]);
  }

  function toLocalDateTime(date: string | null) {
    if (!date) return "";

    const localDate = new Date(date);
    const offset = localDate.getTimezoneOffset();

    return new Date(localDate.getTime() - offset * 60 * 1000)
      .toISOString()
      .slice(0, 16);
  }

  function handleEdit(task: Task) {
    setEditingTaskId(task.id);

    setFormData({
      title: task.title,
      description: task.description ?? "",
      dueDate: toLocalDateTime(task.dueDate),
      priority: task.priority,
      projectId: task.projectId,
      milestoneId: task.milestoneId,
      tagIds: task.tags?.map((tag) => tag.id) ?? [],
    });

    setMilestones([]);

    if (task.projectId !== null) {
      void fetchMilestones(task.projectId);
    }

    setError("");
    setSuccess("");
  }

  async function handleTagSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!tagName.trim()) return;

    setSavingTag(true);
    setError("");
    setSuccess("");

    try {
      if (editingTagId !== null) {
        await updateTag(editingTagId, {
          name: tagName.trim(),
          color: tagColor,
        });

        setSuccess("Tag updated successfully!");
      } else {
        await createTag({
          name: tagName.trim(),
          color: tagColor,
        });

        setSuccess("Tag created successfully!");
      }

      setTagName("");
      setTagColor("#64748b");
      setEditingTagId(null);

      await fetchTags();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save tag");
    } finally {
      setSavingTag(false);
    }
  }

  function handleEditTag(tag: Tag) {
    setEditingTagId(tag.id);
    setTagName(tag.name);
    setTagColor(tag.color);
    setError("");
    setSuccess("");
  }

  async function handleDeleteTag(id: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this tag?",
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await deleteTag(id);

      if (selectedTagFilter === String(id)) {
        setSelectedTagFilter("all");
        setCurrentPage(1);
      }

      if (editingTagId === id) {
        setEditingTagId(null);
        setTagName("");
        setTagColor("#64748b");
      }

      setSuccess("Tag deleted successfully!");

      await fetchTags();
      await fetchTasks();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete tag");
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const payload: CreateTaskPayload = {
        title: formData.title.trim(),
        description: formData.description?.trim() ?? "",
        dueDate: formData.dueDate
          ? new Date(formData.dueDate).toISOString()
          : undefined,
        priority: formData.priority,
        projectId: formData.projectId ?? null,
        milestoneId: formData.milestoneId ?? null,
        tagIds: formData.tagIds ?? [],
      };

      if (editingTaskId !== null) {
        await updateTask(editingTaskId, payload);
        setSuccess("Task updated successfully!");
        resetForm();
        await fetchTasks();
      } else {
        await createTask(payload);
        setSuccess("Task created successfully!");
        resetForm();

        if (currentPage !== 1) {
          setCurrentPage(1);
        } else {
          await fetchTasks();
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  async function toggleTask(task: Task) {
    setError("");
    setSuccess("");

    try {
      await updateTask(task.id, {
        completed: !task.completed,
      });

      setSuccess("Task status updated successfully!");

      await fetchTasks();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update task");
    }
  }

  function handleDelete(id: number) {
    setDeletingTaskId(id);
    setShowDeleteModal(true);
  }

  async function confirmDelete() {
    if (deletingTaskId === null) return;

    setDeleting(true);
    setError("");
    setSuccess("");

    try {
      await deleteTask(deletingTaskId);

      setShowDeleteModal(false);
      setDeletingTaskId(null);
      setSuccess("Task deleted successfully!");

      const remainingTasks = totalTasks - 1;
      const newTotalPages = Math.ceil(remainingTasks / TASKS_PER_PAGE);

      if (newTotalPages > 0 && currentPage > newTotalPages) {
        setCurrentPage(newTotalPages);
      } else {
        await fetchTasks();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete task");
    } finally {
      setDeleting(false);
    }
  }

  function formatDueDate(date: string | null) {
    if (!date) return "No due date";

    return new Date(date).toLocaleString();
  }

  if (loading && tasks.length === 0) {
    return (
      <div className="p-8 text-center text-gray-400">Loading tasks...</div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-950 p-8 text-white">
      <div className="mx-auto max-w-5xl">
        <h1 className="mb-2 text-3xl font-bold">Daily Tasks</h1>

        <p className="mb-8 text-gray-400">
          Organize your daily work and track your task progress.
        </p>

        {/* Tag Management */}
        <section className="mb-8 rounded-xl border border-gray-800 bg-gray-900 p-6">
          <h2 className="mb-5 text-xl font-semibold">Manage Tags</h2>

          <form
            onSubmit={handleTagSubmit}
            className="mb-6 flex flex-wrap gap-3"
          >
            <input
              type="text"
              value={tagName}
              onChange={(e) => setTagName(e.target.value)}
              placeholder="Enter tag name"
              maxLength={30}
              required
              className="min-w-50 flex-1 rounded-lg border border-gray-700 bg-gray-950 px-4 py-3 outline-none focus:border-blue-500"
            />

            <input
              type="color"
              value={tagColor}
              onChange={(e) => setTagColor(e.target.value)}
              aria-label="Tag color"
              className="h-12 w-16 cursor-pointer rounded-lg border border-gray-700 bg-gray-950 p-1"
            />

            <button
              type="submit"
              disabled={savingTag}
              className="rounded-lg bg-blue-600 px-5 py-3 font-medium hover:bg-blue-700 disabled:opacity-50"
            >
              {savingTag
                ? "Saving..."
                : editingTagId !== null
                  ? "Update Tag"
                  : "Create Tag"}
            </button>

            {editingTagId !== null && (
              <button
                type="button"
                onClick={() => {
                  setEditingTagId(null);
                  setTagName("");
                  setTagColor("#64748b");
                }}
                className="rounded-lg bg-gray-700 px-4 py-3 hover:bg-gray-600"
              >
                Cancel
              </button>
            )}
          </form>

          <div className="flex flex-wrap gap-3">
            {tags.map((tag) => (
              <div
                key={tag.id}
                className="flex items-center gap-3 rounded-lg border border-gray-700 bg-gray-950 px-3 py-2"
              >
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: tag.color }}
                />

                <span className="text-sm font-medium">{tag.name}</span>

                <span className="text-xs text-gray-500">
                  {tag._count?.tasks ?? 0} tasks
                </span>

                <button
                  type="button"
                  onClick={() => handleEditTag(tag)}
                  className="text-sm text-blue-400 hover:text-blue-300"
                >
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => handleDeleteTag(tag.id)}
                  className="text-sm text-red-400 hover:text-red-300"
                >
                  Delete
                </button>
              </div>
            ))}

            {tags.length === 0 && (
              <p className="text-sm text-gray-500">No tags created yet.</p>
            )}
          </div>
        </section>

        {/* Task Form */}
        <section className="mb-8 rounded-xl border border-gray-800 bg-gray-900 p-6">
          <h2 className="mb-5 text-xl font-semibold">
            {editingTaskId !== null ? "Edit Task" : "Create New Task"}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="title" className="mb-2 block text-sm font-medium">
                Task Title
              </label>

              <input
                id="title"
                name="title"
                type="text"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Complete NestJS module"
                required
                maxLength={200}
                className="w-full rounded-lg border border-gray-700 bg-gray-950 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label
                htmlFor="description"
                className="mb-2 block text-sm font-medium"
              >
                Description
              </label>

              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe your task..."
                rows={3}
                className="w-full rounded-lg border border-gray-700 bg-gray-950 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            {/* Priority Selection */}
            <div>
              <label
                htmlFor="priority"
                className="mb-2 block text-sm font-medium"
              >
                Task Priority
              </label>

              <select
                id="priority"
                value={formData.priority ?? "MEDIUM"}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    priority: e.target.value as "LOW" | "MEDIUM" | "HIGH",
                  }))
                }
                className="w-full rounded-lg border border-gray-700 bg-gray-950 px-4 py-3 outline-none focus:border-blue-500"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>

            {/* Tag Selection */}
            <div>
              <label className="mb-3 block text-sm font-medium">
                Task Tags (Optional)
              </label>

              {tags.length === 0 ? (
                <p className="text-sm text-gray-500">
                  Create tags above to assign them to tasks.
                </p>
              ) : (
                <div className="flex flex-wrap gap-3 rounded-lg border border-gray-700 bg-gray-950 p-4">
                  {tags.map((tag) => {
                    const selected = formData.tagIds?.includes(tag.id) ?? false;

                    return (
                      <label
                        key={tag.id}
                        className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm ${
                          selected
                            ? "border-blue-500 bg-blue-500/10"
                            : "border-gray-700"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={(e) => {
                            setFormData((prev) => ({
                              ...prev,
                              tagIds: e.target.checked
                                ? [...(prev.tagIds ?? []), tag.id]
                                : (prev.tagIds ?? []).filter(
                                    (id) => id !== tag.id,
                                  ),
                            }));
                          }}
                          className="accent-blue-500"
                        />

                        <span
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: tag.color }}
                        />

                        {tag.name}
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Project Selection */}
            <div>
              <label
                htmlFor="projectId"
                className="mb-2 block text-sm font-medium"
              >
                Related Project (Optional)
              </label>

              <select
                id="projectId"
                value={formData.projectId ?? ""}
                onChange={(e) => handleProjectChange(e.target.value)}
                className="w-full rounded-lg border border-gray-700 bg-gray-950 px-4 py-3 outline-none focus:border-blue-500"
              >
                <option value="">Personal Task (No Project)</option>

                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Milestone Selection */}
            {formData.projectId !== null && (
              <div>
                <label
                  htmlFor="milestoneId"
                  className="mb-2 block text-sm font-medium"
                >
                  Related Milestone (Optional)
                </label>

                <select
                  id="milestoneId"
                  value={formData.milestoneId ?? ""}
                  onChange={(e) => handleMilestoneChange(e.target.value)}
                  disabled={loadingMilestones}
                  className="w-full rounded-lg border border-gray-700 bg-gray-950 px-4 py-3 outline-none focus:border-blue-500 disabled:opacity-50"
                >
                  <option value="">
                    {loadingMilestones
                      ? "Loading milestones..."
                      : "No Milestone"}
                  </option>

                  {milestones.map((milestone) => (
                    <option key={milestone.id} value={milestone.id}>
                      {milestone.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/*  <div>
              <label
                htmlFor="dueDate"
                className="mb-2 block text-sm font-medium"
              >
                Due Date & Time
              </label>

              <input
                id="dueDate"
                name="dueDate"
                type="datetime-local"
                value={formData.dueDate}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-700 bg-gray-950 px-4 py-3 text-white outline-none focus:border-blue-500"
              />
            </div> */}
            <DateTimePicker
              id="dueDate"
              label="Due Date & Time"
              value={formData.dueDate ?? ""}
              onChange={(value) =>
                setFormData((prev) => ({
                  ...prev,
                  dueDate: value,
                }))
              }
            />

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingTaskId !== null
                    ? "Save Changes"
                    : "Create Task"}
              </button>

              {editingTaskId !== null && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg bg-gray-700 px-4 py-3 text-sm text-white hover:bg-gray-600"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          {error && <p className="mt-4 text-sm text-red-400">{error}</p>}
          {success && <p className="mt-4 text-sm text-green-400">{success}</p>}
        </section>

        {/* Search and Filter */}
        <section className="mb-6 rounded-xl border border-gray-800 bg-gray-900 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="taskSearch"
                className="mb-2 block text-sm font-medium"
              >
                Search Tasks
              </label>
              <input
                id="taskSearch"
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search by title or description..."
                className="w-full rounded-lg border border-gray-700 bg-gray-950 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label
                htmlFor="taskStatus"
                className="mb-2 block text-sm font-medium"
              >
                Filter by Status
              </label>
              <select
                id="taskStatus"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full rounded-lg border border-gray-700 bg-gray-950 px-4 py-3 outline-none focus:border-blue-500"
              >
                <option value="all">All Tasks</option>
                <option value="completed">Completed</option>
                <option value="pending">Pending</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="taskPriority"
                className="mb-2 block text-sm font-medium"
              >
                Filter by Priority
              </label>

              <select
                id="taskPriority"
                value={priorityFilter}
                onChange={(e) => {
                  setPriorityFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full rounded-lg border border-gray-700 bg-gray-950 px-4 py-3 outline-none focus:border-blue-500"
              >
                <option value="all">All Priorities</option>
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="taskTag"
                className="mb-2 block text-sm font-medium"
              >
                Tag
              </label>

              <select
                id="taskTag"
                value={selectedTagFilter}
                onChange={(e) => {
                  setSelectedTagFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full rounded-lg border border-gray-700 bg-gray-900 px-4 py-2.5 text-sm"
              >
                <option value="all">All Tags</option>

                {tags.map((tag) => (
                  <option key={tag.id} value={tag.id}>
                    {tag.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Tasks List */}
        <section>
          <h2 className="mb-5 text-xl font-semibold">
            Your Tasks ({totalTasks})
          </h2>

          {tasks.length === 0 ? (
            <div className="rounded-xl border border-gray-800 bg-gray-900 p-8 text-center">
              <p className="text-gray-400">
                No tasks found. Create your first task!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {tasks.map((task) => {
                const relatedProject = projects.find(
                  (project) => project.id === task.projectId,
                );

                const relatedMilestone =
                  task.milestoneId !== null
                    ? taskMilestoneMap[task.milestoneId]
                    : undefined;

                return (
                  <div
                    key={task.id}
                    className="rounded-xl border border-gray-800 bg-gray-900 p-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="text-lg font-semibold">{task.title}</h3>

                      <div className="flex flex-wrap items-center gap-2">
                        {/* Priority Badge */}
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            task.priority === "HIGH"
                              ? "bg-red-500/10 text-red-400"
                              : task.priority === "LOW"
                                ? "bg-gray-500/10 text-gray-400"
                                : "bg-blue-500/10 text-blue-400"
                          }`}
                        >
                          {task.priority} Priority
                        </span>

                        {/* Task Status Badge */}
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            task.completed
                              ? "bg-green-500/10 text-green-400"
                              : "bg-yellow-500/10 text-yellow-400"
                          }`}
                        >
                          {task.completed ? "Completed" : "Pending"}
                        </span>

                        {task.tags?.map((tag) => (
                          <span
                            key={tag.id}
                            className="rounded-full px-3 py-1 text-xs font-medium"
                            style={{
                              backgroundColor: `${tag.color}20`,
                              color: tag.color,
                              border: `1px solid ${tag.color}50`,
                            }}
                          >
                            {tag.name}
                          </span>
                        ))}
                      </div>
                    </div>

                    <p className="mt-2 text-sm text-gray-400">
                      {task.description || "No description provided"}
                    </p>

                    <p className="mt-3 text-xs text-gray-500">
                      Due: {formatDueDate(task.dueDate)}
                    </p>
                    {(relatedProject || relatedMilestone) && (
                      <div className="mt-4 space-y-2 rounded-lg border border-gray-800 bg-gray-950/60 p-3">
                        {relatedProject && (
                          <div className="flex items-center gap-2 text-sm">
                            <span>📁</span>
                            <span className="text-gray-400">Project:</span>
                            <span className="font-medium text-blue-300">
                              {relatedProject.title}
                            </span>
                          </div>
                        )}

                        {relatedMilestone && (
                          <div className="flex items-center gap-2 text-sm">
                            <span>🚩</span>
                            <span className="text-gray-400">Milestone:</span>
                            <span className="font-medium text-purple-300">
                              {relatedMilestone}
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="mt-4 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => toggleTask(task)}
                        className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
                      >
                        {task.completed ? "Mark Incomplete" : "Mark Complete"}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleEdit(task)}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(task.id)}
                        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
                      >
                        Delete
                      </button>
                    </div>

                    <p className="mt-4 text-xs text-gray-500">
                      Task ID: {task.id}
                    </p>
                    <TaskComments taskId={task.id} />
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 0 && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-gray-400">
                Showing {tasks.length} of {totalTasks} tasks
              </p>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={currentPage <= 1 || loading}
                  onClick={() => setCurrentPage((prev) => prev - 1)}
                  className="rounded-lg bg-gray-700 px-4 py-2 text-sm hover:bg-gray-600 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <span className="text-sm text-gray-300">
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  type="button"
                  disabled={currentPage >= totalPages || loading}
                  onClick={() => setCurrentPage((prev) => prev + 1)}
                  className="rounded-lg bg-gray-700 px-4 py-2 text-sm hover:bg-gray-600 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-modal-title"
            className="w-full max-w-md rounded-2xl border border-gray-700 bg-gray-900 p-6 shadow-2xl"
          >
            <h2
              id="delete-modal-title"
              className="mb-2 text-xl font-bold text-white"
            >
              Delete Task?
            </h2>

            <p className="mb-6 text-sm leading-6 text-gray-400">
              Are you sure you want to delete this task? This action cannot be
              undone.
            </p>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeletingTaskId(null);
                }}
                className="rounded-lg bg-gray-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-600 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

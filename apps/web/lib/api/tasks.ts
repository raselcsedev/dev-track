import { apiRequest } from "./client";
export type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE";
import { Tag } from "./tags";
// Task response from backend
export interface Task {
  id: number;
  title: string;
  description: string | null;
  completed: boolean;
  dueDate: string | null;
  userId: number;
  createdAt: string;
  updatedAt: string;
  status: TaskStatus;
  projectId: number | null;
  milestoneId: number | null;
  priority: TaskPriority;
  tags?: Tag[];
}

export interface TaskBoardResponse {
  TODO: Task[];
  IN_PROGRESS: Task[];
  DONE: Task[];
}

// Paginated task response
export interface TaskListResponse {
  data: Task[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// Task query parameters
export interface GetTasksParams {
  search?: string;
  completed?: boolean;
  projectId?: number;
  page?: number;
  limit?: number;
  priority?: TaskPriority;
  tagId?: number;
}

// Create task request payload
export interface CreateTaskPayload {
  title: string;
  description?: string;
  dueDate?: string;
  projectId?: number | null;
  milestoneId?: number | null;
  priority?: TaskPriority;
  tagIds?: number[];
}

// Update task request payload
export interface UpdateTaskPayload {
  title?: string;
  description?: string;
  dueDate?: string | null;
  completed?: boolean;
  projectId?: number | null;
  milestoneId?: number | null;
  priority?: TaskPriority;
}

// Get tasks with search, filter and pagination
export async function getTasks(
  params: GetTasksParams = {},
): Promise<TaskListResponse> {
  const query = new URLSearchParams();

  if (params.search) {
    query.set("search", params.search);
  }

  if (params.completed !== undefined) {
    query.set("completed", String(params.completed));
  }

  if (params.projectId !== undefined) {
    query.set("projectId", String(params.projectId));
  }

  if (params.priority) {
    query.set("priority", params.priority);
  }
  if (params.tagId !== undefined) {
    query.set("tagId", String(params.tagId));
  }

  if (params.page !== undefined) {
    query.set("page", String(params.page));
  }

  if (params.limit !== undefined) {
    query.set("limit", String(params.limit));
  }

  const queryString = query.toString();

  return apiRequest<TaskListResponse>(
    queryString ? `/tasks?${queryString}` : "/tasks",
  );
}

// Get single task
export async function getTask(id: number): Promise<Task> {
  return apiRequest<Task>(`/tasks/${id}`);
}

// Create task
export async function createTask(payload: CreateTaskPayload): Promise<Task> {
  return apiRequest<Task>("/tasks", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// Update task
export async function updateTask(
  id: number,
  payload: UpdateTaskPayload,
): Promise<Task> {
  return apiRequest<Task>(`/tasks/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

// Delete task
export async function deleteTask(id: number): Promise<Task> {
  return apiRequest<Task>(`/tasks/${id}`, {
    method: "DELETE",
  });
}

// Get Kanban board tasks
export async function getTaskBoard(): Promise<TaskBoardResponse> {
  return apiRequest<TaskBoardResponse>("/tasks/board");
}

// Update task status
export async function updateTaskStatus(
  id: number,
  status: TaskStatus,
): Promise<Task> {
  return apiRequest<Task>(`/tasks/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export type TaskPriority = "LOW" | "MEDIUM" | "HIGH";

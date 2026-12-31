
import { apiRequest } from "./client";

export interface CommentUser {
  id: number;
  name: string;
}

export interface TaskComment {
  id: number;
  content: string;
  taskId: number;
  userId: number;
  user: CommentUser;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCommentPayload {
  content: string;
}

export interface UpdateCommentPayload {
  content: string;
}

// Get all comments of a task
export async function getTaskComments(
  taskId: number,
): Promise<TaskComment[]> {
  return apiRequest<TaskComment[]>(`/tasks/${taskId}/comments`);
}

// Create a comment
export async function createComment(
  taskId: number,
  payload: CreateCommentPayload,
): Promise<TaskComment> {
  return apiRequest<TaskComment>(`/tasks/${taskId}/comments`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// Update a comment
export async function updateComment(
  id: number,
  payload: UpdateCommentPayload,
): Promise<TaskComment> {
  return apiRequest<TaskComment>(`/comments/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

// Delete a comment
export async function deleteComment(id: number): Promise<TaskComment> {
  return apiRequest<TaskComment>(`/comments/${id}`, {
    method: "DELETE",
  });
}

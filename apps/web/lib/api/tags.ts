
import { apiRequest } from "./client";

export interface Tag {
  id: number;
  name: string;
  color: string;
  userId: number;
  createdAt: string;
  updatedAt: string;
  _count?: {
    tasks: number;
  };
}

export interface CreateTagPayload {
  name: string;
  color?: string;
}

export interface UpdateTagPayload {
  name?: string;
  color?: string;
}

export interface DeleteTagResponse {
  message: string;
  data: Tag;
}

// Get all tags
export async function getTags(): Promise<Tag[]> {
  return apiRequest<Tag[]>("/tags");
}

// Get single tag
export async function getTag(id: number): Promise<Tag> {
  return apiRequest<Tag>(`/tags/${id}`);
}

// Create tag
export async function createTag(
  payload: CreateTagPayload,
): Promise<Tag> {
  return apiRequest<Tag>("/tags", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// Update tag
export async function updateTag(
  id: number,
  payload: UpdateTagPayload,
): Promise<Tag> {
  return apiRequest<Tag>(`/tags/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

// Delete tag
export async function deleteTag(
  id: number,
): Promise<DeleteTagResponse> {
  return apiRequest<DeleteTagResponse>(`/tags/${id}`, {
    method: "DELETE",
  });
}

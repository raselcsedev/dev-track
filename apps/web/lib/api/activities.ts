
import { apiRequest } from "./client";

export type ActivityAction =
  | "PROJECT_CREATED"
  | "TASK_CREATED"
  | "TASK_UPDATED"
  | "TASK_COMPLETED"
  | "TASK_STATUS_CHANGED"
  | "MILESTONE_CREATED"
  | "MILESTONE_COMPLETED";

export interface Activity {
  id: number;
  action: ActivityAction;
  description: string;
  projectId: number;
  userId: number;
  createdAt: string;
}

export interface ActivityMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ActivityListResponse {
  data: Activity[];
  meta: ActivityMeta;
}

export interface GetActivitiesParams {
  page?: number;
  limit?: number;
}

export async function getProjectActivities(
  projectId: number,
  params: GetActivitiesParams = {},
): Promise<ActivityListResponse> {
  const query = new URLSearchParams();

  if (params.page !== undefined) {
    query.set("page", String(params.page));
  }

  if (params.limit !== undefined) {
    query.set("limit", String(params.limit));
  }

  const queryString = query.toString();

  return apiRequest<ActivityListResponse>(
    `/activities/projects/${projectId}${queryString ? `?${queryString}` : ""}`,
  );
}

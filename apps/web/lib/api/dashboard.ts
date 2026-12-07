
import { apiRequest } from "./client";

export interface DashboardOverview {
  goals: {
    total: number;
    completed: number;
    pending: number;
  };

  tasks: {
    total: number;
    completed: number;
    pending: number;
  };

  projects: {
    total: number;
    completed: number;
    averageProgress: number;
  };

  recentTasks: {
    id: number;
    title: string;
    completed: boolean;
    dueDate: string | null;
  }[];

  recentProjects: {
    id: number;
    title: string;
    status: "PLANNED" | "IN_PROGRESS" | "COMPLETED" | "ON_HOLD";
    progress: number;
  }[];

  analytics: {
    totalActivities: number;
    completedTasksThisWeek: number;

    weeklyProductivity: {
      date: string;
      completed: number;
    }[];

    recentActivities: {
      id: number;
      action:
        | "PROJECT_CREATED"
        | "TASK_CREATED"
        | "TASK_UPDATED"
        | "TASK_COMPLETED"
        | "TASK_STATUS_CHANGED"
        | "MILESTONE_CREATED"
        | "MILESTONE_COMPLETED";
      description: string;
      createdAt: string;
      project: {
        id: number;
        title: string;
      };
    }[];

    projectActivitySummary: {
      projectId: number;
      projectTitle: string;
      totalActivities: number;
    }[];
  };
}

export async function getDashboardOverview(): Promise<DashboardOverview> {
  return apiRequest<DashboardOverview>("/dashboard/overview");
}

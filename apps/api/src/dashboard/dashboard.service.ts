
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { ActivityAction } from '../generated/prisma/client.js';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getOverview(userId: number) {
    const now = new Date();

    // Current week: Monday 00:00 UTC to next Monday 00:00 UTC
    const today = new Date(
      Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate(),
      ),
    );

    const dayOfWeek = today.getUTCDay();
    const daysSinceMonday = (dayOfWeek + 6) % 7;

    const weekStart = new Date(today);
    weekStart.setUTCDate(today.getUTCDate() - daysSinceMonday);

    const weekEnd = new Date(weekStart);
    weekEnd.setUTCDate(weekStart.getUTCDate() + 7);

    const [
      totalGoals,
      completedGoals,
      totalTasks,
      completedTasks,
      totalProjects,
      completedProjects,
      projectsProgress,
      recentTasks,
      recentProjects,
      totalActivities,
      completedTaskActivities,
      recentActivities,
      projectActivityGroups,
    ] = await Promise.all([
      this.prisma.goal.count({
        where: { userId },
      }),

      this.prisma.goal.count({
        where: { userId, completed: true },
      }),

      this.prisma.task.count({
        where: { userId },
      }),

      this.prisma.task.count({
        where: { userId, completed: true },
      }),

      this.prisma.project.count({
        where: { userId },
      }),

      this.prisma.project.count({
        where: { userId, status: 'COMPLETED' },
      }),

      this.prisma.project.aggregate({
        where: { userId },
        _avg: { progress: true },
      }),

      this.prisma.task.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),

      this.prisma.project.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),

      this.prisma.activity.count({
        where: { userId },
      }),

      this.prisma.activity.findMany({
        where: {
          userId,
          action: ActivityAction.TASK_COMPLETED,
          createdAt: {
            gte: weekStart,
            lt: weekEnd,
          },
        },
        select: {
          createdAt: true,
        },
      }),

      this.prisma.activity.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: {
          project: {
            select: {
              id: true,
              title: true,
            },
          },
        },
      }),

      this.prisma.activity.groupBy({
        by: ['projectId'],
        where: { userId },
        _count: {
          _all: true,
        },
      }),
    ]);

    // Build seven daily productivity entries, including zero-count days.
    const weeklyProductivity = Array.from(
      { length: 7 },
      (_, index) => {
        const date = new Date(weekStart);
        date.setUTCDate(weekStart.getUTCDate() + index);

        const dateKey = date.toISOString().slice(0, 10);

        const completed = completedTaskActivities.filter(
          (activity) =>
            activity.createdAt.toISOString().slice(0, 10) === dateKey,
        ).length;

        return {
          date: dateKey,
          completed,
        };
      },
    );

    const projectIds = projectActivityGroups.map(
      (group) => group.projectId,
    );

    const projects =
      projectIds.length > 0
        ? await this.prisma.project.findMany({
            where: {
              id: { in: projectIds },
              userId,
            },
            select: {
              id: true,
              title: true,
            },
          })
        : [];

    const projectMap = new Map(
      projects.map((project) => [project.id, project.title]),
    );

    const projectActivitySummary = projectActivityGroups
      .map((group) => ({
        projectId: group.projectId,
        projectTitle: projectMap.get(group.projectId) ?? 'Unknown Project',
        totalActivities: group._count._all,
      }))
      .sort((a, b) => b.totalActivities - a.totalActivities);

    return {
      goals: {
        total: totalGoals,
        completed: completedGoals,
        pending: totalGoals - completedGoals,
      },

      tasks: {
        total: totalTasks,
        completed: completedTasks,
        pending: totalTasks - completedTasks,
      },

      projects: {
        total: totalProjects,
        completed: completedProjects,
        averageProgress: Math.round(
          projectsProgress._avg.progress ?? 0,
        ),
      },

      recentTasks,
      recentProjects,

      analytics: {
        totalActivities,
        completedTasksThisWeek: completedTaskActivities.length,
        weeklyProductivity,
        recentActivities,
        projectActivitySummary,
      },
    };
  }
}

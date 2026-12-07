
import { Module } from '@nestjs/common';
import { TasksService } from './tasks.service.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { TasksController } from './tasks.controller.js';
import { ActivitiesModule } from '../activities/activities.module.js';

@Module({
  imports: [PrismaModule, ActivitiesModule],
  providers: [TasksService],
  controllers: [TasksController],
})
export class TasksModule {}

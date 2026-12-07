
import { Module } from '@nestjs/common';
import { MilestonesService } from './milestones.service.js';
import { MilestonesController } from './milestones.controller.js';
import { ActivitiesModule } from '../activities/activities.module.js';

@Module({
  imports: [ActivitiesModule],
  providers: [MilestonesService],
  controllers: [MilestonesController],
})
export class MilestonesModule {}

import { Module } from '@nestjs/common';
import { TicketsController } from './tickets.controller';
import { TicketsService } from './tickets.service';
import { ASSIGNMENT_STRATEGY } from './interfaces/assignment-strategy.interface';
import { RandomAssignmentStrategy } from './strategies/random-assignment.strategy';
import { CrmModule } from '../crm/crm.module';

@Module({
  imports: [CrmModule],
  controllers: [TicketsController],
  providers: [
    TicketsService,
    {
      provide: ASSIGNMENT_STRATEGY,
      useClass: RandomAssignmentStrategy,
    },
  ],
})
export class TicketsModule {}

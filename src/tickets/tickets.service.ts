import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { TicketResponseDto } from './dto/ticket-response.dto';
import type { AssignmentStrategy } from './interfaces/assignment-strategy.interface';
import { ASSIGNMENT_STRATEGY } from './interfaces/assignment-strategy.interface';
import { normalizePriority } from './priority.util';
import { CrmClient } from '../crm/crm.client';

@Injectable()
export class TicketsService {
  constructor(
    @Inject(ASSIGNMENT_STRATEGY)
    private readonly assignmentStrategy: AssignmentStrategy,
    private readonly crmClient: CrmClient,
  ) {}

  async createTicket(dto: CreateTicketDto): Promise<TicketResponseDto> {
    const priority = normalizePriority(dto.priority);
    const ticketId = randomUUID();

    const agent = this.assignmentStrategy.assign(priority);

    const crmSynced = await this.crmClient.syncTicket(ticketId, agent.agentId);

    return {
      ticketId,
      customerId: dto.customer_id,
      issueDescription: dto.issue_description,
      priority,
      assignedAgent: agent,
      crmSynced,
      createdAt: new Date().toISOString(),
    };
  }
}

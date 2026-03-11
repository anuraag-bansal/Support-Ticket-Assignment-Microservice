import { Injectable } from '@nestjs/common';
import {
  AssignedAgent,
  AssignmentStrategy,
} from '../interfaces/assignment-strategy.interface';

const AGENTS: AssignedAgent[] = [
  { agentId: 'agent-001', name: 'Alice Johnson' },
  { agentId: 'agent-002', name: 'Bob Smith' },
  { agentId: 'agent-003', name: 'Carol Davis' },
  { agentId: 'agent-004', name: 'Dan Wilson' },
];

@Injectable()
export class RandomAssignmentStrategy implements AssignmentStrategy {
  assign(_priority: string): AssignedAgent {
    const index = Math.floor(Math.random() * AGENTS.length);
    return AGENTS[index];
  }
}

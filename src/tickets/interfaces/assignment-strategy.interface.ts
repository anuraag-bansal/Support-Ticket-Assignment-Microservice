export interface AssignedAgent {
  agentId: string;
  name: string;
}

export interface AssignmentStrategy {
  assign(priority: string): AssignedAgent;
}

export const ASSIGNMENT_STRATEGY = Symbol('ASSIGNMENT_STRATEGY');

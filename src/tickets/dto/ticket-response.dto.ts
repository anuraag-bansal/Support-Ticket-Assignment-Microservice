export class TicketResponseDto {
  ticketId: string;
  customerId: string;
  issueDescription: string;
  priority: string;
  assignedAgent: {
    agentId: string;
    name: string;
  };
  crmSynced: boolean;
  createdAt: string;
}

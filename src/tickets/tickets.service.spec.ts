import { Test, TestingModule } from '@nestjs/testing';
import { TicketsService } from './tickets.service';
import { ASSIGNMENT_STRATEGY } from './interfaces/assignment-strategy.interface';
import { CrmClient } from '../crm/crm.client';
import { BadRequestException } from '@nestjs/common';

describe('TicketsService', () => {
  let service: TicketsService;

  const mockAgent = { agentId: 'agent-001', name: 'Test Agent' };
  const mockStrategy = { assign: jest.fn().mockReturnValue(mockAgent) };
  const mockCrm = { syncTicket: jest.fn().mockResolvedValue(true) };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TicketsService,
        { provide: ASSIGNMENT_STRATEGY, useValue: mockStrategy },
        { provide: CrmClient, useValue: mockCrm },
      ],
    }).compile();

    service = module.get<TicketsService>(TicketsService);
    jest.clearAllMocks();
  });

  it('should create a ticket with string priority', async () => {
    const result = await service.createTicket({
      customer_id: 'cust-1',
      issue_description: 'Something broke',
      priority: 'high',
    });

    expect(result.priority).toBe('high');
    expect(result.assignedAgent).toEqual(mockAgent);
    expect(result.crmSynced).toBe(true);
    expect(result.ticketId).toBeDefined();
    expect(mockStrategy.assign).toHaveBeenCalledWith('high');
  });

  it('should normalize integer priority', async () => {
    const result = await service.createTicket({
      customer_id: 'cust-1',
      issue_description: 'Legacy issue',
      priority: 2,
    });

    expect(result.priority).toBe('medium');
  });

  it('should reject invalid string priority', async () => {
    await expect(
      service.createTicket({
        customer_id: 'cust-1',
        issue_description: 'Bad priority',
        priority: 'urgent',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('should reject invalid integer priority', async () => {
    await expect(
      service.createTicket({
        customer_id: 'cust-1',
        issue_description: 'Bad priority',
        priority: 99,
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('should return crmSynced false when CRM fails', async () => {
    mockCrm.syncTicket.mockResolvedValueOnce(false);

    const result = await service.createTicket({
      customer_id: 'cust-1',
      issue_description: 'CRM down',
      priority: 'low',
    });

    expect(result.crmSynced).toBe(false);
  });
});

import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { TicketsModule } from './tickets.module';
import { ASSIGNMENT_STRATEGY } from './interfaces/assignment-strategy.interface';
import { CrmClient } from '../crm/crm.client';
import { GlobalExceptionFilter } from '../common/filters/global-exception.filter';

describe('TicketsController (e2e)', () => {
  let app: INestApplication;

  const mockAgent = { agentId: 'agent-001', name: 'Test Agent' };
  const mockStrategy = { assign: jest.fn().mockReturnValue(mockAgent) };
  const mockCrm = { syncTicket: jest.fn().mockResolvedValue(true) };

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [TicketsModule],
    })
      .overrideProvider(ASSIGNMENT_STRATEGY)
      .useValue(mockStrategy)
      .overrideProvider(CrmClient)
      .useValue(mockCrm)
      .compile();

    app = module.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }),
    );
    app.useGlobalFilters(new GlobalExceptionFilter());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /tickets — success with string priority', async () => {
    const { body } = await request(app.getHttpServer())
      .post('/tickets')
      .send({
        customer_id: 'cust-123',
        issue_description: 'Cannot login',
        priority: 'high',
      })
      .expect(201);

    expect(body.ticketId).toBeDefined();
    expect(body.priority).toBe('high');
    expect(body.assignedAgent.agentId).toBe('agent-001');
    expect(body.crmSynced).toBe(true);
  });

  it('POST /tickets — success with integer priority', async () => {
    const { body } = await request(app.getHttpServer())
      .post('/tickets')
      .send({
        customer_id: 'cust-456',
        issue_description: 'Legacy system issue',
        priority: 1,
      })
      .expect(201);

    expect(body.priority).toBe('low');
  });

  it('POST /tickets — validation error returns unified format', async () => {
    const { body } = await request(app.getHttpServer())
      .post('/tickets')
      .send({ customer_id: '', priority: 'high' })
      .expect(400);

    expect(body.success).toBe(false);
    expect(body.error.code).toBe(400);
    expect(body.error.message).toBe('Validation failed');
    expect(body.error.details).toBeDefined();
    expect(body.timestamp).toBeDefined();
  });

  it('POST /tickets — missing body returns unified format', async () => {
    const { body } = await request(app.getHttpServer())
      .post('/tickets')
      .send({})
      .expect(400);

    expect(body.success).toBe(false);
    expect(body.error.code).toBe(400);
  });

  it('POST /tickets — extra fields are stripped', async () => {
    const { body } = await request(app.getHttpServer())
      .post('/tickets')
      .send({
        customer_id: 'cust-789',
        issue_description: 'Test',
        priority: 'low',
        hacker_field: 'drop table',
      })
      .expect(400);

    expect(body.success).toBe(false);
  });
});

# Support Ticket Assignment Microservice

A NestJS microservice that receives customer support ticket requests, normalizes input from multiple upstream formats, assigns tickets to agents, and syncs with a legacy CRM system.

## Project Structure

```
src/
├── main.ts                         
├── app.module.ts                      
├── common/filters/
│   └── global-exception.filter.ts      
├── crm/
│   ├── crm.client.ts                   
│   └── crm.module.ts
└── tickets/
    ├── tickets.controller.ts          
    ├── tickets.service.ts       
    ├── tickets.module.ts           
    ├── priority.util.ts                
    ├── dto/
    │   ├── create-ticket.dto.ts        
    │   └── ticket-response.dto.ts      
    ├── interfaces/
    │   └── assignment-strategy.interface.ts  
    └── strategies/
        └── random-assignment.strategy.ts    
```

## Getting Started

```bash
# Install dependencies
npm install

# For development 
npm run start:dev

# For prod
npm run build
npm run start:prod
```

The server will start on port `3000` by default (configurable via `PORT` env variable).

## API

### `POST /tickets`

This api creates a new support ticket, assigns it to an agent, and syncs with the CRM.

**Request body:**

```json
{
  "customer_id": "cust-123",
  "issue_description": "Cannot login to my account",
  "priority": "high"
}
```

`priority` accepts:
- Strings: `"low"`, `"medium"`, `"high"`, `"critical"`
- Integers (legacy format): `1` (low), `2` (medium), `3` (high), `4` (critical)

**Success response (201):**

```json
{
  "ticketId": "a1b2c3d4-...",
  "customerId": "cust-123",
  "issueDescription": "Cannot login to my account",
  "priority": "high",
  "assignedAgent": {
    "agentId": "agent-001",
    "name": "Alice Johnson"
  },
  "crmSynced": true,
  "createdAt": "2026-03-11T12:00:00.000Z"
}
```

**Error response (all errors follow this format):**

```json
{
  "success": false,
  "error": {
    "code": 400,
    "message": "Validation failed",
    "details": ["customer_id should not be empty"]
  },
  "timestamp": "2026-03-11T12:00:00.000Z"
}
```

## Design Decisions Taken

### Decoupled Assignment Logic
Agent assignment is behind an `AssignmentStrategy` interface. To swap the algorithm,we can create a new strategy class implementing the interface and update the provider in `tickets.module.ts`.

### Priority Normalization
A pure utility function handles both string and legacy integer formats, converting everything to a standard internal representation before any business logic runs.

### CRM Resilience
The CRM client retries up to 3 times on failure. CRM sync failures are logged but do not block ticket creation -- the response includes a `crmSynced` boolean so the caller knows whether the sync succeeded.

### Unified Error Handling
A global exception filter catches all errors (validation, HTTP, unhandled) and returns a consistent JSON structure. No framework stack traces or inconsistent error shapes are ever exposed to clients.

## Testing

```bash
# Run all tests
npm test
```

The test suite includes:
- **Unit tests** for `TicketsService` (priority normalization, assignment delegation, CRM failure handling)
- **E2E tests** for `POST /tickets` (success paths, validation errors, extra field rejection)

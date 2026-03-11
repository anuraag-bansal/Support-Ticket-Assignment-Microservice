import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class CrmClient {
  private readonly logger = new Logger(CrmClient.name);
  private readonly maxRetries = 3;

  async syncTicket(ticketId: string, agentId: string): Promise<boolean> {
    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        await this.simulateCrmCall(ticketId, agentId);
        this.logger.log(
          `CRM sync succeeded for ticket ${ticketId} on attempt ${attempt}`,
        );
        return true;
      } catch (error) {
        this.logger.warn(
          `CRM sync attempt ${attempt}/${this.maxRetries} failed for ticket ${ticketId}: ${error.message}`,
        );
      }
    }
    this.logger.error(
      `CRM sync failed after ${this.maxRetries} attempts for ticket ${ticketId}`,
    );
    return false;
  }

  private async simulateCrmCall(
    _ticketId: string,
    _agentId: string,
  ): Promise<void> {
    // Simulate network latency
    await new Promise((resolve) => setTimeout(resolve, 50 + Math.random() * 100));

    // ~40% failure rate to simulate unreliable CRM
    if (Math.random() < 0.4) {
      const errors = [
        'ETIMEDOUT: CRM connection timed out',
        'HTTP 500: CRM internal server error',
        'HTTP 503: CRM service unavailable',
      ];
      throw new Error(errors[Math.floor(Math.random() * errors.length)]);
    }
  }
}

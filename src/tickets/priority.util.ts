import { BadRequestException } from '@nestjs/common';

const STRING_PRIORITIES = ['low', 'medium', 'high', 'critical'];

const INT_TO_PRIORITY: Record<number, string> = {
  1: 'low',
  2: 'medium',
  3: 'high',
  4: 'critical',
};

export function normalizePriority(raw: string | number): string {
  if (typeof raw === 'number') {
    const mapped = INT_TO_PRIORITY[raw];
    if (!mapped) {
      throw new BadRequestException(
        `Invalid integer priority "${raw}". Accepted values: ${Object.keys(INT_TO_PRIORITY).join(', ')}`,
      );
    }
    return mapped;
  }

  const lower = String(raw).toLowerCase().trim();
  if (!STRING_PRIORITIES.includes(lower)) {
    throw new BadRequestException(
      `Invalid priority "${raw}". Accepted values: ${STRING_PRIORITIES.join(', ')}`,
    );
  }
  return lower;
}

import { IsNotEmpty, IsString } from 'class-validator';

export class CreateTicketDto {
  @IsString()
  @IsNotEmpty()
  customer_id: string;

  @IsString()
  @IsNotEmpty()
  issue_description: string;

  @IsNotEmpty({ message: 'priority is required' })
  priority: string | number;
}

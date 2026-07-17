import { IsNumber, Min, Max } from 'class-validator';

export class PlaceStakeDto {
  @IsNumber()
  potId: number;

  @IsNumber()
  @Min(1)
  @Max(5)
  stake: number;
}

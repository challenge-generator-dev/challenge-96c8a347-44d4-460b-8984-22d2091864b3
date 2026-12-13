import { Transform, Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

// Normaliza textos de entrada para que espacios en blanco no pasen como valores válidos.
const trimValue = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? value.trim() : value;

/**
 * Cuerpo aceptado por POST /orders/events.
 *
 * orderId y status son obligatorios; el resto son metadatos opcionales que el
 * controller completa con valores por defecto (eventId generado, fecha actual
 * y version 0) antes de construir el OrderEvent de dominio.
 */
export class PublishOrderEventRequest {
  @Transform(trimValue)
  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  orderId: string;

  @Transform(trimValue)
  @IsString()
  @IsNotEmpty()
  @MaxLength(32)
  status: string;

  @Transform(trimValue)
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  eventId?: string;

  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(0)
  version?: number;

  @Transform(trimValue)
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  occurredAt?: string;

  @Transform(trimValue)
  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;
}
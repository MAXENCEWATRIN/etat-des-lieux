import {
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
  IsEmail,
  ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { SignatureMode } from '@inventory-poc/shared-kernel';

class SignerDto {
  @ApiProperty({ example: 'jean.dupont@email.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'Jean Dupont' })
  @IsString()
  @IsNotEmpty()
  name!: string;
}

class AgentSignatureDto {
  @ApiProperty({ description: 'Base64 PNG of agent signature' })
  @IsString()
  @IsNotEmpty()
  signatureImageData!: string;

  @ApiProperty({ example: 'Marie Martin' })
  @IsString()
  @IsNotEmpty()
  agentName!: string;

  @ApiProperty({ example: 'marie.martin@agence.fr' })
  @IsEmail()
  agentEmail!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  ipAddress?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  userAgent?: string;
}

export class SendSignatureRequestDto {
  @ApiProperty({ type: [SignerDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => SignerDto)
  signers!: SignerDto[];

  @ApiProperty({ enum: SignatureMode })
  @IsEnum(SignatureMode)
  mode!: SignatureMode;

  @ApiProperty({ type: AgentSignatureDto })
  @ValidateNested()
  @Type(() => AgentSignatureDto)
  agentSignature!: AgentSignatureDto;
}

export class SubmitTenantSignatureDto {
  @ApiProperty({ description: 'Base64 PNG of tenant signature' })
  @IsString()
  @IsNotEmpty()
  signatureImageData!: string;

  @ApiProperty({ example: 'Jean Dupont' })
  @IsString()
  @IsNotEmpty()
  signerName!: string;

  @ApiPropertyOptional({ description: 'Free text reservations' })
  @IsOptional()
  @IsString()
  reservations?: string;
}

export class CancelSignatureDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reason?: string;
}

export class ResendSignatureLinkDto {
  @ApiProperty({ example: 'jean.dupont@email.com' })
  @IsEmail()
  signerEmail!: string;
}

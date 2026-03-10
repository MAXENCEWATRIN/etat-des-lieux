import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  HttpCode,
  HttpStatus,
  Req,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import {
  ApiTags,
  ApiOperation,
  ApiOkResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiGoneResponse,
  ApiParam,
} from '@nestjs/swagger';
import { Request } from 'express';
import {
  SendSignatureRequestDto,
  SubmitTenantSignatureDto,
  CancelSignatureDto,
  ResendSignatureLinkDto,
} from '../dtos/signature.dto';
import { SendSignatureRequestCommand } from '../../application/commands/send-signature-request';
import { SubmitTenantSignatureCommand } from '../../application/commands/submit-tenant-signature';
import { CancelSignatureCommand } from '../../application/commands/cancel-signature';
import { ResendSignatureLinkCommand } from '../../application/commands/resend-signature-link';
import { GetSignatureByTokenQuery } from '../../application/queries/get-signature-by-token';
import { GetSignatureStatusQuery } from '../../application/queries/get-signature-status';

@Controller()
@ApiTags('signatures')
export class SignatureController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  // ---- Admin endpoints (inspection context) ----

  @Post('inspections/:id/signature/send')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Send a signature request for an inspection' })
  @ApiParam({ name: 'id', description: 'Inspection ID' })
  @ApiCreatedResponse({ description: 'Signature request created' })
  @ApiNotFoundResponse({ description: 'Inspection not found' })
  async sendSignatureRequest(
    @Param('id') inspectionId: string,
    @Body() dto: SendSignatureRequestDto,
    @Req() req: Request,
  ) {
    const command = new SendSignatureRequestCommand(
      inspectionId,
      dto.signers,
      dto.mode,
      {
        signatureImageData: dto.agentSignature.signatureImageData,
        agentName: dto.agentSignature.agentName,
        agentEmail: dto.agentSignature.agentEmail,
        ipAddress: dto.agentSignature.ipAddress ?? req.ip ?? 'unknown',
        userAgent: dto.agentSignature.userAgent ?? req.headers['user-agent'] ?? 'unknown',
      },
    );
    return await this.commandBus.execute(command);
  }

  @Get('inspections/:id/signature/status')
  @ApiOperation({ summary: 'Get signature status for an inspection' })
  @ApiParam({ name: 'id', description: 'Inspection ID' })
  @ApiOkResponse({ description: 'Signature status' })
  async getSignatureStatus(@Param('id') inspectionId: string) {
    const query = new GetSignatureStatusQuery(inspectionId);
    return await this.queryBus.execute(query);
  }

  @Post('inspections/:id/signature/cancel')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Cancel the active signature request for an inspection' })
  @ApiParam({ name: 'id', description: 'Inspection ID' })
  @ApiNoContentResponse({ description: 'Signature request cancelled' })
  @ApiNotFoundResponse({ description: 'No active signature request found' })
  async cancelSignature(
    @Param('id') inspectionId: string,
    @Body() dto: CancelSignatureDto,
  ) {
    const command = new CancelSignatureCommand(inspectionId, dto.reason);
    await this.commandBus.execute(command);
  }

  @Post('inspections/:id/signature/resend')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Resend signature link to a specific signer' })
  @ApiParam({ name: 'id', description: 'Inspection ID' })
  @ApiNoContentResponse({ description: 'Signature link resent' })
  @ApiNotFoundResponse({ description: 'No active signature request or signer not found' })
  async resendSignatureLink(
    @Param('id') inspectionId: string,
    @Body() dto: ResendSignatureLinkDto,
  ) {
    const command = new ResendSignatureLinkCommand(inspectionId, dto.signerEmail);
    await this.commandBus.execute(command);
  }

  // ---- Public endpoints (token-based, no auth) ----

  @Get('signatures/:token')
  @ApiOperation({ summary: 'Get signature request data by token (public)' })
  @ApiParam({ name: 'token', description: 'Signature token' })
  @ApiOkResponse({ description: 'Signature data for the tenant' })
  @ApiNotFoundResponse({ description: 'Invalid token' })
  @ApiGoneResponse({ description: 'Token expired' })
  async getSignatureByToken(@Param('token') token: string) {
    const query = new GetSignatureByTokenQuery(token);
    return await this.queryBus.execute(query);
  }

  @Post('signatures/:token/sign')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Submit a tenant signature (public)' })
  @ApiParam({ name: 'token', description: 'Signature token' })
  @ApiOkResponse({ description: 'Signature submitted' })
  @ApiNotFoundResponse({ description: 'Invalid token' })
  async submitSignature(
    @Param('token') token: string,
    @Body() dto: SubmitTenantSignatureDto,
    @Req() req: Request,
  ) {
    const command = new SubmitTenantSignatureCommand(
      token,
      dto.signatureImageData,
      dto.signerName,
      req.ip ?? 'unknown',
      req.headers['user-agent'] ?? 'unknown',
      dto.reservations,
    );
    return await this.commandBus.execute(command);
  }
}

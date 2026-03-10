import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';
import {
  IEmailService,
  SignatureRequestEmailData,
  SignatureConfirmationEmailData,
} from './email.interface';
import {
  generateSignatureRequestHtml,
  generateSignatureConfirmationHtml,
} from './email-templates';

@Injectable()
export class NodemailerEmailService implements IEmailService {
  private readonly logger = new Logger(NodemailerEmailService.name);
  private readonly transporter: Transporter;
  private readonly fromAddress: string;

  constructor(private readonly configService: ConfigService) {
    this.fromAddress = this.configService.get<string>(
      'EMAIL_FROM',
      'noreply@uplace-edl.fr',
    );

    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('SMTP_HOST', 'localhost'),
      port: this.configService.get<number>('SMTP_PORT', 587),
      secure: this.configService.get<boolean>('SMTP_SECURE', false),
      auth: {
        user: this.configService.get<string>('SMTP_USER', ''),
        pass: this.configService.get<string>('SMTP_PASS', ''),
      },
    });
  }

  async sendSignatureRequest(data: SignatureRequestEmailData): Promise<void> {
    const html = generateSignatureRequestHtml(data);

    await this.transporter.sendMail({
      from: this.fromAddress,
      to: data.signerEmail,
      subject: `Signature requise – État des lieux : ${data.inspectionAddress}`,
      html,
    });

    this.logger.log(
      `Signature request email sent to ${data.signerEmail} for inspection at ${data.inspectionAddress}`,
    );
  }

  async sendSignatureConfirmation(data: SignatureConfirmationEmailData): Promise<void> {
    const html = generateSignatureConfirmationHtml(data);

    await this.transporter.sendMail({
      from: this.fromAddress,
      to: data.signerEmail,
      subject: `Signature confirmée – État des lieux : ${data.inspectionAddress}`,
      html,
    });

    this.logger.log(
      `Signature confirmation email sent to ${data.signerEmail} for inspection at ${data.inspectionAddress}`,
    );
  }
}

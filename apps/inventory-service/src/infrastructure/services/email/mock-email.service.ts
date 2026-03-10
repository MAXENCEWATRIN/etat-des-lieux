import { Injectable, Logger } from '@nestjs/common';
import {
  IEmailService,
  SignatureRequestEmailData,
  SignatureConfirmationEmailData,
} from './email.interface';

@Injectable()
export class MockEmailService implements IEmailService {
  private readonly logger = new Logger(MockEmailService.name);

  async sendSignatureRequest(data: SignatureRequestEmailData): Promise<void> {
    this.logger.log(
      `[MOCK] Sending signature request email to ${data.signerEmail} (${data.signerName})`,
    );
    this.logger.log(`  Inspection: ${data.inspectionAddress}`);
    this.logger.log(`  Token: ${data.signatureToken}`);
    this.logger.log(`  URL: ${data.signaturePageUrl}`);
    this.logger.log(`  Expires: ${data.expiresAt.toISOString()}`);
  }

  async sendSignatureConfirmation(data: SignatureConfirmationEmailData): Promise<void> {
    this.logger.log(
      `[MOCK] Sending signature confirmation email to ${data.signerEmail} (${data.signerName})`,
    );
    this.logger.log(`  Inspection: ${data.inspectionAddress}`);
    this.logger.log(`  Signed at: ${data.signedAt.toISOString()}`);
    if (data.signedPdfUrl) {
      this.logger.log(`  Signed PDF: ${data.signedPdfUrl}`);
    }
  }
}

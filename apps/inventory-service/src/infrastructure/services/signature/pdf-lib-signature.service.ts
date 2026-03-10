import { Injectable, Logger } from '@nestjs/common';
import * as crypto from 'crypto';
import { PDFDocument, StandardFonts, rgb, PDFFont, PDFPage } from 'pdf-lib';
import type { SignatureProof } from '../../../domain/entities/signature-request.entity';
import type { ISignatureService, SignedPdfResult } from './signature.interface';

const ROLE_LABELS: Record<string, string> = {
  AGENT: 'Agent immobilier',
  TENANT: 'Locataire',
};

@Injectable()
export class PdfLibSignatureService implements ISignatureService {
  private readonly logger = new Logger(PdfLibSignatureService.name);

  computeHash(buffer: Buffer): string {
    return crypto.createHash('sha256').update(buffer).digest('hex');
  }

  async generateSignedPdf(
    originalPdf: Buffer,
    proofs: SignatureProof[],
  ): Promise<SignedPdfResult> {
    this.logger.log(`Generating signed PDF with ${proofs.length} signature proof(s)`);

    const pdfDoc = await PDFDocument.load(originalPdf);
    const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    const attestationPage = pdfDoc.addPage([595, 842]); // A4 portrait

    await this.drawAttestationPage(attestationPage, proofs, helvetica, helveticaBold);

    const pdfBytes = await pdfDoc.save();
    const buffer = Buffer.from(pdfBytes);
    const filename = `signed-inspection-${Date.now()}.pdf`;

    this.logger.log(`Signed PDF generated: ${buffer.length} bytes`);

    return { buffer, filename, size: buffer.length };
  }

  private async drawAttestationPage(
    page: PDFPage,
    proofs: SignatureProof[],
    font: PDFFont,
    boldFont: PDFFont,
  ): Promise<void> {
    const { width, height } = page.getSize();
    const margin = 50;
    let y = height - margin;

    const drawText = (text: string, options: {
      x?: number;
      size?: number;
      bold?: boolean;
      color?: { r: number; g: number; b: number };
    } = {}) => {
      const { x = margin, size = 10, bold = false, color = { r: 0, g: 0, b: 0 } } = options;
      page.drawText(text, {
        x,
        y,
        size,
        font: bold ? boldFont : font,
        color: rgb(color.r, color.g, color.b),
      });
    };

    const drawLine = (x1: number, x2: number, yPos: number, thickness = 0.5) => {
      page.drawLine({
        start: { x: x1, y: yPos },
        end: { x: x2, y: yPos },
        thickness,
        color: rgb(0.8, 0.8, 0.8),
      });
    };

    // --- Header ---
    page.drawRectangle({
      x: 0,
      y: height - 80,
      width,
      height: 80,
      color: rgb(0.1, 0.33, 0.86),
    });

    y = height - 35;
    drawText('ATTESTATION DE SIGNATURE ELECTRONIQUE', {
      x: margin,
      size: 14,
      bold: true,
      color: { r: 1, g: 1, b: 1 },
    });

    y -= 22;
    drawText('Ce document atteste que les signataires suivants ont signé électroniquement l\'état des lieux.', {
      x: margin,
      size: 9,
      color: { r: 0.9, g: 0.9, b: 0.9 },
    });

    y = height - 110;

    // --- Legal notice ---
    drawText(
      'Conformément au règlement eIDAS (UE) n°910/2014, cette signature électronique a valeur légale.',
      { x: margin, size: 8, color: { r: 0.4, g: 0.4, b: 0.4 } },
    );
    y -= 20;

    drawLine(margin, width - margin, y);
    y -= 15;

    // --- Each proof ---
    for (const proof of proofs) {
      if (y < 180) {
        // Not enough space - truncate (attestation page doesn't paginate in this PoC)
        break;
      }

      // Role badge
      const roleLabel = ROLE_LABELS[proof.signerRole] ?? proof.signerRole;
      const badgeWidth = boldFont.widthOfTextAtSize(roleLabel, 9) + 16;
      const badgeColor =
        proof.signerRole === 'AGENT' ? rgb(0.1, 0.33, 0.86) : rgb(0.05, 0.6, 0.42);

      page.drawRectangle({
        x: margin,
        y: y - 3,
        width: badgeWidth,
        height: 16,
        color: badgeColor,
      });
      page.drawText(roleLabel, {
        x: margin + 8,
        y: y + 1,
        size: 9,
        font: boldFont,
        color: rgb(1, 1, 1),
      });

      y -= 25;
      drawText(`Signataire : ${proof.signerName}`, { bold: true, size: 11 });
      y -= 16;
      drawText(`Email : ${proof.signerEmail}`, { size: 9, color: { r: 0.3, g: 0.3, b: 0.3 } });
      y -= 14;

      const signedAtStr = new Date(proof.signedAt).toLocaleString('fr-FR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZoneName: 'short',
      });
      drawText(`Date de signature : ${signedAtStr}`, { size: 9 });
      y -= 14;
      drawText(`Adresse IP : ${proof.ipAddress}`, { size: 9, color: { r: 0.3, g: 0.3, b: 0.3 } });
      y -= 14;
      drawText(`Empreinte document (SHA-256) :`, { size: 8 });
      y -= 12;
      drawText(proof.documentSha256, {
        x: margin + 10,
        size: 7,
        color: { r: 0.4, g: 0.4, b: 0.4 },
      });
      y -= 14;

      // Signature image if available
      if (proof.signatureImageData && proof.signatureImageData.length > 0) {
        try {
          const base64Data = proof.signatureImageData.replace(/^data:image\/\w+;base64,/, '');
          const imageBuffer = Buffer.from(base64Data, 'base64');
          const isPng = proof.signatureImageData.startsWith('data:image/png');

          const pdfDoc = page.doc;
          const embeddedImage = isPng
            ? await pdfDoc.embedPng(imageBuffer)
            : await pdfDoc.embedJpg(imageBuffer);

          const imgWidth = 200;
          const imgHeight = (embeddedImage.height / embeddedImage.width) * imgWidth;

          page.drawImage(embeddedImage, {
            x: margin,
            y: y - imgHeight,
            width: imgWidth,
            height: imgHeight,
            opacity: 0.9,
          });

          y -= imgHeight + 10;
        } catch {
          // Signature image embed failed - continue without it
          this.logger.warn('Failed to embed signature image, skipping');
        }
      }

      // Reservations if any
      if (proof.reservations && proof.reservations.length > 0) {
        y -= 5;
        drawText('Réserves émises :', { bold: true, size: 9, color: { r: 0.8, g: 0.3, b: 0.1 } });
        y -= 13;
        for (const reservation of proof.reservations) {
          drawText(`• ${reservation}`, {
            x: margin + 10,
            size: 8,
            color: { r: 0.6, g: 0.2, b: 0.05 },
          });
          y -= 12;
        }
      }

      y -= 10;
      drawLine(margin, width - margin, y);
      y -= 15;
    }

    // --- Footer ---
    const footerY = 35;
    drawLine(margin, width - margin, footerY + 15);
    page.drawText(
      `Document généré le ${new Date().toLocaleString('fr-FR')} – UPlace Etat des Lieux`,
      {
        x: margin,
        y: footerY,
        size: 7,
        font,
        color: rgb(0.6, 0.6, 0.6),
      },
    );
  }
}

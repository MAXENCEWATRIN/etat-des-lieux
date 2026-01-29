import { InspectionType, InspectionStatus } from '@inventory-poc/shared-kernel';
import { InspectionPdfData, PdfGenerationOptions } from './pdf.interface';

const STATUS_LABELS: Record<InspectionStatus, string> = {
  [InspectionStatus.DRAFT]: 'Brouillon',
  [InspectionStatus.IN_PROGRESS]: 'En cours',
  [InspectionStatus.COMPLETED]: 'Termine',
  [InspectionStatus.SIGNED]: 'Signe',
};

const TYPE_LABELS: Record<InspectionType, string> = {
  [InspectionType.ENTRY]: "Etat des lieux d'entree",
  [InspectionType.EXIT]: 'Etat des lieux de sortie',
};

function formatDate(date: Date | null): string {
  if (!date) return 'Non planifie';
  return new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(date);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function generateInspectionHtml(
  data: InspectionPdfData,
  options: PdfGenerationOptions = {},
): string {
  const { inspection, property } = data;
  const { includePhotos = true, photoSize = 'medium' } = options;

  const photoSizeMap = {
    small: '100px',
    medium: '150px',
    large: '200px',
  };

  const rooms = Array.from(inspection.rooms.values()).sort(
    (a, b) => a.orderIndex - b.orderIndex,
  );

  const roomsHtml = rooms
    .map((room) => {
      const photos = Array.from(room.photos360.entries());
      const photosHtml =
        includePhotos && photos.length > 0
          ? `
        <div class="photos-grid">
          ${photos
            .map(
              ([, metadata]) => `
            <div class="photo-item">
              <img src="${escapeHtml(metadata.storageUrl)}"
                   alt="Photo ${escapeHtml(room.name)}"
                   style="max-width: ${photoSizeMap[photoSize]}; max-height: ${photoSizeMap[photoSize]};" />
              <p class="photo-date">${formatDate(metadata.capturedAt)}</p>
            </div>
          `,
            )
            .join('')}
        </div>
      `
          : photos.length > 0
            ? `<p class="photos-count">${photos.length} photo(s) 360 associee(s)</p>`
            : '<p class="no-photos">Aucune photo</p>';

      return `
      <div class="room-section">
        <h3 class="room-title">${escapeHtml(room.name)}</h3>
        ${photosHtml}
      </div>
    `;
    })
    .join('');

  return `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${TYPE_LABELS[inspection.type]} - ${escapeHtml(property.address.street)}</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    body {
      font-family: 'Helvetica Neue', Arial, sans-serif;
      font-size: 12px;
      line-height: 1.5;
      color: #333;
      padding: 40px;
    }

    .header {
      text-align: center;
      margin-bottom: 40px;
      padding-bottom: 20px;
      border-bottom: 2px solid #2563eb;
    }

    .header h1 {
      font-size: 24px;
      color: #1e40af;
      margin-bottom: 10px;
    }

    .header .subtitle {
      font-size: 14px;
      color: #6b7280;
    }

    .status-badge {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      margin-top: 10px;
    }

    .status-COMPLETED, .status-SIGNED {
      background-color: #dcfce7;
      color: #166534;
    }

    .status-IN_PROGRESS {
      background-color: #dbeafe;
      color: #1e40af;
    }

    .status-DRAFT {
      background-color: #f3f4f6;
      color: #4b5563;
    }

    .info-section {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      margin-bottom: 30px;
    }

    .info-card {
      background-color: #f9fafb;
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      padding: 16px;
    }

    .info-card h4 {
      font-size: 11px;
      color: #6b7280;
      text-transform: uppercase;
      margin-bottom: 8px;
    }

    .info-card p {
      font-size: 14px;
      font-weight: 500;
    }

    .rooms-section {
      margin-top: 30px;
    }

    .rooms-section h2 {
      font-size: 18px;
      color: #1f2937;
      margin-bottom: 20px;
      padding-bottom: 10px;
      border-bottom: 1px solid #e5e7eb;
    }

    .room-section {
      margin-bottom: 25px;
      padding: 16px;
      background-color: #fff;
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      page-break-inside: avoid;
    }

    .room-title {
      font-size: 14px;
      color: #1f2937;
      margin-bottom: 12px;
      padding-bottom: 8px;
      border-bottom: 1px dashed #d1d5db;
    }

    .photos-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
    }

    .photo-item {
      text-align: center;
    }

    .photo-item img {
      border-radius: 6px;
      border: 1px solid #e5e7eb;
      object-fit: cover;
    }

    .photo-date {
      font-size: 10px;
      color: #6b7280;
      margin-top: 4px;
    }

    .photos-count {
      color: #6b7280;
      font-style: italic;
    }

    .no-photos {
      color: #9ca3af;
      font-style: italic;
    }

    .footer {
      margin-top: 40px;
      padding-top: 20px;
      border-top: 1px solid #e5e7eb;
      text-align: center;
      color: #9ca3af;
      font-size: 10px;
    }

    .signature-section {
      margin-top: 40px;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 40px;
    }

    .signature-box {
      border: 1px solid #d1d5db;
      border-radius: 8px;
      padding: 20px;
      min-height: 100px;
    }

    .signature-box h4 {
      font-size: 12px;
      color: #4b5563;
      margin-bottom: 60px;
    }

    .signature-line {
      border-top: 1px solid #9ca3af;
      padding-top: 8px;
      font-size: 10px;
      color: #6b7280;
    }

    @media print {
      body {
        padding: 20px;
      }
      .room-section {
        page-break-inside: avoid;
      }
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>${TYPE_LABELS[inspection.type]}</h1>
    <p class="subtitle">${escapeHtml(property.address.street)}, ${escapeHtml(property.address.postalCode)} ${escapeHtml(property.address.city)}</p>
    <span class="status-badge status-${inspection.status}">${STATUS_LABELS[inspection.status]}</span>
  </div>

  <div class="info-section">
    <div class="info-card">
      <h4>Bien immobilier</h4>
      <p>${escapeHtml(property.address.street)}</p>
      <p>${escapeHtml(property.address.postalCode)} ${escapeHtml(property.address.city)}</p>
      <p style="margin-top: 8px; color: #6b7280;">
        ${escapeHtml(property.propertyType)}${property.surfaceM2 ? ` - ${property.surfaceM2} m2` : ''}
      </p>
    </div>

    <div class="info-card">
      <h4>Informations inspection</h4>
      <p><strong>Date prevue:</strong> ${formatDate(inspection.scheduledDate)}</p>
      <p><strong>Date de creation:</strong> ${formatDate(inspection.createdAt)}</p>
      <p><strong>Derniere modification:</strong> ${formatDate(inspection.updatedAt)}</p>
    </div>
  </div>

  <div class="rooms-section">
    <h2>Pieces inspectees (${rooms.length})</h2>
    ${rooms.length > 0 ? roomsHtml : '<p class="no-photos">Aucune piece enregistree</p>'}
  </div>

  <div class="signature-section">
    <div class="signature-box">
      <h4>Signature du proprietaire/agent</h4>
      <div class="signature-line">Date et signature</div>
    </div>
    <div class="signature-box">
      <h4>Signature du locataire</h4>
      <div class="signature-line">Date et signature</div>
    </div>
  </div>

  <div class="footer">
    <p>Document genere le ${formatDate(new Date())}</p>
    <p>Reference: ${inspection.id.value}</p>
  </div>
</body>
</html>
  `;
}

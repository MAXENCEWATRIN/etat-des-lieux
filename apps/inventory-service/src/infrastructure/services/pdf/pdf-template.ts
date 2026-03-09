import { InspectionPdfData } from './pdf.interface';
import {
  generateCssStyles,
  generatePage1,
  generateGlobalSummarySection,
  generateRoomPage,
  generateSignaturePage,
  generatePhotoAnnexes,
} from './pdf-template-sections';
import { getTypeLabel, formatDateShort } from './pdf-template-helpers';

export function generateInspectionHtml(data: InspectionPdfData): string {
  const sortedRooms = [...data.rooms].sort((a, b) => a.orderIndex - b.orderIndex);

  const roomPages = sortedRooms
    .map((room, index) => generateRoomPage(room, index))
    .join('');

  return `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${getTypeLabel(data.inspectionType)} - ${data.propertyAddress}</title>
  <style>${generateCssStyles()}</style>
</head>
<body>
  ${generatePage1(data)}
  ${generateGlobalSummarySection(data.globalSummary)}
  ${roomPages}
  ${generateSignaturePage(data)}
  ${generatePhotoAnnexes(sortedRooms)}

  <div class="doc-footer">
    Document généré le ${formatDateShort(new Date())} — Réf : ${data.inspectionId}
  </div>
</body>
</html>
  `;
}

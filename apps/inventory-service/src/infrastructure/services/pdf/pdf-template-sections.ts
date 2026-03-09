import { InspectionPdfData, PdfRoomData, PdfNatureGroup, PdfFurnitureItemData } from './pdf.interface';
import {
  escapeHtml,
  formatDateShort,
  formatTimeShort,
  getTypeLabel,
  getTenantRoleLabel,
  getConditionColor,
  getHeatingTypeLabel,
  formatAiSummaryHtml,
} from './pdf-template-helpers';
import { UPLACE_LOGO_BASE64 } from './pdf-logo';

export function generateCssStyles(): string {
  return `
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Helvetica Neue', Arial, sans-serif;
      font-size: 11px;
      line-height: 1.4;
      color: #1f2937;
    }

    /* Page 1 */
    .page { page-break-after: always; }
    .page:last-child { page-break-after: auto; }

    .page1-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 25px;
      padding-bottom: 15px;
      border-bottom: 2px solid #1a8c6a;
    }
    .logo-area {
      width: 120px;
      display: flex;
      align-items: center;
    }
    .logo-area img { max-width: 100px; max-height: 60px; }
    .logo-placeholder {
      width: 80px;
      height: 50px;
      background: #e5e7eb;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 9px;
      color: #6b7280;
      border-radius: 4px;
    }
    .title-area {
      flex: 1;
      text-align: center;
      padding: 0 15px;
    }
    .title-area h1 {
      font-size: 16px;
      font-weight: 700;
      color: #1a8c6a;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: 4px;
    }
    .title-area .legal-text {
      font-size: 9px;
      color: #4b5563;
      line-height: 1.3;
    }
    .title-area .type-label {
      font-size: 13px;
      font-weight: 600;
      color: #1a8c6a;
      margin-top: 6px;
      text-transform: uppercase;
    }
    .agency-box {
      width: 200px;
      background: #f3f4f6;
      border: 1px solid #d1d5db;
      border-radius: 4px;
      padding: 8px 10px;
      font-size: 9px;
      line-height: 1.4;
    }
    .agency-box .agency-label {
      font-weight: 600;
      color: #374151;
    }
    .agency-box .agency-value {
      color: #4b5563;
    }

    /* Sections page 1 */
    .section-title {
      font-size: 12px;
      font-weight: 700;
      color: #1a8c6a;
      text-transform: uppercase;
      border-bottom: 1px solid #1a8c6a;
      padding-bottom: 4px;
      margin: 18px 0 10px 0;
    }
    .info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px 20px;
    }
    .info-row {
      display: flex;
      gap: 6px;
    }
    .info-label {
      font-weight: 600;
      color: #374151;
      min-width: 140px;
      font-size: 10px;
    }
    .info-value {
      color: #1f2937;
      font-size: 10px;
    }

    /* Keys table */
    .keys-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 6px;
      font-size: 10px;
    }
    .keys-table th {
      background: #f3f4f6;
      border: 1px solid #d1d5db;
      padding: 4px 8px;
      text-align: left;
      font-weight: 600;
      color: #374151;
    }
    .keys-table td {
      border: 1px solid #d1d5db;
      padding: 4px 8px;
    }

    /* Room pages */
    .room-page { page-break-before: always; }
    .room-header {
      background: #1a8c6a;
      color: white;
      padding: 10px 16px;
      font-size: 14px;
      font-weight: 700;
      text-transform: uppercase;
      margin-bottom: 15px;
      border-radius: 4px;
    }
    .ai-summary {
      background: #ecfdf5;
      border-left: 4px solid #34c993;
      padding: 10px 14px;
      margin-bottom: 15px;
      font-size: 10px;
      line-height: 1.5;
      color: #065f46;
      border-radius: 0 4px 4px 0;
    }
    .ai-summary-label {
      font-size: 9px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: #059669;
      margin-bottom: 6px;
    }
    .ai-summary-heading {
      font-weight: 700;
      color: #065f46;
      margin: 6px 0 3px 0;
      font-size: 10px;
    }
    .ai-summary-heading:first-child {
      margin-top: 0;
    }
    .ai-summary-list {
      margin: 2px 0 4px 14px;
      padding: 0;
      list-style: disc;
    }
    .ai-summary-list li {
      margin-bottom: 1px;
    }
    .ai-summary-paragraph {
      margin: 2px 0;
    }
    .nature-group {
      margin-bottom: 12px;
    }
    .nature-title {
      font-size: 11px;
      font-weight: 700;
      color: #1a8c6a;
      background: #f3f4f6;
      padding: 5px 10px;
      border-left: 3px solid #1a8c6a;
      margin-bottom: 6px;
    }
    .elements-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 10px;
      margin-bottom: 8px;
    }
    .elements-table th {
      background: #f9fafb;
      border: 1px solid #e5e7eb;
      padding: 4px 8px;
      text-align: left;
      font-weight: 600;
      color: #374151;
      font-size: 9px;
      text-transform: uppercase;
    }
    .elements-table td {
      border: 1px solid #e5e7eb;
      padding: 4px 8px;
      vertical-align: top;
    }
    .condition-badge {
      display: inline-block;
      padding: 1px 6px;
      border-radius: 3px;
      font-size: 9px;
      font-weight: 600;
      color: white;
    }
    .no-elements {
      color: #6b7280;
      font-style: italic;
      padding: 8px 0;
      font-size: 10px;
    }

    /* Furniture inventory table */
    .furniture-section {
      margin-top: 15px;
    }
    .furniture-section-title {
      font-size: 11px;
      font-weight: 700;
      color: #1a6a8c;
      background: #eef6fa;
      padding: 5px 10px;
      border-left: 3px solid #1a6a8c;
      margin-bottom: 6px;
    }
    .furniture-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 10px;
      margin-bottom: 8px;
    }
    .furniture-table th {
      background: #f0f7fb;
      border: 1px solid #c7dde8;
      padding: 4px 8px;
      text-align: left;
      font-weight: 600;
      color: #1a6a8c;
      font-size: 9px;
      text-transform: uppercase;
    }
    .furniture-table td {
      border: 1px solid #c7dde8;
      padding: 4px 8px;
      vertical-align: top;
    }
    .furniture-gap-negative {
      color: #dc2626;
      font-weight: 600;
    }
    .furniture-gap-positive {
      color: #16a34a;
      font-weight: 600;
    }

    /* Signature page */
    .signature-page { page-break-before: always; }
    .legal-notice {
      font-size: 9px;
      line-height: 1.5;
      color: #374151;
      margin-bottom: 20px;
      padding: 12px;
      background: #f9fafb;
      border: 1px solid #e5e7eb;
      border-radius: 4px;
    }
    .legal-notice strong {
      display: block;
      margin-top: 8px;
      color: #1f2937;
    }
    .signature-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 30px;
      margin-top: 20px;
    }
    .signature-box {
      border: 1px solid #9ca3af;
      border-radius: 6px;
      padding: 16px;
      min-height: 180px;
    }
    .signature-box-title {
      font-size: 10px;
      font-weight: 700;
      color: #1a8c6a;
      text-transform: uppercase;
      text-align: center;
      margin-bottom: 20px;
      padding-bottom: 8px;
      border-bottom: 1px solid #d1d5db;
    }
    .signature-field {
      margin-bottom: 14px;
    }
    .signature-field-label {
      font-size: 10px;
      font-weight: 600;
      color: #374151;
    }
    .signature-field-line {
      border-bottom: 1px dotted #9ca3af;
      height: 20px;
      margin-top: 2px;
    }
    .signature-area {
      height: 60px;
      margin-top: 4px;
    }

    /* Photo annexes */
    .annexes-page { page-break-before: always; }
    .annexes-title {
      font-size: 16px;
      font-weight: 700;
      color: #1a8c6a;
      text-transform: uppercase;
      text-align: center;
      margin-bottom: 20px;
      padding-bottom: 10px;
      border-bottom: 2px solid #1a8c6a;
    }
    .annexes-room-title {
      font-size: 12px;
      font-weight: 700;
      color: #1a8c6a;
      margin: 15px 0 8px 0;
      padding-bottom: 4px;
      border-bottom: 1px solid #d1d5db;
    }
    .photos-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }
    .photo-item {
      width: 160px;
      text-align: center;
      page-break-inside: avoid;
    }
    .photo-item img {
      width: 150px;
      height: 112px;
      object-fit: cover;
      border: 1px solid #d1d5db;
      border-radius: 4px;
    }
    .photo-caption {
      font-size: 8px;
      color: #4b5563;
      margin-top: 3px;
      line-height: 1.3;
    }
    .no-photos-notice {
      color: #6b7280;
      font-style: italic;
      text-align: center;
      padding: 20px 0;
      font-size: 10px;
    }

    /* Footer */
    .doc-footer {
      margin-top: 30px;
      padding-top: 10px;
      border-top: 1px solid #e5e7eb;
      text-align: center;
      color: #9ca3af;
      font-size: 8px;
    }
  `;
}

export function generatePage1(data: InspectionPdfData): string {
  const dateStr = formatDateShort(data.scheduledDate);
  const timeStr = formatTimeShort(data.scheduledDate);

  return `
    <div class="page">
      <!-- Header 3 columns -->
      <div class="page1-header">
        <div class="logo-area">
          <img src="${UPLACE_LOGO_BASE64}" alt="UPlace" />
        </div>
        <div class="title-area">
          <h1>Constat d'État des Lieux</h1>
          <div class="legal-text">
            établi contradictoirement entre les soussignés<br>
            conformément à la loi n°89-462 du 06.07.89
          </div>
          <div class="type-label">${escapeHtml(getTypeLabel(data.inspectionType))}</div>
        </div>
        <div class="agency-box">
          <div><span class="agency-label">AGENCE : </span><span class="agency-value">${escapeHtml(data.agency.name)}</span></div>
          <div><span class="agency-label">ADRESSE : </span><span class="agency-value">${escapeHtml(data.agency.address)}</span></div>
          <div><span class="agency-label">TÉL : </span><span class="agency-value">${escapeHtml(data.agency.phone)}</span></div>
          <div><span class="agency-label">N° RDV : </span><span class="agency-value">—</span></div>
          <div><span class="agency-label">Date : </span><span class="agency-value">${escapeHtml(dateStr)}${timeStr ? ` Heure : ${escapeHtml(timeStr)}` : ''}</span></div>
          <div><span class="agency-label">Réf client : </span><span class="agency-value">—</span></div>
        </div>
      </div>

      <!-- Tenant section -->
      <div class="section-title">${escapeHtml(getTenantRoleLabel(data.inspectionType))}</div>
      <div class="info-grid">
        <div class="info-row">
          <span class="info-label">Nom :</span>
          <span class="info-value">${data.tenant ? escapeHtml(data.tenant.lastName) : 'Non renseigné'}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Prénom :</span>
          <span class="info-value">${data.tenant ? escapeHtml(data.tenant.firstName) : 'Non renseigné'}</span>
        </div>
      </div>

      <!-- Property owner -->
      <div class="section-title">Propriétaire / Mandant</div>
      <div class="info-grid">
        <div class="info-row">
          <span class="info-label">Nom :</span>
          <span class="info-value">${data.ownerName ? escapeHtml(data.ownerName) : 'Non renseigné'}</span>
        </div>
      </div>

      <!-- Property details -->
      <div class="section-title">Description du bien</div>
      <div class="info-grid">
        <div class="info-row">
          <span class="info-label">Adresse :</span>
          <span class="info-value">${escapeHtml(data.propertyAddress)}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Type de bien :</span>
          <span class="info-value">${escapeHtml(data.propertyType)}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Surface :</span>
          <span class="info-value">${data.surfaceM2 ? `${data.surfaceM2} m²` : 'Non renseigné'}</span>
        </div>
        ${data.buildingInfo.buildingNumber ? `
        <div class="info-row">
          <span class="info-label">N° bâtiment :</span>
          <span class="info-value">${escapeHtml(data.buildingInfo.buildingNumber)}</span>
        </div>` : ''}
        ${data.buildingInfo.floor ? `
        <div class="info-row">
          <span class="info-label">Étage :</span>
          <span class="info-value">${escapeHtml(data.buildingInfo.floor)}</span>
        </div>` : ''}
        ${data.buildingInfo.apartmentNumber ? `
        <div class="info-row">
          <span class="info-label">N° appartement :</span>
          <span class="info-value">${escapeHtml(data.buildingInfo.apartmentNumber)}</span>
        </div>` : ''}
        ${data.buildingInfo.digicode ? `
        <div class="info-row">
          <span class="info-label">Digicode :</span>
          <span class="info-value">${escapeHtml(data.buildingInfo.digicode)}</span>
        </div>` : ''}
      </div>

      <!-- Energy section -->
      <div class="section-title">Énergie et compteurs</div>
      ${generateEnergySection(data)}

      <!-- Keys section -->
      <div class="section-title">Clés et badges</div>
      ${generateKeysSection(data)}
    </div>
  `;
}

function generateEnergySection(data: InspectionPdfData): string {
  const energy = data.energyInfo;
  if (!energy) {
    return '<p class="info-value" style="padding: 4px 0;">Non renseigné</p>';
  }

  return `
    <div class="info-grid">
      <div class="info-row">
        <span class="info-label">Type de chauffage :</span>
        <span class="info-value">${getHeatingTypeLabel(energy.heatingType)}</span>
      </div>
      <div class="info-row">
        <span class="info-label">Énergie de chauffage :</span>
        <span class="info-value">${energy.heatingEnergy ? escapeHtml(energy.heatingEnergy) : 'Non renseigné'}</span>
      </div>
      <div class="info-row">
        <span class="info-label">Distribution :</span>
        <span class="info-value">${energy.distributionType ? escapeHtml(energy.distributionType) : 'Non renseigné'}</span>
      </div>
      <div class="info-row">
        <span class="info-label">Dernier entretien :</span>
        <span class="info-value">${energy.lastMaintenanceDate ? escapeHtml(energy.lastMaintenanceDate) : 'Non renseigné'}</span>
      </div>
      <div class="info-row">
        <span class="info-label">Eau chaude :</span>
        <span class="info-value">${energy.hotWaterType ? escapeHtml(energy.hotWaterType) : 'Non renseigné'}</span>
      </div>
    </div>
    <div style="margin-top: 10px;">
      <table class="keys-table">
        <thead>
          <tr>
            <th>Compteur</th>
            <th>Emplacement</th>
            <th>Relevé</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Eau</td>
            <td>${energy.waterMeterLocation ? escapeHtml(energy.waterMeterLocation) : '—'}</td>
            <td>${energy.waterMeterValue ? escapeHtml(energy.waterMeterValue) : '—'}</td>
          </tr>
          <tr>
            <td>Électricité</td>
            <td>${energy.electricMeterLocation ? escapeHtml(energy.electricMeterLocation) : '—'}</td>
            <td>${energy.electricMeterValue ? escapeHtml(energy.electricMeterValue) : '—'}</td>
          </tr>
          <tr>
            <td>Gaz</td>
            <td>${energy.gasMeterLocation ? escapeHtml(energy.gasMeterLocation) : '—'}</td>
            <td>${energy.gasMeterValue ? escapeHtml(energy.gasMeterValue) : '—'}</td>
          </tr>
        </tbody>
      </table>
    </div>
  `;
}

function generateKeysSection(data: InspectionPdfData): string {
  if (!data.keySets || data.keySets.length === 0) {
    return '<p class="info-value" style="padding: 4px 0;">Aucune clé/badge renseigné(e)</p>';
  }

  return `
    <table class="keys-table">
      <thead>
        <tr>
          <th>Type</th>
          <th>Quantité</th>
          <th>Description</th>
        </tr>
      </thead>
      <tbody>
        ${data.keySets
          .map(
            (key) => `
          <tr>
            <td>${escapeHtml(key.type)}</td>
            <td>${key.quantity}</td>
            <td>${key.description ? escapeHtml(key.description) : '—'}</td>
          </tr>`,
          )
          .join('')}
      </tbody>
    </table>
  `;
}

export function generateGlobalSummarySection(globalSummary: string | null): string {
  if (!globalSummary) return '';
  return `
    <div class="ai-summary" style="margin-top: 18px;">
      <div class="ai-summary-label">Synthèse globale IA</div>
      ${formatAiSummaryHtml(globalSummary)}
    </div>
  `;
}

export function generateRoomPage(room: PdfRoomData, roomIndex: number): string {
  return `
    <div class="room-page">
      <div class="room-header">Pièce ${roomIndex + 1} — ${escapeHtml(room.name)}</div>

      ${
        room.aiSummary
          ? `
        <div class="ai-summary">
          <div class="ai-summary-label">Résumé IA</div>
          ${formatAiSummaryHtml(room.aiSummary)}
        </div>`
          : '<div class="ai-summary"><div class="ai-summary-label">Résumé IA</div>Pas de description disponible</div>'
      }

      ${
        room.elementsByNature.length > 0
          ? room.elementsByNature.map((group) => generateNatureGroup(group)).join('')
          : '<p class="no-elements">Aucun élément constaté</p>'
      }

      ${room.furnitureItems && room.furnitureItems.length > 0 ? generateFurnitureSection(room.furnitureItems) : ''}
    </div>
  `;
}

function generateFurnitureSection(items: PdfFurnitureItemData[]): string {
  const rows = items
    .map((item) => {
      const gap = item.observedQuantity - item.expectedQuantity;
      const gapDisplay = gap > 0
        ? `<span class="furniture-gap-positive">+${gap}</span>`
        : gap < 0
          ? `<span class="furniture-gap-negative">${gap}</span>`
          : '0';

      return `
        <tr>
          <td>${escapeHtml(item.label)}</td>
          <td>${escapeHtml(item.categoryLabel)}</td>
          <td style="text-align: center;">${item.expectedQuantity}</td>
          <td style="text-align: center;">${item.observedQuantity}</td>
          <td style="text-align: center;">${gapDisplay}</td>
          <td>
            <span class="condition-badge" style="background-color: ${getConditionColor(item.condition)}">
              ${escapeHtml(getFurnitureConditionLabel(item.condition))}
            </span>
          </td>
          <td>${item.comment ? escapeHtml(item.comment) : '—'}</td>
        </tr>`;
    })
    .join('');

  return `
    <div class="furniture-section">
      <div class="furniture-section-title">Inventaire du mobilier</div>
      <table class="furniture-table">
        <thead>
          <tr>
            <th style="width: 20%">Objet</th>
            <th style="width: 15%">Catégorie</th>
            <th style="width: 10%">Qté attendue</th>
            <th style="width: 10%">Qté constatée</th>
            <th style="width: 8%">Écart</th>
            <th style="width: 15%">État</th>
            <th style="width: 22%">Observations</th>
          </tr>
        </thead>
        <tbody>
          ${rows}
        </tbody>
      </table>
    </div>
  `;
}

function getFurnitureConditionLabel(condition: string): string {
  const labels: Record<string, string> = {
    BON: 'Bon état',
    USAGE: 'Usage normal',
    DEGRADE: 'Dégradé',
    HORS_SERVICE: 'Hors service',
    ABSENT: 'Absent',
    NON_VERIFIE: 'Non vérifié',
  };
  return labels[condition] ?? condition;
}

function generateNatureGroup(group: PdfNatureGroup): string {
  return `
    <div class="nature-group">
      <div class="nature-title">${escapeHtml(group.natureLabel)}</div>
      <table class="elements-table">
        <thead>
          <tr>
            <th style="width: 25%">Type</th>
            <th style="width: 15%">État</th>
            <th style="width: 60%">Description</th>
          </tr>
        </thead>
        <tbody>
          ${group.elements
            .map(
              (el) => `
            <tr>
              <td>${escapeHtml(el.typeLabel)}</td>
              <td>
                <span class="condition-badge" style="background-color: ${getConditionColor(el.condition)}">
                  ${escapeHtml(el.conditionLabel)}
                </span>
              </td>
              <td>${escapeHtml(el.description)}</td>
            </tr>`,
            )
            .join('')}
        </tbody>
      </table>
    </div>
  `;
}

export function generateSignaturePage(data: InspectionPdfData): string {
  return `
    <div class="signature-page">
      <div class="section-title" style="margin-top: 0;">Mentions légales et signatures</div>

      <div class="legal-notice">
        Des réserves sont émises pour l'ensemble des éléments non vérifiés. Ces derniers restent à la charge du locataire sortant durant 60 jours après sa date de responsabilité, ou durant un délai de vérification de 10 jours après l'entrée du locataire entrant. Ces délais dépassés, les éléments non vérifiés sont réputés en l'état.

        <strong>ENTRETIEN :</strong> les contrats d'entretien des installations d'eau, de gaz, l'électricité ainsi que de ramonage doivent être présentés par le locataire sortant, faute de quoi leur valeur sera retenue sur son dépôt de garantie.

        <strong>IMPORTANT :</strong> cet état des lieux ne libère pas le locataire sortant de ses obligations de loyer et charges et ne peut être considéré comme une fin de préavis.
      </div>

      <div class="signature-grid">
        <div class="signature-box">
          <div class="signature-box-title">${escapeHtml(getTenantRoleLabel(data.inspectionType))}</div>
          ${
            data.tenant
              ? `<div class="info-row" style="margin-bottom: 10px;">
                  <span class="info-label">Nom :</span>
                  <span class="info-value">${escapeHtml(data.tenant.lastName)} ${escapeHtml(data.tenant.firstName)}</span>
                </div>`
              : ''
          }
          <div class="signature-field">
            <span class="signature-field-label">Fait à :</span>
            <div class="signature-field-line"></div>
          </div>
          <div class="signature-field">
            <span class="signature-field-label">Signature :</span>
            <div class="signature-area"></div>
          </div>
        </div>

        <div class="signature-box">
          <div class="signature-box-title">MANDATAIRE DU PROPRIÉTAIRE</div>
          <div class="info-row" style="margin-bottom: 10px;">
            <span class="info-label">Agence :</span>
            <span class="info-value">${escapeHtml(data.agency.name)}</span>
          </div>
          <div class="signature-field">
            <span class="signature-field-label">Fait à :</span>
            <div class="signature-field-line"></div>
          </div>
          <div class="signature-field">
            <span class="signature-field-label">Signature :</span>
            <div class="signature-area"></div>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function generatePhotoAnnexes(rooms: PdfRoomData[]): string {
  const hasAnyPhotos = rooms.some((room) =>
    room.elementsByNature.some((nature) =>
      nature.elements.some((el) => el.photos.length > 0),
    ),
  );

  let content = `
    <div class="annexes-page">
      <div class="annexes-title">Annexe et photos</div>
  `;

  if (!hasAnyPhotos) {
    content += '<p class="no-photos-notice">Aucune photo d\'élément jointe</p>';
  } else {
    for (const room of rooms) {
      const roomPhotos: { url: string; caption: string }[] = [];

      for (const nature of room.elementsByNature) {
        for (const el of nature.elements) {
          for (const photo of el.photos) {
            const url = photo.thumbnailUrl ?? photo.storageUrl;
            const caption = `${room.name} — ${nature.natureLabel} — ${el.typeLabel} — ${el.conditionLabel}`;
            roomPhotos.push({ url, caption });
          }
        }
      }

      if (roomPhotos.length === 0) continue;

      content += `
        <div class="annexes-room-title">${escapeHtml(room.name)}</div>
        <div class="photos-grid">
          ${roomPhotos
            .map(
              (p) => `
            <div class="photo-item">
              <img src="${escapeHtml(p.url)}" alt="${escapeHtml(p.caption)}" />
              <div class="photo-caption">${escapeHtml(p.caption)}</div>
            </div>`,
            )
            .join('')}
        </div>
      `;
    }
  }

  content += '</div>';
  return content;
}

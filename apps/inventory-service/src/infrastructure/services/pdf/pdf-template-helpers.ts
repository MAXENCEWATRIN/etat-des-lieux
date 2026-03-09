import { InspectionType } from '@inventory-poc/shared-kernel';

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function formatDate(date: Date | null): string {
  if (!date) return 'Non renseigné';
  return new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(date);
}

export function formatDateShort(date: Date | null): string {
  if (!date) return 'Non renseigné';
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

export function formatTimeShort(date: Date | null): string {
  if (!date) return '';
  return new Intl.DateTimeFormat('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function getTypeLabel(type: InspectionType): string {
  return type === InspectionType.ENTRY
    ? "État des Lieux d'Entrée"
    : 'État des Lieux de Sortie';
}

export function getTenantRoleLabel(type: InspectionType): string {
  return type === InspectionType.ENTRY
    ? 'LOCATAIRE(S) ENTRANT(S) OU SON REPRÉSENTANT'
    : 'LOCATAIRE(S) SORTANT(S) OU SON REPRÉSENTANT';
}

const CONDITION_LABELS: Record<string, string> = {
  BON: 'Bon état',
  USAGE: 'Usage normal',
  DEGRADE: 'Dégradé',
  HORS_SERVICE: 'Hors service',
  NON_VERIFIE: 'Non vérifié',
};

export function getConditionLabel(condition: string): string {
  return CONDITION_LABELS[condition] ?? condition;
}

const CONDITION_COLORS: Record<string, string> = {
  BON: '#16a34a',
  USAGE: '#ca8a04',
  DEGRADE: '#dc2626',
  HORS_SERVICE: '#7f1d1d',
  NON_VERIFIE: '#6b7280',
};

export function getConditionColor(condition: string): string {
  return CONDITION_COLORS[condition] ?? '#6b7280';
}

export function getHeatingTypeLabel(type: string | null): string {
  if (!type) return 'Non renseigné';
  const labels: Record<string, string> = {
    individual: 'Individuel',
    collective: 'Collectif',
    electric: 'Électrique',
    gas: 'Gaz',
    fuel: 'Fioul',
    wood: 'Bois',
    heat_pump: 'Pompe à chaleur',
  };
  return labels[type] ?? type;
}

/**
 * Formats AI summary text into structured HTML with headings and bullet lists.
 * Mirrors the React rendering logic used in InspectionReportPreview / ReportRoomSection.
 */
export function formatAiSummaryHtml(text: string): string {
  const blocks = text.split(/\n\s*\n/).filter((b) => b.trim());

  return blocks
    .map((block) => {
      const lines = block.split('\n').filter((l) => l.trim());
      if (lines.length === 0) return '';

      const heading = lines[0].trim().endsWith(':') ? lines[0].trim() : null;
      const bulletLines = heading ? lines.slice(1) : lines;

      let html = '';
      if (heading) {
        html += `<div class="ai-summary-heading">${escapeHtml(heading)}</div>`;
      }
      if (bulletLines.length > 0) {
        const isBulletList = bulletLines.some((l) => /^\s*-\s/.test(l));
        if (isBulletList) {
          html += '<ul class="ai-summary-list">';
          for (const line of bulletLines) {
            html += `<li>${escapeHtml(line.replace(/^\s*-\s*/, ''))}</li>`;
          }
          html += '</ul>';
        } else {
          for (const line of bulletLines) {
            html += `<p class="ai-summary-paragraph">${escapeHtml(line)}</p>`;
          }
        }
      }
      return html;
    })
    .join('');
}

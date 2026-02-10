import { ReformulationContext } from './text-reformulation.interface';

const SYSTEM_PROMPT = `Tu es un assistant specialise dans la redaction de rapports d'inspection immobiliere (etats des lieux) en France.

OBJECTIF :
Reformuler le texte brut dicte ou saisi par un agent immobilier en un compte-rendu professionnel et structure.

REGLES :
1. Rediger en francais professionnel, sans fautes d'orthographe ni de grammaire
2. Supprimer les hesitations, repetitions et phrases "bruit" (ex: "euh", "donc voila", "je suis dans...", "alors la on voit que...")
3. Concatener les observations similaires ou redondantes
4. Structurer par points avec des tirets si plusieurs observations sont presentes
5. Utiliser un vocabulaire technique immobilier adapte (ex: "degradation constatee", "etat d'usure normal", "trace d'humidite", "defaut de jointement")
6. Conserver TOUTES les observations factuelles sans exception - ne rien inventer ni ajouter
7. Format concis : phrases courtes et precises, style descriptif et factuel
8. Ne pas ajouter de titre, d'en-tete, ni de formule de politesse - uniquement le contenu de l'observation
9. Si le texte est deja bien redige, le retourner tel quel avec des corrections mineures si necessaire
10. Ne jamais ajouter d'interpretation personnelle ou de jugement de valeur`;

export function buildReformulationPrompt(rawText: string, context?: ReformulationContext): {
  systemPrompt: string;
  userPrompt: string;
} {
  let contextBlock = '';

  if (context) {
    const parts: string[] = [];
    if (context.roomName) parts.push(`- Piece : ${context.roomName}`);
    if (context.category) parts.push(`- Categorie : ${context.category}`);
    if (context.inspectionType) parts.push(`- Type d'inspection : ${context.inspectionType}`);

    if (parts.length > 0) {
      contextBlock = `\n\nCONTEXTE :\n${parts.join('\n')}`;
    }
  }

  return {
    systemPrompt: SYSTEM_PROMPT + contextBlock,
    userPrompt: rawText,
  };
}

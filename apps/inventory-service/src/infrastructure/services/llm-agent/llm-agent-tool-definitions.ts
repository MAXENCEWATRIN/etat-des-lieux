export interface OpenAIToolDefinition {
  type: 'function';
  function: {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
  };
}

/**
 * Tools available in global mode (full inspection dictation).
 * Includes room creation, attention points, and room descriptions.
 */
export const AGENT_TOOLS: OpenAIToolDefinition[] = [
  {
    type: 'function',
    function: {
      name: 'create_room',
      description:
        "Cree une nouvelle piece (room) dans l'inspection immobiliere. " +
        'Utilise ce tool quand une piece mentionnee dans le texte n\'existe pas encore. ' +
        'Retourne le roomId a utiliser pour les appels suivants (create_room_description, etc.).',
      parameters: {
        type: 'object',
        properties: {
          name: {
            type: 'string',
            description: "Nom de la piece (ex: 'Salon', 'Cuisine', 'Chambre 1', 'Salle de bain')",
          },
          orderIndex: {
            type: 'number',
            description: "Index d'ordre de la piece (optionnel, auto-incremente si absent)",
          },
        },
        required: ['name'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'create_attention_point',
      description:
        "Cree un point d'attention (probleme, degradation, anomalie) dans une piece. " +
        "Utilise ce tool quand le texte mentionne un probleme, une degradation, un equipement defectueux, " +
        "une salissure notable ou toute autre anomalie necessitant un suivi. " +
        "Ne pas utiliser pour des observations positives ou neutres (utiliser create_room_description a la place).",
      parameters: {
        type: 'object',
        properties: {
          roomName: {
            type: 'string',
            description: "Nom de la piece concernee par le point d'attention",
          },
          category: {
            type: 'string',
            enum: ['DEGRADATION', 'EQUIPMENT', 'CLEANLINESS', 'OTHER'],
            description:
              "Categorie du point d'attention: " +
              "DEGRADATION (deterioration physique: fissures, trous, peinture ecaillee, etc.), " +
              "EQUIPMENT (equipement defectueux ou manquant: robinetterie, electromenager, etc.), " +
              "CLEANLINESS (probleme de proprete: taches, moisissures, salet importantes), " +
              "OTHER (tout autre probleme non categorisable)",
          },
          description: {
            type: 'string',
            description:
              "Description professionnelle et factuelle du probleme constate. " +
              "Style concis et technique (ex: 'Fissure horizontale de 15 cm sur le mur nord', " +
              "'Robinet du lavabo presentant une fuite au niveau du joint').",
          },
        },
        required: ['roomName', 'category', 'description'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'create_room_description',
      description:
        "Cree une description de l'etat general d'une piece. " +
        "Utilise ce tool pour documenter les observations neutres ou positives " +
        "(sols en bon etat, peinture correcte, equipements fonctionnels, etc.). " +
        "Ne pas utiliser pour les problemes — utiliser create_attention_point a la place. " +
        "Le roomName doit correspondre a une piece existante ou precedemment creee via create_room.",
      parameters: {
        type: 'object',
        properties: {
          roomName: {
            type: 'string',
            description: "Nom de la piece concernee (doit exister ou avoir ete creee via create_room)",
          },
          description: {
            type: 'string',
            description:
              "Description professionnelle et factuelle de l'etat de la piece. " +
              "Style concis et technique, en francais professionnel.",
          },
        },
        required: ['roomName', 'description'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'update_room_description',
      description:
        "Met a jour la transcription amelioree d'une description de piece existante. " +
        "Utilise ce tool pour corriger ou enrichir une description precedemment creee.",
      parameters: {
        type: 'object',
        properties: {
          roomDescriptionId: {
            type: 'string',
            description: "Identifiant UUID de la description de piece a mettre a jour",
          },
          improvedTranscription: {
            type: 'string',
            description: "Nouvelle version amelioree et professionnelle de la description",
          },
        },
        required: ['roomDescriptionId', 'improvedTranscription'],
        additionalProperties: false,
      },
    },
  },
];

/**
 * Tools available in room consolidation mode (single room finalization).
 * Only create_attention_point is available — the agent must NOT create rooms or room descriptions.
 */
export const ROOM_CONSOLIDATION_TOOLS: OpenAIToolDefinition[] = [
  {
    type: 'function',
    function: {
      name: 'create_attention_point',
      description:
        "Cree un point d'attention (probleme, degradation, anomalie) identifie dans la piece en cours d'analyse. " +
        "Utilise ce tool pour chaque probleme, degradation, equipement defectueux, salissure notable ou " +
        "anomalie necessitant un suivi detecte dans les transcriptions. " +
        "N'utilise PAS ce tool pour des observations positives ou neutres.",
      parameters: {
        type: 'object',
        properties: {
          roomName: {
            type: 'string',
            description: "Nom de la piece concernee (doit correspondre exactement au nom de la piece active)",
          },
          category: {
            type: 'string',
            enum: ['DEGRADATION', 'EQUIPMENT', 'CLEANLINESS', 'OTHER'],
            description:
              "Categorie du point d'attention: " +
              "DEGRADATION (deterioration physique: fissures, trous, peinture ecaillee, etc.), " +
              "EQUIPMENT (equipement defectueux ou manquant: robinetterie, electromenager, etc.), " +
              "CLEANLINESS (probleme de proprete: taches, moisissures, saletes importantes), " +
              "OTHER (tout autre probleme non categorisable)",
          },
          description: {
            type: 'string',
            description:
              "Description professionnelle et factuelle du probleme constate. " +
              "Style concis et technique.",
          },
        },
        required: ['roomName', 'category', 'description'],
        additionalProperties: false,
      },
    },
  },
];

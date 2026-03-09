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
    type: 'function' as const,
    function: {
      name: 'create_element',
      description:
        "Cree un element constate dans la piece. Un element est un composant physique " +
        "(porte, mur, prise, fenetre, etc.) avec son etat observe. " +
        "Utilise les codes nature et type fournis dans le contexte. " +
        "TOUT composant physique mentionne doit generer un element, meme en bon etat.",
      parameters: {
        type: 'object',
        properties: {
          roomName: {
            type: 'string',
            description: "Nom de la piece ou l'element est constate",
          },
          natureCode: {
            type: 'string',
            description: "Code de la nature de l'element (ex: PORTE, MUR, ELECTRICITE)",
          },
          typeCode: {
            type: 'string',
            description: "Code du type de l'element (ex: PORTE_ENTREE, INTERRUPTEUR). Optionnel.",
          },
          condition: {
            type: 'string',
            enum: ['BON', 'USAGE', 'DEGRADE', 'HORS_SERVICE', 'NON_VERIFIE'],
            description: "Etat constate de l'element",
          },
          description: {
            type: 'string',
            description: "Description/observations sur l'etat de l'element",
          },
        },
        required: ['roomName', 'natureCode', 'condition', 'description'],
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
 * create_element is always available. create_furniture_assessment is added dynamically
 * when the room belongs to a furnished property (see buildRoomConsolidationTools).
 */
export const ROOM_CONSOLIDATION_TOOLS: OpenAIToolDefinition[] = [
  {
    type: 'function' as const,
    function: {
      name: 'create_element',
      description:
        "Cree un element constate dans la piece en cours d'analyse. " +
        "Utilise ce tool pour CHAQUE composant physique identifie dans les transcriptions, " +
        "qu'il soit en bon etat, use, degrade ou hors service. " +
        "Utilise les codes nature et type disponibles dans le contexte.",
      parameters: {
        type: 'object',
        properties: {
          roomName: {
            type: 'string',
            description: "Nom de la piece concernee (doit correspondre exactement au nom de la piece active)",
          },
          natureCode: {
            type: 'string',
            description: "Code de la nature de l'element (ex: PORTE, MUR, ELECTRICITE). Voir liste dans le contexte.",
          },
          typeCode: {
            type: 'string',
            description: "Code du type de l'element au sein de la nature (optionnel). Voir liste dans le contexte.",
          },
          condition: {
            type: 'string',
            enum: ['BON', 'USAGE', 'DEGRADE', 'HORS_SERVICE', 'NON_VERIFIE'],
            description: "Etat constate de l'element",
          },
          description: {
            type: 'string',
            description: "Description professionnelle et factuelle de l'etat de l'element.",
          },
        },
        required: ['roomName', 'natureCode', 'condition', 'description'],
        additionalProperties: false,
      },
    },
  },
];

/**
 * Tool definition for furniture assessment.
 * Added to ROOM_CONSOLIDATION_TOOLS when the room belongs to a furnished property.
 */
export const FURNITURE_ASSESSMENT_TOOL: OpenAIToolDefinition = {
  type: 'function' as const,
  function: {
    name: 'create_furniture_assessment',
    description:
      "Cree un constat pour un objet mobilier dans la piece. " +
      "Utilise ce tool pour chaque meuble, ustensile ou objet d'ameublement mentionne dans l'audio. " +
      "Voir la liste des objets attendus dans le contexte INVENTAIRE MOBILIER.",
    parameters: {
      type: 'object',
      properties: {
        itemLabel: {
          type: 'string',
          description: "Label de l'objet tel qu'il apparait dans l'inventaire (ex: 'Fourchette', 'Canapé')",
        },
        categoryCode: {
          type: 'string',
          description: "Code de la catégorie de l'objet (ex: VAISSELLE, MEUBLES). Voir contexte.",
        },
        observedQuantity: {
          type: 'number',
          description: "Quantité constatée. Si non mentionnée explicitement, utiliser la quantité attendue.",
        },
        condition: {
          type: 'string',
          enum: ['BON', 'USAGE', 'DEGRADE', 'HORS_SERVICE', 'ABSENT'],
          description: "État constaté de l'objet",
        },
        comment: {
          type: 'string',
          description: "Observations sur l'état de l'objet",
        },
      },
      required: ['itemLabel', 'categoryCode', 'condition'],
      additionalProperties: false,
    },
  },
};

/**
 * Returns the room consolidation tools, adding the furniture assessment tool
 * when the context includes furniture items (furnished property).
 */
export function buildRoomConsolidationTools(hasFurnitureItems: boolean): OpenAIToolDefinition[] {
  if (hasFurnitureItems) {
    return [...ROOM_CONSOLIDATION_TOOLS, FURNITURE_ASSESSMENT_TOOL];
  }
  return ROOM_CONSOLIDATION_TOOLS;
}

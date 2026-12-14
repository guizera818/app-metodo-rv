export interface ProtocoloCard {
  id: string;
  emoji: string;
  title: string;
  type: 'content' | 'pdf';
}

export const PROTOCOLO_CARDS: ProtocoloCard[] = [
  { id: 'pa-test', emoji: '🔬', title: 'Test del Canal', type: 'content' },
  { id: 'pa-esfoliante', emoji: '🧂', title: 'Esfoliante de la Bachan', type: 'content' },
  { id: 'pa-tonico', emoji: '💧', title: 'Tónico Sellador de la Bachan', type: 'content' },
  { id: 'pa-residuos', emoji: '🔍', title: 'Guía de Residuos Invisibles', type: 'content' },
  { id: 'pa-calendario', emoji: '📋', title: 'Calendario de Preparación', type: 'pdf' },
  { id: 'pa-coreano', emoji: '🇰🇷', title: 'El Truco Coreano de la Ducha', type: 'content' },
];

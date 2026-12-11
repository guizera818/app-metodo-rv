export interface ModuleSection {
  title: string;
  subtitle?: string;
  paragraphs: string[];
  keyPoints?: string[];
  callout?: string;
}

export type ModuleIconName = 'search' | 'flask' | 'hand' | 'calendar' | 'shield';
export type BonusIconName =
  | 'headphones'
  | 'droplet'
  | 'scissors'
  | 'clipboard'
  | 'message-circle';

export interface ProgramModule {
  id: number;
  number: string;
  title: string;
  subtitle?: string;
  icon: ModuleIconName;
  hasTimer?: boolean;
  locked?: boolean;
  unlockAfterNight?: number;
  description: string;
  readTime: string;
  pagesCount: number;
  sections: ModuleSection[];
}

export interface AudioChapter {
  timeSeconds: number;
  timeLabel: string;
  title: string;
  instruction: string;
}

export interface ProgramBonus {
  id: string;
  title: string;
  icon: BonusIconName;
  type: 'pdf' | 'audio';
  locked: boolean;
  unlockAfterNight?: number;
  description: string;
  durationOrPages: string;
  sections?: ModuleSection[];
  audioChapters?: AudioChapter[];
  totalDurationSeconds?: number;
}

export interface RitualPhase {
  id: string;
  step: number;
  title: string;
  zone: string;
  durationSeconds: number;
  instruction: string;
  breathingCue: string;
}

export const PROGRAM_MODULES: ProgramModule[] = [
  {
    id: 1,
    number: '01',
    title: 'La Prueba de tu Raíz',
    icon: 'search',
    description:
      'Cómo evaluar hoy el estado de tu cuero cabelludo y entender por qué las fábricas siguen vivas.',
    readTime: '6 min',
    pagesCount: 4,
    sections: [
      {
        title: 'Observar sin miedo',
        subtitle: 'Tu mano va a tu cabeza para tratar, no para revisar',
        paragraphs: [
          'Muchas mujeres pasan meses contando cabellos en la almohada o evitando mirarse la coronilla bajo luz fuerte. Antes de comenzar las doce noches, necesitamos cambiar la relación con tu espejo.',
          'La caída visible no significa que la raíz haya muerto. En la inmensa mayoría de los casos, los folículos —las pequeñas fábricas debajo de la piel— simplemente están encogidos y esperando nutrición nocturna constante.',
        ],
        keyPoints: [
          'Realiza la prueba de iluminación natural una sola vez al inicio.',
          'Toma una fotografía de referencia de tu línea central y sienes.',
          'Guarda la imagen y no vuelvas a comparar hasta completar la Noche 6.',
        ],
      },
      {
        title: 'Qué busca la prueba táctil de 30 segundos',
        subtitle: 'Tensión, temperatura y movilidad',
        paragraphs: [
          'Apoya las yemas de tus diez dedos sobre la coronilla y mueve suavemente el cuero cabelludo sin deslizar los dedos sobre el cabello. ¿Se siente adherido y rígido, o cede con suavidad?',
          'Cuando el tejido está tenso, la microcirculación que alimenta la raíz se estrecha. El ritual con aceite tibio busca devolver esa elasticidad en diez minutos.',
        ],
        callout:
          'Si sientes la zona superior más fría o rígida que la nuca, ese es precisamente el punto donde el ritmo Ichi, ni, san hará mayor diferencia.',
      },
      {
        title: 'Cerrar la puerta abierta',
        subtitle: 'El principio de Bachan Haruko',
        paragraphs: [
          'Lavar en exceso, dormir con el cabello tirante o aplicar productos agresivos deja la barrera protectora expuesta. Durante estas doce noches vamos a cerrar esa puerta para que la raíz descanse y trabaje por ti mientras duermes.',
        ],
      },
    ],
  },
  {
    id: 2,
    number: '02',
    title: 'La Receta del Aceite',
    subtitle: '+ Lista de Compras',
    icon: 'flask',
    description:
      'Proporciones exactas del aceite botánico nocturno y lista simple de ingredientes fáciles de conseguir.',
    readTime: '7 min',
    pagesCount: 4,
    sections: [
      {
        title: 'Por qué el aceite duerme contigo',
        subtitle: 'Dos minutos no bastan: la noche completa sí',
        paragraphs: [
          'Un shampoo pasa apenas dos minutos en contacto con tu cabeza antes de irse por el desagüe. En cambio, un aceite ligero aplicado en la raíz trabaja durante siete u ocho horas de descanso continuo.',
          'La receta tradicional combina vehículos de absorción lenta con extractos cálidos que no dejan sensación pesada en la funda de tu almohada.',
        ],
      },
      {
        title: 'Lista de compras esencial',
        subtitle: 'Todo en cualquier farmacia o tienda naturista',
        paragraphs: [
          'No necesitas ingredientes imposibles. Elige aceites prensados en frío, en frasco oscuro cuando sea posible, sin fragancias sintéticas añadidas:',
        ],
        keyPoints: [
          '30 ml de aceite de sésamo claro o camelia (base nutritiva principal).',
          '15 ml de aceite de ricino prensado en frío (densidad y soporte de raíz).',
          '15 ml de aceite de jojoba dorada (equilibra el sebo natural).',
          '6 gotas de aceite esencial de romero puro (estímulo suave).',
          '1 frasco gotero de vidrio ámbar de 60 ml.',
        ],
      },
      {
        title: 'Preparación y prueba en la muñeca',
        subtitle: 'Listo en tres minutos',
        paragraphs: [
          'Vierte los tres aceites base en el gotero ámbar, añade las gotas de romero y gira suavemente el frasco entre tus palmas sin agitar con fuerza.',
          'Antes de tu primera noche, aplica una gota en la parte interna de tu muñeca y espera dos horas para confirmar que tu piel lo recibe con total calma.',
        ],
        callout:
          'Guarda el frasco lejos del vapor directo de la ducha. Un cajón fresco de tu dormitorio es el mejor lugar.',
      },
    ],
  },
  {
    id: 3,
    number: '03',
    title: 'El Ritmo Ichi Ni San',
    icon: 'hand',
    hasTimer: true,
    description:
      'La cadencia exacta de tres tiempos —presiona, sostén, suelta— para despertar la raíz en 10 minutos.',
    readTime: '8 min',
    pagesCount: 4,
    sections: [
      {
        title: 'Ichi, ni, san: la cuenta que calma',
        subtitle: 'Uno, dos, tres en japonés',
        paragraphs: [
          'La prisa es enemiga del folículo. Cuando frotas rápido con las uñas, irritas y quiebras la fibra nueva que intenta asomarse. El ritmo Ichi, ni, san reemplaza la fricción por compresión rítmica.',
          'En cada punto del cuero cabelludo contarás mentalmente: Ichi (presiona con las yemas), Ni (sostén moviendo en círculo mínimo sin despegar), San (suelta despacio exhalando).',
        ],
        keyPoints: [
          'Nunca uses las uñas: trabaja exclusivamente con la parte blanda de las yemas.',
          'Dosifica gota a gota por rayas separadas, no sobre el largo del cabello.',
          'Diez minutos en total, dos noches por semana.',
        ],
      },
      {
        title: 'Las 4 zonas de aplicación nocturna',
        subtitle: 'De la nuca hacia la coronilla',
        paragraphs: [
          '1. Base de la nuca (2 minutos): abre el flujo ascendente desde detrás de las orejas.',
          '2. Sienes y contorno frontal (3 minutos): aplica dos gotas distribuidas y trabaja con toque suave.',
          '3. Línea central y coronilla (3 minutos): el foco principal del ritual con presión sostenida.',
          '4. Reposo y peinado suave con dedos (2 minutos): distribuye el excedente sin tirar.',
        ],
      },
      {
        title: 'Usa el Temporizador integrado',
        subtitle: 'Déjate guiar sin mirar el reloj',
        paragraphs: [
          'Este módulo incluye acceso directo al temporizador de 10 minutos para que puedas cerrar los ojos y seguir el ritmo Ichi, ni, san con tranquilidad.',
        ],
        callout:
          'Si deseas compañía sonora, combina tu noche con el Audio Guiado Ichi Ni San en la sección de Regalos Exclusivos.',
      },
    ],
  },
  {
    id: 4,
    number: '04',
    title: 'El Calendario de las 12 Noches',
    icon: 'calendar',
    locked: true,
    unlockAfterNight: 3,
    description:
      'Qué ocurre en tu cuero cabelludo entre la noche 1 y la noche 12, y cómo leer las señales de despertar.',
    readTime: '6 min',
    pagesCount: 3,
    sections: [
      {
        title: 'Noches 1 a 4: Descompresión y limpieza del entorno',
        subtitle: 'El cuero cabelludo recupera movilidad',
        paragraphs: [
          'Durante las primeras cuatro noches no busques milagros en el largo; observa la sensación en la piel. La tirantez disminuye, el picor nocturno cede y la raíz se siente más flexible al tacto.',
        ],
      },
      {
        title: 'Noches 5 a 8: Menos caída en el lavado',
        subtitle: 'La puerta comienza a cerrarse',
        paragraphs: [
          'Al llegar a la mitad del calendario, muchas mujeres notan primero que la cantidad de cabellos en la ducha se estabiliza. Es la señal de que la fase de descanso del folículo se está acortando.',
        ],
      },
      {
        title: 'Noches 9 a 12: Pelusa nueva y firmeza en la línea',
        subtitle: 'El regreso de la densidad',
        paragraphs: [
          'Hacia la duodécima noche, al mirar con luz natural las sienes y la raya, empiezan a distinguirse pequeños cabellos cortos y firmes apuntando hacia arriba. Mantén la calma: es el inicio de un ciclo más fuerte.',
        ],
      },
    ],
  },
  {
    id: 5,
    number: '05',
    title: 'Hábitos que Mantienen la Puerta Cerrada',
    icon: 'shield',
    locked: true,
    unlockAfterNight: 6,
    description:
      'Cómo sostener tus resultados después de las 12 noches con gestos mínimos de cuidado diario.',
    readTime: '6 min',
    pagesCount: 3,
    sections: [
      {
        title: 'Agua tibia, toalla suave y funda limpia',
        subtitle: 'Proteger el trabajo de la noche',
        paragraphs: [
          'El agua demasiado caliente barre la película lipídica que construiste durante la noche. Baja un punto la temperatura al enjuagar y seca presionando con toalla de algodón o microfibra, sin frotar.',
        ],
      },
      {
        title: 'El ritual de mantenimiento mensual',
        subtitle: 'De dos noches a una noche de sostén',
        paragraphs: [
          'Una vez completadas tus 12 noches iniciales, puedes sostener el bienestar de tu raíz con una noche semanal o mantener dos noches en épocas de cambio de estación o mayor estrés.',
        ],
      },
    ],
  },
];

export const PROGRAM_BONUSES: ProgramBonus[] = [
  {
    id: 'b1',
    title: 'Audio Guiado Ichi Ni San',
    icon: 'headphones',
    type: 'audio',
    locked: false,
    description:
      'Voz y cadencia sonora de 10 minutos para contar ichi, ni, san sin mirar el reloj durante tu ritual nocturno.',
    durationOrPages: '10 min · Audio',
    totalDurationSeconds: 600,
    audioChapters: [
      {
        timeSeconds: 0,
        timeLabel: '00:00',
        title: 'Respiración y aceite tibio',
        instruction:
          'Calienta cinco gotas entre tus palmas. Cierra los ojos y exhala despacio antes de tocar tu cabeza.',
      },
      {
        timeSeconds: 120,
        timeLabel: '02:00',
        title: 'Nuca y base craneal',
        instruction:
          'Ichi (presiona suave detrás de las orejas), Ni (sostén en círculo lento), San (suelta exhalando).',
      },
      {
        timeSeconds: 240,
        timeLabel: '04:00',
        title: 'Sienes y línea frontal',
        instruction:
          'Distribuye dos gotas en las sienes y repite la cuenta de tres tiempos sin arrastrar el cabello.',
      },
      {
        timeSeconds: 420,
        timeLabel: '07:00',
        title: 'Coronilla y raya central',
        instruction:
          'Trabaja la parte superior movilizando el cuero cabelludo con firmeza serena.',
      },
      {
        timeSeconds: 540,
        timeLabel: '09:00',
        title: 'Cierre y descanso',
        instruction:
          'Pasa tus dedos suaves de adelante hacia atrás y deja que el aceite trabaje mientras duermes.',
      },
    ],
  },
  {
    id: 'b2',
    title: 'Shampoo Casero de la Bachan',
    icon: 'droplet',
    type: 'pdf',
    locked: true,
    unlockAfterNight: 1,
    description:
      'Receta suave a base de agua de arroz fermentada y base neutra para limpiar sin resecar después de tu noche de aceite.',
    durationOrPages: '3 secciones · PDF',
    sections: [
      {
        title: 'Por qué cambiar la forma de lavar',
        subtitle: 'Limpiar el excedente sin abrir la puerta',
        paragraphs: [
          'Después de dormir con el aceite, no necesitas un detergente fuerte que deje la raíz chirriante. Un lavado respetuoso retira lo sobrante y conserva la suavidad interna.',
        ],
      },
      {
        title: 'Preparación del agua de arroz suave',
        subtitle: 'Lista en 24 horas',
        paragraphs: [
          'Enjuaga media taza de arroz blanco para retirar polvo, cúbrelo con dos tazas de agua filtrada y déjalo reposar 30 minutos removiendo al final. Cuela el líquido blanco y úsalo diluido con tu shampoo neutro sin sulfatos.',
        ],
        keyPoints: [
          'Aplica solo en el cuero cabelludo, nunca restriegues las puntas.',
          'Deja actuar dos minutos y enjuaga con agua tibia.',
        ],
      },
    ],
  },
  {
    id: 'b3',
    title: 'Peinados de Transición',
    icon: 'scissors',
    type: 'pdf',
    locked: true,
    unlockAfterNight: 1,
    description:
      'Opciones elegantes y sin tensión para disimular zonas claras y proteger la raíz durante las primeras semanas.',
    durationOrPages: '3 secciones · PDF',
    sections: [
      {
        title: 'Liberar la línea de tracción',
        subtitle: 'Adiós a las coletas tirantes',
        paragraphs: [
          'Las coletas apretadas tiran exactamente de las sienes y la frente. Cambia el elástico fino por pinzas anchas de acetato o coletas de seda bajas y holgadas.',
        ],
      },
      {
        title: 'Tres peinados que aportan volumen visual',
        subtitle: 'Sin calor ni fijadores pesados',
        paragraphs: [
          '1. Raya en zigzag suave para romper la línea recta visible. 2. Semirecogido alto con pinza dejando mechones frontales sueltos. 3. Trenza baja floja para dormir sin enredos tras aplicar tu aceite.',
        ],
      },
    ],
  },
  {
    id: 'b4',
    title: 'Consulta Blindada',
    icon: 'clipboard',
    type: 'pdf',
    locked: true,
    unlockAfterNight: 6,
    description:
      'Lista de preguntas concretas y análisis útiles si decides visitar a un especialista, para que nunca te digan que es solo estrés.',
    durationOrPages: '3 secciones · PDF',
    sections: [
      {
        title: 'Llega con datos claros',
        subtitle: 'Cómo aprovechar al máximo una consulta médica',
        paragraphs: [
          'Ninguna mujer debería pasar dos años escuchando que la caída es cosa de su cabeza. Llevar un registro escrito de tus últimas semanas cambia por completo la conversación.',
        ],
        keyPoints: [
          'Solicita chequeo de ferritina sérica (no solo hemoglobina), vitamina D, zinc y perfil tiroideo completo.',
          'Anota si hubo cambios recientes de medicación, descanso o ciclos en los últimos 4 meses.',
        ],
      },
    ],
  },
  {
    id: 'b5',
    title: 'Pregúntale a la Doctora Mariana',
    icon: 'message-circle',
    type: 'pdf',
    locked: false,
    description:
      'Respuestas directas a las dudas más frecuentes sobre compatibilidad con tintes, lactancia, piel sensible y frecuencia.',
    durationOrPages: '4 preguntas frecuentes · PDF',
    sections: [
      {
        title: '¿Puedo hacer el ritual si tengo el cabello teñido o con queratina?',
        paragraphs: [
          'Sí. El aceite se aplica directamente en la raíz y cuero cabelludo en cantidades pequeñas (4 a 6 gotas), por lo que no arrastra el color ni altera tratamientos de medios a puntas.',
        ],
      },
      {
        title: '¿Qué hago si mi cuero cabelludo es graso?',
        paragraphs: [
          'Usa la mitad de gotas esenciales de romero y prioriza la jojoba en la mezcla. La jojoba ayuda a regular la producción excesiva de sebo cuando se aplica dos noches por semana y se lava suavemente a la mañana siguiente.',
        ],
      },
      {
        title: '¿Puedo usarlo durante el embarazo o lactancia?',
        paragraphs: [
          'Para embarazo o lactancia, prepara la mezcla únicamente con los aceites portadores (sésamo, camelia o jojoba) omitiendo aceites esenciales concentrados, y consulta siempre con tu médico tratante.',
        ],
      },
    ],
  },
];

export const RITUAL_PHASES: RitualPhase[] = [
  {
    id: 'prep',
    step: 1,
    title: 'Calor y respiración',
    zone: 'Palmas y coronilla',
    durationSeconds: 120,
    instruction:
      'Calienta 5 gotas de aceite entre tus palmas. Inhala profundo y apoya las manos tibias sobre la coronilla antes de comenzar a contar.',
    breathingCue: 'Inhala 4s · Exhala 6s',
  },
  {
    id: 'neck',
    step: 2,
    title: 'Base de la nuca',
    zone: 'Detrás de las orejas y nuca',
    durationSeconds: 120,
    instruction:
      'Cuenta Ichi (presiona suave con las yemas), Ni (sostén en círculo pequeño), San (suelta lento) subiendo desde la nuca.',
    breathingCue: 'Ichi · Ni · San',
  },
  {
    id: 'temples',
    step: 3,
    title: 'Sienes y frente',
    zone: 'Contorno frontal y sienes',
    durationSeconds: 180,
    instruction:
      'Aplica gota a gota en la línea frontal. Presiona sin deslizar ni tensar el cabello; libera la tensión acumulada.',
    breathingCue: 'Presiona · Sostén · Suelta',
  },
  {
    id: 'crown',
    step: 4,
    title: 'Raya central y coronilla',
    zone: 'Zona superior',
    durationSeconds: 120,
    instruction:
      'Mueve el cuero cabelludo con las yemas de forma pausada recorriendo la raya central de adelante hacia atrás.',
    breathingCue: 'Ritmo constante',
  },
  {
    id: 'seal',
    step: 5,
    title: 'Cierre y descanso',
    zone: 'Peinado suave con dedos',
    durationSeconds: 60,
    instruction:
      'Peina suavemente con los dedos sin tirar. Deja el aceite reposar toda la noche para que trabaje por ti mientras duermes.',
    breathingCue: 'Quietud hasta dormir',
  },
];

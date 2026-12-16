import type { Messages } from './en';

export const es: Messages = {
  common: {
    localBeta: 'Beta local',
    workspace: 'Espacio de trabajo',
    save: 'Guardar',
    saving: 'Guardando…',
    skip: 'Omitir',
  },
  profile: {
    title: 'Perfil',
    eyebrow: 'Cuenta',
    description: 'Tu identidad local, niveles por lenguaje y progreso.',
    loading: 'Cargando tu perfil…',
    loadError: 'No se pudo cargar tu perfil.',
    retry: 'Reintentar',
    nameLabel: 'Nombre',
    nameRequired: 'El nombre es obligatorio.',
    emailLocal: 'Cuenta local',
    languageLabel: 'Idioma',
    skillsTitle: 'Nivel por lenguaje',
    skillsHint: 'Tu estimación por lenguaje. Opcional.',
    notDeclared: 'Sin declarar',
    avatarLabel: 'Foto de perfil',
    avatarHint: 'Opcional. Se queda en esta máquina.',
    statsTitle: 'Estadísticas',
    solved: 'Resueltos',
    submissions: 'Entregas',
    languagesUsed: 'Lenguajes',
    noSubmissionsYet:
      'Todavía no hay entregas. Resuelve un desafío para ver tu progreso aquí.',
    levelTitle: 'Nivel',
    expProgress: 'EXP para el siguiente nivel',
    onboardingTitle: 'Bienvenido a Syntaxia',
    onboardingText:
      'Esta es tu cuenta local. Elige un nombre para empezar; los niveles por lenguaje y la foto son opcionales.',
    finish: 'Empezar',
    levelNames: {
      VERY_EASY: 'Principiante',
      EASY: 'Novato',
      MEDIUM: 'Intermedio',
      ADVANCED: 'Avanzado',
      HARD: 'Experto',
      EXPERT: 'Profesional',
    },
  },
  galaxy: {
    title: 'Desafíos',
    eyebrow: 'Galaxia',
    description: 'Elige un universo y conquista sus planetas zona por zona.',
    loading: 'Cargando desafíos…',
    loadError: 'No se pudieron cargar los desafíos.',
    retry: 'Reintentar',
    searchPlaceholder: 'Buscar por título…',
    challengeLabel: 'Desafío',
    completed: 'Completado',
    locked: 'Bloqueado',
    lockedNotice:
      'Este desafío está bloqueado. Completa el desafío anterior para desbloquearlo. Run Code sigue disponible para explorar.',
    planetProgress: 'desafíos completados',
    noChallenges: 'Todavía no hay desafíos',
    notFoundTitle: 'Planeta no encontrado',
    notFoundText: 'Ese planeta todavía no está en esta galaxia.',
    backToGalaxy: 'Volver a desafíos',
    emptyZone: 'Todavía no hay desafíos en esta zona.',
  },
  landing: {
    navFeatures: 'Características',
    navHowItWorks: 'Cómo funciona',
    navGithub: 'GitHub',
    heroBadge: 'Beta local · Corre en tu máquina',
    heroTitleA: 'Practica código.',
    heroTitleB: 'Gana confianza.',
    heroSubtitle:
      'Syntaxia es una app local de práctica de código con un juez en línea real. Escribe una solución, ejecútala contra los tests públicos y entrégala a un sandbox seguro que califica cada caso.',
    heroPrimaryCta: 'Abrir el espacio de trabajo',
    heroSecondaryCta: 'Ver el código fuente',
    statLanguages: 'Lenguajes',
    statFeedback: 'Feedback',
    statFeedbackValue: 'Por test',
    statSandbox: 'Sandbox',
    statSandboxValue: 'Aislado',
    featuresEyebrow: 'Características',
    featuresTitle: 'Todo lo que necesitas para crecer como developer',
    featuresSubtitle:
      'Un juez que se comporta como el real, feedback accionable y un flujo que te mantiene avanzando.',
    features: [
      {
        title: 'Ejecución en sandbox',
        description:
          'Cada solución corre en un contenedor Docker desechable, sin red y con CPU, memoria y salida limitadas.',
      },
      {
        title: 'Ejecuta antes de entregar',
        description:
          'Prueba tu código contra los tests públicos, recibe feedback por test y mantén tu historial limpio.',
      },
      {
        title: 'Progreso visible',
        description:
          'Las entregas se califican caso por caso, así siempre sabes qué pasó, qué falló y cuánto tardó.',
      },
      {
        title: '100% local',
        description:
          'Un solo comando en tu máquina: tu base de datos, tus entregas, sin cuenta y nada sale de tu computadora.',
      },
    ],
    stepsEyebrow: 'Cómo funciona',
    stepsTitle: 'De la idea al aceptado en tres pasos',
    stepsSubtitle:
      'Un solo comando levanta todo en local. Abre un desafío, escribe código y deja que el juez haga el resto.',
    steps: [
      {
        title: 'Elige un desafío',
        description:
          'Explora desafíos por lenguaje y nivel, desde calentamientos hasta clásicos de entrevista.',
      },
      {
        title: 'Escribe y ejecuta',
        description:
          'Edita tu solución, ejecútala contra los tests públicos e itera hasta que el feedback esté en verde.',
      },
      {
        title: 'Entrega para calificar',
        description:
          'Envía la versión final al juez y recibe un reporte detallado de cada test, incluidos los ocultos.',
      },
    ],
    footer: 'Syntaxia — YonaZakkart',
    languageLabel: 'Idioma',
  },
};

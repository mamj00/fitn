function baseExercise(config) {
  return {
    priority: "base",
    defaultEnabled: true,
    ...config
  };
}

function optionalExercise(config) {
  return {
    priority: "optional",
    defaultEnabled: false,
    ...config
  };
}

export const plans = {
  mujer: {
    slug: "mujer",
    name: "Mujer",
    subtitle: "24 anos - perfil guiado para perdida de grasa",
    goal: "Perder grasa, mejorar el cardio y ganar fuerza con mucho foco en pierna, gluteo y espalda.",
    summary:
      "Rutina mobile-first con una base potente de gluteo, pierna y torso, y extras que puedes activar si tu gym tiene las maquinas.",
    cardio: "Empieza cada sesion con 20-30 min de cinta, bici o eliptica a ritmo suave.",
    onboardingTip:
      "Prioriza maquinas de pierna, gluteo y espalda. Los accesorios van como extra si te sientes con energia o el gym los tiene.",
    days: {
      dia1: [
        baseExercise({
          id: "m_prensa",
          name: "Prensa de piernas",
          category: "Pierna",
          sets: 3,
          reps: "10-12",
          startWeightKg: 25,
          microStepKg: 5,
          machine: "Prensa inclinada u horizontal.",
          instructions: "Espalda pegada, baja con control y sube sin bloquear rodillas.",
          onboardingNote: "Basica para fuerza general y gasto energetico."
        }),
        baseExercise({
          id: "m_legcurl",
          name: "Curl femoral sentado",
          category: "Pierna",
          sets: 3,
          reps: "12-15",
          startWeightKg: 10,
          microStepKg: 2.5,
          machine: "Maquina de femoral sentado o tumbado.",
          instructions: "Flexiona con control y manten la cadera estable.",
          onboardingNote: "Equilibra el trabajo de pierna y protege la rodilla."
        }),
        baseExercise({
          id: "m_legext",
          name: "Extension de cuadriceps",
          category: "Pierna",
          sets: 2,
          reps: "12-15",
          startWeightKg: 7.5,
          microStepKg: 2.5,
          machine: "Maquina con rodillo frontal en tibias.",
          instructions: "Sube sin impulso y baja en dos segundos.",
          onboardingNote: "Da trabajo directo a cuadriceps sin complicar la tecnica."
        }),
        baseExercise({
          id: "m_glutekick",
          name: "Patada de gluteo",
          category: "Gluteo",
          sets: 3,
          reps: "12-15",
          startWeightKg: 10,
          microStepKg: 2.5,
          machine: "Glute kickback o palanca de gluteo.",
          instructions: "Empuja atras sin arquear la zona lumbar.",
          onboardingNote: "Muy util para gluteo y estabilidad de cadera."
        }),
        baseExercise({
          id: "m_jalon",
          name: "Jalon al pecho",
          category: "Espalda",
          sets: 3,
          reps: "10-12",
          startWeightKg: 12.5,
          microStepKg: 2.5,
          machine: "Polea alta con barra.",
          instructions: "Lleva la barra al pecho alto y manten hombros abajo.",
          onboardingNote: "Espalda fuerte para postura y para compensar tanto trabajo de pierna."
        }),
        baseExercise({
          id: "m_remo",
          name: "Remo sentado",
          category: "Espalda",
          sets: 2,
          reps: "10-12",
          startWeightKg: 12.5,
          microStepKg: 2.5,
          machine: "Remo con apoyo o polea baja.",
          instructions: "Tira al pecho bajo sin balancearte.",
          onboardingNote: "Completa el tiron horizontal y mejora la postura."
        }),
        baseExercise({
          id: "m_presspecho",
          name: "Press de pecho en maquina",
          category: "Pecho",
          sets: 2,
          reps: "10-12",
          startWeightKg: 7.5,
          microStepKg: 2.5,
          machine: "Chest press sentado.",
          instructions: "Empuja sin encoger hombros y vuelve lento.",
          onboardingNote: "Empuje simple y seguro para tren superior."
        }),
        baseExercise({
          id: "m_abs",
          name: "Crunch en maquina",
          category: "Core",
          sets: 2,
          reps: "12-15",
          startWeightKg: 5,
          microStepKg: 2.5,
          machine: "Abdominal sentado.",
          instructions: "Recorrido corto y abdomen duro.",
          onboardingNote: "Buena base de core para todo el entrenamiento."
        }),
        optionalExercise({
          id: "m_hipthrust",
          name: "Hip thrust en maquina",
          category: "Gluteo",
          sets: 3,
          reps: "10-12",
          startWeightKg: 20,
          microStepKg: 5,
          machine: "Glute drive o hip thrust guiado.",
          instructions: "Empuja con talones y termina en linea recta.",
          onboardingNote: "Extra top para gluteo si tu gym tiene una maquina buena."
        }),
        optionalExercise({
          id: "m_abductores",
          name: "Abductores",
          category: "Gluteo",
          sets: 2,
          reps: "15-20",
          startWeightKg: 15,
          microStepKg: 5,
          machine: "Maquina sentado para abrir piernas.",
          instructions: "Abre con control y sin golpear al cerrar.",
          onboardingNote: "Muy habitual en perfil mujer por gluteo medio y estabilidad."
        }),
        optionalExercise({
          id: "m_aductores",
          name: "Aductores",
          category: "Pierna",
          sets: 2,
          reps: "15-20",
          startWeightKg: 15,
          microStepKg: 5,
          machine: "Maquina sentado para cerrar piernas.",
          instructions: "Aprieta y vuelve lento.",
          onboardingNote: "Complementa la pierna y da estabilidad a cadera."
        }),
        optionalExercise({
          id: "m_gemelos",
          name: "Gemelos en maquina",
          category: "Pierna",
          sets: 2,
          reps: "15-20",
          startWeightKg: 15,
          microStepKg: 5,
          machine: "Elevacion de talones sentado o de pie.",
          instructions: "Sube fuerte y pausa un segundo arriba.",
          onboardingNote: "Extra util si quieres una pierna mas completa."
        })
      ],
      dia2: [
        baseExercise({
          id: "m2_prensa",
          name: "Prensa de piernas",
          category: "Pierna",
          sets: 3,
          reps: "10-12",
          startWeightKg: 25,
          microStepKg: 5,
          machine: "Prensa inclinada u horizontal.",
          instructions: "Misma tecnica del dia 1 y cero rebotes.",
          onboardingNote: "Repite patron base para progresar sin complicarte."
        }),
        baseExercise({
          id: "m2_hipthrust",
          name: "Hip thrust en maquina",
          category: "Gluteo",
          sets: 3,
          reps: "10-12",
          startWeightKg: 20,
          microStepKg: 5,
          machine: "Glute drive o hip thrust guiado.",
          instructions: "Sube fuerte con gluteo y manten abdomen activo.",
          onboardingNote: "Dia 2 con mucho foco en gluteo y cadera."
        }),
        baseExercise({
          id: "m2_jalon",
          name: "Jalon neutro",
          category: "Espalda",
          sets: 3,
          reps: "10-12",
          startWeightKg: 12.5,
          microStepKg: 2.5,
          machine: "Polea alta con agarre neutro.",
          instructions: "Codos hacia abajo y pecho arriba.",
          onboardingNote: "Varia el angulo del tiron sin complicar la tecnica."
        }),
        baseExercise({
          id: "m2_remo",
          name: "Remo con pecho apoyado",
          category: "Espalda",
          sets: 2,
          reps: "10-12",
          startWeightKg: 12.5,
          microStepKg: 2.5,
          machine: "Remo sentado con apoyo.",
          instructions: "Tira limpio y pausa un segundo al final.",
          onboardingNote: "Torso estable y espalda media fuerte."
        }),
        baseExercise({
          id: "m2_hombro",
          name: "Press de hombros en maquina",
          category: "Hombro",
          sets: 2,
          reps: "10-12",
          startWeightKg: 5,
          microStepKg: 2.5,
          machine: "Shoulder press sentado.",
          instructions: "Empuja sin arquear la espalda.",
          onboardingNote: "Empuje vertical seguro para hombro."
        }),
        baseExercise({
          id: "m2_pecho",
          name: "Pec deck",
          category: "Pecho",
          sets: 2,
          reps: "12-15",
          startWeightKg: 7.5,
          microStepKg: 2.5,
          machine: "Maquina de aperturas.",
          instructions: "Cierra con control y vuelve lento.",
          onboardingNote: "Mas suave que el press y buena opcion si hay molestia."
        }),
        baseExercise({
          id: "m2_abductores",
          name: "Abductores",
          category: "Gluteo",
          sets: 2,
          reps: "15-20",
          startWeightKg: 15,
          microStepKg: 5,
          machine: "Maquina sentado para abrir piernas.",
          instructions: "Abre con control y vuelve muy lento.",
          onboardingNote: "Muy buena para rematar gluteo medio."
        }),
        baseExercise({
          id: "m2_abs",
          name: "Crunch en maquina",
          category: "Core",
          sets: 2,
          reps: "12-15",
          startWeightKg: 5,
          microStepKg: 2.5,
          machine: "Abdominal sentado.",
          instructions: "Cierra costillas y no tires del cuello.",
          onboardingNote: "Core al final para cerrar la sesion."
        }),
        optionalExercise({
          id: "m2_legcurl",
          name: "Curl femoral",
          category: "Pierna",
          sets: 2,
          reps: "12-15",
          startWeightKg: 10,
          microStepKg: 2.5,
          machine: "Femoral sentado o tumbado.",
          instructions: "Recorrido limpio y cadera estable.",
          onboardingNote: "Extra si quieres mas femoral ese dia."
        }),
        optionalExercise({
          id: "m2_biceps",
          name: "Curl de biceps en maquina",
          category: "Brazo",
          sets: 2,
          reps: "12-15",
          startWeightKg: 5,
          microStepKg: 2.5,
          machine: "Biceps curl guiado.",
          instructions: "Sube sin balanceo y baja lento.",
          onboardingNote: "Complemento simple si quieres mas trabajo de brazo."
        }),
        optionalExercise({
          id: "m2_triceps",
          name: "Extension de triceps",
          category: "Brazo",
          sets: 2,
          reps: "12-15",
          startWeightKg: 7.5,
          microStepKg: 2.5,
          machine: "Fondos asistidos o triceps press.",
          instructions: "Empuja con control y sin encoger hombros.",
          onboardingNote: "Extra de brazo si la sesion se queda corta arriba."
        }),
        optionalExercise({
          id: "m2_lumbar",
          name: "Extension lumbar",
          category: "Core",
          sets: 2,
          reps: "12-15",
          startWeightKg: 5,
          microStepKg: 2.5,
          machine: "Back extension guiado.",
          instructions: "Recorrido corto y controlado.",
          onboardingNote: "Solo si la maquina es comoda y no molesta."
        })
      ]
    }
  },
  hombre: {
    slug: "hombre",
    name: "Hombre",
    subtitle: "25 anos - perfil guiado para fuerza general",
    goal: "Perder grasa y mejorar fuerza general con una base fuerte de empuje, tiron y pierna.",
    summary:
      "Rutina con mas trabajo de torso y pierna, mas varios extras de brazos y pecho para activar segun el material del gym.",
    cardio: "Empieza cada sesion con 20-30 min de bici, remo suave o cinta con inclinacion ligera.",
    onboardingTip:
      "Prioriza empujes, tirones y pierna. Los brazos y aislamientos van como extras si el gym tiene la maquina o si te sobra energia.",
    days: {
      dia1: [
        baseExercise({
          id: "h_prensa",
          name: "Prensa de piernas",
          category: "Pierna",
          sets: 3,
          reps: "10-12",
          startWeightKg: 40,
          microStepKg: 5,
          machine: "Prensa inclinada u horizontal.",
          instructions: "Baja hasta donde mantengas pelvis estable y sube continuo.",
          onboardingNote: "Base de fuerza de pierna sin complicar la tecnica."
        }),
        baseExercise({
          id: "h_legcurl",
          name: "Curl femoral sentado",
          category: "Pierna",
          sets: 3,
          reps: "12-15",
          startWeightKg: 15,
          microStepKg: 2.5,
          machine: "Femoral sentado o tumbado.",
          instructions: "Flexiona con control y evita despegar la cadera.",
          onboardingNote: "Posterior de pierna para equilibrar la prensa."
        }),
        baseExercise({
          id: "h_legext",
          name: "Extension de cuadriceps",
          category: "Pierna",
          sets: 2,
          reps: "12-15",
          startWeightKg: 10,
          microStepKg: 2.5,
          machine: "Maquina de extension de rodilla.",
          instructions: "Sube controlado y baja lento.",
          onboardingNote: "Trabajo directo y simple de cuadriceps."
        }),
        baseExercise({
          id: "h_jalon",
          name: "Jalon al pecho",
          category: "Espalda",
          sets: 3,
          reps: "10-12",
          startWeightKg: 17.5,
          microStepKg: 2.5,
          machine: "Polea alta con barra.",
          instructions: "Pecho arriba y barra al pecho alto.",
          onboardingNote: "Basico de tiron vertical para espalda."
        }),
        baseExercise({
          id: "h_remo",
          name: "Remo sentado",
          category: "Espalda",
          sets: 3,
          reps: "10-12",
          startWeightKg: 17.5,
          microStepKg: 2.5,
          machine: "Remo guiado o polea baja.",
          instructions: "Tira sin balanceo y pausa un segundo al final.",
          onboardingNote: "Compensa el pecho y mejora la postura."
        }),
        baseExercise({
          id: "h_presspecho",
          name: "Press de pecho en maquina",
          category: "Pecho",
          sets: 3,
          reps: "10-12",
          startWeightKg: 12.5,
          microStepKg: 2.5,
          machine: "Chest press sentado.",
          instructions: "Empuja con hombros bajos y vuelve lento.",
          onboardingNote: "Empuje principal del dia."
        }),
        baseExercise({
          id: "h_hombro",
          name: "Press de hombros",
          category: "Hombro",
          sets: 2,
          reps: "10-12",
          startWeightKg: 7.5,
          microStepKg: 2.5,
          machine: "Shoulder press sentado.",
          instructions: "Sube sin arquear la espalda.",
          onboardingNote: "Da fuerza general al hombro con tecnica simple."
        }),
        baseExercise({
          id: "h_triceps",
          name: "Extension de triceps",
          category: "Brazo",
          sets: 2,
          reps: "12-15",
          startWeightKg: 10,
          microStepKg: 2.5,
          machine: "Triceps press o fondos asistidos.",
          instructions: "Empuja sin despegar hombros del respaldo.",
          onboardingNote: "Extra base para completar el empuje."
        }),
        baseExercise({
          id: "h_abs",
          name: "Crunch en maquina",
          category: "Core",
          sets: 2,
          reps: "12-15",
          startWeightKg: 7.5,
          microStepKg: 2.5,
          machine: "Abdominal sentado.",
          instructions: "Recorrido corto y abdomen duro.",
          onboardingNote: "Core simple al final de la sesion."
        }),
        optionalExercise({
          id: "h_biceps",
          name: "Curl de biceps en maquina",
          category: "Brazo",
          sets: 2,
          reps: "12-15",
          startWeightKg: 7.5,
          microStepKg: 2.5,
          machine: "Biceps curl guiado.",
          instructions: "Sube limpio y baja mas lento.",
          onboardingNote: "Activalo si quieres mas brazo sin complicarte."
        }),
        optionalExercise({
          id: "h_gemelos",
          name: "Gemelos en maquina",
          category: "Pierna",
          sets: 2,
          reps: "15-20",
          startWeightKg: 20,
          microStepKg: 5,
          machine: "Elevacion de gemelos sentado o de pie.",
          instructions: "Pausa arriba y recorrido completo.",
          onboardingNote: "Pierna mas completa si tienes la maquina libre."
        }),
        optionalExercise({
          id: "h_pecdeck",
          name: "Pec deck",
          category: "Pecho",
          sets: 2,
          reps: "12-15",
          startWeightKg: 12.5,
          microStepKg: 2.5,
          machine: "Maquina de aperturas.",
          instructions: "Cierra con control y abre lento.",
          onboardingNote: "Extra de pecho si quieres mas volumen."
        }),
        optionalExercise({
          id: "h_pullover",
          name: "Pullover en maquina",
          category: "Espalda",
          sets: 2,
          reps: "12-15",
          startWeightKg: 15,
          microStepKg: 2.5,
          machine: "Pullover guiado.",
          instructions: "Recorrido largo y controlado.",
          onboardingNote: "Muy buen extra para dorsal si la maquina existe."
        })
      ],
      dia2: [
        baseExercise({
          id: "h2_hack",
          name: "Hack squat o squat press",
          category: "Pierna",
          sets: 3,
          reps: "10-12",
          startWeightKg: 35,
          microStepKg: 5,
          machine: "Hack squat o variante guiada de sentadilla.",
          instructions: "Baja controlado y sin despegar la espalda.",
          onboardingNote: "Patron de pierna distinto para no repetir siempre la misma prensa."
        }),
        baseExercise({
          id: "h2_jalon",
          name: "Jalon con agarre neutro",
          category: "Espalda",
          sets: 3,
          reps: "10-12",
          startWeightKg: 17.5,
          microStepKg: 2.5,
          machine: "Polea alta con agarre neutro.",
          instructions: "Lleva codos abajo y pecho arriba.",
          onboardingNote: "Otro angulo de tiron vertical para espalda."
        }),
        baseExercise({
          id: "h2_remo",
          name: "Remo con pecho apoyado",
          category: "Espalda",
          sets: 3,
          reps: "10-12",
          startWeightKg: 17.5,
          microStepKg: 2.5,
          machine: "Remo con apoyo frontal.",
          instructions: "Pausa breve al final y cero balanceo.",
          onboardingNote: "Muy estable para apretar espalda media."
        }),
        baseExercise({
          id: "h2_pressinclinado",
          name: "Press inclinado en maquina",
          category: "Pecho",
          sets: 3,
          reps: "10-12",
          startWeightKg: 12.5,
          microStepKg: 2.5,
          machine: "Incline chest press.",
          instructions: "Empuja con control y hombros abajo.",
          onboardingNote: "Empuje distinto para pecho superior y hombro anterior."
        }),
        baseExercise({
          id: "h2_lateral",
          name: "Elevacion lateral guiada",
          category: "Hombro",
          sets: 2,
          reps: "12-15",
          startWeightKg: 5,
          microStepKg: 2.5,
          machine: "Lateral raise machine.",
          instructions: "Sube hasta hombro y baja lento.",
          onboardingNote: "Muy buena para hombro si la tecnica libre cuesta."
        }),
        baseExercise({
          id: "h2_biceps",
          name: "Curl de biceps en maquina",
          category: "Brazo",
          sets: 2,
          reps: "12-15",
          startWeightKg: 7.5,
          microStepKg: 2.5,
          machine: "Biceps curl guiado.",
          instructions: "Sube sin mover el tronco.",
          onboardingNote: "Dia 2 con brazo mas directo."
        }),
        baseExercise({
          id: "h2_triceps",
          name: "Extension de triceps",
          category: "Brazo",
          sets: 2,
          reps: "12-15",
          startWeightKg: 10,
          microStepKg: 2.5,
          machine: "Triceps press o fondos asistidos.",
          instructions: "Extiende completo y vuelve lento.",
          onboardingNote: "Empareja el trabajo de biceps y triceps."
        }),
        baseExercise({
          id: "h2_abs",
          name: "Crunch en maquina",
          category: "Core",
          sets: 2,
          reps: "12-15",
          startWeightKg: 7.5,
          microStepKg: 2.5,
          machine: "Abdominal sentado.",
          instructions: "Aprieta abdomen y evita tirar del cuello.",
          onboardingNote: "Cierre simple y rapido de la sesion."
        }),
        optionalExercise({
          id: "h2_prensa",
          name: "Prensa de piernas",
          category: "Pierna",
          sets: 2,
          reps: "12-15",
          startWeightKg: 35,
          microStepKg: 5,
          machine: "Prensa inclinada u horizontal.",
          instructions: "Sube continuo y sin bloqueo agresivo.",
          onboardingNote: "Extra si quieres mas volumen de pierna ese dia."
        }),
        optionalExercise({
          id: "h2_pecdeck",
          name: "Pec deck",
          category: "Pecho",
          sets: 2,
          reps: "12-15",
          startWeightKg: 12.5,
          microStepKg: 2.5,
          machine: "Maquina de aperturas.",
          instructions: "Cierra con control y vuelve lento.",
          onboardingNote: "Complemento de pecho si no te basta el press inclinado."
        }),
        optionalExercise({
          id: "h2_lumbar",
          name: "Extension lumbar",
          category: "Core",
          sets: 2,
          reps: "12-15",
          startWeightKg: 7.5,
          microStepKg: 2.5,
          machine: "Back extension guiado.",
          instructions: "Recorrido corto y controlado.",
          onboardingNote: "Solo si la maquina te resulta comoda."
        }),
        optionalExercise({
          id: "h2_gemelos",
          name: "Gemelos en maquina",
          category: "Pierna",
          sets: 2,
          reps: "15-20",
          startWeightKg: 20,
          microStepKg: 5,
          machine: "Elevacion de gemelos sentado o de pie.",
          instructions: "Pausa arriba y vuelve lento.",
          onboardingNote: "Extra para cerrar pierna si te apetece."
        })
      ]
    }
  }
};


export const plans = {
  mujer: {
    slug: "mujer",
    name: "Mujer",
    subtitle: "24 años · 165 cm · inicio guiado",
    goal: "Perder grasa, mejorar el cardio y ganar fuerza básica con máquinas.",
    summary: "La idea es empezar suave, repetir sin miedo y construir constancia desde el móvil.",
    cardio: "Empieza cada sesión con 20-30 min de cardio suave en cinta, bici o elíptica.",
    days: {
      dia1: [
        {
          id: "m_prensa",
          name: "Prensa de piernas",
          category: "Pierna",
          sets: 3,
          reps: "10-12",
          startWeightKg: 25,
          microStepKg: 5,
          machine: "Prensa inclinada u horizontal con respaldo y plataforma amplia.",
          instructions: "Espalda pegada, pies al ancho de caderas, baja con control y sube sin bloquear rodillas."
        },
        {
          id: "m_legcurl",
          name: "Leg curl",
          category: "Pierna",
          sets: 2,
          reps: "12-15",
          startWeightKg: 10,
          microStepKg: 2.5,
          machine: "Máquina de femoral sentado o tumbado con rodillo detrás de los tobillos.",
          instructions: "Flexiona las rodillas sin impulso, cadera fija y bajada controlada."
        },
        {
          id: "m_legext",
          name: "Leg extension",
          category: "Pierna",
          sets: 2,
          reps: "12-15",
          startWeightKg: 7.5,
          microStepKg: 2.5,
          machine: "Máquina sentado con rodillo delante de las tibias.",
          instructions: "Extiende sin golpear arriba y baja en dos segundos."
        },
        {
          id: "m_jalon",
          name: "Jalón al pecho",
          category: "Espalda",
          sets: 3,
          reps: "10-12",
          startWeightKg: 12.5,
          microStepKg: 2.5,
          machine: "Polea alta con barra y sujeción para muslos.",
          instructions: "Lleva la barra al pecho alto, hombros abajo y torso casi vertical."
        },
        {
          id: "m_presspecho",
          name: "Press de pecho en máquina",
          category: "Pecho",
          sets: 2,
          reps: "10-12",
          startWeightKg: 7.5,
          microStepKg: 2.5,
          machine: "Máquina de empuje sentado con dos agarres al frente.",
          instructions: "Empuja sin encoger hombros y vuelve lento hasta un estiramiento cómodo."
        },
        {
          id: "m_remo",
          name: "Remo en máquina",
          category: "Espalda",
          sets: 2,
          reps: "10-12",
          startWeightKg: 12.5,
          microStepKg: 2.5,
          machine: "Remo sentado en máquina o polea baja.",
          instructions: "Tira hacia la zona baja del pecho, pecho abierto y sin balancearte."
        },
        {
          id: "m_gluteo",
          name: "Máquina de glúteo",
          category: "Glúteo",
          sets: 2,
          reps: "12-15 por pierna",
          startWeightKg: 10,
          microStepKg: 2.5,
          machine: "Máquina de patada o palanca para empujar atrás.",
          instructions: "Empuja atrás con recorrido controlado sin arquear la zona lumbar."
        },
        {
          id: "m_abs",
          name: "Abdominal en máquina",
          category: "Core",
          sets: 2,
          reps: "12-15",
          startWeightKg: 5,
          microStepKg: 2.5,
          machine: "Máquina de flexión de tronco sentado.",
          instructions: "Recorrido corto, abdomen fuerte y sin tirar del cuello."
        }
      ],
      dia2: [
        {
          id: "m2_prensa",
          name: "Prensa de piernas",
          category: "Pierna",
          sets: 3,
          reps: "10-12",
          startWeightKg: 25,
          microStepKg: 5,
          machine: "Prensa inclinada u horizontal.",
          instructions: "Misma técnica del día 1. Si hubo molestia, reduce rango y peso."
        },
        {
          id: "m2_legcurl",
          name: "Leg curl",
          category: "Pierna",
          sets: 2,
          reps: "12-15",
          startWeightKg: 10,
          microStepKg: 2.5,
          machine: "Máquina de femoral.",
          instructions: "Prioriza el control y evita acelerar en la subida."
        },
        {
          id: "m2_jalon",
          name: "Jalón al pecho",
          category: "Espalda",
          sets: 3,
          reps: "10-12",
          startWeightKg: 12.5,
          microStepKg: 2.5,
          machine: "Polea alta con barra.",
          instructions: "Codos hacia abajo, no tires solo con bíceps."
        },
        {
          id: "m2_remo",
          name: "Remo en máquina",
          category: "Espalda",
          sets: 2,
          reps: "10-12",
          startWeightKg: 12.5,
          microStepKg: 2.5,
          machine: "Remo sentado con apoyo o polea.",
          instructions: "Busca un segundo de pausa al final del recorrido."
        },
        {
          id: "m2_hombro",
          name: "Press de hombros en máquina",
          category: "Hombro",
          sets: 2,
          reps: "10-12",
          startWeightKg: 5,
          microStepKg: 2.5,
          machine: "Máquina sentado con agarres a la altura de hombros.",
          instructions: "Empuja hacia arriba con abdomen firme, sin hiperextender la espalda."
        },
        {
          id: "m2_pecho",
          name: "Pec deck o press de pecho",
          category: "Pecho",
          sets: 2,
          reps: "12-15",
          startWeightKg: 7.5,
          microStepKg: 2.5,
          machine: "Máquina mariposa o press.",
          instructions: "Cierra brazos o empuja sin rebotes y con respiración fluida."
        },
        {
          id: "m2_abd",
          name: "Abductores",
          category: "Pierna",
          sets: 2,
          reps: "15",
          startWeightKg: 15,
          microStepKg: 5,
          machine: "Máquina sentado para abrir piernas contra resistencia.",
          instructions: "Abre con control y vuelve lento evitando golpear al cerrar."
        },
        {
          id: "m2_abs",
          name: "Abdominal en máquina",
          category: "Core",
          sets: 2,
          reps: "12-15",
          startWeightKg: 5,
          microStepKg: 2.5,
          machine: "Máquina de abdomen.",
          instructions: "Concéntrate en contraer el abdomen y no en mover mucho el tronco."
        }
      ]
    }
  },
  hombre: {
    slug: "hombre",
    name: "Hombre",
    subtitle: "25 años · 175 cm · inicio guiado",
    goal: "Perder grasa y mejorar la fuerza general con una rutina simple y repetible.",
    summary: "La prioridad es aprender técnica, crear hábito y progresar sin pasarse de peso.",
    cardio: "Empieza cada sesión con 20-30 min de bici, remo suave o cinta con inclinación ligera.",
    days: {
      dia1: [
        {
          id: "h_prensa",
          name: "Prensa de piernas",
          category: "Pierna",
          sets: 3,
          reps: "10-12",
          startWeightKg: 40,
          microStepKg: 5,
          machine: "Prensa inclinada u horizontal con plataforma amplia.",
          instructions: "Baja hasta donde mantengas pelvis estable y empuja de forma continua."
        },
        {
          id: "h_legcurl",
          name: "Leg curl",
          category: "Pierna",
          sets: 2,
          reps: "12-15",
          startWeightKg: 15,
          microStepKg: 2.5,
          machine: "Máquina de femoral con rodillo tras los tobillos.",
          instructions: "Flexiona con control y evita despegar la cadera del respaldo."
        },
        {
          id: "h_legext",
          name: "Leg extension",
          category: "Pierna",
          sets: 2,
          reps: "12-15",
          startWeightKg: 10,
          microStepKg: 2.5,
          machine: "Máquina sentado con rodillo frontal.",
          instructions: "Sube controlado y baja más lento que la subida."
        },
        {
          id: "h_jalon",
          name: "Jalón al pecho",
          category: "Espalda",
          sets: 3,
          reps: "10-12",
          startWeightKg: 17.5,
          microStepKg: 2.5,
          machine: "Polea alta con barra larga.",
          instructions: "Mantén el pecho arriba y tira al pecho alto, nunca detrás de la nuca."
        },
        {
          id: "h_presspecho",
          name: "Press de pecho en máquina",
          category: "Pecho",
          sets: 2,
          reps: "10-12",
          startWeightKg: 12.5,
          microStepKg: 2.5,
          machine: "Máquina de press sentado.",
          instructions: "Empuja al frente con antebrazos estables y hombros bajos."
        },
        {
          id: "h_remo",
          name: "Remo en máquina",
          category: "Espalda",
          sets: 2,
          reps: "10-12",
          startWeightKg: 17.5,
          microStepKg: 2.5,
          machine: "Máquina de remo sentado.",
          instructions: "Lleva los codos atrás con una pausa breve al final."
        },
        {
          id: "h_hombro",
          name: "Press de hombros en máquina",
          category: "Hombro",
          sets: 2,
          reps: "10-12",
          startWeightKg: 7.5,
          microStepKg: 2.5,
          machine: "Máquina de hombro sentado.",
          instructions: "Sube sin arquear la espalda; si molesta, reduce rango."
        },
        {
          id: "h_abs",
          name: "Abdominal en máquina",
          category: "Core",
          sets: 2,
          reps: "12-15",
          startWeightKg: 7.5,
          microStepKg: 2.5,
          machine: "Máquina de abdomen sentado.",
          instructions: "Aprieta el abdomen y usa un recorrido corto."
        }
      ],
      dia2: [
        {
          id: "h2_prensa",
          name: "Prensa de piernas",
          category: "Pierna",
          sets: 3,
          reps: "10-12",
          startWeightKg: 40,
          microStepKg: 5,
          machine: "Prensa inclinada u horizontal.",
          instructions: "Mantén los pies estables y evita rebotar abajo."
        },
        {
          id: "h2_legcurl",
          name: "Leg curl",
          category: "Pierna",
          sets: 2,
          reps: "12-15",
          startWeightKg: 15,
          microStepKg: 2.5,
          machine: "Máquina de femoral.",
          instructions: "Mismo criterio del día 1: control total."
        },
        {
          id: "h2_jalon",
          name: "Jalón al pecho",
          category: "Espalda",
          sets: 3,
          reps: "10-12",
          startWeightKg: 17.5,
          microStepKg: 2.5,
          machine: "Polea alta con barra.",
          instructions: "Tira con la espalda, no con balanceo del torso."
        },
        {
          id: "h2_remo",
          name: "Remo en máquina",
          category: "Espalda",
          sets: 2,
          reps: "10-12",
          startWeightKg: 17.5,
          microStepKg: 2.5,
          machine: "Remo sentado con agarres.",
          instructions: "Busca un movimiento limpio y una pausa breve al final."
        },
        {
          id: "h2_pecho",
          name: "Pec deck o press de pecho",
          category: "Pecho",
          sets: 2,
          reps: "12-15",
          startWeightKg: 12.5,
          microStepKg: 2.5,
          machine: "Máquina mariposa o press.",
          instructions: "Controla la vuelta y evita cerrar demasiado si molesta el hombro."
        },
        {
          id: "h2_hombro",
          name: "Press de hombros en máquina",
          category: "Hombro",
          sets: 2,
          reps: "10-12",
          startWeightKg: 7.5,
          microStepKg: 2.5,
          machine: "Máquina de hombro sentado.",
          instructions: "Empuja vertical sin perder la postura."
        },
        {
          id: "h2_add",
          name: "Aductores o abductores",
          category: "Pierna",
          sets: 2,
          reps: "15",
          startWeightKg: 20,
          microStepKg: 5,
          machine: "Máquina sentado para abrir o cerrar piernas.",
          instructions: "Mueve con control, sin usar impulso."
        },
        {
          id: "h2_abs",
          name: "Abdominal en máquina",
          category: "Core",
          sets: 2,
          reps: "12-15",
          startWeightKg: 7.5,
          microStepKg: 2.5,
          machine: "Máquina de abdomen.",
          instructions: "Respira soltando aire al contraer."
        }
      ]
    }
  }
};

import React, { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Activity, ArrowUpRight, BarChart3, CalendarDays, Database, Dumbbell, HeartPulse, Info, RefreshCw, Save, ShieldCheck, Sparkles, Target, TrendingUp, User, Waves } from 'lucide-react';

/**
 * Demo UI for a production-style Next.js + PostgreSQL fitness tracker.
 * In this canvas we only have one file, so this preview includes:
 * - polished frontend
 * - progression logic
 * - exercise catalog with conservative starter loads
 * - DB schema + API architecture shown inside the app
 *
 * Real project structure suggested:
 * app/page.tsx
 * app/api/sessions/route.ts
 * app/api/recommendation/route.ts
 * lib/db.ts
 * lib/progression.ts
 * prisma/schema.prisma
 */

const STORAGE_KEY = 'pro-fitness-next-postgres-demo-v2';

const DB_SCHEMA = `-- PostgreSQL schema (reference)
create table athletes (
  id uuid primary key,
  slug text unique not null,
  display_name text not null,
  sex text not null,
  age int not null,
  height_cm int not null,
  weight_kg numeric(5,1) not null,
  goal text not null,
  created_at timestamptz default now()
);

create table exercises (
  id text primary key,
  athlete_slug text not null references athletes(slug),
  training_day text not null,
  name text not null,
  machine text not null,
  instructions text not null,
  category text not null,
  target_reps_min int not null,
  target_reps_max int not null,
  target_sets int not null,
  start_weight_kg numeric(5,1),
  micro_step_kg numeric(4,1) not null,
  is_active boolean default true
);

create table sessions (
  id uuid primary key,
  athlete_slug text not null references athletes(slug),
  training_day text not null,
  performed_on date not null,
  cardio_minutes int default 0,
  energy_score int,
  notes text,
  created_at timestamptz default now()
);

create table session_sets (
  id uuid primary key,
  session_id uuid not null references sessions(id) on delete cascade,
  exercise_id text not null references exercises(id),
  set_number int not null,
  reps int not null,
  load_kg numeric(5,1),
  rir int,
  completed boolean default false
);`;

const API_SKETCH = `// Next.js App Router sketch
// GET /api/dashboard?athlete=pareja
// POST /api/sessions
// POST /api/recommendation
// GET /api/history?athlete=hombre&exercise=h_prensa
// In production: use Prisma or pg + zod validation + auth`;

const plans = {
  pareja: {
    slug: 'pareja',
    name: 'Pareja',
    subtitle: 'Mujer · 24 años · 165 cm · 100 kg',
    goal: 'Pérdida de grasa, mejora cardiovascular y fuerza básica con máquinas',
    summary: 'Inicio conservador para priorizar adherencia, técnica y tolerancia articular.',
    cardio: '20–30 min al final en bici, elíptica o cinta andando a ritmo cómodo.',
    days: {
      dia1: [
        { id: 'p_prensa', name: 'Prensa de piernas', category: 'Pierna', sets: 3, reps: '10–12', startWeightKg: 25, microStepKg: 5, machine: 'Prensa inclinada u horizontal con respaldo y plataforma amplia.', instructions: 'Espalda pegada, pies al ancho de caderas, baja con control y sube sin bloquear rodillas.' },
        { id: 'p_legcurl', name: 'Leg curl', category: 'Pierna', sets: 2, reps: '12–15', startWeightKg: 10, microStepKg: 2.5, machine: 'Máquina de femoral sentado o tumbado con rodillo detrás de los tobillos.', instructions: 'Flexiona rodillas sin impulso, mantén la cadera fija y controla la bajada.' },
        { id: 'p_legext', name: 'Leg extension', category: 'Pierna', sets: 2, reps: '12–15', startWeightKg: 7.5, microStepKg: 2.5, machine: 'Máquina sentado con rodillo delante de las tibias.', instructions: 'Extiende sin golpear arriba; baja en dos segundos.' },
        { id: 'p_jalon', name: 'Jalón al pecho', category: 'Espalda', sets: 3, reps: '10–12', startWeightKg: 12.5, microStepKg: 2.5, machine: 'Polea alta con barra y sujeción para muslos.', instructions: 'Lleva la barra al pecho alto, hombros abajo, torso casi vertical.' },
        { id: 'p_presspecho', name: 'Press de pecho en máquina', category: 'Pecho', sets: 2, reps: '10–12', startWeightKg: 7.5, microStepKg: 2.5, machine: 'Máquina de empuje sentado con dos agarres al frente.', instructions: 'Empuja sin encoger hombros y vuelve lento hasta un estiramiento cómodo.' },
        { id: 'p_remo', name: 'Remo en máquina', category: 'Espalda', sets: 2, reps: '10–12', startWeightKg: 12.5, microStepKg: 2.5, machine: 'Remo sentado en máquina o polea baja.', instructions: 'Tira hacia la zona baja del pecho o abdomen alto, pecho abierto, sin balancearte.' },
        { id: 'p_gluteo', name: 'Máquina de glúteo', category: 'Glúteo', sets: 2, reps: '12–15 por pierna', startWeightKg: 10, microStepKg: 2.5, machine: 'Máquina de patada o palanca para empujar atrás.', instructions: 'Empuja atrás con recorrido controlado sin arquear la zona lumbar.' },
        { id: 'p_abs', name: 'Abdominal en máquina', category: 'Core', sets: 2, reps: '12–15', startWeightKg: 5, microStepKg: 2.5, machine: 'Máquina de flexión de tronco sentado.', instructions: 'Recorrido corto, abdomen fuerte, sin tirar del cuello.' },
      ],
      dia2: [
        { id: 'p2_prensa', name: 'Prensa de piernas', category: 'Pierna', sets: 3, reps: '10–12', startWeightKg: 25, microStepKg: 5, machine: 'Prensa inclinada u horizontal.', instructions: 'Misma técnica del día 1. Si hubo molestia, reduce rango y peso.' },
        { id: 'p2_legcurl', name: 'Leg curl', category: 'Pierna', sets: 2, reps: '12–15', startWeightKg: 10, microStepKg: 2.5, machine: 'Máquina de femoral.', instructions: 'Prioriza el control y evita acelerar en la subida.' },
        { id: 'p2_jalon', name: 'Jalón al pecho', category: 'Espalda', sets: 3, reps: '10–12', startWeightKg: 12.5, microStepKg: 2.5, machine: 'Polea alta con barra.', instructions: 'Codos hacia abajo, no tires con bíceps solamente.' },
        { id: 'p2_remo', name: 'Remo en máquina', category: 'Espalda', sets: 2, reps: '10–12', startWeightKg: 12.5, microStepKg: 2.5, machine: 'Remo sentado con apoyo o polea.', instructions: 'Busca un segundo de pausa al final del recorrido.' },
        { id: 'p2_hombro', name: 'Press de hombros en máquina', category: 'Hombro', sets: 2, reps: '10–12', startWeightKg: 5, microStepKg: 2.5, machine: 'Máquina sentado con agarres a la altura de hombros.', instructions: 'Empuja hacia arriba con abdomen firme, sin hiperextender la espalda.' },
        { id: 'p2_pecho', name: 'Pec deck o press de pecho', category: 'Pecho', sets: 2, reps: '12–15', startWeightKg: 7.5, microStepKg: 2.5, machine: 'Máquina mariposa o press.', instructions: 'Cierra brazos o empuja sin rebotes y con respiración fluida.' },
        { id: 'p2_abd', name: 'Abductores', category: 'Pierna', sets: 2, reps: '15', startWeightKg: 15, microStepKg: 5, machine: 'Máquina sentado para abrir piernas contra resistencia.', instructions: 'Abre con control y vuelve lento evitando golpear al cerrar.' },
        { id: 'p2_abs', name: 'Abdominal en máquina', category: 'Core', sets: 2, reps: '12–15', startWeightKg: 5, microStepKg: 2.5, machine: 'Máquina de abdomen.', instructions: 'Enfócate en contraer el abdomen y no en mover mucho el tronco.' },
      ],
    },
  },
  hombre: {
    slug: 'hombre',
    name: 'Hombre',
    subtitle: 'Hombre · 25 años · 175 cm · 110 kg',
    goal: 'Pérdida de grasa y mejora de fuerza general con máquinas · sin glúteo específico',
    summary: 'Carga inicial más prudente para aprender técnica, evitar sobrecarga y progresar mejor.',
    cardio: '20–30 min al final en bici, remo suave o cinta andando con inclinación ligera.',
    days: {
      dia1: [
        { id: 'h_prensa', name: 'Prensa de piernas', category: 'Pierna', sets: 3, reps: '10–12', startWeightKg: 40, microStepKg: 5, machine: 'Prensa inclinada u horizontal con plataforma amplia.', instructions: 'Baja hasta donde mantengas pelvis estable y empuja de forma continua.' },
        { id: 'h_legcurl', name: 'Leg curl', category: 'Pierna', sets: 2, reps: '12–15', startWeightKg: 15, microStepKg: 2.5, machine: 'Máquina de femoral con rodillo tras los tobillos.', instructions: 'Flexiona con control y evita despegar la cadera del respaldo.' },
        { id: 'h_legext', name: 'Leg extension', category: 'Pierna', sets: 2, reps: '12–15', startWeightKg: 10, microStepKg: 2.5, machine: 'Máquina sentado con rodillo frontal.', instructions: 'Sube controlado y baja más lento que la subida.' },
        { id: 'h_jalon', name: 'Jalón al pecho', category: 'Espalda', sets: 3, reps: '10–12', startWeightKg: 17.5, microStepKg: 2.5, machine: 'Polea alta con barra larga.', instructions: 'Mantén el pecho arriba y tira al pecho alto, no detrás de la nuca.' },
        { id: 'h_presspecho', name: 'Press de pecho en máquina', category: 'Pecho', sets: 2, reps: '10–12', startWeightKg: 12.5, microStepKg: 2.5, machine: 'Máquina de press sentado.', instructions: 'Empuja al frente con antebrazos estables y hombros bajos.' },
        { id: 'h_remo', name: 'Remo en máquina', category: 'Espalda', sets: 2, reps: '10–12', startWeightKg: 17.5, microStepKg: 2.5, machine: 'Máquina de remo sentado.', instructions: 'Lleva codos atrás con pausa breve al final.' },
        { id: 'h_hombro', name: 'Press de hombros en máquina', category: 'Hombro', sets: 2, reps: '10–12', startWeightKg: 7.5, microStepKg: 2.5, machine: 'Máquina de hombro sentado.', instructions: 'Sube sin arquear la espalda; si molesta, reduce rango.' },
        { id: 'h_abs', name: 'Abdominal en máquina', category: 'Core', sets: 2, reps: '12–15', startWeightKg: 7.5, microStepKg: 2.5, machine: 'Máquina de abdomen sentado.', instructions: 'Aprieta abdomen y usa recorrido corto.' },
      ],
      dia2: [
        { id: 'h2_prensa', name: 'Prensa de piernas', category: 'Pierna', sets: 3, reps: '10–12', startWeightKg: 40, microStepKg: 5, machine: 'Prensa inclinada u horizontal.', instructions: 'Mantén pies estables y evita rebotar abajo.' },
        { id: 'h2_legcurl', name: 'Leg curl', category: 'Pierna', sets: 2, reps: '12–15', startWeightKg: 15, microStepKg: 2.5, machine: 'Máquina de femoral.', instructions: 'Mismo criterio del día 1; control total.' },
        { id: 'h2_jalon', name: 'Jalón al pecho', category: 'Espalda', sets: 3, reps: '10–12', startWeightKg: 17.5, microStepKg: 2.5, machine: 'Polea alta con barra.', instructions: 'Tira con la espalda, no con balanceo del torso.' },
        { id: 'h2_remo', name: 'Remo en máquina', category: 'Espalda', sets: 2, reps: '10–12', startWeightKg: 17.5, microStepKg: 2.5, machine: 'Remo sentado con agarres.', instructions: 'Busca movimiento limpio y pausa de medio segundo al final.' },
        { id: 'h2_pecho', name: 'Pec deck o press de pecho', category: 'Pecho', sets: 2, reps: '12–15', startWeightKg: 12.5, microStepKg: 2.5, machine: 'Máquina mariposa o press.', instructions: 'Controla la vuelta y evita cerrar demasiado si molesta el hombro.' },
        { id: 'h2_hombro', name: 'Press de hombros en máquina', category: 'Hombro', sets: 2, reps: '10–12', startWeightKg: 7.5, microStepKg: 2.5, machine: 'Máquina de hombro sentado.', instructions: 'Empuja vertical sin perder postura.' },
        { id: 'h2_add', name: 'Aductores o abductores', category: 'Pierna', sets: 2, reps: '15', startWeightKg: 20, microStepKg: 5, machine: 'Máquina sentado para abrir o cerrar piernas.', instructions: 'Mueve con control, sin usar impulso.' },
        { id: 'h2_abs', name: 'Abdominal en máquina', category: 'Core', sets: 2, reps: '12–15', startWeightKg: 7.5, microStepKg: 2.5, machine: 'Máquina de abdomen.', instructions: 'Respira soltando aire al contraer.' },
      ],
    },
  },
};

function createInitialData() {
  const athletes = {};
  for (const [athleteKey, athlete] of Object.entries(plans)) {
    athletes[athleteKey] = { days: {} };
    for (const [dayKey, exercises] of Object.entries(athlete.days)) {
      athletes[athleteKey].days[dayKey] = {};
      exercises.forEach((exercise) => {
        athletes[athleteKey].days[dayKey][exercise.id] = {
          currentWeightKg: exercise.startWeightKg,
          targetRir: 2,
          notes: '',
          sets: Array.from({ length: exercise.sets }, (_, idx) => ({
            setNumber: idx + 1,
            reps: '',
            completed: false,
            rir: '',
          })),
          updatedAt: '',
        };
      });
    }
  }

  return {
    athletes,
    sessions: [],
    bodyMetrics: [
      { athlete: 'pareja', date: 'Inicio', weightKg: 100 },
      { athlete: 'hombre', date: 'Inicio', weightKg: 110 },
    ],
  };
}

function inferRepTargetCenter(repText) {
  if (repText.includes('–')) {
    const [a, b] = repText.split('–').map((v) => Number(v.replace(/[^\d]/g, '')));
    return Math.round((a + b) / 2);
  }
  const numeric = Number(repText.replace(/[^\d]/g, ''));
  return numeric || 12;
}

function parseRepsRange(repText) {
  if (repText.includes('–')) {
    const [a, b] = repText.split('–').map((v) => Number(v.replace(/[^\d]/g, '')));
    return { min: a || 10, max: b || 12 };
  }
  const numeric = Number(repText.replace(/[^\d]/g, '')) || 12;
  return { min: numeric, max: numeric };
}

function getProgressionAdvice(exercise, state) {
  const repsRange = parseRepsRange(exercise.reps);
  const completedSets = state.sets.filter((s) => s.completed);
  const allSetsDone = completedSets.length === exercise.sets;
  const repsValues = completedSets.map((s) => Number(s.reps) || 0);
  const rirValues = completedSets.map((s) => Number(s.rir));
  const avgRir = rirValues.length ? rirValues.reduce((a, b) => a + b, 0) / rirValues.length : null;
  const hitTopRange = repsValues.length && repsValues.every((r) => r >= repsRange.max);
  const belowMinRange = repsValues.some((r) => r > 0 && r < repsRange.min);

  if (!allSetsDone) {
    return {
      tone: 'neutral',
      label: 'Completa todas las series primero',
      nextWeightKg: state.currentWeightKg,
      reason: 'Antes de subir peso, busca terminar todas las series con técnica limpia.',
    };
  }

  if (belowMinRange) {
    return {
      tone: 'destructive',
      label: 'Baja un escalón la próxima vez',
      nextWeightKg: Math.max(0, state.currentWeightKg - exercise.microStepKg),
      reason: 'Te has quedado por debajo del rango objetivo en alguna serie.',
    };
  }

  if (hitTopRange && (avgRir === null || avgRir >= 2)) {
    return {
      tone: 'success',
      label: 'Puedes subir peso',
      nextWeightKg: state.currentWeightKg + exercise.microStepKg,
      reason: `Cumpliste el rango alto con margen. Siguiente sesión: +${exercise.microStepKg} kg.`,
    };
  }

  if (avgRir !== null && avgRir < 1) {
    return {
      tone: 'warning',
      label: 'Mantén peso',
      nextWeightKg: state.currentWeightKg,
      reason: 'El esfuerzo fue demasiado alto; consolida la técnica antes de progresar.',
    };
  }

  return {
    tone: 'info',
    label: 'Mantén y consolida',
    nextWeightKg: state.currentWeightKg,
    reason: 'Buena sesión. Repite la carga hasta completar todas las series con más control o más reps.',
  };
}

function StatPill({ icon: Icon, label, value }) {
  return (
    <div className="rounded-2xl border bg-white px-4 py-3 shadow-sm">
      <div className="flex items-center gap-2 text-slate-500 text-xs font-medium uppercase tracking-wide">
        <Icon className="h-4 w-4" /> {label}
      </div>
      <div className="mt-1 text-lg font-semibold text-slate-900">{value}</div>
    </div>
  );
}

function MiniMachine({ category }) {
  const iconMap = {
    Pierna: Waves,
    Espalda: TrendingUp,
    Pecho: HeartPulse,
    Hombro: ArrowUpRight,
    Core: ShieldCheck,
    Glúteo: Target,
  };
  const Icon = iconMap[category] || Dumbbell;
  return (
    <div className="h-14 w-14 rounded-2xl bg-slate-900 text-white flex items-center justify-center shadow-sm">
      <Icon className="h-6 w-6" />
    </div>
  );
}

export default function FitnessTrackerPro() {
  const [data, setData] = useState(createInitialData());
  const [athleteKey, setAthleteKey] = useState('pareja');
  const [dayKey, setDayKey] = useState('dia1');
  const [sessionNotes, setSessionNotes] = useState('');
  const [cardioMinutes, setCardioMinutes] = useState('20');
  const [energyScore, setEnergyScore] = useState('7');

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setData(JSON.parse(saved));
      } catch {
        setData(createInitialData());
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const athlete = plans[athleteKey];
  const dayExercises = athlete.days[dayKey];

  const completion = useMemo(() => {
    const allSets = dayExercises.flatMap((ex) => data.athletes[athleteKey].days[dayKey][ex.id].sets);
    const completed = allSets.filter((s) => s.completed).length;
    return { completed, total: allSets.length, percent: Math.round((completed / (allSets.length || 1)) * 100) };
  }, [data, athleteKey, dayKey, dayExercises]);

  const sessionsForAthlete = useMemo(() => data.sessions.filter((s) => s.athlete === athleteKey).slice().reverse(), [data.sessions, athleteKey]);

  const updateExerciseState = (exerciseId, updater) => {
    setData((prev) => {
      const next = structuredClone(prev);
      const state = next.athletes[athleteKey].days[dayKey][exerciseId];
      updater(state);
      state.updatedAt = new Date().toLocaleString('es-ES');
      return next;
    });
  };

  const saveSession = () => {
    const payload = dayExercises.map((exercise) => {
      const state = data.athletes[athleteKey].days[dayKey][exercise.id];
      const advice = getProgressionAdvice(exercise, state);
      return {
        exerciseId: exercise.id,
        exerciseName: exercise.name,
        category: exercise.category,
        currentWeightKg: state.currentWeightKg,
        recommendedNextWeightKg: advice.nextWeightKg,
        advice: advice.label,
        reason: advice.reason,
        sets: state.sets,
        notes: state.notes,
      };
    });

    setData((prev) => ({
      ...prev,
      sessions: [
        ...prev.sessions,
        {
          id: crypto.randomUUID(),
          athlete: athleteKey,
          day: dayKey,
          date: new Date().toLocaleDateString('es-ES'),
          cardioMinutes: Number(cardioMinutes) || 0,
          energyScore: Number(energyScore) || null,
          sessionNotes,
          completionPercent: completion.percent,
          exercises: payload,
        },
      ],
    }));
  };

  const applyRecommendation = (exerciseId, nextWeightKg) => {
    updateExerciseState(exerciseId, (state) => {
      state.currentWeightKg = nextWeightKg;
    });
  };

  const resetDay = () => {
    setData((prev) => {
      const next = structuredClone(prev);
      dayExercises.forEach((exercise) => {
        next.athletes[athleteKey].days[dayKey][exercise.id].sets = Array.from({ length: exercise.sets }, (_, idx) => ({
          setNumber: idx + 1,
          reps: '',
          completed: false,
          rir: '',
        }));
      });
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="mx-auto max-w-7xl p-4 md:p-8 space-y-6">
        <section className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
          <Card className="rounded-[28px] border-0 shadow-sm bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-white overflow-hidden">
            <CardHeader className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="bg-white/10 text-white hover:bg-white/10 rounded-full">Next.js-ready</Badge>
                <Badge className="bg-white/10 text-white hover:bg-white/10 rounded-full">PostgreSQL-ready</Badge>
                <Badge className="bg-white/10 text-white hover:bg-white/10 rounded-full">Progresión inteligente</Badge>
              </div>
              <div className="space-y-2">
                <CardTitle className="text-3xl md:text-4xl flex items-center gap-3">
                  <Sparkles className="h-8 w-8" /> Fitness Tracker Pro
                </CardTitle>
                <CardDescription className="text-slate-300 max-w-3xl text-base leading-relaxed">
                  Rutina personalizada con criterio de entrenador: pesos iniciales conservadores, seguimiento por series, RIR, sugerencia automática de subida y arquitectura pensada para un proyecto real en Next.js con PostgreSQL.
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="grid gap-3 md:grid-cols-3">
              <StatPill icon={Target} label="Objetivo" value="Perder grasa y crear adherencia" />
              <StatPill icon={Dumbbell} label="Frecuencia" value="2 días de fuerza" />
              <StatPill icon={Activity} label="Cardio" value="20–30 min por sesión" />
            </CardContent>
          </Card>

          <Card className="rounded-[28px] shadow-sm border-0">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl"><Database className="h-5 w-5" /> Arquitectura real</CardTitle>
              <CardDescription>El canvas solo permite un archivo visible, así que aquí tienes la UI funcional y dentro de la app el esquema PostgreSQL y el boceto de API.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Dialog>
                <DialogTrigger asChild>
                  <Button className="w-full rounded-2xl">Ver esquema PostgreSQL</Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl">
                  <DialogHeader>
                    <DialogTitle>Esquema PostgreSQL</DialogTitle>
                  </DialogHeader>
                  <pre className="max-h-[60vh] overflow-auto rounded-2xl bg-slate-950 text-slate-100 p-4 text-xs whitespace-pre-wrap">{DB_SCHEMA}</pre>
                </DialogContent>
              </Dialog>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" className="w-full rounded-2xl">Ver sketch de API Next.js</Button>
                </DialogTrigger>
                <DialogContent className="max-w-3xl">
                  <DialogHeader>
                    <DialogTitle>API sketch</DialogTitle>
                  </DialogHeader>
                  <pre className="rounded-2xl bg-slate-950 text-slate-100 p-4 text-xs whitespace-pre-wrap">{API_SKETCH}</pre>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
          <Card className="rounded-[28px] shadow-sm border-0">
            <CardHeader>
              <CardTitle className="text-xl">Selecciona atleta y día</CardTitle>
              <CardDescription>Los pesos iniciales se han bajado a un rango más sensato para principiantes reales en máquinas.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 md:grid-cols-2">
                <Button variant={athleteKey === 'pareja' ? 'default' : 'outline'} className="h-auto justify-start rounded-2xl py-4" onClick={() => setAthleteKey('pareja')}>
                  <div className="text-left">
                    <div className="flex items-center gap-2 font-semibold"><HeartPulse className="h-4 w-4" /> {plans.pareja.name}</div>
                    <div className="text-xs text-slate-500 mt-1">{plans.pareja.subtitle}</div>
                  </div>
                </Button>
                <Button variant={athleteKey === 'hombre' ? 'default' : 'outline'} className="h-auto justify-start rounded-2xl py-4" onClick={() => setAthleteKey('hombre')}>
                  <div className="text-left">
                    <div className="flex items-center gap-2 font-semibold"><User className="h-4 w-4" /> {plans.hombre.name}</div>
                    <div className="text-xs text-slate-500 mt-1">{plans.hombre.subtitle}</div>
                  </div>
                </Button>
              </div>
              <Tabs value={dayKey} onValueChange={setDayKey}>
                <TabsList className="grid grid-cols-2 rounded-2xl h-12">
                  <TabsTrigger value="dia1" className="rounded-2xl">Día 1</TabsTrigger>
                  <TabsTrigger value="dia2" className="rounded-2xl">Día 2</TabsTrigger>
                </TabsList>
                <TabsContent value="dia1" className="mt-4" />
                <TabsContent value="dia2" className="mt-4" />
              </Tabs>
            </CardContent>
          </Card>

          <Card className="rounded-[28px] shadow-sm border-0">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl"><TrendingUp className="h-5 w-5" /> Estado del día</CardTitle>
              <CardDescription>{athlete.goal}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-2xl bg-slate-50 p-4">
                <div className="text-sm text-slate-500">Resumen profesional</div>
                <div className="mt-1 font-medium text-slate-900">{athlete.summary}</div>
                <div className="mt-3 text-sm text-slate-600">{athlete.cardio}</div>
              </div>
              <div>
                <div className="flex items-center justify-between text-sm mb-2">
                  <span>Series completadas</span>
                  <Badge variant="secondary">{completion.percent}%</Badge>
                </div>
                <Progress value={completion.percent} className="h-3" />
                <div className="mt-2 text-xs text-slate-500">{completion.completed} de {completion.total} series marcadas.</div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <StatPill icon={CalendarDays} label="Sesiones" value={sessionsForAthlete.length} />
                <StatPill icon={ShieldCheck} label="RIR objetivo" value="2" />
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.55fr_0.85fr]">
          <div className="space-y-4">
            {dayExercises.map((exercise) => {
              const state = data.athletes[athleteKey].days[dayKey][exercise.id];
              const recommendation = getProgressionAdvice(exercise, state);
              return (
                <Card key={exercise.id} className="rounded-[28px] shadow-sm border-0 overflow-hidden">
                  <CardContent className="p-5 md:p-6 grid gap-5 lg:grid-cols-[84px_1fr_250px] items-start">
                    <div className="flex flex-col items-center gap-3">
                      <MiniMachine category={exercise.category} />
                      <Badge variant="outline" className="rounded-full">{exercise.category}</Badge>
                    </div>

                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-xl font-semibold text-slate-900">{exercise.name}</h3>
                        <Badge className="rounded-full">{exercise.sets} series</Badge>
                        <Badge variant="secondary" className="rounded-full">{exercise.reps} reps</Badge>
                        <Badge variant="outline" className="rounded-full">Inicio: {exercise.startWeightKg} kg</Badge>
                      </div>

                      <div className="grid gap-3 md:grid-cols-2">
                        <div className="rounded-2xl bg-slate-50 p-4">
                          <div className="text-xs uppercase tracking-wide text-slate-500 font-medium">Máquina</div>
                          <div className="mt-1 text-sm text-slate-700">{exercise.machine}</div>
                        </div>
                        <div className="rounded-2xl bg-slate-50 p-4">
                          <div className="text-xs uppercase tracking-wide text-slate-500 font-medium">Ejecución</div>
                          <div className="mt-1 text-sm text-slate-700">{exercise.instructions}</div>
                        </div>
                      </div>

                      <div className="grid gap-3 md:grid-cols-[180px_120px_1fr]">
                        <div>
                          <label className="text-sm font-medium text-slate-700">Peso actual (kg)</label>
                          <Input
                            type="number"
                            step="2.5"
                            value={state.currentWeightKg}
                            onChange={(e) => updateExerciseState(exercise.id, (draft) => { draft.currentWeightKg = Number(e.target.value || 0); })}
                            className="mt-1 rounded-2xl"
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium text-slate-700">RIR objetivo</label>
                          <Input value={state.targetRir} readOnly className="mt-1 rounded-2xl bg-slate-50" />
                        </div>
                        <div>
                          <label className="text-sm font-medium text-slate-700">Nota técnica / ajuste</label>
                          <Input
                            value={state.notes}
                            onChange={(e) => updateExerciseState(exercise.id, (draft) => { draft.notes = e.target.value; })}
                            className="mt-1 rounded-2xl"
                            placeholder="Ej. subir asiento 1 punto, bajar ritmo, mantener peso"
                          />
                        </div>
                      </div>

                      <div className="rounded-2xl border p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                          <div className="font-medium text-slate-900">Registro por serie</div>
                          <div className="text-xs text-slate-500">Marca completada + reps + RIR real</div>
                        </div>
                        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                          {state.sets.map((set, index) => (
                            <div key={set.setNumber} className="rounded-2xl bg-slate-50 p-3 space-y-3">
                              <div className="flex items-center justify-between">
                                <div className="font-medium text-sm">Serie {set.setNumber}</div>
                                <Checkbox
                                  checked={set.completed}
                                  onCheckedChange={(value) => updateExerciseState(exercise.id, (draft) => { draft.sets[index].completed = !!value; })}
                                />
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <div>
                                  <label className="text-xs text-slate-500">Reps</label>
                                  <Input
                                    type="number"
                                    value={set.reps}
                                    onChange={(e) => updateExerciseState(exercise.id, (draft) => { draft.sets[index].reps = e.target.value; })}
                                    className="mt-1 rounded-xl"
                                  />
                                </div>
                                <div>
                                  <label className="text-xs text-slate-500">RIR</label>
                                  <Input
                                    type="number"
                                    value={set.rir}
                                    onChange={(e) => updateExerciseState(exercise.id, (draft) => { draft.sets[index].rir = e.target.value; })}
                                    className="mt-1 rounded-xl"
                                  />
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="rounded-2xl border bg-white p-4">
                        <div className="text-xs uppercase tracking-wide text-slate-500 font-medium">Sugerencia automática</div>
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <Badge className="rounded-full">{recommendation.label}</Badge>
                          <div className="text-lg font-semibold">{recommendation.nextWeightKg} kg</div>
                        </div>
                        <p className="mt-2 text-sm text-slate-600">{recommendation.reason}</p>
                        <Button className="w-full mt-3 rounded-2xl" variant="outline" onClick={() => applyRecommendation(exercise.id, recommendation.nextWeightKg)}>
                          Aplicar peso recomendado
                        </Button>
                      </div>

                      <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                        <div className="font-medium text-slate-900 mb-1">Última edición</div>
                        {state.updatedAt || 'Aún no modificado'}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="space-y-4">
            <Card className="rounded-[28px] shadow-sm border-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Save className="h-5 w-5" /> Cerrar sesión de entrenamiento</CardTitle>
                <CardDescription>Esto en producción se enviaría a PostgreSQL con una ruta API de Next.js.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm font-medium">Cardio (min)</label>
                    <Input type="number" value={cardioMinutes} onChange={(e) => setCardioMinutes(e.target.value)} className="mt-1 rounded-2xl" />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Energía (1–10)</label>
                    <Input type="number" value={energyScore} onChange={(e) => setEnergyScore(e.target.value)} className="mt-1 rounded-2xl" />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium">Notas de la sesión</label>
                  <Textarea value={sessionNotes} onChange={(e) => setSessionNotes(e.target.value)} className="mt-1 rounded-2xl min-h-[100px]" placeholder="Ej. hoy la prensa muy fácil, jalón justo, molestias 0/10" />
                </div>
                <Button className="w-full rounded-2xl" onClick={saveSession}>Guardar sesión</Button>
                <Button variant="outline" className="w-full rounded-2xl" onClick={resetDay}><RefreshCw className="h-4 w-4 mr-2" /> Reiniciar registro del día</Button>
              </CardContent>
            </Card>

            <Card className="rounded-[28px] shadow-sm border-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Info className="h-5 w-5" /> Reglas de progresión</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-slate-700">
                <p>• Empieza con el peso propuesto o menos si la máquina os parece dura.</p>
                <p>• Objetivo: terminar cada serie con unas 2 repeticiones en reserva.</p>
                <p>• Si llegáis al rango alto en todas las series con RIR ≥ 2, subid un escalón.</p>
                <p>• Si no alcanzáis el mínimo de reps, mantened o bajad un escalón.</p>
                <p>• En fase de pérdida de peso, la constancia vale más que exprimir cada serie.</p>
              </CardContent>
            </Card>

            <Card className="rounded-[28px] shadow-sm border-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><BarChart3 className="h-5 w-5" /> Historial</CardTitle>
                <CardDescription>Vista de sesiones guardadas para {athlete.name}.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 max-h-[900px] overflow-auto">
                {sessionsForAthlete.length === 0 ? (
                  <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">Todavía no hay sesiones guardadas.</div>
                ) : sessionsForAthlete.map((session) => (
                  <Card key={session.id} className="rounded-2xl border shadow-none">
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="font-semibold text-slate-900">{session.day === 'dia1' ? 'Día 1' : 'Día 2'} · {session.date}</div>
                          <div className="text-xs text-slate-500">Cardio: {session.cardioMinutes} min · Energía: {session.energyScore ?? '—'}/10 · Progreso: {session.completionPercent}%</div>
                        </div>
                      </div>
                      {session.sessionNotes ? <div className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700">{session.sessionNotes}</div> : null}
                      <div className="space-y-2">
                        {session.exercises.map((item) => (
                          <div key={item.exerciseId} className="rounded-xl bg-slate-50 p-3 text-sm space-y-1">
                            <div className="font-medium text-slate-900">{item.exerciseName}</div>
                            <div className="text-slate-600">Peso usado: {item.currentWeightKg} kg · Próxima sugerencia: {item.recommendedNextWeightKg} kg</div>
                            <div className="text-slate-600">Decisión: {item.advice}</div>
                            <div className="text-slate-500">{item.reason}</div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </CardContent>
            </Card>
          </div>
        </section>
      </div>
    </div>
  );
}

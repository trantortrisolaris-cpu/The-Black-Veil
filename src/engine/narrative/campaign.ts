/**
 * Acceso al contenido de campaña ya validado y utilidades de narración.
 */
import type { z } from 'zod';
import { NARRATOR, splitSpeech, stripSpeaker, type SpeechSegment } from './speech-text';
import { documentLines } from './recording';
import { ROOM_17 } from '../../data/campaigns/room17';
import { CampaignDefSchema } from './content-schema';
import type { GameState } from '../state/schema';

export type Campaign = z.output<typeof CampaignDefSchema>;
export type Scene = Campaign['scenes'][number];
export type Beat = Scene['beats'][number];
export type Element = Scene['elements'][number];
export type Action = Beat['actions'][number];
export type Clue = Campaign['clues'][number];

const CAMPAIGNS: Record<string, Campaign> = {};

export function getCampaign(id: string): Campaign {
  if (!CAMPAIGNS[id]) {
    if (id !== ROOM_17.id) throw new Error(`Campaña desconocida: ${id}`);
    CAMPAIGNS[id] = CampaignDefSchema.parse(ROOM_17);
  }
  return CAMPAIGNS[id]!;
}

export const DEFAULT_CAMPAIGN_ID = ROOM_17.id;

export function getScene(c: Campaign, sceneId: string): Scene {
  const s = c.scenes.find((x) => x.id === sceneId);
  if (!s) throw new Error(`Escena desconocida: ${sceneId}`);
  return s;
}

export function actOf(c: Campaign, sceneId: string): Campaign['acts'][number] {
  const a = c.acts.find((x) => x.scenes.includes(sceneId));
  if (!a) throw new Error(`Escena sin acto: ${sceneId}`);
  return a;
}

export function getBeat(scene: Scene, beatId: string): Beat {
  const b = scene.beats.find((x) => x.id === beatId);
  if (!b) throw new Error(`Momento desconocido: ${beatId}`);
  return b;
}

export function getClue(c: Campaign, clueId: string): Clue {
  const cl = c.clues.find((x) => x.id === clueId);
  if (!cl) throw new Error(`Pista desconocida: ${clueId}`);
  return cl;
}

export function getDocument(c: Campaign, docId: string) {
  const d = c.documents.find((x) => x.id === docId);
  if (!d) throw new Error(`Documento desconocido: ${docId}`);
  return d;
}

/** Nombre visible de un investigador presente (o el id si no está). */
export function investigatorName(state: GameState, id: string): string {
  return state.investigators.find((i) => i.id === id)?.name ?? id;
}

/**
 * Sustituye los marcadores {actor} {noteAuthor} {photoA} {photoB} {hora}.
 */
/** Texto listo para mostrar: marcadores sustituidos y sin marca de hablante. */
export function render(text: string, state: GameState, actorId?: string): string {
  return stripSpeaker(fill(text, state, actorId));
}

/** Texto listo para decir en voz alta, dividido por voces. */
export function speechOf(text: string, state: GameState, actorId?: string): SpeechSegment[] {
  return splitSpeech(fill(text, state, actorId));
}

function fill(text: string, state: GameState, actorId?: string): string {
  const v = state.campaign.vars;
  return text
    .replaceAll('{actor}', actorId ? investigatorName(state, actorId) : 'Alguien')
    .replaceAll('{noteAuthor}', investigatorName(state, v.noteAuthor))
    // En solitario los dos rostros son el mismo.
    .replaceAll('{photoA} y {photoB}', v.photoA === v.photoB ? '{photoA}' : '{photoA} y {photoB}')
    .replaceAll('{photoA}', investigatorName(state, v.photoA))
    .replaceAll('{photoB}', investigatorName(state, v.photoB))
    .replaceAll('{hora}', formatClock(state.clock.start, state.clock.minutes).time);
}

/** Hora de juego a partir del inicio "YYYY-MM-DDTHH:MM" y los minutos transcurridos. */
export function formatClock(start: string, minutes: number): { time: string; dayOffset: number; dateLabel: string } {
  const m = /T(\d{2}):(\d{2})/.exec(start);
  const startMin = m ? Number(m[1]) * 60 + Number(m[2]) : 0;
  const total = startMin + minutes;
  const dayOffset = Math.floor(total / 1440);
  const inDay = total % 1440;
  const hh = String(Math.floor(inDay / 60)).padStart(2, '0');
  const mm = String(inDay % 60).padStart(2, '0');
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(start);
  let dateLabel = '';
  if (dateMatch) {
    const d = new Date(Date.UTC(Number(dateMatch[1]), Number(dateMatch[2]) - 1, Number(dateMatch[3]) + dayOffset));
    dateLabel = d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  }
  return { time: `${hh}:${mm}`, dayOffset, dateLabel };
}

/** Lectura en voz alta de un documento (cuerpo, lista y, en las cartas, la firma). */
export function documentSpeech(c: Campaign, id: string, state: GameState): SpeechSegment[] {
  const doc = getDocument(c, id);
  const voice = doc.reader ?? NARRATOR;
  return documentLines(doc)
    .map((p) => render(p, state))
    .map((text) => ({ voice, text }));
}

/** «Capítulo II». */
export const chapterLabel = (n: number): string => `Capítulo ${['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'][n - 1] ?? n}`;

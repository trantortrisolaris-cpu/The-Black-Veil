/**
 * Contrato de respuesta del Máster (diseño §12).
 *
 * En la Fase 1 el máster es guionizado (contenido de campaña). En la Fase 2 un
 * backend llamará a la API de Claude y su respuesta deberá cumplir este esquema.
 * La IA nunca modifica el estado: propone `state_change_proposals`, que el motor
 * valida con validateOperations() y aplica solo tras confirmación de la mesa.
 */
import { z } from 'zod';
import { StatIdSchema } from '../narrative/content-schema';
import { OperationSchema } from '../state/operations';

export const SuggestedActionSchema = z.discriminatedUnion('type', [
  z.object({
    label: z.string(),
    type: z.literal('skill_check'),
    skill: StatIdSchema,
    /** Sugerencia de ventaja o penalización; el sistema no usa dificultades numéricas. */
    modifier: z.enum(['normal', 'ventaja', 'penalizacion']).default('normal'),
    reason: z.string(),
  }),
  z.object({ label: z.string(), type: z.literal('free_action') }),
]);

export const GmResponseSchema = z.object({
  scene_title: z.string(),
  narration: z.string(),
  visible_information: z.array(z.string()),
  suggested_actions: z.array(SuggestedActionSchema),
  clues_to_reveal: z.array(z.string()),
  private_messages: z.array(z.object({ to: z.string(), message: z.string() })),
  state_change_proposals: z.array(OperationSchema),
  gm_notes: z.string(),
  awaiting_player_input: z.boolean(),
});
export type GmResponse = z.infer<typeof GmResponseSchema>;

export function parseGmResponse(data: unknown): { ok: true; value: GmResponse } | { ok: false; errors: string[] } {
  const r = GmResponseSchema.safeParse(data);
  if (r.success) return { ok: true, value: r.data };
  return { ok: false, errors: r.error.issues.map((i) => `${i.path.join('.') || '(raíz)'}: ${i.message}`) };
}

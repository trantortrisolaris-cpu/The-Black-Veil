/**
 * Operaciones estructuradas de cambio de estado (ARCHITECTURE.md §«Separación IA / motor»).
 *
 * Ni el contenido guionizado ni la IA modifican el estado directamente: proponen
 * operaciones que el motor valida (forma con Zod + semántica en applyOps) y aplica.
 *
 * Referencias a investigadores admitidas en `to` / `target`:
 *   - id de investigador ("pembroke", "shaw"...)
 *   - "$actor"      → quien realizó la acción
 *   - "$noteAuthor" → investigador cuya letra aparece en la nota (variable de campaña)
 *   - "$photoA" / "$photoB" → investigadores que aparecen en la fotografía de 1854
 *   - "$all"        → todos los investigadores presentes
 */
import { z } from 'zod';

export const InvestigatorRef = z.string().min(1);
export const ClueDetail = z.enum(['base', 'detalle', 'critico']);
export type ClueDetail = z.infer<typeof ClueDetail>;
export const IntensitySchema = z.enum(['leve', 'moderada', 'grave']);
export const FlagValue = z.union([z.string(), z.number(), z.boolean()]);
export type FlagValue = z.infer<typeof FlagValue>;

export const OperationSchema = z.discriminatedUnion('op', [
  z.object({ op: z.literal('advance_time'), minutes: z.number().int().min(0).max(24 * 60) }),
  z.object({ op: z.literal('discover_clue'), clue: z.string(), detail: ClueDetail.default('base'), by: InvestigatorRef.default('$actor') }),
  z.object({ op: z.literal('share_clue'), clue: z.string() }),
  z.object({ op: z.literal('private_message'), to: InvestigatorRef, message: z.string() }),
  z.object({ op: z.literal('set_flag'), key: z.string(), value: FlagValue }),
  z.object({
    op: z.literal('adjust'),
    target: InvestigatorRef,
    stat: z.enum(['hp', 'stability', 'money']),
    delta: z.number().int(),
    reason: z.string().optional(),
  }),
  z.object({ op: z.literal('stability_check'), target: InvestigatorRef, intensity: IntensitySchema, reason: z.string() }),
  z.object({ op: z.literal('add_item'), target: InvestigatorRef, item: z.string(), note: z.string().optional() }),
  z.object({ op: z.literal('log'), text: z.string(), kind: z.enum(['narracion', 'sistema', 'evento']).default('sistema') }),
  z.object({ op: z.literal('goto_beat'), beat: z.string() }),
  z.object({ op: z.literal('set_secret_status'), target: InvestigatorRef, status: z.enum(['oculto', 'insinuado', 'compartido', 'descubierto', 'resuelto']) }),
]);

export type Operation = z.input<typeof OperationSchema>;
export type ParsedOperation = z.output<typeof OperationSchema>;

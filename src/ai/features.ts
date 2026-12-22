// KI-Funktionen: Freitext, Etikett-Foto, Mahlzeiten-Ideen.
// An die KI gehen nur nötige Daten: Eingabe, Namen/IDs/Portionen aus „Meine Lebensmittel“, Restmakros (CLAUDE.md §2, Regel 8).
import type { DayType, Food, Nutrients } from '../types';
import { structured } from './client';
import { COACH_SYSTEM, LABEL_SYSTEM, PARSE_SYSTEM } from './prompts';
import { FreeTextParseSchema, MealSuggestionsSchema, NutritionLabelSchema, type FreeTextParse, type MealSuggestionsAi, type NutritionLabel } from './schemas';

export { AiError } from './client';
export type { FreeTextParse, MealSuggestionsAi, NutritionLabel };

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Kompakte Liste „Meine Lebensmittel“ für den Abgleich – ohne Nährwerte und ohne Tagebuch. */
function foodIndex(foods: Food[], limit: number): string {
  const list = foods
    .filter((f) => !f.deleted)
    .sort((a, b) => b.useCount - a.useCount || a.name.localeCompare(b.name, 'de'))
    .slice(0, limit);
  if (!list.length) return '(noch leer)';
  return list
    .map((f) => {
      const servings = f.servings.map((s) => `${s.label} = ${r1(s.grams)} ${f.baseUnit}`).join(', ');
      const aliases = f.aliases.slice(0, 6).join(', ');
      return `- id=${f.id} | ${f.name}${f.brand ? ` (${f.brand})` : ''} | Basis ${f.baseUnit}${servings ? ` | Portionen: ${servings}` : ''}${aliases ? ` | Aliase: ${aliases}` : ''}`;
    })
    .join('\n');
}

export interface AiOptions {
  model?: string;
  signal?: AbortSignal;
}

export interface ParseAiContext extends AiOptions {
  foods: Food[];
  dayType: DayType;
  /** Geplante Einheiten des Tages (Namen), z. B. „Kraft Push, Joggen“ – leer am Ruhetag. */
  plannedSessions: string[];
}

export function parseFreeTextAi(text: string, ctx: ParseAiContext): Promise<FreeTextParse> {
  const content = [
    `Tagestyp: ${ctx.dayType === 'training' ? 'Trainingstag' : 'Ruhetag'} (geplant: ${ctx.plannedSessions.length ? ctx.plannedSessions.join(', ') : 'keine Einheit'})`,
    '',
    'Meine Lebensmittel:',
    foodIndex(ctx.foods, 400),
    '',
    'Eingabe:',
    `"""${text.slice(0, 2000)}"""`,
  ].join('\n');
  return structured({ model: ctx.model, system: PARSE_SYSTEM, content, schema: FreeTextParseSchema, effort: 'low', signal: ctx.signal });
}

export interface PreparedImage {
  base64: string;
  mediaType: 'image/jpeg';
}

/** Foto verkleinern (längste Kante ≤ 1568 px) und als JPEG kodieren – spart Upload und Tokens. */
export async function prepareImage(file: File, maxEdge = 1568): Promise<PreparedImage> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Das Bild konnte nicht gelesen werden (Format nicht unterstützt?).'));
      el.src = url;
    });
    const scale = Math.min(1, maxEdge / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const g = canvas.getContext('2d');
    if (!g) throw new Error('Bildverarbeitung nicht verfügbar.');
    g.drawImage(img, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    return { base64: dataUrl.slice(dataUrl.indexOf(',') + 1), mediaType: 'image/jpeg' };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function parseNutritionLabel(image: PreparedImage, opts: AiOptions = {}): Promise<NutritionLabel> {
  return structured({
    model: opts.model,
    system: LABEL_SYSTEM,
    content: [
      { type: 'image', source: { type: 'base64', media_type: image.mediaType, data: image.base64 } },
      { type: 'text', text: 'Lies die Nährwerte von diesem Etikett.' },
    ],
    schema: NutritionLabelSchema,
    effort: 'low',
    signal: opts.signal,
  });
}

export interface CoachAiInput extends AiOptions {
  gap: Nutrients;
  mealLabel: string;
  timeLabel: string;
  dayType: DayType;
  foods: Food[];
  /** Vorlieben und No-Gos des Nutzers (Freitext aus dem Coach, max. 500 Zeichen). */
  prefs?: string;
}

export function suggestMealsAi(input: CoachAiInput): Promise<MealSuggestionsAi> {
  const g = input.gap;
  const content = [
    `Mahlzeit: ${input.mealLabel} (jetzt ${input.timeLabel} Uhr, ${input.dayType === 'training' ? 'Trainingstag' : 'Ruhetag'})`,
    `Offene Lücke: ${Math.round(g.kcal)} kcal, Protein ${Math.round(g.protein)} g, Kohlenhydrate ${Math.round(g.carbs)} g, Fett ${Math.round(g.fat)} g`,
    ...(input.prefs?.trim() ? [`Vorlieben und No-Gos: ${input.prefs.trim().slice(0, 500)}`] : []),
    '',
    'Meine Lebensmittel:',
    foodIndex(input.foods, 250),
  ].join('\n');
  return structured({ model: input.model, system: COACH_SYSTEM, content, schema: MealSuggestionsSchema, effort: 'medium', signal: input.signal });
}

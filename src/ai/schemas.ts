// Verträge der KI-Antworten (Structured Outputs). Identisch mit den Subagenten in .claude/agents/ (CLAUDE.md §8).
import * as z from 'zod/v4';

const Per100 = z.object({
  kcal: z.number(),
  protein: z.number(),
  carbs: z.number(),
  fat: z.number(),
});

const Confidence = z.enum(['high', 'medium', 'low']);

export const FreeTextParseSchema = z.object({
  foods: z.array(
    z.object({
      original: z.string().describe('Originaltext des Segments'),
      name: z.string().describe('Deutscher Name des Lebensmittels'),
      brand: z.string().nullable(),
      amount: z.number().describe('Menge in der genannten Einheit'),
      unit: z.string().describe('Einheit, z. B. g, ml, Stück, Scheibe, EL'),
      grams: z.number().describe('Menge in Gramm bzw. ml'),
      matchedFoodId: z.string().nullable().describe('id aus „Meine Lebensmittel“ oder null'),
      baseUnit: z.enum(['g', 'ml']),
      per100: Per100.describe('Nährwerte pro 100 g/ml (bei Treffer egal, die App nutzt die gespeicherten Werte)'),
      servingLabel: z.string().nullable(),
      servingGrams: z.number().nullable(),
      confidence: Confidence,
    }),
  ),
  activities: z.array(
    z.object({
      original: z.string(),
      name: z.string(),
      activityId: z.string().describe('Bezeichner aus der Aktivitätenliste oder "custom"'),
      durationMin: z.number(),
      met: z.number(),
      kcalNet: z.number().describe('Netto-kcal = max(0, MET − 1) × kg × Stunden'),
    }),
  ),
});
export type FreeTextParse = z.infer<typeof FreeTextParseSchema>;

export const NutritionLabelSchema = z.object({
  name: z.string(),
  brand: z.string().nullable(),
  baseUnit: z.enum(['g', 'ml']),
  per100: z.object({
    kcal: z.number(),
    protein: z.number(),
    carbs: z.number(),
    fat: z.number(),
    fiber: z.number().nullable(),
    sugar: z.number().nullable(),
    salt: z.number().nullable(),
  }),
  servingLabel: z.string().nullable(),
  servingGrams: z.number().nullable(),
  confidence: Confidence,
  notes: z.string().nullable(),
});
export type NutritionLabel = z.infer<typeof NutritionLabelSchema>;

export const MealSuggestionsSchema = z.object({
  suggestions: z.array(
    z.object({
      title: z.string(),
      description: z.string(),
      ingredients: z.array(
        z.object({
          name: z.string(),
          matchedFoodId: z.string().nullable(),
          grams: z.number(),
          per100: Per100,
        }),
      ),
    }),
  ),
  tip: z.string().nullable(),
});
export type MealSuggestionsAi = z.infer<typeof MealSuggestionsSchema>;

// App-weite Konstanten ohne Abhängigkeiten.
import type { MealSlot } from '../types';

export const APP_NAME = 'MakroPilot';

export const MEAL_SLOTS: MealSlot[] = ['breakfast', 'lunch', 'dinner', 'snacks'];

export const MEAL_LABELS: Record<MealSlot, string> = {
  breakfast: 'Frühstück',
  lunch: 'Mittagessen',
  dinner: 'Abendessen',
  snacks: 'Snacks',
};

/** Auswählbare Claude-Modelle für die optionalen KI-Funktionen (Standard: Opus 5.5). */
export const AI_MODELS: { id: string; label: string; hint: string }[] = [
  { id: 'claude-opus-5-5', label: 'Claude Opus 5.5', hint: 'Beste Qualität (Standard)' },
  { id: 'claude-sonnet-5-5', label: 'Claude Sonnet 5.5', hint: 'Schneller, günstiger' },
  { id: 'claude-haiku-5-5', label: 'Claude Haiku 5.5', hint: 'Am schnellsten, am günstigsten' },
];

export const DEFAULT_AI_MODEL = AI_MODELS[0].id;

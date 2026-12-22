// Mahlzeiten-Vorlagen für den Coach: Zutaten (Katalog-IDs) mit Mengenbereich in g/ml.
// Hat der Nutzer eine eigene Kopie eines Katalog-Lebensmittels, nutzt der Coach deren Werte.
import type { MealSlot } from '../types';

export interface TemplateItem {
  catalogId: string;
  min: number;
  max: number;
  step: number;
}

export interface MealTemplate {
  id: string;
  title: string;
  slots: MealSlot[];
  minutes: number;
  items: TemplateItem[];
}

const i = (catalogId: string, min: number, max: number, step = max - min || 1): TemplateItem => ({ catalogId, min, max, step });

export const MEAL_TEMPLATES: MealTemplate[] = [
  { id: 'skyr_bowl', title: 'Skyr-Bowl mit Beeren', slots: ['breakfast', 'snacks'], minutes: 5, items: [i('skyr', 150, 450, 50), i('beeren_tk', 0, 150, 50), i('haferflocken', 0, 60, 15)] },
  { id: 'quark_nuss', title: 'Magerquark mit Walnüssen & Honig', slots: ['snacks', 'breakfast'], minutes: 3, items: [i('magerquark', 125, 500, 125), i('walnuesse', 0, 30, 10), i('honig', 0, 16, 8)] },
  { id: 'haehnchen_reis', title: 'Hähnchen mit Reis & Brokkoli', slots: ['lunch', 'dinner'], minutes: 25, items: [i('haehnchenbrust', 100, 300, 25), i('reis_gekocht', 0, 300, 50), i('brokkoli', 100, 300, 100)] },
  { id: 'lachs_kartoffeln', title: 'Lachs mit Kartoffeln & Zucchini', slots: ['lunch', 'dinner'], minutes: 25, items: [i('lachs', 100, 250, 25), i('kartoffeln', 0, 400, 50), i('zucchini', 100, 300, 100)] },
  { id: 'puten_wrap', title: 'Puten-Wrap', slots: ['lunch', 'snacks'], minutes: 5, items: [i('wrap', 60, 120, 60), i('putenaufschnitt', 0, 120, 20), i('frischkaese', 0, 40, 20), i('salat', 50, 50)] },
  { id: 'thunfisch_salat', title: 'Thunfisch-Salat', slots: ['lunch', 'dinner'], minutes: 10, items: [i('thunfisch', 75, 225, 75), i('salat', 50, 150, 50), i('olivenoel', 0, 15, 5), i('tomate', 100, 100)] },
  { id: 'omelett', title: 'Omelett mit Paprika', slots: ['breakfast', 'dinner'], minutes: 10, items: [i('ei', 60, 240, 60), i('eiklar', 0, 200, 50), i('paprika', 80, 160, 80), i('gouda', 0, 50, 25)] },
  { id: 'shake', title: 'Proteinshake', slots: ['snacks', 'breakfast'], minutes: 2, items: [i('whey', 30, 60, 15), i('milch_fettarm', 0, 400, 100), i('banane', 0, 120, 60)] },
  { id: 'huettenkaese_brot', title: 'Vollkornbrot mit Hüttenkäse', slots: ['breakfast', 'dinner'], minutes: 5, items: [i('vollkornbrot', 50, 150, 50), i('huettenkaese', 100, 300, 50), i('tomate', 100, 100)] },
  { id: 'tofu_pfanne', title: 'Tofu-Gemüse-Pfanne mit Reis', slots: ['lunch', 'dinner'], minutes: 20, items: [i('tofu', 100, 300, 50), i('reis_gekocht', 0, 300, 50), i('gemuese_tk', 200, 200), i('rapsoel', 0, 10, 5)] },
  { id: 'linsen_bowl', title: 'Linsen-Bowl mit Feta & Spinat', slots: ['lunch', 'dinner'], minutes: 15, items: [i('linsen', 150, 400, 50), i('feta', 0, 75, 25), i('spinat', 50, 50), i('olivenoel', 0, 10, 5)] },
  { id: 'bolognese', title: 'Nudeln Bolognese', slots: ['lunch', 'dinner'], minutes: 25, items: [i('nudeln_gekocht', 100, 350, 50), i('rinderhack', 75, 200, 25), i('passierte_tomaten', 125, 250, 125)] },
  { id: 'oats_pb', title: 'Haferflocken mit Erdnussbutter & Banane', slots: ['breakfast'], minutes: 5, items: [i('haferflocken', 40, 100, 20), i('milch_fettarm', 0, 300, 100), i('erdnussbutter', 0, 30, 15), i('banane', 0, 120, 120)] },
  { id: 'proteinpudding', title: 'Proteinpudding mit Heidelbeeren', slots: ['snacks'], minutes: 1, items: [i('proteinpudding', 200, 400, 200), i('heidelbeeren', 0, 60, 60)] },
  { id: 'ruehrei_toast', title: 'Rührei auf Toast', slots: ['breakfast'], minutes: 10, items: [i('ei', 120, 240, 60), i('toast', 25, 75, 25), i('butter', 0, 10, 5)] },
  { id: 'kartoffel_quark', title: 'Pellkartoffeln mit Kräuterquark', slots: ['lunch', 'dinner'], minutes: 25, items: [i('kartoffeln', 200, 500, 50), i('magerquark', 150, 300, 50), i('olivenoel', 0, 10, 5)] },
  { id: 'reiswaffeln_pb', title: 'Reiswaffeln mit Erdnussbutter', slots: ['snacks'], minutes: 2, items: [i('reiswaffeln', 16, 48, 8), i('erdnussbutter', 0, 30, 15)] },
  { id: 'apfel_mandeln', title: 'Apfel mit Mandeln', slots: ['snacks'], minutes: 1, items: [i('apfel', 150, 150), i('mandeln', 10, 40, 10)] },
  { id: 'steak_suesskartoffel', title: 'Steak mit Süßkartoffel & Brokkoli', slots: ['dinner', 'lunch'], minutes: 25, items: [i('rindersteak', 150, 300, 50), i('suesskartoffel', 100, 400, 100), i('brokkoli', 100, 200, 100)] },
  { id: 'huettenkaese_gurke', title: 'Hüttenkäse mit Gurke', slots: ['snacks', 'dinner'], minutes: 2, items: [i('huettenkaese', 100, 400, 100), i('gurke', 100, 200, 100)] },
  { id: 'garnelen_pasta', title: 'Garnelen-Pasta', slots: ['dinner', 'lunch'], minutes: 20, items: [i('garnelen', 100, 250, 50), i('nudeln_gekocht', 100, 300, 50), i('olivenoel', 5, 15, 5)] },
  { id: 'joghurt_granola', title: 'Griechischer Joghurt mit Granola & Erdbeeren', slots: ['breakfast', 'snacks'], minutes: 3, items: [i('griech_joghurt', 150, 300, 75), i('granola', 0, 60, 20), i('erdbeeren', 0, 160, 80)] },
  { id: 'haehnchen_salat', title: 'Hähnchen-Salat mit Feta', slots: ['lunch', 'dinner'], minutes: 15, items: [i('haehnchenbrust', 100, 250, 50), i('salat', 100, 100), i('tomate', 100, 100), i('olivenoel', 0, 15, 5), i('feta', 0, 50, 25)] },
];
